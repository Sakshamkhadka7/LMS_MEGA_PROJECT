import { createHmac, timingSafeEqual } from "node:crypto";
import ApiError from "./apiError.js";

export const ESEWA_PRODUCT_CODE = process.env.ESEWA_PRODUCT_CODE || "EPAYTEST";
export const ESEWA_FORM_URL =
  process.env.ESEWA_FORM_URL ||
  "https://rc-epay.esewa.com.np/api/epay/main/v2/form";
export const ESEWA_STATUS_URL =
  process.env.ESEWA_STATUS_URL ||
  "https://uat.esewa.com.np/api/epay/transaction/status/";
export const ESEWA_SERVICE_CHARGE = 100;

const parseAmount = (value) => Number(String(value).replaceAll(",", ""));

export const signEsewaFields = (totalAmount, transactionUuid) => {
  const secret = process.env.ESEWA_SECRET_KEY;
  if (!secret) {
    throw new ApiError(503, "Payment service is not configured");
  }

  const message = `total_amount=${totalAmount},transaction_uuid=${transactionUuid},product_code=${ESEWA_PRODUCT_CODE}`;
  return createHmac("sha256", secret).update(message).digest("base64");
};

export const verifyEsewaReturn = (encodedData, expected) => {
  let paymentData;
  try {
    paymentData = JSON.parse(Buffer.from(encodedData, "base64").toString("utf8"));
  } catch {
    throw new ApiError(400, "Invalid payment response data");
  }
  if (!paymentData || typeof paymentData !== "object" || Array.isArray(paymentData)) {
    throw new ApiError(400, "Invalid payment response data");
  }

  const { signed_field_names: signedFieldNames, signature } = paymentData;
  if (typeof signedFieldNames !== "string" || typeof signature !== "string") {
    throw new ApiError(400, "Invalid payment response signature");
  }

  const fields = signedFieldNames.split(",");
  if (
    !fields.includes("total_amount") ||
    !fields.includes("transaction_uuid") ||
    !fields.includes("product_code") ||
    fields.some((field) => !/^[a-zA-Z0-9_]+$/.test(field))
  ) {
    throw new ApiError(400, "Invalid signed payment fields");
  }

  const message = fields.map((field) => `${field}=${paymentData[field]}`).join(",");
  const expectedSignature = createHmac("sha256", process.env.ESEWA_SECRET_KEY || "")
    .update(message)
    .digest();
  let receivedSignature;
  try {
    receivedSignature = Buffer.from(signature, "base64");
  } catch {
    throw new ApiError(400, "Invalid payment response signature");
  }

  if (
    expectedSignature.length !== receivedSignature.length ||
    !timingSafeEqual(expectedSignature, receivedSignature)
  ) {
    throw new ApiError(400, "Payment response signature did not match");
  }

  if (
    paymentData.transaction_uuid !== expected.transactionUuid ||
    paymentData.product_code !== ESEWA_PRODUCT_CODE ||
    parseAmount(paymentData.total_amount) !== expected.totalAmount
  ) {
    throw new ApiError(400, "Payment response does not match the order");
  }

  return paymentData;
};

export const getEsewaStatus = async (order) => {
  const url = new URL(ESEWA_STATUS_URL);
  url.search = new URLSearchParams({
    product_code: ESEWA_PRODUCT_CODE,
    total_amount: String(order.totalAmount),
    transaction_uuid: order.transactionUuid,
  }).toString();

  let response;
  try {
    response = await fetch(url, { signal: AbortSignal.timeout(10000) });
  } catch {
    throw new ApiError(503, "Could not verify payment with eSewa");
  }

  if (!response.ok) {
    throw new ApiError(503, "Could not verify payment with eSewa");
  }

  let result;
  try {
    result = await response.json();
  } catch {
    throw new ApiError(503, "eSewa returned an invalid payment status");
  }

  if (
    !result ||
    typeof result !== "object" ||
    Array.isArray(result) ||
    result.error_message ||
    result.code === 0
  ) {
    throw new ApiError(503, "eSewa could not verify this payment");
  }

  if (
    result.transaction_uuid !== order.transactionUuid ||
    result.product_code !== ESEWA_PRODUCT_CODE ||
    parseAmount(result.total_amount) !== order.totalAmount
  ) {
    throw new ApiError(400, "eSewa status does not match the order");
  }

  if (result.status === "COMPLETE") {
    return result;
  }
  if (["PENDING", "CANCELED", "NOT_FOUND", "FAILED", "FULL_REFUND", "PARTIAL_REFUND"].includes(result.status)) {
    return result;
  }
  throw new ApiError(503, "eSewa returned an unknown payment status");
};
