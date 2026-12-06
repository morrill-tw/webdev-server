import { v4 as uuidv4 } from "uuid";
import model from "./model";
export default function PazzaPostsDao() {
  function findPostsForCourse(courseId) {
    return model.find({ course: courseId });
  }
  function findPostById(postId) {
    return model.findById(postId);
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
  return {
    findPostsForCourse,
    findPostById,
    createPost,
    updatePost,
    deletePost,
  };
}
