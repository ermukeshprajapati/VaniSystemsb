
const express = require("express");
const router = express.Router();

const {
  getVacancies,
  getVacancyById,
  downloadAdvertisement,
  getAllVacancies,
  createVacancy,
  updateVacancy,
  deleteVacancy,
} = require("../controllers/vacancyController");

// Existing authentication middleware
const { protect, adminOnly } = require("../middleware/auth");

// ===============================
// PUBLIC ROUTES
// ===============================

router.get("/", getVacancies);

router.get("/:id/advertisement", downloadAdvertisement);

router.get("/:id", getVacancyById);

// ===============================
// ADMIN ROUTES
// ===============================

router.get("/admin/all", protect, adminOnly, getAllVacancies);

router.post("/", protect, adminOnly, createVacancy);

router.put("/:id", protect, adminOnly, updateVacancy);

router.delete("/:id", protect, adminOnly, deleteVacancy);

module.exports = router;
