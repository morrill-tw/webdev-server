import mongoose from "mongoose";

const schema = new mongoose.Schema(
  {
    folder: { type: String, ref: "FolderModel" },
    post: { type: String, ref: "PazzaPostModel" },
  },
  { collection: "pazza_folder_assignments" },
);

export default schema;
