import Certificate from "../models/certificate.js";
import ApiError from "../utils/apiError.js";
import ApiResponse from "../utils/apiSuccess.js";
import asyncHandler from "../utils/asyncHandler.js";
import Student from "../models/student.js";
import Course from "../models/course.js";
import AssignmentSubmission from "../models/assignmentSubmission.js";
import mongoose from "mongoose";

export const createCertificate = asyncHandler(async (req, res) => {
  if (req.user?.role !== "Admin") {
    throw new ApiError(403, "Only admins can issue certificates");
  }
  const { title, descriptions, founderSign } = req.body;
  const {studentId}=req.params;
  const {courseId}=req.params;

  if (!mongoose.Types.ObjectId.isValid(studentId) || !mongoose.Types.ObjectId.isValid(courseId)) {
    throw new ApiError(400, "Invalid student or course ID");
  }

  if (!studentId || !courseId || !title || !descriptions || !founderSign) {
    throw new ApiError(401, "All fields are mandatory");
  }

  const [student, course, eligibleSubmission] = await Promise.all([
    Student.findOne({ _id: studentId, enrolledCourses: courseId }).select("_id"),
    Course.findById(courseId).select("_id"),
    AssignmentSubmission.findOne({
      student: studentId,
      courses: courseId,
      score: { $gte: 90 },
    }).select("_id"),
  ]);
  if (!student || !course || !eligibleSubmission) {
    throw new ApiError(403, "Student is not eligible for this course certificate");
  }

  const certificate = await Certificate.create({
    student: studentId,
    courses: courseId,
    title: title,
    descriptions: descriptions,
    founderSign: founderSign,
  });

  return res
    .status(200)
    .json(
      new ApiResponse(200, "Certificate created successfully", certificate),
    );
});

export const getMyCertificate = asyncHandler(async (req, res) => {
  const studentId = req.user._id;

  const certificates = await Certificate.find({ student: studentId })
    .populate("courses", "title");

  if (!certificates.length) {
    throw new ApiError(404, "No certificates found");
  }

  return res.status(200).json(
    new ApiResponse(200, "Certificates fetched successfully", certificates)
  );
});

export const getAllCertificate = asyncHandler(async (req, res) => {
  if (req.user?.role !== "Admin") {
    throw new ApiError(403, "Only admins can list all certificates");
  }
  const certifcate = await Certificate.find()
    .populate("student", "fullName email")
    .populate("courses", "title");

  if (certifcate.length === 0) {
    throw new ApiError(401, "No certificate found");
  }

  return res
    .status(200)
    .json(new ApiResponse(200, "All certificate fetched ", certifcate));
});
