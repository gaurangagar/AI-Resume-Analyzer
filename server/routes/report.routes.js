const Router=require("express");
const middleware = require("../middleware/midleware");
const {
    generateReport,
    getUserReports,
    getReportById
}=require("../controllers/report.controller.js")

const reportRouter = Router();


reportRouter.post("/generate",middleware,generateReport);
reportRouter.get("/",middleware,getUserReports);
reportRouter.get("/:id",middleware,getReportById);

module.exports=reportRouter;