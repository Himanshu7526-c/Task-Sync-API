// Sync routes
const express = require("express");
const { triggerSync, getSyncStatus } =require("../controllers/syncController");

const router = express.Router();

router.post("/sync", triggerSync);
router.get("/status", getSyncStatus);

module.exports = router;
