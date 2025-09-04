
const express = require("express");
const { processBatch } = require("../controllers/batchController");

const router = express.Router();

// POST /api/batch
router.post("/batch", processBatch);

module.exports = router;
