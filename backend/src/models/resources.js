import mongoose from "mongoose";

const resourcesSchema = new mongoose.Schema(
  {
    courses: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Course",
    },
    title: {
      type: String,
      required: true,
    },
    fileUrl: {
      type: String,
    },
    link: {
      type: String,
    },
    uploadedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Student",
    },
  },
  {
    timestamps: true,
  },
);

const Resources=mongoose.model("Resources",resourcesSchema);
export default Resources;
