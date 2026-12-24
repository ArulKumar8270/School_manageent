const mongoose = require("mongoose");

const assignmentSchema = new mongoose.Schema({
    school: { type: mongoose.Schema.Types.ObjectId, ref: "admin", required: true },
    sclass: { type: mongoose.Schema.Types.ObjectId, ref: "sclass" },
    subject: { type: mongoose.Schema.Types.ObjectId, ref: "subject" },
    title: { type: String, required: true },
    details: { type: String, default: "" },
    type: { type: String, default: "Homework" },
    dueDate: { type: Date },
    createdBy: { type: String, default: "" },
    submissions: [{
        student: { type: mongoose.Schema.Types.ObjectId, ref: "student" },
        studentName: { type: String, default: "" },
        note: { type: String, default: "" },
        file: { type: String, default: "" },
        submittedAt: { type: Date, default: Date.now },
        marks: { type: Number },
    }],
}, { timestamps: true });

module.exports = mongoose.model("assignment", assignmentSchema);
