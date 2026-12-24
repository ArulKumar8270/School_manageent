const mongoose = require("mongoose");

const editRequestSchema = new mongoose.Schema({
    school: { type: mongoose.Schema.Types.ObjectId, ref: "admin", required: true },
    student: { type: mongoose.Schema.Types.ObjectId, ref: "student" },
    requestedBy: { type: String, default: "" },
    requestedRole: { type: String, default: "" },
    field: { type: String, required: true },
    value: { type: String, required: true },
    status: { type: String, enum: ["Pending", "Approved", "Rejected"], default: "Pending" },
}, { timestamps: true });

module.exports = mongoose.model("editRequest", editRequestSchema);
