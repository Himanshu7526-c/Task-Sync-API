// models/Task.js
const mongoose = require("mongoose");
const { v4: uuidv4 } = require("uuid");

const taskSchema = new mongoose.Schema({
  id: { type: String, default: uuidv4 },  // UUID
  title: { type: String, required: true },
  description: { type: String },
  completed: { type: Boolean, default: false },
  created_at: { type: Date, default: Date.now },
  updated_at: { type: Date, default: Date.now },
  is_deleted: { type: Boolean, default: false },
  sync_status: { type: String, enum: ["pending", "synced", "error"], default: "pending" },
  server_id: { type: String, default: null },
  last_synced_at: { type: Date, default: null },
});

// Clean output for both JSON and Object
const clean = (doc, ret) => {
  ret.id = ret.id || ret._id; // ensure "id" exists
  delete ret._id;
  delete ret.__v;
  return ret;
};

taskSchema.set("toJSON", { transform: clean });
taskSchema.set("toObject", { transform: clean });

module.exports = mongoose.model("Task", taskSchema);
