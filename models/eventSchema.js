const mongoose = require("mongoose");

const eventSchema = new mongoose.Schema({
    school: { type: mongoose.Schema.Types.ObjectId, ref: "admin", required: true },
    title: { type: String, required: true },
    venue: { type: String, default: "" },
    type: { type: String, default: "Event" },
    startDate: { type: Date, required: true },
    endDate: { type: Date },
    details: { type: String, default: "" },
}, { timestamps: true });

module.exports = mongoose.model("event", eventSchema);
