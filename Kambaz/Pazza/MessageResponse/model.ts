import mongoose from "mongoose";
import schema from "./schema";
const model = mongoose.model("PazzaMessageResponseModel", schema);
export default model;
