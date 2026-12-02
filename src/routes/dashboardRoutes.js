const express = require("express");
const { showDashboard } = require("../controllers/dashboardController");

const router = express.Router();

router.get("/", showDashboard);

module.exports = router;
