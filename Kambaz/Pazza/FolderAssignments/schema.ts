import mongoose from "mongoose";

const schema = new mongoose.Schema(
  {
    _id: String,
    folder: { type: String, ref: "PazzaFolderModel" },
    post: { type: String, ref: "PazzaPostModel" },
  },
  { collection: "pazza_folder_assignments" },
);

export default schema;
