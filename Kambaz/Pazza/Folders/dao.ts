import { v4 as uuidv4 } from "uuid";
import model from "./model";
export default function PazzaFoldersDao() {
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
    findFoldersForCourse,
    findFolderById,
    createFolder,
    updateFolder,
    deleteFolder,
  };
}
