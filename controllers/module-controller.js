const multer = require("multer");
const Leave = require("../models/leaveSchema");
const Assignment = require("../models/assignmentSchema");
const Diary = require("../models/diarySchema");
const Material = require("../models/materialSchema");
const LessonPlan = require("../models/lessonPlanSchema");
const Timetable = require("../models/timetableSchema");
const Event = require("../models/eventSchema");
const Task = require("../models/taskSchema");
const Timesheet = require("../models/timesheetSchema");
const Transport = require("../models/transportSchema");
const TransportAttendance = require("../models/transportAttendanceSchema");
const Message = require("../models/messageSchema");
const Discussion = require("../models/discussionSchema");
const ServiceRequest = require("../models/serviceRequestSchema");
const Period = require("../models/periodSchema");
const Mess = require("../models/messSchema");
const EditRequest = require("../models/editRequestSchema");
const Teacher = require("../models/teacherSchema");
const Student = require("../models/studentSchema");
const Fees = require("../models/feesSchema");
const Notice = require("../models/noticeSchema");

const storage = multer.diskStorage({
    destination: (_req, _file, cb) => cb(null, "uploads/"),
    filename: (_req, file, cb) => cb(null, Date.now() + "-" + file.originalname),
});
const upload = multer({ storage });

const populateMap = {
    leave: [
        { path: "student", select: "name rollNum" },
        { path: "teacher", select: "name email" },
    ],
    assignment: [
        { path: "sclass", select: "sclassName" },
        { path: "subject", select: "subName" },
        { path: "submissions.student", select: "name rollNum" },
    ],
    diary: [{ path: "sclass", select: "sclassName" }],
    material: [
        { path: "sclass", select: "sclassName" },
        { path: "subject", select: "subName" },
    ],
    lessonPlan: [
        { path: "sclass", select: "sclassName" },
        { path: "subject", select: "subName" },
    ],
    timetable: [{ path: "sclass", select: "sclassName" }],
    timesheet: [{ path: "teacher", select: "name email" }],
    serviceRequest: [{ path: "student", select: "name rollNum" }],
    editRequest: [{ path: "student", select: "name rollNum" }],
    transportAttendance: [
        { path: "route", select: "name vehicle" },
        { path: "student", select: "name rollNum" },
    ],
    discussion: [{ path: "sclass", select: "sclassName" }],
};

function applyPopulate(query, key) {
    (populateMap[key] || []).forEach((p) => {
        query = query.populate(p.path, p.select);
    });
    return query;
}

const objectIdFields = ["sclass", "subject", "student", "teacher", "school", "route"];

function cleanBody(body = {}) {
    const next = { ...body };
    objectIdFields.forEach((key) => {
        if (next[key] === "" || next[key] === "undefined" || next[key] === null) delete next[key];
    });
    return next;
}

function conversationKey(a, b) {
    if (!a || !b || b === "all") return "broadcast";
    return [String(a), String(b)].sort().join(":");
}

function crud(Model, key) {
    return {
        create: async (req, res) => {
            try {
                const doc = new Model(cleanBody(req.body));
                const result = await doc.save();
                res.send(result);
            } catch (err) {
                res.status(500).json({ message: err.message || err });
            }
        },
        list: async (req, res) => {
            try {
                const query = { school: req.params.id };
                if (req.query.student) query.student = req.query.student;
                if (req.query.teacher) query.teacher = req.query.teacher;
                if (req.query.staffId) query.staffId = req.query.staffId;
                if (req.query.sclass) query.sclass = req.query.sclass;
                if (req.query.ownerId) query.ownerId = req.query.ownerId;
                if (req.query.applicantRole) query.applicantRole = req.query.applicantRole;
                if (req.query.route) query.route = req.query.route;
                let finder = Model.find(query).sort({ createdAt: -1 });
                finder = applyPopulate(finder, key);
                const rows = await finder;
                res.send(rows);
            } catch (err) {
                res.status(500).json({ message: err.message || err });
            }
        },
        update: async (req, res) => {
            try {
                const result = await Model.findByIdAndUpdate(req.params.id, { $set: cleanBody(req.body) }, { new: true });
                res.send(result);
            } catch (err) {
                res.status(500).json({ message: err.message || err });
            }
        },
        remove: async (req, res) => {
            try {
                const result = await Model.findByIdAndDelete(req.params.id);
                res.send(result);
            } catch (err) {
                res.status(500).json({ message: err.message || err });
            }
        },
    };
}

