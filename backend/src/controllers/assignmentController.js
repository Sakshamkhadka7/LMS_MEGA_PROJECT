import Assignment from "../models/assignment.js";
import AssignmentSubmission from "../models/assignmentSubmission.js";
import Course from "../models/course.js";
import ApiError from "../utils/apiError.js";
import ApiResponse from "../utils/apiSuccess.js";
import asyncHandler from "../utils/asyncHandler.js";
import { uploadToCloudinary } from "../utils/cloudinaryUpload.js";
import mongoose from "mongoose";

export const createAssignment = asyncHandler(async (req, res) => {
  const courseId = req.params.id;
  const role = req.user.role;
  const instructorId = req.user._id;

  if (role !== "Instructor" && role !== "Admin") {
    throw new ApiError(401, "Not authorized to access this");
  }

  const courseFilter = { _id: courseId, isDeleted: false };
  if (role === "Instructor") courseFilter.instructor = instructorId;
  const course = await Course.findOne(courseFilter).select("_id");
  if (!course) {
    throw new ApiError(403, "You can only create assignments for your own courses");
  }

  const { title, description, deadline } = req.body;

  if (!title || !description || !deadline) {
    throw new ApiError(401, "All fields are mandatory");
  }

  let fileUrl = null;

  if (req.file) {
    const uploadResult = await uploadToCloudinary(
      req.file.buffer,
      "assignment-files",
      "auto"
    );

    fileUrl = uploadResult.secure_url;
  }

  if (!fileUrl) {
    throw new ApiError(401, "File is required");
  }

  const assignment = await Assignment.create({
    course: courseId,
    title,
    description,
    deadline,
    fileUrl,
    createdBy: instructorId,
  });

  return res
    .status(200)
    .json(new ApiResponse(200, "Assignment created successfully", assignment));
});

export const getAssignmentByCourse = asyncHandler(async (req, res) => {
  const courseId = req.params.id;

  if (!mongoose.Types.ObjectId.isValid(courseId)) {
    throw new ApiError(400, "Invalid course ID");
  }

  const course = await Course.findOne({
    _id: courseId,
    isDeleted: false,
  });

  if (!course) {
    throw new ApiError(404, "Course not found or deleted");
  }

  const isAdmin = req.user.role === "Admin";
  const isInstructorOwner = req.user.role === "Instructor" && course.instructor &&
    course.instructor.toString() === req.user._id.toString();
  const isEnrolledStudent = req.user.role === "Student" &&
    req.user.enrolledCourses.some((id) => id.toString() === courseId);
  if (!isAdmin && !isInstructorOwner && !isEnrolledStudent) {
    throw new ApiError(403, "Enroll in this course to view its assignments");
  }

  const assignmentCourse = await Assignment.find({
    course: courseId,
  });

  return res.status(200).json(
    new ApiResponse(
      200,
      "AssignmentByCourse fetched",
      assignmentCourse
    )
  );
});

export const getInstructorAssignment = asyncHandler(async (req, res) => {
  const instructorId = req.user._id;

  // ONLY ACTIVE COURSES
  const courses = await Course.find({
    instructor: instructorId,
    isDeleted: false,
  });

  const courseIds = courses.map((c) => c._id);

  if (!courseIds.length) {
    return res
      .status(200)
      .json(new ApiResponse(200, "No courses found", []));
  }

  const assignments = await Assignment.find({
    course: { $in: courseIds },
  }).populate({
    path: "course",
    match: { isDeleted: false },
    select: "title",
  });

  // REMOVE NULL COURSES
  const filteredAssignments = assignments.filter(
    (assignment) => assignment.course
  );

  return res.status(200).json(
    new ApiResponse(
      200,
      "Assignments fetched",
      filteredAssignments
    )
  );
});

export const assignmentSubmission = asyncHandler(async (req, res) => {
  const assignmentId = req.params.id;

  if (!assignmentId) {
    throw new ApiError(401, "Id couldnot found");
  }

  const { courseId, comment } = req.body;
  const studentId = req.user._id;

  if (req.user.role !== "Student") {
    throw new ApiError(403, "Only students can submit assignments");
  }

  if (!courseId || !studentId) {
    throw new ApiError(401, "Id couldnot found");
  }

  const [assignment, student] = await Promise.all([
    Assignment.findOne({ _id: assignmentId, course: courseId }),
    Student.findById(studentId).select("enrolledCourses"),
  ]);
  if (!assignment) {
    throw new ApiError(404, "Assignment not found in this course");
  }
  if (!student?.enrolledCourses.some((id) => id.toString() === String(courseId))) {
    throw new ApiError(403, "Student is not enrolled in this course");
  }

  if (!comment) {
    throw new ApiError(401, "Comment is required");
  }

  let submittedFile = null;

  if (req.file) {
    const uploadResult = await uploadToCloudinary(
      req.file.buffer,
      "assignment-submissions",
      "auto"
    );

    submittedFile = uploadResult.secure_url;
  }

  if (!submittedFile) {
    throw new ApiError(401, "File is required");
  }

  const existingSubmission = await AssignmentSubmission.findOne({
    assignment: assignmentId,
    courses: courseId,
    student: studentId,
  });

  if (existingSubmission) {
    throw new ApiError(401, "Student has already submitted assignment");
  }

  const assignmentSubmission = await AssignmentSubmission.create({
    assignment: assignmentId,
    courses: courseId,
    student: studentId,
    submittedFile,
    comment,
  });

  return res
    .status(200)
    .json(
      new ApiResponse(
        200,
        "Assignment submitted successfully",
        assignmentSubmission
      )
    );
});

