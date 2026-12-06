import mongoose from "mongoose";
const schema = new mongoose.Schema(
  {
    _id: String,
    summary: String,
    details: String,
    author: { type: String, ref: "CourseModel" },
    course: String,
    folders: [], // List of folder ids (strings), must have at least one
    views: Number,
    time_posted: String,
    post_type: {
      type: String,
      enum: ["QUESTION", "NOTE"],
      default: "QUESTION",
    },
    audience: {
      type: String,
      enum: ["EVERYONE", "SELECTION"],
      default: "EVERYONE",
    },
    recipients: [String], // List of user ids (strings) to use if audience type is SELECTION
  },
  {
    collection: "modules",
    timestamps: { createdAt: "time_posted", updatedAt: false },
  },
);
export default schema;
