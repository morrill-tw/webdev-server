import EnrollmentsDao from "../../Enrollments/dao";
import PazzaFolderAssignmentsDao from "../FolderAssignments/dao";
import PazzaMessageResponsesDao from "../MessageResponse/dao";
import PazzaPostsDao from "./dao";

const STAFF_ROLES = ["FACULTY", "ADMIN", "TA"];

export type PazzaStatistics = {
  unread_posts: number;
  unanswered_posts: number;
  total_posts: number;
  instructor_responses: number;
  student_responses: number;
  students_enrolled: number;
};

export default function PazzaPostRoutes(app) {
  const dao = PazzaPostsDao();
  const folderAssignmentsDao = PazzaFolderAssignmentsDao();
  const responsesDao = PazzaMessageResponsesDao();
  const enrollmentsDao = EnrollmentsDao();

  const requireUser = (req, res) => {
    const currentUser = req.session["currentUser"];
    if (!currentUser) {
      res.sendStatus(401);
      return null;
    }
    return currentUser;
  };

  const isStaff = (user) => STAFF_ROLES.includes(user.role);

  const canView = (post, user) =>
    post.audience !== "SELECTION" ||
    isStaff(user) ||
    post.author === user._id ||
    (post.recipients ?? []).includes(user._id);

  const findPostsForCourse = async (req, res) => {
    const currentUser = requireUser(req, res);
    if (!currentUser) return;
    const { title } = req.query;
    const posts = title
      ? await dao.findPostsForCourseByPartialTitle(req.params.courseId, title)
      : await dao.findPostsForCourse(req.params.courseId);
    res.json(posts.filter((post) => canView(post, currentUser)));
  };

  const findPostsForFolder = async (req, res) => {
    const currentUser = requireUser(req, res);
    if (!currentUser) return;
    const { title } = req.query;
    const posts: any[] = title
      ? await dao.findPostsForFolderByPartialTitle(req.params.folderId, title)
      : await folderAssignmentsDao.findPostsForFolder(req.params.folderId);
    res.json(posts.filter((post) => post && canView(post, currentUser)));
  };

  const findPostById = async (req, res) => {
    const currentUser = requireUser(req, res);
    if (!currentUser) return;
    const post = await dao.findPostById(req.params.postId);
    if (!post || !canView(post, currentUser)) {
      res.sendStatus(404);
      return;
    }
    res.json(post);
  };

  const viewPost = async (req, res) => {
    const currentUser = requireUser(req, res);
    if (!currentUser) return;
    const post = await dao.findPostById(req.params.postId);
    if (!post || !canView(post, currentUser)) {
      res.sendStatus(404);
      return;
    }
    res.json(await dao.addViewer(req.params.postId, currentUser._id));
  };

  const createPostForCourse = async (req, res) => {
    const currentUser = requireUser(req, res);
    if (!currentUser) return;
    const post = {
      ...req.body,
      course: req.params.courseId,
      author: currentUser._id,
      viewedBy: [],
    };
    const created = await dao.createPost(post);
    res.json(created);
  };

  const updatePost = async (req, res) => {
    const currentUser = requireUser(req, res);
    if (!currentUser) return;
    const post = await dao.findPostById(req.params.postId);
    if (!post) {
      res.sendStatus(404);
      return;
    }
    if (post.author !== currentUser._id && !isStaff(currentUser)) {
      res.sendStatus(403);
      return;
    }
    const { author, course, viewedBy, _id, ...updates } = req.body; // can't edit these fields
    const status = await dao.updatePost(req.params.postId, updates);
    res.send(status);
  };

  const deletePost = async (req, res) => {
    const currentUser = requireUser(req, res);
    if (!currentUser) return;
    const post = await dao.findPostById(req.params.postId);
    if (!post) {
      res.sendStatus(404);
      return;
    }
    if (post.author !== currentUser._id && !isStaff(currentUser)) {
      res.sendStatus(403);
      return;
    }
    await folderAssignmentsDao.unassignPostFromAllFolders(req.params.postId);
    await responsesDao.deleteResponsesForPost(req.params.postId);
    const status = await dao.deletePost(req.params.postId);
    res.send(status);
  };

  const findResponsesForPost = async (req, res) => {
    const currentUser = requireUser(req, res);
    if (!currentUser) return;
    const post = await dao.findPostById(req.params.postId);
    if (!post || !canView(post, currentUser)) {
      res.sendStatus(404);
      return;
    }
    const responses = await responsesDao.findResponsesForPost(
      req.params.postId,
    );
    res.json(responses);
  };

  const createResponseForPost = async (req, res) => {
    const currentUser = requireUser(req, res);
    if (!currentUser) return;
    const post = await dao.findPostById(req.params.postId);
    if (!post || !canView(post, currentUser)) {
      res.sendStatus(404);
      return;
    }
    if (
      req.body.response_type === "INSTRUCTOR_ANSWER" &&
      !isStaff(currentUser)
    ) {
      res.sendStatus(403);
      return;
    }
    const response = {
      ...req.body,
      post: req.params.postId,
      parentMessage: req.body.parentMessage ?? req.params.postId,
      author: currentUser._id,
    };
    const created = await responsesDao.createResponse(response);
    res.json(created);
  };

  const updateResponse = async (req, res) => {
    const currentUser = requireUser(req, res);
    if (!currentUser) return;
    const response = await responsesDao.findResponseById(req.params.responseId);
    const post = response && (await dao.findPostById(response.post));
    if (!response || !post || !canView(post, currentUser)) {
      res.sendStatus(404);
      return;
    }
    if (response.author !== currentUser._id && !isStaff(currentUser)) {
      res.sendStatus(403);
      return;
    }
    const {
      author,
      post: _post,
      parentMessage,
      response_type,
      _id,
      ...updates
    } = req.body;
    const status = await responsesDao.updateResponse(
      req.params.responseId,
      updates,
    );
    res.send(status);
  };

  const deleteResponse = async (req, res) => {
    const currentUser = requireUser(req, res);
    if (!currentUser) return;
    const response = await responsesDao.findResponseById(req.params.responseId);
    const post = response && (await dao.findPostById(response.post));
    if (!response || !post || !canView(post, currentUser)) {
      res.sendStatus(404);
      return;
    }
    if (response.author !== currentUser._id && !isStaff(currentUser)) {
      res.sendStatus(403);
      return;
    }
    const status = await responsesDao.deleteResponseThread(
      req.params.responseId,
    );
    res.send(status);
  };

  const findStatisticsForCourse = async (req, res) => {
    const currentUser = requireUser(req, res);
    if (!currentUser) return;
    const { courseId } = req.params;

    const posts: any[] = (await dao.findPostsForCourse(courseId)).filter(
      (post) => canView(post, currentUser),
    );
    const postIds = new Set(posts.map((p) => p._id));
    const responses: any[] = (
      await responsesDao.findResponsesForCourse(courseId)
    ).filter((r) => postIds.has(r.post));

    const isAnswer = (r) =>
      r.response_type === "STUDENT_ANSWER" ||
      r.response_type === "INSTRUCTOR_ANSWER";
    const answeredPostIds = new Set(
      responses.filter(isAnswer).map((r) => r.post),
    );

    const users: any[] = await enrollmentsDao.findUsersForCourse(courseId);

    const stats: PazzaStatistics = {
      unread_posts: posts.filter((p) => !p.viewedBy.includes(currentUser._id))
        .length,
      unanswered_posts: posts.filter((p) => !answeredPostIds.has(p._id)).length,
      total_posts: posts.length,
      instructor_responses: responses.filter(
        (r) => r.response_type === "INSTRUCTOR_ANSWER",
      ).length,
      student_responses: responses.filter(
        (r) => r.response_type === "STUDENT_ANSWER",
      ).length,
      students_enrolled: users.filter((u) => u.role === "STUDENT").length,
    };
    res.json(stats);
  };

  app.get("/api/courses/:courseId/pazza/statistics", findStatisticsForCourse);
  app.get("/api/courses/:courseId/posts", findPostsForCourse);
  app.post("/api/courses/:courseId/posts", createPostForCourse);
  app.get("/api/folders/:folderId/posts", findPostsForFolder);
  app.get("/api/posts/:postId", findPostById);
  app.post("/api/posts/:postId/views", viewPost);
  app.put("/api/posts/:postId", updatePost);
  app.delete("/api/posts/:postId", deletePost);
  app.get("/api/posts/:postId/responses", findResponsesForPost);
  app.post("/api/posts/:postId/responses", createResponseForPost);
  app.put("/api/responses/:responseId", updateResponse);
  app.delete("/api/responses/:responseId", deleteResponse);
}
