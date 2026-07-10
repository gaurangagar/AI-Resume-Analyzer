const Resume = require('../models/resume.model');
const { PDFParse } = require('pdf-parse');
const multer = require('multer');

const upload = multer({
    storage: multer.memoryStorage(),
    limits: { fileSize: 5 * 1024 * 1024 },
    fileFilter: (req, file, cb) => {
        if (file.mimetype === 'application/pdf') {
            cb(null, true)
        } else {
            cb(new Error('Invalid file type'), false)
        }
    }
});

async function uploadResume(req, res) {
    try {
        const file = req.file;
        if (!file) {
            return res.status(400).json({ message: 'No file uploaded' });
        }
        const uint8Array = new Uint8Array(file.buffer);

        const parser = new PDFParse(uint8Array);
        const result = await parser.getText();

        const resume = new Resume({
            userId: req.user.userId,
            fileName: file.originalname,
            text: result.text
        });

        await resume.save();

        return res.status(201).json({
            success: true,
            message: "Resume uploaded successfully",
            resume
        });
    } catch (error) {
        console.log(error);
        res.status(500).json({ message: error.message })
    }
}

async function getResumes(req, res) {
    try {
        const userId = req.user.userId;
        const resumes = await Resume.find({ userId }).sort({ createdAt: -1 });
        res.status(200).json(resumes);
    } catch (error) {
        console.log(error);
        res.status(500).json({ message: 'Server error' })
    }
}

module.exports = {
    upload,
    uploadResume,
    getResumes
}