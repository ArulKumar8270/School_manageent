const mongoose = require("mongoose");

const materialSchema = new mongoose.Schema({
    school: { type: mongoose.Schema.Types.ObjectId, ref: "admin", required: true },
    sclass: { type: mongoose.Schema.Types.ObjectId, ref: "sclass" },
    subject: { type: mongoose.Schema.Types.ObjectId, ref: "subject" },
    title: { type: String, required: true },
    details: { type: String, default: "" },
    link: { type: String, default: "" },
    file: { type: String, default: "" },
}, { timestamps: true });

module.exports = mongoose.model("material", materialSchema);
