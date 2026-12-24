const mongoose = require("mongoose");

const taskSchema = new mongoose.Schema({
    school: { type: mongoose.Schema.Types.ObjectId, ref: "admin", required: true },
    ownerId: { type: String, required: true },
    ownerRole: { type: String, required: true },
    title: { type: String, required: true },
    dueDate: { type: Date },
    done: { type: Boolean, default: false },
}, { timestamps: true });

module.exports = mongoose.model("task", taskSchema);
