const { MongoMemoryServer } = require("mongodb-memory-server");
const bcrypt = require("bcrypt");

async function seed() {
    const Admin = require("./models/adminSchema");
    const Sclass = require("./models/sclassSchema");
    const Subject = require("./models/subjectSchema");
    const Student = require("./models/studentSchema");
    const Teacher = require("./models/teacherSchema");

    const password = await bcrypt.hash("zxc", 10);
    let admin = await Admin.findOne({ email: "yogendra@12" });
    if (!admin) {
        admin = await Admin.create({
            name: "Yogendra",
            email: "yogendra@12",
            password: "zxc",
            schoolName: "Demo School",
            role: "Admin",
        });
    } else if (admin.password !== "zxc") {
        admin.password = "zxc";
        await admin.save();
    }
    let sclass = await Sclass.findOne({ school: admin._id, sclassName: "10" });
    if (!sclass) sclass = await Sclass.create({ sclassName: "10", school: admin._id });
    let subject = await Subject.findOne({ school: admin._id, subName: "Math" });
    if (!subject) {
        subject = await Subject.create({
            subName: "Math",
            subCode: "MTH10",
            sessions: "40",
            sclassName: sclass._id,
            school: admin._id,
        });
    }
    let teacher = await Teacher.findOne({ email: "tony@12" });
    if (!teacher) {
        teacher = await Teacher.create({
            name: "Tony",
            email: "tony@12",
            password,
            role: "Teacher",
            school: admin._id,
            teachSubject: subject._id,
            teachSclass: sclass._id,
        });
        subject.teacher = teacher._id;
        await subject.save();
    }
    let student = await Student.findOne({ name: "Dipesh Awasthi", rollNum: 1 });
    if (!student) {
        student = await Student.create({
            name: "Dipesh Awasthi",
            rollNum: 1,
            password,
            sclassName: sclass._id,
            school: admin._id,
            role: "Student",
            parentName: "Parent Demo",
            parentEmail: "parent@school.com",
            parentPhone: "9999999999",
            parentPassword: password,
        });
    }
    console.log("Local demo users ready: Admin yogendra@12 / zxc, Teacher tony@12 / zxc, Student Dipesh Awasthi roll 1 / zxc, Parent parent@school.com / zxc");
}

(async () => {
    const mongod = await MongoMemoryServer.create();
    process.env.MONGO_URL = mongod.getUri("school_management");
    console.log("Local memory MongoDB started");
    require("./index.js");
    const mongoose = require("mongoose");
    mongoose.connection.once("open", async () => {
        try {
            await seed();
        } catch (err) {
            console.log("Seed skipped", err.message || err);
        }
    });
})().catch((err) => {
    console.error(err);
    process.exit(1);
});