const messageCrud = crud(Message, "message");
messageCrud.create = async (req, res) => {
    try {
        const body = cleanBody(req.body);
        body.conversationId = conversationKey(body.fromId, body.toId);
        if (!body.toId) body.toRole = body.toRole || "all";
        const result = await new Message(body).save();
        res.send(result);
    } catch (err) {
        res.status(500).json({ message: err.message || err });
    }
};
messageCrud.list = async (req, res) => {
    try {
        const query = { school: req.params.id };
        if (req.query.userId) {
            const uid = String(req.query.userId);
            query.$or = [
                { fromId: uid },
                { toId: uid },
                { toRole: "all" },
                { conversationId: "broadcast" },
            ];
        }
        if (req.query.conversationId) query.conversationId = req.query.conversationId;
        const rows = await Message.find(query).sort({ createdAt: 1 });
        res.send(rows);
    } catch (err) {
        res.status(500).json({ message: err.message || err });
    }
};

const materialCrud = crud(Material, "material");
materialCrud.create = (req, res) => {
    upload.single("file")(req, res, async (err) => {
        if (err) return res.status(500).json({ message: err.message });
        try {
            const body = cleanBody(req.body);
            if (req.file) body.file = req.file.path;
            const result = await new Material(body).save();
            res.send(result);
        } catch (saveErr) {
            res.status(500).json({ message: saveErr.message || saveErr });
        }
    });
};

const modules = {
    Leave: crud(Leave, "leave"),
    Assignment: crud(Assignment, "assignment"),
    Diary: crud(Diary, "diary"),
    Material: materialCrud,
    LessonPlan: crud(LessonPlan, "lessonPlan"),
    Timetable: crud(Timetable, "timetable"),
    Event: crud(Event, "event"),
    Task: crud(Task, "task"),
    Timesheet: crud(Timesheet, "timesheet"),
    Transport: crud(Transport, "transport"),
    TransportAttendance: crud(TransportAttendance, "transportAttendance"),
    Message: messageCrud,
    Discussion: crud(Discussion, "discussion"),
    ServiceRequest: crud(ServiceRequest, "serviceRequest"),
    Period: crud(Period, "period"),
    Mess: crud(Mess, "mess"),
    EditRequest: crud(EditRequest, "editRequest"),
};

const dayBounds = () => {
    const start = new Date();
    start.setHours(0, 0, 0, 0);
    const end = new Date();
    end.setHours(23, 59, 59, 999);
    return { start, end };
};

const timesheetClockIn = async (req, res) => {
    try {
        const { school, teacher, staffId, staffRole } = req.body;
        const id = staffId || teacher;
        const { start, end } = dayBounds();
        const query = { school, date: { $gte: start, $lte: end }, $or: [{ staffId: String(id) }] };
        if (teacher) query.$or.push({ teacher });
        let row = await Timesheet.findOne(query);
        if (!row) {
            row = await Timesheet.create({
                school,
                teacher: staffRole === "Admin" ? undefined : (teacher || id),
                staffId: String(id),
                staffRole: staffRole || "Teacher",
                date: new Date(),
                clockIn: new Date(),
            });
        } else if (!row.clockIn) {
            row.clockIn = new Date();
            await row.save();
        }
        res.send(row);
    } catch (err) {
        res.status(500).json({ message: err.message || err });
    }
};

const timesheetClockOut = async (req, res) => {
    try {
        const { school, teacher, staffId } = req.body;
        const id = staffId || teacher;
        const { start, end } = dayBounds();
        const query = { school, date: { $gte: start, $lte: end }, $or: [{ staffId: String(id) }] };
        if (teacher) query.$or.push({ teacher });
        const row = await Timesheet.findOne(query);
        if (!row) return res.send({ message: "Clock in first" });
        row.clockOut = new Date();
        await row.save();
        res.send(row);
    } catch (err) {
        res.status(500).json({ message: err.message || err });
    }
};

const discussionReply = async (req, res) => {
    try {
        const result = await Discussion.findByIdAndUpdate(
            req.params.id,
            { $push: { replies: { body: req.body.body, authorName: req.body.authorName || "", authorRole: req.body.authorRole || "" } } },
            { new: true }
        );
        res.send(result);
    } catch (err) {
        res.status(500).json({ message: err.message || err });
    }
};

