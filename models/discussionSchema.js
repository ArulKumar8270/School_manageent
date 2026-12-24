const mongoose = require("mongoose");

const discussionSchema = new mongoose.Schema({
    school: { type: mongoose.Schema.Types.ObjectId, ref: "admin", required: true },
    sclass: { type: mongoose.Schema.Types.ObjectId, ref: "sclass" },
    title: { type: String, required: true },
    body: { type: String, required: true },
    authorName: { type: String, default: "" },
    authorRole: { type: String, default: "" },
    replies: [{
        body: String,
        authorName: String,
        authorRole: String,
        createdAt: { type: Date, default: Date.now },
    }],
}, { timestamps: true });

module.exports = mongoose.model("discussion", discussionSchema);
