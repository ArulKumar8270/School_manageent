const mongoose = require("mongoose");

const transportAttendanceSchema = new mongoose.Schema({
    school: { type: mongoose.Schema.Types.ObjectId, ref: "admin", required: true },
    route: { type: mongoose.Schema.Types.ObjectId, ref: "transport" },
    student: { type: mongoose.Schema.Types.ObjectId, ref: "student" },
    date: { type: Date, required: true },
    status: { type: String, enum: ["Boarded", "Dropped", "Absent"], default: "Boarded" },
    markedBy: { type: String, default: "" },
}, { timestamps: true });

module.exports = mongoose.model("transportAttendance", transportAttendanceSchema);
