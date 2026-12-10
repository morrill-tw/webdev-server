import mongoose from "mongoose";
const schema = new mongoose.Schema(
  {
    _id: String,
    summary: String,
    details: String,
    author: { type: String, ref: "UserModel" },
    course: { type: String, ref: "CourseModel" },
    viewedBy: [String], // List of user ids that have viewed the post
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
    collection: "pazza_posts",
    timestamps: { createdAt: "time_posted", updatedAt: false },
  },
);
export default schema;
