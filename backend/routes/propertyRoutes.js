const express = require("express");
const router = express.Router();

const {
  addProperty,
  getProperties,
  updateProperty,
  deleteProperty,
  seedProperties,
} = require("../controllers/propertyController");

// Add Property
router.post("/", addProperty);

// Seed / Bulk Sync Properties to MongoDB
router.post("/seed", seedProperties);

// Get All Properties
router.get("/", getProperties);

// Update Property (Price, details)
router.put("/:id", updateProperty);

// Delete Property
router.delete("/:id", deleteProperty);

module.exports = router;