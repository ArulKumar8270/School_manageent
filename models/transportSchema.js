const mongoose = require("mongoose");

const transportSchema = new mongoose.Schema({
    school: { type: mongoose.Schema.Types.ObjectId, ref: "admin", required: true },
    name: { type: String, required: true },
    vehicle: { type: String, default: "" },
    driver: { type: String, default: "" },
    stops: { type: String, default: "" },
}, { timestamps: true });

module.exports = mongoose.model("transport", transportSchema);
