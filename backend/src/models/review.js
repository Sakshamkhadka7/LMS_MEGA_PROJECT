import mongoose from "mongoose";

const reviewSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Student",
      required: true,
    },
    course: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Course",
      required: true,
    },
    photo:{
     type:String
    },
    rating: {
      type: Number,
      min: 0,
      max: 10,
      required: true,
    },
    comment: {
      type: String,
    },
  },
  {
    timestamps: true,
  },
);

reviewSchema.index({ course: 1, createdAt: -1 });

const Review = mongoose.model("Review", reviewSchema);
export default Review;
