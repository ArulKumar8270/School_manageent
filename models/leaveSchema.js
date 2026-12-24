const mongoose = require("mongoose");

const leaveSchema = new mongoose.Schema({
    school: { type: mongoose.Schema.Types.ObjectId, ref: "admin", required: true },
    applicantRole: { type: String, enum: ["Student", "Teacher", "Parent"], required: true },
    student: { type: mongoose.Schema.Types.ObjectId, ref: "student" },
    teacher: { type: mongoose.Schema.Types.ObjectId, ref: "teacher" },
    fromDate: { type: Date, required: true },
    toDate: { type: Date, required: true },
    reason: { type: String, required: true },
    status: { type: String, enum: ["Pending", "Approved", "Rejected"], default: "Pending" },
}, { timestamps: true });

module.exports = mongoose.model("leave", leaveSchema);
