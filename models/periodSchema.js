const mongoose = require("mongoose");

const periodSchema = new mongoose.Schema({
    school: { type: mongoose.Schema.Types.ObjectId, ref: "admin", required: true },
    name: { type: String, required: true },
    startDate: { type: Date },
    endDate: { type: Date },
    active: { type: Boolean, default: true },
}, { timestamps: true });

module.exports = mongoose.model("period", periodSchema);
