const mongoose = require("mongoose");

const diarySchema = new mongoose.Schema({
    school: { type: mongoose.Schema.Types.ObjectId, ref: "admin", required: true },
    sclass: { type: mongoose.Schema.Types.ObjectId, ref: "sclass" },
    date: { type: Date, required: true },
    content: { type: String, required: true },
    createdBy: { type: String, default: "" },
}, { timestamps: true });

module.exports = mongoose.model("diary", diarySchema);
