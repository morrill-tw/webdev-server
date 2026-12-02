import type { Express, Response } from "express";
import mongoose from "mongoose";
import Lab6Todos from "./todos";

const STATES = ["disconnected", "connected", "connecting", "disconnecting"];

export default function Lab6(app: Express) {
  const connectionStatus = (_req: unknown, res: Response) => {
    const state = STATES[mongoose.connection.readyState] ?? "unknown";
    const connectionStringSet = Boolean(process.env.DATABASE_CONNECTION_STRING);
    const notes = [
      `Mongoose is ${state}`,
      connectionStringSet
        ? "DATABASE_CONNECTION_STRING is set"
        : "DATABASE_CONNECTION_STRING is NOT set (using local fallback)",
    ];
    res.json({
      mongo: mongoose.connection.readyState === 1,
      database: mongoose.connection.name,
      connectionStringSet,
      note: notes.join("; "),
    });
  };
  app.get("/lab6/status", connectionStatus);
  Lab6Todos(app);
}
