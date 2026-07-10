require("dotenv").config();

const express = require("express");
const cors = require("cors");
const cookieParser = require("cookie-parser");
const authRouter = require("./routes/auth.routes")
const reportRouter = require("./routes/report.routes")
const resumeRouter = require("./routes/resume.routes")
const connectDB=require("./config/database")

const PORT = process.env.PORT || 5000;

const app=express();
app.use(cookieParser());
connectDB();

app.use(cors({
  origin:"http://localhost:5173",
  credentials:true
}));

app.use(express.json());

app.get("/", (req,res) => {
    res.send("Hello World!");
});

app.use("/api/auth",authRouter);
app.use("/api/report",reportRouter);
app.use("/api/resume",resumeRouter);

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});