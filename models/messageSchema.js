const mongoose = require("mongoose");

const messageSchema = new mongoose.Schema({
    school: { type: mongoose.Schema.Types.ObjectId, ref: "admin", required: true },
    fromId: { type: String, required: true },
    fromName: { type: String, default: "" },
    fromRole: { type: String, default: "" },
    toId: { type: String, default: "" },
    toName: { type: String, default: "" },
    toRole: { type: String, default: "all" },
    conversationId: { type: String, default: "broadcast" },
    text: { type: String, required: true },
}, { timestamps: true });

module.exports = mongoose.model("message", messageSchema);
