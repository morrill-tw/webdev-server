import type { Express, Request, Response } from "express";
import mongoose from "mongoose";
import { v4 as uuidv4 } from "uuid";

const todoSchema = new mongoose.Schema(
  {
    _id: String,
    title: { type: String, required: true },
    completed: { type: Boolean, default: false },
  },
  { collection: "lab6todos" },
);
const TodoModel =
  mongoose.models.Lab6TodoModel ?? mongoose.model("Lab6TodoModel", todoSchema);

export default function Lab6Todos(app: Express) {
  const findTodos = async (req: Request, res: Response) => {
    const { completed } = req.query;
    const filter = completed === undefined ? {} : { completed: completed === "true" };
    res.json(await TodoModel.find(filter));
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
      completed: Boolean(req.body?.completed),
    });
    res.json(todo);
  };
  const updateTodo = async (req: Request, res: Response) => {
    const todo = await TodoModel.findByIdAndUpdate(
      req.params.id,
      { $set: { completed: Boolean(req.body?.completed) } },
      { new: true },
    );
    if (!todo) {
      res.status(404).json({ message: "todo not found" });
      return;
    }
    res.json(todo);
  };
  app.get("/lab6/todos", findTodos);
  app.post("/lab6/todos", createTodo);
  app.put("/lab6/todos/:id", updateTodo);
}
