import PazzaFolderAssignmentsDao from "../FolderAssignments/dao";
import PazzaFoldersDao from "./dao";

const STAFF_ROLES = ["FACULTY", "ADMIN", "TA"];

export default function PazzaFolderRoutes(app) {
  const dao = PazzaFoldersDao();
  const folderAssignmentsDao = PazzaFolderAssignmentsDao();

  const requireUser = (req, res) => {
    const currentUser = req.session["currentUser"];
    if (!currentUser) {
      res.sendStatus(401);
      return null;
    }
    return currentUser;
  };

  const requireStaff = (req, res) => {
    const currentUser = requireUser(req, res);
    if (!currentUser) return null;
    if (!STAFF_ROLES.includes(currentUser.role)) {
      res.sendStatus(403);
      return null;
    }
    return currentUser;
  };

  const findFoldersForCourse = async (req, res) => {
    const folders = await dao.findFoldersForCourse(req.params.courseId);
    res.send(folders);
  };
  const createFolder = async (req, res) => {
    if (!requireStaff(req, res)) return;
    const newFolder = await dao.createFolder(req.body);
    res.json(newFolder);
  };
  const assignPostToFolder = async (req, res) => {
    if (!requireUser(req, res)) return;
    try {
      const status = await folderAssignmentsDao.assignPostToFolder(
        req.params.postId,
        req.params.folderId,
      );
      res.send(status);
    } catch (error) {
      // don't allow duplicates
      if (error?.code === 11000) {
        res.sendStatus(409);
        return;
      }
      throw error;
    }
  };
  const unassignPostFromFolder = async (req, res) => {
    if (!requireUser(req, res)) return;
    const status = await folderAssignmentsDao.unassignPostFromFolder(
      req.params.postId,
      req.params.folderId,
    );
    res.send(status);
  };
  const deleteFolder = async (req, res) => {
    if (!requireStaff(req, res)) return;
    await folderAssignmentsDao.unassignAllPostsFromFolder(req.params.folderId);
    const status = await dao.deleteFolder(req.params.folderId);
    res.send(status);
  };
  const updateFolder = async (req, res) => {
    if (!requireStaff(req, res)) return;
    const folderUpdates = req.body;
    const status = await dao.updateFolder(req.params.folderId, folderUpdates);
    res.send(status);
  };
  const findFolderById = async (req, res) => {
    const folder = await dao.findFolderById(req.params.folderId);
    if (!folder) {
      res.sendStatus(404);
      return;
    }
    res.json(folder);
  };
  const findFoldersForPost = async (req, res) => {
    if (!requireUser(req, res)) return;
    const folders = await folderAssignmentsDao.findFoldersForPost(
      req.params.postId,
    );
    res.json(folders.filter(Boolean));
  };
  app.get("/api/courses/:courseId/folders", findFoldersForCourse);
  app.get("/api/posts/:postId/folders", findFoldersForPost);
  app.get("/api/folders/:folderId", findFolderById);
  app.put("/api/folders/:folderId", updateFolder);
  app.delete("/api/folders/:folderId", deleteFolder);
  app.post("/api/folders", createFolder);
  app.post("/api/posts/:postId/folders/:folderId", assignPostToFolder);
  app.delete("/api/posts/:postId/folders/:folderId", unassignPostFromFolder);
}
