// models/SyncQueue.js
const mongoose = require("mongoose");
const { v4: uuidv4 } = require("uuid");

const syncQueueSchema = new mongoose.Schema({
  id: { type: String, default: uuidv4 }, // use UUID instead of Mongo _id
  task_id: { type: String, required: true },
  operation: { type: String, enum: ["create", "update", "delete"], required: true },
  data: { type: Object, required: true },
  retry_count: { type: Number, default: 0 },
  created_at: { type: Date, default: Date.now },
});

// clean output (hide _id, __v)
const clean = (doc, ret) => {
  delete ret._id;
  delete ret.__v;
  return ret;
};

syncQueueSchema.set("toJSON", { transform: clean });
syncQueueSchema.set("toObject", { transform: clean });

module.exports = mongoose.model("SyncQueue", syncQueueSchema);
