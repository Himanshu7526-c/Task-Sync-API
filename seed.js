// seeder.js
const mongoose = require("mongoose");
const dotenv = require("dotenv");
const Task = require("./models/Task");
const SyncQueue = require("./models/SyncQueue");
const { v4: uuidv4 } = require("uuid");

dotenv.config();

const connectDB = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI, {
      useNewUrlParser: true,
      useUnifiedTopology: true,
    });
    console.log("MongoDB Connected");
  } catch (error) {
    console.error("MongoDB connection failed:", error);
    process.exit(1);
  }
};

const seedData = async () => {
  try {
    const tasks = [];
    const queue = [];

    for (let i = 1; i <= 3; i++) {
      const taskId = uuidv4();
      tasks.push({
        id: taskId,
        title: `Task ${i}`,
        description: `Description ${i}`,
        completed: false,
        sync_status: "pending",
        created_at: new Date(),
        updated_at: new Date(),
      });
      queue.push({
        task_id: taskId,
        operation: "update",
        data: { updated_at: new Date() },
      });
    }

    await Task.insertMany(tasks);
    await SyncQueue.insertMany(queue);

    console.log("Seed done!");
    process.exit();
  } catch (err) {
    console.error(err);
    process.exit(1);
  }
};

// Connect DB and seed
connectDB().then(seedData);
