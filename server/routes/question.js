const express = require("express");
const router = express.Router();
const Question = require("../models/Question");

// Bulk insert questions
router.post("/bulk", async (req, res) => {
  try {
    const questions = req.body.questions;

    if (!questions || !Array.isArray(questions) || questions.length === 0) {
      return res.status(400).json({ message: "Invalid or empty data" });
    }

    await Question.insertMany(questions);
    res.status(201).json({ 
      message: "Questions inserted successfully",
      count: questions.length 
    });
  } catch (error) {
    console.error("Error inserting questions:", error);
    res.status(500).json({ message: "Server error", error: error.message });
  }
});

// Get RANDOM questions by subject
router.get("/:subject", async (req, res) => {
  try {
    const subject = req.params.subject.toLowerCase();
    const count = parseInt(req.query.count) || 10;
    
    // Get total count of questions for this subject
    const totalQuestions = await Question.countDocuments({ 
      subject: { $regex: new RegExp(`^${subject}$`, 'i') } 
    });

    if (totalQuestions === 0) {
      return res.status(404).json({ message: `No questions found for subject: ${subject}` });
    }

    // Use MongoDB aggregation to randomly select questions
    const questions = await Question.aggregate([
      { $match: { subject: { $regex: new RegExp(`^${subject}$`, 'i') } } },
      { $sample: { size: Math.min(count, totalQuestions) } }
    ]);

    res.status(200).json(questions);
  } catch (error) {
    console.error("Error fetching questions:", error);
    res.status(500).json({ message: "Server error", error: error.message });
  }
});

module.exports = router;