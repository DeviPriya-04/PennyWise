
const express = require("express");
const router = express.Router();
const Transaction = require("../models/Transaction");

// Get all transactions
router.get("/", async (req, res) => {
    try {
        const data = await Transaction.find().sort({ date: -1 });
        res.json(data);
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
});

// Add transaction
router.post("/", async (req, res) => {
    try {
        const data = await Transaction.create(req.body);
        res.status(201).json(data);
    } catch (err) {
        res.status(400).json({ message: err.message });
    }
});

// Update transaction
router.put("/:id", async (req, res) => {
    try {
        const data = await Transaction.findByIdAndUpdate(
            req.params.id,
            req.body,
            { new: true, runValidators: true }
        );

        if (!data) {
            return res.status(404).json({ message: "Transaction not found" });
        }

        res.json(data);
    } catch (err) {
        res.status(400).json({ message: err.message });
    }
});

// Delete transaction
router.delete("/:id", async (req, res) => {
    try {
        const data = await Transaction.findByIdAndDelete(req.params.id);

        if (!data) {
            return res.status(404).json({ message: "Transaction not found" });
        }

        res.json({ message: "Deleted successfully" });
    } catch (err) {
        res.status(400).json({ message: err.message });
    }
});

module.exports = router;
