const mongoose = require("mongoose");

const serviceRequestSchema = new mongoose.Schema({
    school: { type: mongoose.Schema.Types.ObjectId, ref: "admin", required: true },
    student: { type: mongoose.Schema.Types.ObjectId, ref: "student" },
    title: { type: String, required: true },
    details: { type: String, default: "" },
    status: { type: String, enum: ["Open", "In Progress", "Closed"], default: "Open" },
}, { timestamps: true });

module.exports = mongoose.model("serviceRequest", serviceRequestSchema);
