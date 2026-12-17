import mongoose from "mongoose";
import { CONTACT_STATUSES } from "../config/constants.js";
import ContactMessage from "../models/ContactMessage.js";
import {
  validateContactInput,
  validateContactStatusInput,
} from "../utils/validators.js";

/**
 * POST /api/contact
 * Public endpoint to submit a contact inquiry (forced status: "new").
 */
export const submitContactMessage = async (req, res, next) => {
  try {
    const { valid, errors } = validateContactInput(req.body);
    if (!valid) {
      return res.status(400).json({ message: "Validation failed", errors });
    }

    const submission = await ContactMessage.create({
      name: req.body.name.trim(),
      email: req.body.email.trim().toLowerCase(),
      subject: req.body.subject.trim(),
      topic:
        typeof req.body.topic === "string" && req.body.topic.trim()
          ? req.body.topic.trim()
          : "General Inquiry",
      message: req.body.message.trim(),
      status: "new",
    });

    return res.status(201).json({
      message: "Thank you for contacting KreolCulture. We received your inquiry.",
      submission,
    });
  } catch (error) {
    return next(error);
  }
};

/**
 * GET /api/contact
 * Lists contact inquiries newest first (editor only, optional ?status= filter).
 */
export const getContactMessages = async (req, res, next) => {
  try {
    const { status } = req.query;
    const filter = {};

    if (status) {
      if (!CONTACT_STATUSES.includes(status)) {
        return res.status(400).json({
          message: `Status filter must be one of: ${CONTACT_STATUSES.join(", ")}.`,
        });
      }
      filter.status = status;
    }

    const submissions = await ContactMessage.find(filter).sort({
      createdAt: -1,
    });

    return res.status(200).json({ submissions });
  } catch (error) {
    return next(error);
  }
};

/**
 * PATCH /api/contact/:id/status
 * Updates an inquiry's status ("new", "read", "resolved") (editor only).
 */
export const updateContactStatus = async (req, res, next) => {
  try {
    const { id } = req.params;
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ message: "Invalid contact message ID." });
    }

    const { valid, errors } = validateContactStatusInput(req.body);
    if (!valid) {
      return res.status(400).json({ message: "Validation failed", errors });
    }

    const submission = await ContactMessage.findByIdAndUpdate(
      id,
      { status: req.body.status },
      { returnDocument: "after" }
    );

    if (!submission) {
      return res.status(404).json({ message: "Contact message not found." });
    }

    return res.status(200).json({ submission });
  } catch (error) {
    return next(error);
  }
};

/**
 * DELETE /api/contact/:id
 * Deletes a contact inquiry (editor only).
 */
export const deleteContactMessage = async (req, res, next) => {
  try {
    const { id } = req.params;
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ message: "Invalid contact message ID." });
    }

    const submission = await ContactMessage.findByIdAndDelete(id);
    if (!submission) {
      return res.status(404).json({ message: "Contact message not found." });
    }

    return res.status(200).json({
      message: "Contact message deleted successfully.",
      id: submission._id,
    });
  } catch (error) {
    return next(error);
  }
};
