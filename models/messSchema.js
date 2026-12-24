const mongoose = require("mongoose");

const messSchema = new mongoose.Schema({
    school: { type: mongoose.Schema.Types.ObjectId, ref: "admin", required: true },
    date: { type: Date, required: true },
    meal: { type: String, default: "Lunch" },
    items: { type: String, required: true },
}, { timestamps: true });

module.exports = mongoose.model("mess", messSchema);
