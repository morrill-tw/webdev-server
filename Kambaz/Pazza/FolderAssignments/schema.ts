import mongoose from "mongoose";

const FolderAssignmentSchema = new mongoose.Schema(
  {
    folder: { type: String, ref: "FolderModel" },
    post: { type: String, ref: "PiazzaPostModel" },
  },
  { collection: "folder_assignments" },
);

FolderAssignmentSchema.index({ folder: 1, post: 1 }, { unique: true });

export default FolderAssignmentSchema;
