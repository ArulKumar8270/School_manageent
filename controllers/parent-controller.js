const bcrypt = require("bcrypt");
const Student = require("../models/studentSchema");

const parentLogIn = async (req, res) => {
    try {
        const email = (req.body.email || "").trim().toLowerCase();
        const password = req.body.password || "";
        if (!email || !password) {
            return res.send({ message: "Email and password are required" });
        }
        const students = await Student.find({ parentEmail: new RegExp(`^${email}$`, "i") })
            .populate("school", "schoolName")
            .populate("sclassName", "sclassName");
        if (!students.length) {
            return res.send({ message: "Parent not found" });
        }
        const match = students.find((s) => s.parentPassword);
        if (!match) {
            return res.send({ message: "Parent login is not set for this email" });
        }
        const ok = await bcrypt.compare(password, match.parentPassword);
        if (!ok) {
            return res.send({ message: "Invalid password" });
        }
        const children = students.map((s) => ({
            _id: s._id,
            name: s.name,
            rollNum: s.rollNum,
            sclassName: s.sclassName,
            school: s.school,
        }));
        res.send({
            _id: match._id,
            name: match.parentName || "Parent",
            email: match.parentEmail,
            phone: match.parentPhone,
            role: "Parent",
            school: match.school,
            students: children,
        });
    } catch (err) {
        res.status(500).json({ message: err.message || err });
    }
};

const setParentLogin = async (req, res) => {
    try {
        const { studentId, parentName, parentEmail, parentPhone, parentPassword } = req.body;
        if (!studentId || !parentEmail || !parentPassword) {
            return res.send({ message: "Student, parent email and password are required" });
        }
        const salt = await bcrypt.genSalt(10);
        const hashed = await bcrypt.hash(parentPassword, salt);
        const student = await Student.findByIdAndUpdate(
            studentId,
            {
                $set: {
                    parentName: parentName || "",
                    parentEmail: parentEmail.trim().toLowerCase(),
                    parentPhone: parentPhone || "",
                    parentPassword: hashed,
                },
            },
            { new: true }
        ).select("-password -parentPassword");
        res.send(student);
    } catch (err) {
        res.status(500).json({ message: err.message || err });
    }
};

module.exports = { parentLogIn, setParentLogin };
