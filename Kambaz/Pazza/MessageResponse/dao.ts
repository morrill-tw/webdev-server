import { v4 as uuidv4 } from "uuid";
import model from "./model";
import postsModel from "../Posts/model";
export default function PazzaMessageResponsesDao() {
  function findResponsesForPost(postId) {
    return model.find({ post: postId });
  }
  function findResponseById(responseId) {
    return model.findById(responseId);
  }
  async function findResponsesForCourse(courseId) {
    const posts = await postsModel.find({ course: courseId }, { _id: 1 });
    return model.find({ post: { $in: posts.map((post) => post._id) } });
  }
  async function deleteResponseThread(responseId) {
    const replies = await model.find({ parentMessage: responseId });
    for (const reply of replies) {
      await deleteResponseThread(reply._id);
    }
    return model.deleteOne({ _id: responseId });
  }
  function createResponse(response) {
    const newResponse = { ...response, _id: uuidv4() };
    return model.create(newResponse);
  }
  function updateResponse(responseId, responseUpdates) {
    return model.updateOne({ _id: responseId }, { $set: responseUpdates });
  }
  function deleteResponse(responseId) {
    return model.deleteOne({ _id: responseId });
  }
  function deleteResponsesForPost(postId) {
    return model.deleteMany({ post: postId });
  }
  return {
    deleteResponsesForPost,
    findResponsesForPost,
    findResponsesForCourse,
    findResponseById,
    deleteResponseThread,
    createResponse,
    updateResponse,
    deleteResponse,
  };
}
