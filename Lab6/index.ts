import type { Express, Request, Response } from "express";
import mongoose from "mongoose";

const STATES = ["disconnected", "connected", "connecting", "disconnecting"];

export default function Lab6(app: Express) {
  const connectionStatus = (req: Request, res: Response) => {
    const state = mongoose.connection.readyState;
    res.json({
      state: STATES[state] ?? "unknown",
      readyState: state,
      database: mongoose.connection.name,
    });
  };
  app.get("/lab6/connection", connectionStatus);
}
