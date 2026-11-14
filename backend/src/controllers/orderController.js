import express from "express";
import asyncHandler from "../utils/asyncHandler.js";
import ApiError from "../utils/apiError.js";
import Student from "../models/student.js";
import Order from "../models/order.js";
import Course from "../models/course.js";
import ApiResponse from "../utils/apiSuccess.js";
import { v4 as uuidv4 } from "uuid";
import mongoose from "mongoose";
import portalOrigins from "../config/portalOrigins.js";
import {
  ESEWA_FORM_URL,
  ESEWA_PRODUCT_CODE,
  ESEWA_SERVICE_CHARGE,
  getEsewaStatus,
  signEsewaFields,
  verifyEsewaReturn,
} from "../utils/esewa.js";

const getOrderPrice = async (items) => {
  if (!Array.isArray(items) || items.length === 0) {
    throw new ApiError(400, "Course data is required");
  }

  const normalizedItems = items.map((item) => {
    const courseId = item?.coursesId;
    const quantity = Number(item?.quantity ?? 1);
    if (
      !mongoose.Types.ObjectId.isValid(String(courseId)) ||
      !Number.isSafeInteger(quantity) ||
      quantity < 1
    ) {
      throw new ApiError(400, "Invalid course order");
    }
    return { coursesId: courseId, quantity };
  });

  const courses = await Course.find({
    _id: { $in: normalizedItems.map((item) => item.coursesId) },
    isDeleted: false,
  }).select("_id fee");

  if (courses.length !== new Set(normalizedItems.map((item) => String(item.coursesId))).size) {
    throw new ApiError(400, "One or more courses are unavailable");
  }

  const fees = new Map(courses.map((course) => [String(course._id), course.fee]));
  const subtotal = Math.round(
    normalizedItems.reduce(
      (sum, item) => sum + fees.get(String(item.coursesId)) * item.quantity,
      0,
    ) * 100,
  ) / 100;

  if (!Number.isFinite(subtotal) || subtotal < 0) {
    throw new ApiError(400, "Invalid course price");
  }

  return {
    course: normalizedItems,
    subtotal,
    serviceCharge: ESEWA_SERVICE_CHARGE,
    totalAmount: subtotal + ESEWA_SERVICE_CHARGE,
  };
};

const getPaymentReturnUrls = (origin, portal) => {
  if (!portalOrigins.all.includes(origin)) {
    throw new ApiError(400, "Payment must be started from a supported portal");
  }
  if (portal === "public" && portalOrigins.publicAll.includes(origin)) {
    return { successUrl: `${origin}/success`, failureUrl: `${origin}/failure` };
  }
  if (portal === "student" && portalOrigins.student.includes(origin)) {
    return {
      successUrl: `${origin}/access/success`,
      failureUrl: `${origin}/access/order`,
    };
  }
  throw new ApiError(400, "Payment must be started from a supported portal");
};

export const createOrder = asyncHandler(async (req, res) => {
  const userId = req.user._id;
  const { course } = req.body;
  const transactionUuid = uuidv4();

  if (req.user.role !== "Student" || !userId) {
    throw new ApiError(400, "Course data is required");
  }

  const user = await Student.findById(userId);

  if (!user) {
    throw new ApiError(404, "User not found");
  }

  const pricedOrder = await getOrderPrice(course);
  const courseIds = pricedOrder.course.map((item) => item.coursesId);

  const existingOrder = await Order.findOne({
    user: userId,
    paymentStatus: "PENDING",
    "course.coursesId": { $in: courseIds },
  });

  if (existingOrder) {
    return res
      .status(200)
      .json(
        new ApiResponse(
          400,
          "Pending order already exists for this course",
          existingOrder,
        ),
      );
  }

  const order = await Order.create({
    user: userId,
    ...pricedOrder,
    transactionUuid,
  });

  return res
    .status(201)
    .json(new ApiResponse(201, "Order created successfully", order));
});

export const getMyPendingOrder = asyncHandler(async (req, res) => {
  const userId = req.user._id;

  const pendingOrder = await Order.findOne({
    user: userId,
    paymentStatus: "PENDING",
  }).populate("course.coursesId");

  if (!pendingOrder) {
    return res
      .status(200)
      .json(new ApiResponse(200, "No pending order found", null));
  }

  return res
    .status(200)
    .json(new ApiResponse(200, "Pending order found", pendingOrder));
});

