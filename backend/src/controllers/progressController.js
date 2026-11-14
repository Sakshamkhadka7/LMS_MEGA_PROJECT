import Assignment from "../models/assignment.js";
import AssignmentSubmission from "../models/assignmentSubmission.js";
import Course from "../models/course.js";
import Lecture from "../models/lecture.js";
import Student from "../models/student.js";
import VideoProgress from "../models/videoProgressSchema.js";
import ApiError from "../utils/apiError.js";
import ApiResponse from "../utils/apiSuccess.js";
import asyncHandler from "../utils/asyncHandler.js";
import mongoose from "mongoose";

export const getStudentProgress = asyncHandler(async (req, res) => {
  const { courseId } = req.params;
  const { studentId } = req.params;
  if (!mongoose.Types.ObjectId.isValid(courseId) || !mongoose.Types.ObjectId.isValid(studentId)) {
    throw new ApiError(400, "Invalid course or student ID");
  }
  const course = await Course.findById(courseId);
  if (!course) {
    throw new ApiError(404, "Course not found");
  }

  const student = await Student.findById(studentId);
  if (!student) {
    throw new ApiError(404, "Student not found");
  }

  const isAdmin = req.user.role === "Admin";
  const ownsCourse = req.user.role === "Instructor" && course.instructor &&
    course.instructor.toString() === req.user._id.toString();
  const isSelf = req.user.role === "Student" &&
    student._id.toString() === req.user._id.toString();
  if (!isAdmin && !ownsCourse && !isSelf) {
    throw new ApiError(403, "Not authorized to view this student progress");
  }

  if (!student.enrolledCourses.some((id) => id.toString() === courseId)) {
    throw new ApiError(403, "Student is not enrolled in courses");
  }

  const [assignments, submission] = await Promise.all([
    Assignment.find({ course: courseId }).select("title"),
    AssignmentSubmission.find({
    student: studentId,
    courses: courseId,
    }).select("assignment createdAt status score submittedFile"),
  ]);
  const submissionsByAssignment = new Map(
    submission.map((item) => [item.assignment.toString(), item]),
  );

  const progress = assignments.map((assign) => {
    const submitted = submissionsByAssignment.get(assign._id.toString());

    return {
      assignmentId: assign._id,
      title: assign.title,
      submitted: !!submitted,
      submittedAt: submitted?.createdAt || null,
      status: submitted?.status || "Not Submitted",
      score: submitted?.score ?? null,
      file: submitted?.submittedFile || null,
    };
  });

  return res.status(200).json(
    new ApiResponse(200, "student progress fetched", {
      student: {
        fullName: student.fullName,
        email: student.email,
      },
      course: {
        title: course.title,
      },
      progress,
    }),
  );
});


export const getStudentVideoProgress = asyncHandler(async (req, res) => {

  const { courseId, studentId } = req.params;

  if (!mongoose.Types.ObjectId.isValid(courseId) || !mongoose.Types.ObjectId.isValid(studentId)) {
    throw new ApiError(400, "Invalid course or student ID");
  }

  const course = await Course.findById(courseId);
  const student = await Student.findById(studentId).select("_id enrolledCourses");
  if (!course || !student) {
    throw new ApiError(404, "Course or student not found");
  }

  const isAdmin = req.user.role === "Admin";
  const ownsCourse = req.user.role === "Instructor" && course.instructor &&
    course.instructor.toString() === req.user._id.toString();
  const isSelf = req.user.role === "Student" &&
    student._id.toString() === req.user._id.toString();
  if (!isAdmin && !ownsCourse && !isSelf) {
    throw new ApiError(403, "Not authorized to view this student progress");
  }
  if (!student.enrolledCourses.some((id) => id.toString() === courseId)) {
    throw new ApiError(403, "Student is not enrolled in this course");
  }

  // get all lectures
  const lectures = await Lecture.find({
    course: courseId,
    isDeleted: false,
  });

  if (!lectures.length) {
    return res.status(200).json(
      new ApiResponse(200, "No lectures found", {
        totalLectures: 0,
        completedLectures: 0,
        progressPercentage: 0,
        completedLectureIds: [],
      })
    );
  }

  const totalLectures = lectures.length;

  // get student progress
  const progressRecords = await VideoProgress.find({
    student: studentId,
    course: courseId,
    isCompleted: true,
  });

  const completedLectureIds = progressRecords.map(
    (p) => p.lecture.toString()
  );

  const completedLectures = progressRecords.length;

  const progressPercentage = Math.round(
    (completedLectures / totalLectures) * 100
  );

  return res.status(200).json(
    new ApiResponse(200, "Student video progress fetched", {
      courseId,
      studentId,
      totalLectures,
      completedLectures,
      progressPercentage,
      completedLectureIds,
    })
  );
});

