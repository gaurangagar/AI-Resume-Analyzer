const { Router }=require("express");
const authUser = require("../middleware/midleware");
const {
    generateReport,
    getUserReports,
    getReportById
}=require("../controllers/report.controller.js");

const reportRouter = Router();

reportRouter.post("/generate",authUser,generateReport);
reportRouter.get("/user",authUser,getUserReports);
reportRouter.get("/:id",authUser,getReportById);

module.exports=reportRouter;