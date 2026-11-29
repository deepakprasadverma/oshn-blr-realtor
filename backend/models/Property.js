const mongoose = require("mongoose");

const propertySchema = new mongoose.Schema(
  {
    id: {
      type: String,
      trim: true,
      index: true,
    },
    title: {
      type: String,
      required: [true, "Title is required"],
      trim: true,
    },
    name: {
      type: String,
      trim: true,
    },
    builder: {
      type: String,
      default: "Premium Builder",
    },
    type: {
      type: String,
      required: [true, "Type is required"],
    },
    price: {
      type: Number,
      required: [true, "Price is required"],
    },
    priceDisplay: {
      type: String,
      default: "",
    },
    pricePerSqft: {
      type: String,
      default: "",
    },
    bhk: {
      type: String,
      default: "",
    },
    sqft: {
      type: String,
      default: "",
    },
    status: {
      type: String,
      default: "Ready to Move",
    },
    locality: {
      type: String,
      default: "",
    },
    zone: {
      type: String,
      default: "Bangalore",
    },
    location: {
      type: String,
      trim: true,
    },
    description: {
      type: String,
      default: "",
    },
    image: {
      type: String,
      default: "",
    },
    isFeatured: {
      type: Boolean,
      default: false,
    },
    isNewLaunch: {
      type: Boolean,
      default: false,
    },
    isLuxury: {
      type: Boolean,
      default: false,
    },
  },
  {
    timestamps: true,
    strict: false,
  }
);

module.exports = mongoose.model("Property", propertySchema);

