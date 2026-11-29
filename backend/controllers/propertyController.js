const Property = require("../models/Property");

// Add Property
const addProperty = async (req, res) => {
  try {
    const data = req.body;
    const title = data.title || data.name;
    const type = data.type || "Apartment";
    let price = data.priceNum || data.price;
    if (typeof price === "string") {
      price = parseInt(price.replace(/[^0-9]/g, "")) || 5000000;
    }
    const location = data.location || data.locality || "Bangalore";
    const description = data.description || (data.highlights ? data.highlights.join(", ") : `${type} in ${location}`);

    if (!title) {
      return res.status(400).json({
        success: false,
        message: "Property title or name is required",
      });
    }

    const property = await Property.create({
      ...data,
      title,
      name: data.name || title,
      type,
      price: price || 5000000,
      priceDisplay: data.priceDisplay || data.price || "₹50 Lakhs Onwards",
      location,
      description,
      image: data.image || "https://images.unsplash.com/photo-1512917774080-9991f1c4c750?w=1000",
    });

    res.status(201).json({
      success: true,
      message: "Property Added Successfully",
      property,
    });
  } catch (error) {
    console.error(error);

    res.status(500).json({
      success: false,
      message: "Server Error",
    });
  }
};

// Get All Properties
const getProperties = async (req, res) => {
  try {
    const properties = await Property.find().sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      count: properties.length,
      properties,
    });
  } catch (error) {
    console.error(error);

    res.status(500).json({
      success: false,
      message: "Server Error",
    });
  }
};

// Update Property (Price, details)
const updateProperty = async (req, res) => {
  try {
    const { id } = req.params;
    const mongoose = require("mongoose");
    const query = mongoose.Types.ObjectId.isValid(id)
      ? { _id: id }
      : { $or: [{ id: id }, { customId: id }, { title: id }] };

    const property = await Property.findOneAndUpdate(query, req.body, {
      new: true,
      runValidators: false,
    });

    if (!property) {
      return res.status(404).json({
        success: false,
        message: "Property not found",
      });
    }

    res.status(200).json({
      success: true,
      message: "Property updated successfully",
      property,
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({
      success: false,
      message: "Server Error",
    });
  }
};

// Delete Property
const deleteProperty = async (req, res) => {
  try {
    const { id } = req.params;
    const mongoose = require("mongoose");
    const query = mongoose.Types.ObjectId.isValid(id)
      ? { _id: id }
      : { $or: [{ id: id }, { customId: id }, { title: id }] };

    const property = await Property.findOneAndDelete(query);

    if (!property) {
      return res.status(404).json({
        success: false,
        message: "Property not found",
      });
    }

    res.status(200).json({
      success: true,
      message: "Property deleted successfully",
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({
      success: false,
      message: "Server Error",
    });
  }
};

// Seed / Bulk Sync Properties to Database
const seedProperties = async (req, res) => {
  try {
    const defaultList = req.body.properties || [];
    if (!Array.isArray(defaultList) || defaultList.length === 0) {
      return res.status(400).json({
        success: false,
        message: "Properties array is required to seed",
      });
    }

    // Clear existing to avoid duplicate seeds if force is true
    if (req.query.force === "true") {
      await Property.deleteMany({});
    }

    const inserted = [];
    for (const item of defaultList) {
      const title = item.name || item.title;
      const customId = item.id || title.toLowerCase().replace(/[^a-z0-9]+/g, "-");
      let price = item.priceNum || item.price;
      if (typeof price === "string") {
        price = parseInt(price.replace(/[^0-9]/g, "")) || 5000000;
      }

      const propDoc = await Property.findOneAndUpdate(
        { $or: [{ id: customId }, { title: title }] },
        {
          ...item,
          id: customId,
          title,
          name: title,
          price: price || 5000000,
          priceDisplay: item.price || `₹${(price / 100000).toFixed(0)} Lakhs Onwards`,
          location: item.location || item.locality || "Bangalore",
          description: item.highlights ? item.highlights.join(", ") : `${item.type} in ${item.locality}`,
          image: item.image || "https://images.unsplash.com/photo-1512917774080-9991f1c4c750?w=1000",
        },
        { upsert: true, new: true }
      );
      inserted.push(propDoc);
    }

    res.status(200).json({
      success: true,
      message: `Successfully synchronized ${inserted.length} properties to cloud database!`,
      count: inserted.length,
      properties: inserted,
    });
  } catch (error) {
    console.error("Error seeding properties:", error);
    res.status(500).json({
      success: false,
      message: "Failed to seed properties",
      error: error.message,
    });
  }
};

module.exports = {
  addProperty,
  getProperties,
  updateProperty,
  deleteProperty,
  seedProperties,
};