export const getMyProgress = asyncHandler(async (req, res) => {
  if (req.user.role !== "Student") {
    throw new ApiError(403, "Only students can view their progress");
  }
  const studentId = req.user._id;
  const { courseId } = req.params;
  if (!mongoose.Types.ObjectId.isValid(courseId)) {
    throw new ApiError(400, "Invalid course ID");
  }
  const course = await Course.findById(courseId);
  if (!course || course.isDeleted) {
    throw new ApiError(404, "Course not found");
  }

  const student = await Student.findById(studentId);
  if (!student) {
    throw new ApiError(404, "Student donot found");
  }

  if (!student.enrolledCourses.some((id) => id.toString() === courseId)) {
    throw new ApiError(403, "Student is not enrolled in this course");
  }

  const assignments = await Assignment.find({ course: courseId });
  const submission = await AssignmentSubmission.find({
    student: studentId,
    courses: courseId,
  });

  const progress = assignments.map((assign) => {
    const submitted = submission.find((sub) => {
      return sub.assignment.toString() === assign._id.toString();
    });
    return {
      assignmentTitle: assign.title,
      submitted: !!submitted,
      submittedAt: submitted?.createdAt || null,
      status: submitted?.status,
      feedback: submitted?.instructorFeedBack || null,
      score: submitted?.score ?? null,
    };
  });

  return res.status(200).json(
    new ApiResponse(
      200,
      "getMyProgess fetched successfully",
      progress,
    ),
  );
});


export const getMyProgressVideo = asyncHandler(async (req, res) => {
  if (req.user.role !== "Student") {
    throw new ApiError(403, "Only students can view their progress");
  }
  const studentId = req.user._id;
  const { courseId } = req.params;

  if (!courseId) {
    throw new ApiError(400, "Course ID is required");
  }
  if (!mongoose.Types.ObjectId.isValid(courseId)) {
    throw new ApiError(400, "Invalid course ID");
  }
  if (!req.user.enrolledCourses.some((id) => id.toString() === courseId)) {
    throw new ApiError(403, "Student is not enrolled in this course");
  }

  // 1. Get all lectures of this course
  const lectures = await Lecture.find({ course: courseId, isDeleted: false });

  if (!lectures.length) {
    return res.status(200).json(
      new ApiResponse(200, "No lectures found", {
        totalLectures: 0,
        completedLectures: 0,
        progressPercentage: 0,
        completedLectureIds: [],
      })
    );
  }

  const totalLectures = lectures.length;

  // 2. Get progress records of student for this course
  const progressRecords = await VideoProgress.find({
    student: studentId,
    course: courseId,
    isCompleted: true,
  });

  const completedLectureIds = progressRecords.map(
    (p) => p.lecture.toString()
  );

  const completedLectures = progressRecords.length;

  // 3. Calculate percentage
  const progressPercentage = Math.round(
    (completedLectures / totalLectures) * 100
  );

  // 4. Response
  return res.status(200).json(
    new ApiResponse(200, "Progress fetched successfully", {
      courseId,
      totalLectures,
      completedLectures,
      progressPercentage,
      completedLectureIds,
    })
  );
});

export const updateVideoProgress = asyncHandler(async (req, res) => {
  const studentId = req.user._id;
  const { courseId, lectureId, isCompleted } = req.body;

  if (req.user.role !== "Student") {
    throw new ApiError(403, "Only students can update their progress");
  }
  if (
    !mongoose.Types.ObjectId.isValid(courseId) ||
    !mongoose.Types.ObjectId.isValid(lectureId) ||
    typeof isCompleted !== "boolean"
  ) {
    throw new ApiError(400, "Invalid progress update");
  }
  if (!req.user.enrolledCourses.some((id) => id.toString() === courseId)) {
    throw new ApiError(403, "Student is not enrolled in this course");
  }
  const lecture = await Lecture.findOne({
    _id: lectureId,
    course: courseId,
    isDeleted: false,
  }).select("_id");
  if (!lecture) {
    throw new ApiError(404, "Lecture not found in this course");
  }

  const progress = await VideoProgress.findOneAndUpdate(
    {
      student: studentId,
      course: courseId,
      lecture: lectureId,
    },
    {
      $set: {
        isCompleted,
      },
    },
    { upsert: true, new: true }
  );

  return res.json({
    success: true,
    progress,
  });
});
