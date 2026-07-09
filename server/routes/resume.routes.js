const { Router }=require("express");
const authUser = require("../middleware/midleware");
const {upload,uploadResume,getResumes}=require("../controllers/resume.controller");

const resumeRouter = Router();

resumeRouter.post("/upload",authUser,upload.single('resume'),uploadResume);
resumeRouter.get("/user",authUser,getResumes);

module.exports=resumeRouter;