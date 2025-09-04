// controllers/batchController.js
const Task = require("../models/Task");
const SyncQueue = require("../models/SyncQueue");

// Helper to send error response
const errorResponse = (res, status, message, req) => {
  return res.status(status).json({
    error: message,
    timestamp: new Date().toISOString(),
    path: req.originalUrl,
  });
};

const processBatch = async (req, res) => {
  try {
    const items = req.body.items || [];
    const processed_items = [];

    for (let item of items) {
      try {
        // Find existing task
        let task = await Task.findOne({ id: item.task_id });

        if (!task) {
          // If create operation, create the task
          if (item.operation === "create") {
            task = await Task.create({
              id: item.task_id,
              title: item.data.title,
              description: item.data.description,
              completed: false,
              created_at: item.created_at || new Date(),
              updated_at: item.created_at || new Date(),
              sync_status: "synced",
              server_id: "srv_" + item.task_id,
            });
          } else {
            throw new Error("Task not found");
          }
        } else {
          // For update/delete operations
          if (item.operation === "update") {
            // Last-write-wins conflict resolution
            if (new Date(item.data.updated_at) < new Date(task.updated_at)) {
              // conflict: server version is newer
              task.sync_status = "synced";
            } else {
              task.title = item.data.title || task.title;
              task.description = item.data.description || task.description;
              if (item.data.completed !== undefined) task.completed = item.data.completed;
              task.updated_at = item.data.updated_at ? new Date(item.data.updated_at) : new Date();
              task.sync_status = "synced";
            }
          } else if (item.operation === "delete") {
            task.is_deleted = true;
            task.sync_status = "synced";
          }

          task.server_id = task.server_id || "srv_" + task.id;
          task.last_synced_at = new Date();
          await task.save();
        }

        processed_items.push({
          client_id: item.task_id,
          server_id: task.server_id,
          status: "success",
          resolved_data: {
            id: task.server_id,
            title: task.title,
            description: task.description,
            completed: task.completed,
            created_at: task.created_at,
            updated_at: task.updated_at,
          },
        });
      } catch (err) {
        processed_items.push({
          client_id: item.task_id,
          server_id: null,
          status: "failed",
          error: err.message,
        });
      }
    }

    res.status(200).json({ processed_items });
  } catch (err) {
    return errorResponse(res, 500, "Internal Server Error", req);
  }
};

module.exports = { processBatch };
