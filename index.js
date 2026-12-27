const express = require("express")
const cors = require("cors")
const mongoose = require("mongoose")
const dotenv = require("dotenv")
// const bodyParser = require("body-parser")
const app = express()
const Routes = require("./routes/route.js")
const path = require("path");
const {security,rateLimit,validate,errorHandler,validationStatus}=require("./middleware/validate");


dotenv.config();
const PORT = process.env.PORT || 8000;

// app.use(bodyParser.json({ limit: '10mb', extended: true }))
// app.use(bodyParser.urlencoded({ limit: '10mb', extended: true }))

app.use(express.json({ limit: '10mb' }))
const corsOrigins=(process.env.CORS_ORIGINS||'https://school.nicknameinfotech.com,https://nicknameinfo.net').split(',').map(x=>x.trim()).filter(Boolean);
app.use(cors({origin:(origin,cb)=>{if(!origin||corsOrigins.includes(origin)||/^https?:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/.test(origin)||/^https:\/\/[^/]+\.app\.github\.dev$/.test(origin))return cb(null,true);cb(new Error('CORS origin not allowed'))}}))
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));
mongoose
    .connect(process.env.MONGO_URL, {
        useNewUrlParser: true,
        useUnifiedTopology: true
    })
    .then(console.log("Connected to MongoDB"))
    .catch((err) => console.log("NOT CONNECTED TO NETWORK", err))

app.use(security);app.use(rateLimit);app.use(validationStatus);app.use(validate);app.use('/', Routes);app.use(errorHandler);

app.listen(PORT, () => {
    console.log(`Server started at port no. ${PORT}`)
})