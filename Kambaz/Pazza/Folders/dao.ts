import { v4 as uuidv4 } from "uuid";
import model from "./model";
const DEFAULT_FOLDER_NAMES = [
  "hw1",
  "hw2",
  "hw3",
  "project",
  "exam",
  "logistics",
  "other",
  "office_hours",
];

export default function PazzaFoldersDao() {
  // Regular folders once created, so staff can rename or delete them freely
  function createDefaultFoldersForCourse(courseId) {
    return model.insertMany(
      DEFAULT_FOLDER_NAMES.map((name) => ({
        _id: uuidv4(),
        name,
        course: courseId,
      })),
    );
  }
  function findFoldersForCourse(courseId) {
    return model.find({ course: courseId });
  }
  function findFolderById(folderId) {
    return model.findById(folderId);
  }
  function createFolder(folder) {
    const newFolder = { ...folder, _id: uuidv4() };
    return model.create(newFolder);
  }
  function updateFolder(folderId, folderUpdates) {
    return model.updateOne({ _id: folderId }, { $set: folderUpdates });
  }
  function deleteFolder(folderId) {
    return model.deleteOne({ _id: folderId });
  }
  return {
    createDefaultFoldersForCourse,
    findFoldersForCourse,
    findFolderById,
    createFolder,
    updateFolder,
    deleteFolder,
  };
}
