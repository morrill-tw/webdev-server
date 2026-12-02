import type { Express, Request, Response } from "express";
import mongoose from "mongoose";

const STATES = ["disconnected", "connected", "connecting", "disconnecting"];

export default function Lab6(app: Express) {
  const connectionStatus = (req: Request, res: Response) => {
    const state = STATES[mongoose.connection.readyState] ?? "unknown";
    res.json({
      mongo: state,
      database: mongoose.connection.name,
      note:
        state === "connected"
          ? "MongoDB connection is healthy"
          : `MongoDB connection is ${state}`,
    });
  };
  app.get("/lab6/connection", connectionStatus);
}
