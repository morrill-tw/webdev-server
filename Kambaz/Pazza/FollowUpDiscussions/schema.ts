import mongoose from "mongoose";

const schema = new mongoose.Schema(
  {
    _id: String,
    post: String,
    author: { type: String, ref: "UserModel" },
    content: String,
    audience: {
      type: String,
      enum: ["EVERYONE", "SELECTION"],
      default: "EVERYONE",
    },
    recipients: {
      type: [String],
      default: [],
    },
  },
  {
    collection: "follow_up_discussions",
    timestamps: { createdAt: "time_posted", updatedAt: false },
  },
);

export default schema;
