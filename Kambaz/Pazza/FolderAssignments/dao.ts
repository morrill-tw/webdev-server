import model from "./model";

export default function PazzaFolderAssignmentsDao() {
  async function findPostsForFolder(folderId) {
    const assignments = await model.find({ folder: folderId }).populate("post");
    return assignments.map((assignment) => assignment.post);
  }
  function unassignAllPostsFromFolder(folderId) {
    return model.deleteMany({ folder: folderId });
  }
  function unassignPostFromAllFolders(postId) {
    return model.deleteMany({ post: postId });
  }
  function assignPostToFolder(postId, folderId) {
    return model.create({
      post: postId,
      folder: folderId,
      _id: `${postId}-${folderId}`,
    });
  }
  function unassignPostFromFolder(post, folder) {
    return model.deleteOne({ post, folder });
  }
  async function findFoldersForPost(postId) {
    const assignments = await model.find({ post: postId }).populate("folder");
    return assignments.map((assignment) => assignment.folder);
  }
  return {
    findPostsForFolder,
    unassignAllPostsFromFolder,
    unassignPostFromAllFolders,
    assignPostToFolder,
    unassignPostFromFolder,
    findFoldersForPost,
  };
}
