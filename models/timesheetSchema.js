const mongoose = require("mongoose");

const timesheetSchema = new mongoose.Schema({
    school: { type: mongoose.Schema.Types.ObjectId, ref: "admin", required: true },
    teacher: { type: mongoose.Schema.Types.ObjectId, ref: "teacher" },
    staffId: { type: String, default: "" },
    staffRole: { type: String, default: "Teacher" },
    date: { type: Date, required: true },
    clockIn: { type: Date },
    clockOut: { type: Date },
}, { timestamps: true });

module.exports = mongoose.model("timesheet", timesheetSchema);
