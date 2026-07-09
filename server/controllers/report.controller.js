const Resume = require("../models/resume.model")
const Report = require("../models/report.model")
const { analyzeResumeAndJD } = require("../services/analysis.service")

async function generateReport(req, res) {
    try {
        const resumeId = req.body.resumeId;
        const jobDescription = req.body.jobDescription;

        if (!resumeId || !jobDescription) {
            return res.status(400).json({
                message: "resumeId and jobDescription are required"
            });
        }

        const resume = await Resume.findById(resumeId);
        if (!resume) {
            return res.status(404).json({ message: 'Resume not found' });
        }

        const analysis = await analyzeResumeAndJD(resume.text, jobDescription);
        const resumeReport = await Report.create({
            userId: req.user.id,
            resumeId,
            jobDescription,
            report: {
                score: analysis.overallScore,
                matchedSkills: analysis.matchedSkills,
                missingSkills: analysis.missingSkills,
                interviewQuestions:
                    analysis.suggestedInterviewQuestions.map((q) => ({
                        question: q.question,
                        type: q.topic,
                    })),
                feedback: analysis.feedback,
            }

        });

        return res.status(201).json({
            success: true,
            report: resumeReport
        });
    } catch (error) {
        console.log(error);
        res.status(500).json({ message: 'Server error' });
    }
}

async function getUserReports(req, res) {
    try {
        const userId = req.user.id;

        const reports = await Report.find({ userId }).sort({ createdAt: -1 });
        if (!reports) {
            return res.status(404).json({ message: 'Reports not found' });
        }

        return res.status(200).json({
            success: true,
            reports: reports
        });
    } catch (error) {
        console.log(error);
        res.status(500).json({ message: 'Server error' });
    }
}

async function getReportById(req,res) {
    try {
        const report = await Report
            .findById(req.params.id)
            .populate("resumeId", "uploadedAt");

        if (!report) {
            return res.status(404).json({ message: "Report not found" });
        }

        if (report.userId.toString() !== req.user.id) {
            return res.status(403).json({ message: "Not authorized" });
        }

        return res.status(200).json({ report });
    } catch (error) {
        console.log(error);
        return res.status(500).json({ message: "Internal server error" });
    }
}

module.exports = {
    generateReport,
    getUserReports,
    getReportById
}