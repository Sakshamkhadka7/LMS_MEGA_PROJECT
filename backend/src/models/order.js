import mongoose from "mongoose";

const orderSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Student",
      required: true,
    },
    course: [
      {
        coursesId: {
          type: mongoose.Schema.Types.ObjectId,
          ref: "Course",
        },
        quantity: {
          type: Number, 
          default: 1,
        },
      },
    ],
    paymentMethod: {
      type: String,
      default: "esewa",
    },
    paymentStatus: {
      type: String,
      enum: ["PENDING", "COMPLETE", "CANCELLED"],
      default: "PENDING",
    },
    transactionUuid:{
      type:String,
      unique:true
    },
    subtotal: {
      type: Number,
      min: 0,
    },
    serviceCharge: {
      type: Number,
      min: 0,
    },
    totalAmount: {
      type: Number,
      min: 0,
    },
    providerReference: {
      type: String,
    },
  },
  {
    timestamps: true,
  },
);
const Order = new mongoose.model("Order", orderSchema);
export default Order;
