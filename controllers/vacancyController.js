
const Vacancy = require("../models/Vacancy");

// Maximum PDF size: 10 MB
const MAX_PDF_SIZE = 10 * 1024 * 1024;

// Validate and decode Base64 PDF
function validatePdf(dataUrl) {
  if (!dataUrl || typeof dataUrl !== "string") {
    throw new Error("Please select a PDF advertisement.");
  }

  const match = dataUrl.match(
    /^data:application\/pdf;base64,([A-Za-z0-9+/=]+)$/
  );

  if (!match) {
    throw new Error("Invalid PDF Data URL.");
  }

  const buffer = Buffer.from(match[1], "base64");

  if (!buffer.length) {
    throw new Error("PDF file is empty.");
  }

  if (buffer.length > MAX_PDF_SIZE) {
    throw new Error("PDF size cannot exceed 10 MB.");
  }

  // Verify PDF file signature
  if (buffer.subarray(0, 5).toString() !== "%PDF-") {
    throw new Error("Invalid PDF file.");
  }

  return buffer;
}

// Format vacancy response without exposing Base64 data
function formatVacancy(vacancy) {
  const item = vacancy.toObject
    ? vacancy.toObject()
    : vacancy;

  delete item.dataUrl;

  item.advertisement =
    `/vacancies/${item._id}/advertisement`;

  return item;
}

// =====================================================
// PUBLIC: GET ACTIVE VACANCIES
// =====================================================

exports.getVacancies = async (req, res) => {
  try {
    const vacancies = await Vacancy.find({
      isActive: true,
    })
      .select("-dataUrl")
      .sort({ createdAt: -1 });

    return res.status(200).json({
      success: true,
      count: vacancies.length,
      data: vacancies.map(formatVacancy),
    });
  } catch (error) {
    console.error("Get vacancies error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to load notifications.",
    });
  }
};

// =====================================================
// PUBLIC: GET SINGLE VACANCY
// =====================================================

exports.getVacancyById = async (req, res) => {
  try {
    const vacancy = await Vacancy.findOne({
      _id: req.params.id,
      isActive: true,
    }).select("-dataUrl");

    if (!vacancy) {
      return res.status(404).json({
        success: false,
        message: "Advertisement not found.",
      });
    }

    return res.status(200).json({
      success: true,
      data: formatVacancy(vacancy),
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "Unable to load advertisement.",
    });
  }
};

// =====================================================
// PUBLIC: DOWNLOAD PDF
// =====================================================

exports.downloadAdvertisement = async (req, res) => {
  try {
    const vacancy = await Vacancy.findOne({
      _id: req.params.id,
      isActive: true,
    }).select("+dataUrl");

    if (!vacancy || !vacancy.dataUrl) {
      return res.status(404).json({
        success: false,
        message: "Advertisement PDF not found.",
      });
    }

    const match = vacancy.dataUrl.match(
      /^data:application\/pdf;base64,(.+)$/
    );

    if (!match) {
      return res.status(500).json({
        success: false,
        message: "Stored PDF data is invalid.",
      });
    }

    const pdfBuffer = Buffer.from(match[1], "base64");

    const safeName = (vacancy.originalName || "advertisement.pdf")
      .replace(/[^a-zA-Z0-9._-]/g, "_");

    res.setHeader("Content-Type", "application/pdf");
    res.setHeader(
      "Content-Disposition",
      `inline; filename="${safeName}"; filename*=UTF-8''${encodeURIComponent(vacancy.originalName || "advertisement.pdf")}`
    );
    res.setHeader("Content-Length", pdfBuffer.length);
    res.setHeader("X-Content-Type-Options", "nosniff");

    return res.send(pdfBuffer);
  } catch (error) {
    console.error("PDF download error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to download PDF.",
    });
  }
};

// =====================================================
// ADMIN: GET ALL VACANCIES
// =====================================================

exports.getAllVacancies = async (req, res) => {
  try {
    const vacancies = await Vacancy.find()
      .select("-dataUrl")
      .sort({ createdAt: -1 });

    return res.status(200).json({
      success: true,
      count: vacancies.length,
      data: vacancies.map(formatVacancy),
    });
  } catch (error) {
    console.error("Admin vacancies error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to load advertisements.",
    });
  }
};

// =====================================================
// ADMIN: CREATE VACANCY
// =====================================================

