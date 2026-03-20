const mongoose = require("mongoose");

const salamiWishSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
      trim: true,
      maxlength: 40,
    },
    amount: {
      type: Number,
      min: 0,
      default: 0,
    },
    message: {
      type: String,
      required: true,
      trim: true,
      maxlength: 200,
    },
    paymentMethod: {
      type: String,
      enum: ["bKash", "Nagad", "Bank", "Unknown"],
      default: "Unknown",
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model("SalamiWish", salamiWishSchema);
