const mongoose = require("mongoose");

const resumeSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    fileName: {
      type: String,
      required: true,
      trim: true,
    },
    text: {
      type: String,
      required: true,
    },
  },
  {
    timestamps: true, // creates createdAt and updatedAt
  }
);

const Resume = mongoose.model("Resume", resumeSchema);
module.exports = Resume;