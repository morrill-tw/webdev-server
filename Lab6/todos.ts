import type { Express, Request, Response } from "express";
import mongoose from "mongoose";
import { v4 as uuidv4 } from "uuid";

const todoSchema = new mongoose.Schema(
  {
    _id: String,
    title: { type: String, required: true },
    description: { type: String, default: "" },
    completed: { type: Boolean, default: false },
  },
  { collection: "lab6todos", toJSON: { virtuals: true } },
);
const TodoModel = mongoose.model("Lab6TodoModel", todoSchema);

export default function Lab6Todos(app: Express) {
  const findTodos = async (req: Request, res: Response) => {
    const { completed } = req.query;
    const filter: Record<string, boolean> = {};
    if (completed !== undefined) filter.completed = completed === "true";
    res.json(await TodoModel.find(filter));
  };
  const findTodoById = async (req: Request, res: Response) => {
    const todo = await TodoModel.findById(String(req.params.id));
    if (!todo) {
      res.status(404).json({ message: "todo not found" });
      return;
    }
    res.json(todo);
  };
  const createTodo = async (req: Request, res: Response) => {
    const title = String(req.body?.title ?? "").trim();
    if (!title) {
      res.status(400).json({ message: "title is required" });
      return;
    }
    const todo = await TodoModel.create({
      _id: uuidv4(),
      title,
      description: req.body?.description ?? "",
      completed: Boolean(req.body?.completed),
    });
    res.json(todo);
  };
  const updateTodo = async (req: Request, res: Response) => {
    const updates: Record<string, unknown> = {};
    if (req.body?.title !== undefined) updates.title = String(req.body.title);
    if (req.body?.description !== undefined) {
      updates.description = String(req.body.description);
    }
    if (req.body?.completed !== undefined) {
      updates.completed = Boolean(req.body.completed);
    }
    const todo = await TodoModel.findByIdAndUpdate(
      String(req.params.id),
      { $set: updates },
      { new: true },
    );
    if (!todo) {
      res.status(404).json({ message: "todo not found" });
      return;
    }
    res.json(todo);
  };
  const deleteTodo = async (req: Request, res: Response) => {
    const todo = await TodoModel.findByIdAndDelete(String(req.params.id));
    if (!todo) {
      res.status(404).json({ message: "todo not found" });
      return;
    }
    res.json({ deleted: true, id: String(req.params.id) });
  };
  app.get("/lab6/todos", findTodos);
  app.get("/lab6/todos/:id", findTodoById);
  app.post("/lab6/todos", createTodo);
  app.put("/lab6/todos/:id", updateTodo);
  app.delete("/lab6/todos/:id", deleteTodo);
}