export const updateOrder = asyncHandler(async (req, res) => {
  const { transactionUuid } = req.params;
  const { data } = req.body || {};
  if (typeof transactionUuid !== "string" || transactionUuid.length > 64) {
    throw new ApiError(400, "Invalid payment transaction");
  }

  const order = await Order.findOne({
    transactionUuid,
    user: req.user._id,
  });

  if (!order) {
    throw new ApiError(404, "Order not found");
  }

  if (order.paymentStatus === "COMPLETE") {
    await Student.updateOne(
      { _id: req.user._id },
      { $addToSet: { enrolledCourses: { $each: order.course.map((item) => item.coursesId) } } },
    );
    const completedOrder = await Order.findById(order._id).populate(
      "course.coursesId"
    );

    return res
      .status(200)
      .json(
        new ApiResponse(
          200,
          "Order already completed",
          completedOrder
        )
      );
  }

  if (!mongoose.isValidObjectId(req.user._id)) {
    throw new ApiError(401, "Invalid authenticated user");
  }

  if (order.paymentStatus !== "PENDING") {
    throw new ApiError(409, "This order can no longer be completed");
  }
  if (!order.totalAmount) {
    const pricedOrder = await getOrderPrice(order.course);
    order.subtotal = pricedOrder.subtotal;
    order.serviceCharge = pricedOrder.serviceCharge;
    order.totalAmount = pricedOrder.totalAmount;
  }

  if (!process.env.ESEWA_SECRET_KEY) {
    throw new ApiError(503, "Payment service is not configured");
  }
  verifyEsewaReturn(data, {
    transactionUuid: order.transactionUuid,
    totalAmount: order.totalAmount,
  });
  const paymentStatus = await getEsewaStatus(order);

  if (paymentStatus.status === "PENDING" || paymentStatus.status === "AMBIGUOUS") {
    return res.status(202).json(
      new ApiResponse(202, "Payment is still being processed", order),
    );
  }
  if (paymentStatus.status !== "COMPLETE") {
    if (["CANCELED", "NOT_FOUND", "FAILED", "FULL_REFUND", "PARTIAL_REFUND"].includes(paymentStatus.status)) {
      order.paymentStatus = "CANCELLED";
      order.providerReference = paymentStatus.ref_id || undefined;
      await order.save();
    }
    throw new ApiError(402, "eSewa has not confirmed this payment");
  }

  const completedOrder = await Order.findOneAndUpdate(
    { _id: order._id, user: req.user._id, paymentStatus: "PENDING" },
    {
      $set: {
        paymentStatus: "COMPLETE",
        providerReference: paymentStatus.ref_id || paymentStatus.transaction_code,
        subtotal: order.subtotal,
        serviceCharge: order.serviceCharge,
        totalAmount: order.totalAmount,
      },
    },
    { new: true },
  ).populate("course.coursesId");

  if (completedOrder) {
    await Student.updateOne(
      { _id: req.user._id },
      { $addToSet: { enrolledCourses: { $each: order.course.map((item) => item.coursesId) } } },
    );
    return res.status(200).json(
      new ApiResponse(200, "Order updated successfully", completedOrder),
    );
  }

  const currentOrder = await Order.findOne({ _id: order._id, user: req.user._id })
    .populate("course.coursesId");
  if (currentOrder?.paymentStatus === "COMPLETE") {
    await Student.updateOne(
      { _id: req.user._id },
      { $addToSet: { enrolledCourses: { $each: currentOrder.course.map((item) => item.coursesId) } } },
    );
    return res.status(200).json(new ApiResponse(200, "Order already completed", currentOrder));
  }

  if (!currentOrder || currentOrder.paymentStatus !== "COMPLETE") {
    throw new ApiError(409, "Order state changed while verifying payment");
  }
});

export const regenerateTransactionUuid = asyncHandler(async (req, res) => {
  const { orderId } = req.params;

  const order = await Order.findOne({ _id: orderId, user: req.user._id });

  if (!order) {
    throw new ApiError(404, "Order not found");
  }

  if (!["PENDING", "CANCELLED"].includes(order.paymentStatus)) {
    throw new ApiError(
      400,
      "Only pending or cancelled orders can start payment",
    );
  }

  if (!order.totalAmount) {
    const pricedOrder = await getOrderPrice(order.course);
    order.subtotal = pricedOrder.subtotal;
    order.serviceCharge = pricedOrder.serviceCharge;
    order.totalAmount = pricedOrder.totalAmount;
  }

  if (order.paymentStatus === "CANCELLED") {
    order.transactionUuid = uuidv4();
    order.paymentStatus = "PENDING";
    order.providerReference = undefined;
  }

  const origin = req.get("origin");
  const returnUrls = getPaymentReturnUrls(origin, req.get("x-lms-portal"));
  const signature = signEsewaFields(order.totalAmount, order.transactionUuid);

  await order.save();

  return res
    .status(200)
    .json(
      new ApiResponse(200, "Transaction UUID regenerated successfully", {
        ...order.toObject(),
        payment: {
          action: ESEWA_FORM_URL,
          amount: order.subtotal,
          tax_amount: 0,
          total_amount: order.totalAmount,
          transaction_uuid: order.transactionUuid,
          product_code: ESEWA_PRODUCT_CODE,
          product_service_charge: order.serviceCharge,
          product_delivery_charge: 0,
          success_url: returnUrls.successUrl,
          failure_url: returnUrls.failureUrl,
          signed_field_names: "total_amount,transaction_uuid,product_code",
          signature,
        },
      }),
    );
});

export const getAllOrders = asyncHandler(async (req, res) => {
  const role = req.user.role;

  if (role !== "Admin") {
    throw new ApiError(403, "Only admins can view all orders");
  }

  const orders = await Order.find()
    .populate({
      path: "user",
      select: "fullName email",
    })
    .populate({
      path: "course.coursesId",
      select: "title fee thumbnail",
    });

  if (!orders || orders.length === 0) {
    throw new ApiError(404, "No orders found");
  }

  return res
    .status(200)
    .json(new ApiResponse(200, "All orders fetched successfully", orders));
});

export const getMyOrder = asyncHandler(async (req, res) => {
  const userId = req.user._id;

  const orders = await Order.find({ user: userId }).populate(
    "course.coursesId",
  );

  if (!orders || orders.length === 0) {
    throw new ApiError(404, "No orders found for this user");
  }

  return res
    .status(200)
    .json(new ApiResponse(200, "My orders fetched successfully", orders));
});
