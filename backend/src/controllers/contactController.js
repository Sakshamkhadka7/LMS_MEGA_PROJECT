import Contact from "../models/contact.js";
import ApiError from "../utils/apiError.js";
import ApiResponse from "../utils/apiSuccess.js";
import asyncHandler from "../utils/asyncHandler.js";

export const createContact = asyncHandler(async (req, res) => {
  const { name, email, purpose, message } = req.body;

  if (
    typeof name !== "string" || name.trim().length < 2 || name.length > 120 ||
    typeof email !== "string" || email.length > 254 ||
    !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) ||
    typeof purpose !== "string" || purpose.trim().length < 2 || purpose.length > 120 ||
    typeof message !== "string" || message.trim().length < 5 || message.length > 5000
  ) {
    throw new ApiError(400, "Please provide valid contact details");
  }

  await Contact.create({
    name: name.trim(),
    email: email.trim().toLowerCase(),
    purpose: purpose.trim(),
    message: message.trim(),
  });

  return res
    .status(201)
    .json(new ApiResponse(201, "Contact created successfully"));
});

export const getContact = asyncHandler(async (req, res) => {
  if (req.user?.role !== "Admin") {
    throw new ApiError(403, "Only admins can view contact submissions");
  }
  const contact = await Contact.find();

  if (!contact || contact.length === 0) {
    return res
      .status(200)
      .json(new ApiResponse(200, [], "No contact form available"));
  }

  return res
    .status(200)
    .json(new ApiResponse(200, "Contact forms fetched successfully",contact));
});
