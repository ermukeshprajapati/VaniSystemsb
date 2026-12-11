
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

// Use your existing authentication middleware
const { protect, adminOnly } = require("../middleware/auth");

// Public routes
router.get("/", getVacancies);
router.get("/:id/advertisement", downloadAdvertisement);
router.get("/:id", getVacancyById);

// Admin routes
// Keep /admin/all before /:id
router.get("/admin/all", protect, admin, getAllVacancies);
router.post("/", protect, admin, createVacancy);
router.put("/:id", protect, admin, updateVacancy);
router.delete("/:id", protect, admin, deleteVacancy);

module.exports = router;
