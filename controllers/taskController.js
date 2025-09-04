// controllers/taskController.js

const SyncQueue = require("../models/SyncQueue");
const Task = require("../models/Task");

// helper to build error response
const errorResponse = (res, status, message, req) => {
  return res.status(status).json({
    error: message,
    timestamp: new Date().toISOString(),
    path: req.originalUrl,
  });
};

// Get all tasks
module.exports.getTasks = async (req, res) => {
  try {
    const tasks = await Task.find({ is_deleted: false });
    res.status(200).json(tasks);
  } catch (err) {
    return errorResponse(res, 500, "Internal Server Error", req);
  }
};

// Get single task

module.exports. getTask = async (req, res) => {
  try {
    const task = await Task.findOne({ id: req.params.id, is_deleted: false });
    if (!task) return errorResponse(res, 404, "Task not found", req);

    res.status(200).json(task);
  } catch (err) {
    return errorResponse(res, 500, "Internal Server Error", req);
  }
};

// Create task
module.exports.createTask = async (req, res) => {
  try {
    const { title, description } = req.body;
    if (!title) return errorResponse(res, 400, "Title is required", req);

    const task = await Task.create({ title, description });

    // log in sync queue
    await SyncQueue.create({
      task_id: task.id,
      operation: "create",
      data: task.toObject(),
    });

    res.status(201).json(task);
  } catch (err) {
    return errorResponse(res, 500, "Internal Server Error", req);
  }
};

// Update task
module.exports.updateTask = async (req, res) => {
  try {
    const task = await Task.findOne({ id: req.params.id, is_deleted: false });
    if (!task) return errorResponse(res, 404, "Task not found", req);

    if (req.body.title) task.title = req.body.title;
    if (req.body.description) task.description = req.body.description;
    if (req.body.completed !== undefined) task.completed = req.body.completed;

    task.updated_at = new Date();
    task.sync_status = "pending";
    await task.save();

    await SyncQueue.create({
      task_id: task.id,
      operation: "update",
      data: task.toObject(),
    });

    res.status(200).json(task);
  } catch (err) {
    return errorResponse(res, 500, "Internal Server Error", req);
  }
};

// Delete task (soft delete)
module.exports.deleteTask = async (req, res) => {
  try {
    const task = await Task.findOne({ id: req.params.id });
    if (!task) return errorResponse(res, 404, "Task not found", req);

    task.is_deleted = true;
    task.sync_status = "pending";
    task.updated_at = new Date();
    await task.save();

    await SyncQueue.create({
      task_id: task.id,
      operation: "delete",
      data: task.toObject(),
    });

    res.status(204).send();
  } catch (err) {
    return errorResponse(res, 500, "Internal Server Error", req);
  }
};
