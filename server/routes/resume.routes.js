const Router=require("express");
const middleware = require("../middleware/midleware");
const {upload,uploadResume,getResumes}=require("../controllers/resume.controller");

const resumeRouter = Router();

resumeRouter.post("/upload",middleware.authUser,upload.single('resume'),uploadResume);
resumeRouter.get("/user",middleware.authUser,getResumes);

module.exports=resumeRouter;