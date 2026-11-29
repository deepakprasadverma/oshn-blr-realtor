const Contact = require("../models/Contact");
const { sendLeadNotification } = require("../utils/emailService");

// Save Contact Inquiry
const createContact = async (req, res) => {
  console.log("📩 Contact API Hit:", req.body);

  try {
    const { name, email, phone, message, property } = req.body;

    if (!name || !email || !phone || !message) {
      return res.status(400).json({
        success: false,
        message: "Please fill all required fields",
      });
    }

    const contact = await Contact.create({
      name,
      email,
      phone,
      message,
      property: property || "",
    });

    // Send real-time email alert asynchronously without blocking response
    sendLeadNotification({ name, email, phone, message, property }).catch(
      (mailErr) => {
        console.warn("Background email notification error:", mailErr.message);
      }
    );

    res.status(201).json({
      success: true,
      message: "Inquiry submitted successfully!",
      data: contact,
    });
  } catch (error) {
    console.error(error);

    res.status(500).json({
      success: false,
      message: "Server Error",
    });
  }
};

module.exports = {
  createContact,
};