export const getSubmittedAssignments = asyncHandler(async (req, res) => {
  const studentId = req.user._id;

  const assignment = await AssignmentSubmission.find({
    student: studentId,
  })
    .populate({
      path: "courses",
      match: {
        isDeleted: false,
      },
    })
    .populate("assignment");

  // REMOVE NULL COURSES
  const filteredAssignments = assignment.filter(
    (item) => item.courses
  );

  return res.status(200).json(
    new ApiResponse(
      200,
      "Submitted assignment fetched",
      filteredAssignments
    )
  );
});

export const deleteAssignment = asyncHandler(async (req, res) => {
  const assignmentId = req.params.id;
  if (!assignmentId) {
    throw new ApiError(401, "Id ouldnot found");
  }

  const assignment = await Assignment.findById(assignmentId);
  if (!assignment) {
    throw new ApiError(401, "No assigmnet found");
  }
  const course = await Course.findById(assignment.course).select("instructor");
  const isOwner = req.user.role === "Instructor" && course?.instructor &&
    course.instructor.toString() === req.user._id.toString();
  if (req.user.role !== "Admin" && !isOwner) {
    throw new ApiError(403, "You can only delete assignments from your own courses");
  }
  await assignment.deleteOne();
  return res
    .status(200)
    .json(new ApiResponse(200, "Assignment deleted successfully"));
});

// export const SubmittedAssignmentForInstructor = asyncHandler(
//   async (req, res) => {
//     const instructorId = req.user._id;
    
//     const instructor = req.user.role;
//     if (instructor !== "Instructor") {
//       throw new ApiError(401, "Not authorized to check assignment");
//     }
//     if (!instructorId) {
//       throw new ApiError(401, "Id coulnot found");
//     }

//     const courses = await Course.find({ instructor: instructorId });
//     if (courses.length == 0) {
//       throw new ApiError(401, "No courses is found for this instructor");
//     }

//     const courseId = await courses.map((course) => course._id);
    

//     const submission = await AssignmentSubmission.find({
//       courses: { $in: courseId },
//     })
//       .populate("courses")
//       .populate("student");

//     console.log(submission);

//     return res
//       .status(200)
//       .json(
//         new ApiResponse(200, "Assigment For Instructor is fetched", submission),
//       );
//   },
// );

export const SubmittedAssignmentForInstructor = asyncHandler(
  async (req, res) => {
    const instructorId = req.user._id;

    // ONLY ACTIVE COURSES
    const courses = await Course.find({
      instructor: instructorId,
      isDeleted: false,
    });

    const courseIds = courses.map((course) => course._id);

    if (!courseIds.length) {
      return res.status(200).json(
        new ApiResponse(200, "No courses found", [])
      );
    }

    const submission = await AssignmentSubmission.find({
      courses: { $in: courseIds },
    })
      .populate({
        path: "student",
        match: { isActive: true },
      })
      .populate({
        path: "courses",
        match: { isDeleted: false },
      })
      .populate("assignment");

    // REMOVE INVALID DATA
    const filteredSubmission = submission.filter(
      (item) =>
        item.student &&
        item.courses &&
        item.assignment
    );

    return res.status(200).json(
      new ApiResponse(
        200,
        "Assignment fetched",
        filteredSubmission
      )
    );
  }
);
export const instructorFeedBack = asyncHandler(async (req, res) => {
  const submissionId = req.params.id;
  const { feedback, score } = req.body;

  const submission = await AssignmentSubmission.findById(submissionId);
  if (!submission) {
    throw new ApiError(401, "No submission found");
  }

  if (req.user.role !== "Instructor" && req.user.role !== "Admin") {
    throw new ApiError(403, "Only instructors and admins can review submissions");
  }

  const course = await Course.findById(submission.courses).select("instructor");
  const isOwner = req.user.role === "Instructor" && course?.instructor &&
    course.instructor.toString() === req.user._id.toString();
  if (req.user.role !== "Admin" && !isOwner) {
    throw new ApiError(403, "You can only review submissions for your own courses");
  }
  if (score !== undefined && (!Number.isFinite(Number(score)) || Number(score) < 0 || Number(score) > 100)) {
    throw new ApiError(400, "Score must be between 0 and 100");
  }

  submission.status = "Reviewed";

  if (feedback) {
    submission.instructorFeedBack = feedback;
  }

  if (score !== undefined) {
    submission.score = Number(score);
  }

  await submission.save();

  res
    .status(200)
    .json(new ApiResponse(200, "Instructor feedback has given", submission));
});
