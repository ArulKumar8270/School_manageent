const mongoose = require("mongoose");

const lessonPlanSchema = new mongoose.Schema({
    school: { type: mongoose.Schema.Types.ObjectId, ref: "admin", required: true },
    sclass: { type: mongoose.Schema.Types.ObjectId, ref: "sclass" },
    subject: { type: mongoose.Schema.Types.ObjectId, ref: "subject" },
    title: { type: String, required: true },
    date: { type: Date },
    objectives: { type: String, default: "" },
    content: { type: String, default: "" },
}, { timestamps: true });

module.exports = mongoose.model("lessonPlan", lessonPlanSchema);
