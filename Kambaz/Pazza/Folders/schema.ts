import mongoose from "mongoose";

const schema = new mongoose.Schema(
  {
    _id: String,
    name: String,
    course: String,
  },
  { collection: "piazza_folders" },
);

export default schema;
