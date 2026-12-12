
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

const {
  protect,
  adminOnly,
} = require("../middleware/auth");

// =====================================================
// PUBLIC ROUTES
// =====================================================

// Active vacancies
router.get("/", getVacancies);

// =====================================================
// ADMIN ROUTES
// =====================================================

// IMPORTANT: /admin/all ko /:id se pehle rakhein
router.get("/admin/all", protect, adminOnly, getAllVacancies);

router.post("/", protect, adminOnly, createVacancy);

router.put("/:id", protect, adminOnly, updateVacancy);

router.delete("/:id", protect, adminOnly, deleteVacancy);

// =====================================================
// PUBLIC DYNAMIC ROUTES
// =====================================================

router.get("/:id/advertisement", downloadAdvertisement);

router.get("/:id", getVacancyById);

module.exports = router;
