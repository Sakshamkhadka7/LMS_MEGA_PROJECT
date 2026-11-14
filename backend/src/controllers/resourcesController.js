import Resources from "../models/resources.js";
import ApiError from "../utils/apiError.js";
import ApiResponse from "../utils/apiSuccess.js";
import asyncHandler from "../utils/asyncHandler.js";
import { uploadToCloudinary } from "../utils/cloudinaryUpload.js";
import Course from "../models/course.js";
import mongoose from "mongoose";

export const createResources = asyncHandler(async (req, res) => {
  const instructorId = req.user._id;
  const instructor = req.user.role;

  if (instructor !== "Instructor" && instructor !== "Admin") {
    throw new ApiError(403, "Not authorized for this request");
  }

  const { title, link, coursesId } = req.body;

  if (!title || !coursesId) {
    throw new ApiError(401, "All fields are mandatory");
  }
  if (!mongoose.Types.ObjectId.isValid(coursesId)) {
    throw new ApiError(400, "Invalid course ID");
  }

  const courseFilter = { _id: coursesId, isDeleted: false };
  if (instructor === "Instructor") courseFilter.instructor = instructorId;
  const course = await Course.findOne(courseFilter).select("_id");
  if (!course) {
    throw new ApiError(403, "You can only add resources to your own courses");
  }

  let fileUrl = null;

  if (req.file) {
    const uploadedFile = await uploadToCloudinary(
      req.file.buffer,
      "resources"
    );

    fileUrl = uploadedFile.secure_url;
  }

  const resources = await Resources.create({
    courses: coursesId,
    title,
    fileUrl,
    link,
    uploadedBy: instructorId,
  });

  return res
    .status(200)
    .json(new ApiResponse(200, "Resources created successfully", resources));
});

export const getResourcesByCourse = asyncHandler(async (req, res) => {
  const {courseId} = req.params;
  if (!mongoose.Types.ObjectId.isValid(courseId)) {
    throw new ApiError(400, "Invalid course ID");
  }
  const course = await Course.findById(courseId).select("instructor");
  if (!course) {
    throw new ApiError(404, "Course not found");
  }
  const canView = req.user.role === "Admin" || (
    req.user.role === "Instructor" && course.instructor &&
    course.instructor.toString() === req.user._id.toString()
  );
  const isEnrolledStudent = req.user.role === "Student" &&
    req.user.enrolledCourses.some((id) => id.toString() === courseId);
  if (!canView && !isEnrolledStudent) {
    throw new ApiError(403, "Only the course instructor or an admin can view resources");
  }

  const resources = await Resources.find({ courses: courseId });
  if (resources.length === 0) {
    throw new ApiError(401, "No resources found");
  }

  return res
    .status(200)
    .json(new ApiResponse(200, "Resources fetched", resources));
});

export const deleteResources = asyncHandler(async (req, res) => {
  const {resourcesId} = req.params;
  const user = req.user.role;
  const instructorId = req.user._id;
  if (!mongoose.Types.ObjectId.isValid(resourcesId)) {
    throw new ApiError(400, "Invalid resource ID");
  }
  const resources = await Resources.findById({ _id: resourcesId });
  if (!resources) {
    throw new ApiError(401, "Resources not found");
  }

  if (user === "Admin") {
    await resources.deleteOne();
    return res.status(200).json(new ApiResponse(200, "Resources deleted sucessfully"));
  }
  const course = await Course.findById(resources.courses).select("instructor");
  const ownsResource = user === "Instructor" && resources.uploadedBy &&
    resources.uploadedBy.toString() === instructorId.toString() &&
    course?.instructor && course.instructor.toString() === instructorId.toString();
  if (!ownsResource) throw new ApiError(403, "Unauthorized to delete this resource");
  await resources.deleteOne();

  return res
    .status(200)
    .json(new ApiResponse(200, "Resources deleted sucessfully"));
});
