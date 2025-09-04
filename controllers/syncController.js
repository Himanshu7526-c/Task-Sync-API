
const Task=require("../models/Task");
const SyncQueue=require("../models/SyncQueue");

// Helper to build error response
const errorResponse = (res, status, message, req) => {
  return res.status(status).json({
    error: message,
    timestamp: new Date().toISOString(),
    path: req.originalUrl,
  });
};

// Trigger sync
module.exports.triggerSync = async (req, res) => {
  try {
    const items = req.body.items || []; // Read items from request body
    let success = 0,
      failed = 0,
      errors = [];

    for (let item of items) {
      try {
        const task = await Task.findOne({ id: item.task_id });
        if (!task) throw new Error("Task not found");

        // Last-write-wins conflict check
        if (new Date(item.data.updated_at) < new Date(task.updated_at)) {
          // Local change is older than server -> conflict
          failed++;
          errors.push({
            task_id: task.id,
            operation: item.operation,
            error: "Conflict resolved using last-write-wins",
            timestamp: new Date().toISOString(),
          });
          continue; // Skip this item
        }

        // No conflict, proceed to sync
        task.title = item.data.title || task.title;
        task.description = item.data.description || task.description;
        if (item.data.completed !== undefined) task.completed = item.data.completed;

        task.sync_status = "synced";
        task.server_id = "srv_" + task.id;
        task.last_synced_at = new Date();

        await task.save();
        success++;
      } catch (err) {
        failed++;
        errors.push({
          task_id: item.task_id,
          operation: item.operation,
          error: err.message,
          timestamp: new Date().toISOString(),
        });
      }
    }

    res.status(200).json({
      success: true,
      synced_items: success,
      failed_items: failed,
      errors,
    });
  } catch (err) {
    return errorResponse(res, 500, "Internal Server Error", req);
  }
};

// Check sync status
module.exports.getSyncStatus = async (req, res) => {
  try {
    const pending = await SyncQueue.countDocuments();
    const queueItems = await SyncQueue.find(); // get all pending items

    res.status(200).json({
      pending_sync_count: pending,
      last_sync_timestamp: new Date().toISOString(),
      is_online: true,
      sync_queue_size: pending,
      queue: queueItems.map(item => ({
        task_id: item.task_id,
        operation: item.operation,
        data: item.data,
        retry_count: item.retry_count,
        created_at: item.created_at,
      })),
    });
  } catch (err) {
    res.status(500).json({
      error: "Internal Server Error",
      timestamp: new Date().toISOString(),
      path: req.originalUrl,
    });
  }
};
