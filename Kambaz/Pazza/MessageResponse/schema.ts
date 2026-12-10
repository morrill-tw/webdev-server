import mongoose from "mongoose";

const schema = new mongoose.Schema(
  {
    _id: String,
    content: String,
    post: { type: String, ref: "PazzaPostModel" }, // The post whose thread this response belongs to
    parentMessage: String, // Could reference another message response or a post if this is a follow up discussion
    author: { type: String, ref: "UserModel" },
    response_type: {
      type: String,
      enum: [
        "STUDENT_ANSWER",
        "INSTRUCTOR_ANSWER",
        "FOLLOW_UP",
        "FOLLOW_UP_REPLY",
      ],
    },
    isResolved: Boolean, // Only relevant for FOLLOW_UP messages
  },
  {
    collection: "pazza_responses",
    timestamps: { createdAt: "time_posted", updatedAt: false },
  },
);
export default schema;
