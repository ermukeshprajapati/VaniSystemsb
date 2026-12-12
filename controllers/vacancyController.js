
const mongoose = require("mongoose");
const Vacancy = require("../models/Vacancy");

const MAX_PDF_SIZE = 10 * 1024 * 1024; // 10 MB

// =====================================================
// VALIDATE PDF BASE64 DATA URL
// =====================================================

function validatePdf(dataUrl) {
  if (typeof dataUrl !== "string" || !dataUrl.trim()) {
    throw new Error("Advertisement PDF is required");
  }

  const match = dataUrl.match(
    /^data:application\/pdf;base64,([A-Za-z0-9+/=\r\n]+)$/
  );

  if (!match) {
    throw new Error("Please upload a valid PDF file");
  }

  const base64Data = match[1].replace(/\s/g, "");

  if (!base64Data || base64Data.length % 4 !== 0) {
    throw new Error("Invalid PDF Base64 data");
  }

  const buffer = Buffer.from(base64Data, "base64");

  if (!buffer.length) {
    throw new Error("PDF file is empty");
  }

  if (buffer.length > MAX_PDF_SIZE) {
    throw new Error("PDF size must not exceed 10 MB");
  }

  if (buffer.subarray(0, 5).toString() !== "%PDF-") {
    throw new Error("Uploaded file is not a valid PDF");
  }

  return buffer;
}

// =====================================================
// VALIDATE DATE
// =====================================================

function isValidDate(value) {
  if (!value) return false;

  const date = new Date(value);

  return !Number.isNaN(date.getTime());
}

// =====================================================
// FORMAT VACANCY RESPONSE
// =====================================================

function formatVacancy(vacancy) {
  const item =
    typeof vacancy.toObject === "function"
      ? vacancy.toObject()
      : { ...vacancy };

  delete item.dataUrl;

  item.advertisement =
    `/api/vacancies/${item._id}/advertisement`;

  return item;
}

// =====================================================
// PUBLIC: GET ACTIVE VACANCIES
// GET /api/vacancies
// =====================================================

exports.getVacancies = async (req, res) => {
  try {
    const vacancies = await Vacancy.find({ isActive: true })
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
      message: "Failed to fetch vacancies",
    });
  }
};

// =====================================================
// ADMIN: GET ALL VACANCIES
// GET /api/vacancies/admin/all
// =====================================================

exports.getAllVacancies = async (req, res) => {
  try {
    const vacancies = await Vacancy.find({})
      .select("-dataUrl")
      .sort({ createdAt: -1 });

    return res.status(200).json({
      success: true,
      count: vacancies.length,
      data: vacancies.map(formatVacancy),
    });
  } catch (error) {
    console.error("Get all vacancies error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to fetch all vacancies",
    });
  }
};

// =====================================================
// PUBLIC: GET SINGLE VACANCY
// GET /api/vacancies/:id
// =====================================================

exports.getVacancyById = async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid vacancy ID",
      });
    }

    const vacancy = await Vacancy.findOne({
      _id: id,
      isActive: true,
    }).select("-dataUrl");

    if (!vacancy) {
      return res.status(404).json({
        success: false,
        message: "Vacancy not found",
      });
    }

    return res.status(200).json({
      success: true,
      data: formatVacancy(vacancy),
    });
  } catch (error) {
    console.error("Get vacancy by ID error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to fetch vacancy",
    });
  }
};

// =====================================================
// PUBLIC: DOWNLOAD ADVERTISEMENT PDF
// GET /api/vacancies/:id/advertisement
// =====================================================

exports.downloadAdvertisement = async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid vacancy ID",
      });
    }

    const vacancy = await Vacancy.findOne({
      _id: id,
      isActive: true,
    }).select("+dataUrl");

    if (!vacancy || !vacancy.dataUrl) {
      return res.status(404).json({
        success: false,
        message: "Advertisement PDF not found",
      });
    }

    const match = vacancy.dataUrl.match(
      /^data:application\/pdf;base64,([A-Za-z0-9+/=\r\n]+)$/
    );

    if (!match) {
      return res.status(500).json({
        success: false,
        message: "Stored advertisement PDF is invalid",
      });
    }

    const pdfBuffer = Buffer.from(
      match[1].replace(/\s/g, ""),
      "base64"
    );

    if (
      !pdfBuffer.length ||
      pdfBuffer.subarray(0, 5).toString() !== "%PDF-"
    ) {
      return res.status(500).json({
        success: false,
        message: "Stored PDF file is corrupted",
      });
    }

    const originalName = vacancy.originalName || "advertisement.pdf";

    const safeName = originalName
      .replace(/[^a-zA-Z0-9._-]/g, "_")
      .replace(/_+/g, "_");

    res.setHeader("Content-Type", "application/pdf");
    res.setHeader(
      "Content-Disposition",
      `inline; filename="${safeName}"; filename*=UTF-8''${encodeURIComponent(originalName)}`
    );
    res.setHeader("Content-Length", pdfBuffer.length);
    res.setHeader("X-Content-Type-Options", "nosniff");

    return res.status(200).send(pdfBuffer);
  } catch (error) {
    console.error("Download advertisement error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to download advertisement",
    });
  }
};

