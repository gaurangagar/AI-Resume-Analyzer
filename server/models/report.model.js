const mongoose = require("mongoose");

const reportSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    resumeId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Resume",
      required: true,
    },
    jobDescription: {
      type: String,
      required: true,
    },
    report: {
      score: {
        type: Number,
        required: true,
      },
      matchedSkills: [
        {
          type: String,
        },
      ],
      missingSkills: [
        {
          type: String,
        },
      ],
      interviewQuestions: [
        {
          question: {
            type: String,
            required: true,
          },
          type: {
            type: String, // e.g. Technical, Behavioral, HR
            required: true,
          },
        },
      ],
      feedback: {
        type: String,
        required: true,
      },
    },
  },
  {
    timestamps: true, // Adds createdAt and updatedAt
  }
);

module.exports = mongoose.model("Report", reportSchema);