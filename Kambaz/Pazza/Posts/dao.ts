import { v4 as uuidv4 } from "uuid";
import model from "./model";
import assignmentsModel from "../FolderAssignments/model";
export default function PazzaPostsDao() {
  function findPostsForCourse(courseId) {
    return model.find({ course: courseId });
  }
  function findPostById(postId) {
    return model.findById(postId);
  }
  function findPostsForCourseByPartialTitle(courseId, partialTitle) {
    return model.find({
      course: courseId,
      summary: { $regex: new RegExp(partialTitle, "i") },
    });
  }
  async function findPostsForFolderByPartialTitle(folderId, partialTitle) {
    const assignments = await assignmentsModel.find({ folder: folderId });
    return model.find({
      _id: { $in: assignments.map((assignment) => assignment.post) },
      summary: { $regex: new RegExp(partialTitle, "i") },
    });
  }
  function createPost(post) {
    const newPost = { ...post, _id: uuidv4() };
    return model.create(newPost);
  }
  function updatePost(postId, postUpdates) {
    return model.updateOne({ _id: postId }, { $set: postUpdates });
  }
  function deletePost(postId) {
    return model.deleteOne({ _id: postId });
  }
  function addViewer(postId, userId) {
    return model.findByIdAndUpdate(
      postId,
      { $addToSet: { viewedBy: userId } },
      { new: true },
    );
  }
  return {
    addViewer,
    findPostsForCourse,
    findPostsForCourseByPartialTitle,
    findPostsForFolderByPartialTitle,
    findPostById,
    createPost,
    updatePost,
    deletePost,
  };
}