// =====================================================
// ADMIN: CREATE VACANCY
// POST /api/vacancies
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
      !advertisementTitle.trim() ||
      !department ||
      !department.trim() ||
      fees === undefined ||
      fees === null ||
      !openDate ||
      !lastDate ||
      !dataUrl ||
      !originalName
    ) {
      return res.status(400).json({
        success: false,
        message: "Please provide all required vacancy fields",
      });
    }

    const numericFees = Number(fees);

    if (!Number.isFinite(numericFees) || numericFees < 0) {
      return res.status(400).json({
        success: false,
        message: "Please enter valid vacancy fees",
      });
    }

    if (!isValidDate(openDate) || !isValidDate(lastDate)) {
      return res.status(400).json({
        success: false,
        message: "Please provide valid vacancy dates",
      });
    }

    if (new Date(lastDate) < new Date(openDate)) {
      return res.status(400).json({
        success: false,
        message: "Last date cannot be before opening date",
      });
    }

    validatePdf(dataUrl);

    const vacancy = await Vacancy.create({
      advertisementTitle: advertisementTitle.trim(),
      department: department.trim(),
      fees: numericFees,
      openDate: new Date(openDate),
      lastDate: new Date(lastDate),
      dataUrl,
      mimeType: "application/pdf",
      originalName: originalName.trim(),
      isActive: isActive === undefined ? true : Boolean(isActive),
    });

    return res.status(201).json({
      success: true,
      message: "Vacancy created successfully",
      data: formatVacancy(vacancy),
    });
  } catch (error) {
    console.error("Create vacancy error:", error);

    return res.status(400).json({
      success: false,
      message: error.message || "Failed to create vacancy",
    });
  }
};

// =====================================================
// ADMIN: UPDATE VACANCY
// PUT /api/vacancies/:id
// =====================================================

exports.updateVacancy = async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid vacancy ID",
      });
    }

    const vacancy = await Vacancy.findById(id).select("+dataUrl");

    if (!vacancy) {
      return res.status(404).json({
        success: false,
        message: "Vacancy not found",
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
      if (
        typeof advertisementTitle !== "string" ||
        !advertisementTitle.trim()
      ) {
        return res.status(400).json({
          success: false,
          message: "Please enter a valid advertisement title",
        });
      }

      vacancy.advertisementTitle = advertisementTitle.trim();
    }

    if (department !== undefined) {
      if (
        typeof department !== "string" ||
        !department.trim()
      ) {
        return res.status(400).json({
          success: false,
          message: "Please enter a valid department",
        });
      }

      vacancy.department = department.trim();
    }

    if (fees !== undefined) {
      const numericFees = Number(fees);

      if (!Number.isFinite(numericFees) || numericFees < 0) {
        return res.status(400).json({
          success: false,
          message: "Please enter valid vacancy fees",
        });
      }

      vacancy.fees = numericFees;
    }

    if (openDate !== undefined) {
      if (!isValidDate(openDate)) {
        return res.status(400).json({
          success: false,
          message: "Invalid opening date",
        });
      }

      vacancy.openDate = new Date(openDate);
    }

    if (lastDate !== undefined) {
      if (!isValidDate(lastDate)) {
        return res.status(400).json({
          success: false,
          message: "Invalid last date",
        });
      }

      vacancy.lastDate = new Date(lastDate);
    }

    if (vacancy.lastDate < vacancy.openDate) {
      return res.status(400).json({
        success: false,
        message: "Last date cannot be before opening date",
      });
    }

    // New PDF provided ho tabhi existing PDF replace hogi
    if (dataUrl !== undefined) {
      validatePdf(dataUrl);
      vacancy.dataUrl = dataUrl;
      vacancy.mimeType = "application/pdf";
    }

    if (originalName !== undefined) {
      if (
        typeof originalName !== "string" ||
        !originalName.trim()
      ) {
        return res.status(400).json({
          success: false,
          message: "Invalid advertisement file name",
        });
      }

      vacancy.originalName = originalName.trim();
    }

    if (isActive !== undefined) {
      if (typeof isActive !== "boolean") {
        return res.status(400).json({
          success: false,
          message: "isActive must be true or false",
        });
      }

      vacancy.isActive = isActive;
    }

    await vacancy.save();

    return res.status(200).json({
      success: true,
      message: "Vacancy updated successfully",
      data: formatVacancy(vacancy),
    });
  } catch (error) {
    console.error("Update vacancy error:", error);

    return res.status(400).json({
      success: false,
      message: error.message || "Failed to update vacancy",
    });
  }
};

// =====================================================
// ADMIN: DELETE VACANCY
// DELETE /api/vacancies/:id
// =====================================================

exports.deleteVacancy = async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid vacancy ID",
      });
    }

    const vacancy = await Vacancy.findByIdAndDelete(id);

    if (!vacancy) {
      return res.status(404).json({
        success: false,
        message: "Vacancy not found",
      });
    }

    return res.status(200).json({
      success: true,
      message: "Vacancy deleted successfully",
    });
  } catch (error) {
    console.error("Delete vacancy error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to delete vacancy",
    });
  }
};
