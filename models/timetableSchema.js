const mongoose = require("mongoose");

const timetableSchema = new mongoose.Schema({
    school: { type: mongoose.Schema.Types.ObjectId, ref: "admin", required: true },
    sclass: { type: mongoose.Schema.Types.ObjectId, ref: "sclass" },
    day: { type: String, required: true },
    period: { type: String, required: true },
    subject: { type: String, required: true },
    teacherName: { type: String, default: "" },
    startTime: { type: String, default: "" },
    endTime: { type: String, default: "" },
}, { timestamps: true });

module.exports = mongoose.model("timetable", timetableSchema);
