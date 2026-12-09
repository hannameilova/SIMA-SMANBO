const express = require("express");
const { authenticate } = require("../middlewares/auth.middleware");
const { authorize } = require("../middlewares/role.middleware");
const dashboardController = require("../controllers/dashboard.controller");

const router = express.Router();

router.get(
  "/",
  authenticate,
  authorize("Wakasek Sarpras", "Tata Usaha"),
  dashboardController.getDashboard
);

module.exports = router;