const assignmentSubmit = (req, res) => {
    upload.single("file")(req, res, async (err) => {
        if (err) return res.status(500).json({ message: err.message });
        try {
            const assignment = await Assignment.findById(req.params.id);
            if (!assignment) return res.status(404).json({ message: "Assignment not found" });
            const studentId = req.body.student;
            assignment.submissions = (assignment.submissions || []).filter((s) => String(s.student) !== String(studentId));
            assignment.submissions.push({
                student: studentId,
                studentName: req.body.studentName || "",
                note: req.body.note || "",
                file: req.file ? req.file.path : (req.body.file || ""),
                submittedAt: new Date(),
            });
            await assignment.save();
            res.send(assignment);
        } catch (saveErr) {
            res.status(500).json({ message: saveErr.message || saveErr });
        }
    });
};

const assignmentGrade = async (req, res) => {
    try {
        const assignment = await Assignment.findById(req.params.id);
        if (!assignment) return res.status(404).json({ message: "Assignment not found" });
        assignment.submissions = (assignment.submissions || []).map((s) => {
            if (String(s.student) === String(req.body.student) || String(s._id) === String(req.body.submissionId)) {
                s.marks = req.body.marks;
            }
            return s;
        });
        await assignment.save();
        res.send(assignment);
    } catch (err) {
        res.status(500).json({ message: err.message || err });
    }
};

const chatContacts = async (req, res) => {
    try {
        const school = req.params.id;
        const [teachers, students] = await Promise.all([
            Teacher.find({ school }).select("name email"),
            Student.find({ school }).select("name rollNum"),
        ]);
        res.send({
            teachers: teachers.map((t) => ({ _id: t._id, name: t.name, role: "Teacher" })),
            students: students.map((s) => ({ _id: s._id, name: s.name, role: "Student" })),
        });
    } catch (err) {
        res.status(500).json({ message: err.message || err });
    }
};

const dashboardSummary = async (req, res) => {
    try {
        const school = req.params.id;
        const { start, end } = dayBounds();
        const [pendingLeaves, openServices, todayFees, notices, events, mess, students] = await Promise.all([
            Leave.countDocuments({ school, status: "Pending" }),
            ServiceRequest.countDocuments({ school, status: { $ne: "Closed" } }),
            Fees.aggregate([
                { $match: { school: new (require("mongoose").Types.ObjectId)(school), date: { $gte: start, $lte: end } } },
                { $group: { _id: null, total: { $sum: "$amount" }, count: { $sum: 1 } } },
            ]),
            Notice.find({ school }).sort({ date: -1 }).limit(5),
            Event.find({ school }).sort({ startDate: 1 }).limit(5),
            Mess.find({ school, date: { $gte: start, $lte: end } }),
            Student.find({ school }).select("attendance"),
        ]);
        let present = 0;
        let marked = 0;
        students.forEach((s) => {
            (s.attendance || []).forEach((a) => {
                const d = new Date(a.date);
                if (d >= start && d <= end) {
                    marked += 1;
                    if (a.status === "Present") present += 1;
                }
            });
        });
        res.send({
            pendingLeaves,
            openServices,
            todayFeeTotal: todayFees[0]?.total || 0,
            todayFeeCount: todayFees[0]?.count || 0,
            todayPresent: present,
            todayMarked: marked,
            notices,
            events,
            mess,
        });
    } catch (err) {
        res.status(500).json({ message: err.message || err });
    }
};

const studentOverview = async (req, res) => {
    try {
        const student = await Student.findById(req.params.id)
            .populate("sclassName", "sclassName")
            .populate("school", "schoolName")
            .populate("examResult.subName", "subName")
            .populate("examResult.exam", "examName date")
            .populate("attendance.subName", "subName");
        if (!student) return res.status(404).json({ message: "Student not found" });
        const fees = await Fees.find({ student: student._id }).sort({ date: -1 });
        res.send({
            _id: student._id,
            name: student.name,
            rollNum: student.rollNum,
            sclassName: student.sclassName,
            school: student.school,
            attendance: student.attendance || [],
            examResult: student.examResult || [],
            fees,
        });
    } catch (err) {
        res.status(500).json({ message: err.message || err });
    }
};

module.exports = {
    modules,
    timesheetClockIn,
    timesheetClockOut,
    discussionReply,
    assignmentSubmit,
    assignmentGrade,
    chatContacts,
    dashboardSummary,
    studentOverview,
};