exports.createVacancy = async (req, res) => {
  try {
    const {
      advertisementTitle,
      department,
      fees,
      openDate,
      lastDate,
      dataUrl,
      originalName,
      isActive,
    } = req.body;

    if (
      !advertisementTitle ||
      !department ||
      fees === undefined ||
      !openDate ||
      !lastDate ||
      !dataUrl ||
      !originalName
    ) {
      return res.status(400).json({
        success: false,
        message: "Please fill all required fields.",
      });
    }

    const feeAmount = Number(fees);
    const startDate = new Date(openDate);
    const endDate = new Date(lastDate);

    if (
      !Number.isFinite(feeAmount) ||
      feeAmount < 0 ||
      Number.isNaN(startDate.getTime()) ||
      Number.isNaN(endDate.getTime()) ||
      endDate < startDate
    ) {
      return res.status(400).json({
        success: false,
        message: "Please enter valid fees and dates.",
      });
    }

    validatePdf(dataUrl);

    const vacancy = await Vacancy.create({
      advertisementTitle: advertisementTitle.trim(),
      department: department.trim(),
      fees: feeAmount,
      openDate: startDate,
      lastDate: endDate,
      dataUrl,
      originalName,
      mimeType: "application/pdf",
      isActive: isActive !== false,
    });

    return res.status(201).json({
      success: true,
      message: "Advertisement created successfully.",
      data: formatVacancy(vacancy),
    });
  } catch (error) {
    console.error("Create vacancy error:", error);

    return res.status(400).json({
      success: false,
      message: error.message || "Unable to create advertisement.",
    });
  }
};

// =====================================================
// ADMIN: UPDATE VACANCY
// =====================================================

exports.updateVacancy = async (req, res) => {
  try {
    const vacancy = await Vacancy.findById(req.params.id)
      .select("+dataUrl");

    if (!vacancy) {
      return res.status(404).json({
        success: false,
        message: "Advertisement not found.",
      });
    }

    const {
      advertisementTitle,
      department,
      fees,
      openDate,
      lastDate,
      dataUrl,
      originalName,
      isActive,
    } = req.body;

    if (advertisementTitle !== undefined) {
      vacancy.advertisementTitle = advertisementTitle.trim();
    }

    if (department !== undefined) {
      vacancy.department = department.trim();
    }

    if (fees !== undefined) {
      const feeAmount = Number(fees);

      if (!Number.isFinite(feeAmount) || feeAmount < 0) {
        return res.status(400).json({
          success: false,
          message: "Invalid fees.",
        });
      }

      vacancy.fees = feeAmount;
    }

    if (openDate !== undefined) {
      const date = new Date(openDate);

      if (Number.isNaN(date.getTime())) {
        return res.status(400).json({
          success: false,
          message: "Invalid opening date.",
        });
      }

      vacancy.openDate = date;
    }

    if (lastDate !== undefined) {
      const date = new Date(lastDate);

      if (Number.isNaN(date.getTime())) {
        return res.status(400).json({
          success: false,
          message: "Invalid last date.",
        });
      }

      vacancy.lastDate = date;
    }

    if (dataUrl) {
      validatePdf(dataUrl);
      vacancy.dataUrl = dataUrl;
      vacancy.originalName = originalName || "advertisement.pdf";
      vacancy.mimeType = "application/pdf";
    }

    if (isActive !== undefined) {
      vacancy.isActive = isActive;
    }

    if (vacancy.lastDate < vacancy.openDate) {
      return res.status(400).json({
        success: false,
        message: "Last date cannot be before opening date.",
      });
    }

    await vacancy.save();

    return res.status(200).json({
      success: true,
      message: "Advertisement updated successfully.",
      data: formatVacancy(vacancy),
    });
  } catch (error) {
    console.error("Update vacancy error:", error);

    return res.status(400).json({
      success: false,
      message: error.message || "Unable to update advertisement.",
    });
  }
};

// =====================================================
// ADMIN: DELETE VACANCY
// =====================================================

exports.deleteVacancy = async (req, res) => {
  try {
    const vacancy = await Vacancy.findByIdAndDelete(req.params.id);

    if (!vacancy) {
      return res.status(404).json({
        success: false,
        message: "Advertisement not found.",
      });
    }

    return res.status(200).json({
      success: true,
      message: "Advertisement deleted successfully.",
    });
  } catch (error) {
    console.error("Delete vacancy error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to delete advertisement.",
    });
  }
};
