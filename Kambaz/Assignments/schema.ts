import mongoose from "mongoose";
const schema = new mongoose.Schema(
  {
    _id: String,
    title: String,
    course: String,
    description: String,
    points: Number,
    Due: String,
    Available: String,
    AvailableUntil: String,
  },
  { collection: "assignments" },
);
export default schema;
