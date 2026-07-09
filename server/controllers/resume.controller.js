const Resume = require('../models/resume.model');
const PDFParse = require('pdf-parse');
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

async function uploadResume(req,res) {
    try {
        const files=req.files;
        if(!files || files.length===0) {
            return res.status(400).json({message:'No files uploaded'});
        }
        const uploadedResumes=await Promise.all(files.map(async file=>{
            const data=await PDFParse(file.buffer);
            const resume=new Resume({
                filename:file.originalname,
                fileBuffer:file.buffer,
                content:data.text
            });
            return await resume.save();
        }));
    } catch (error) {
        console.log(error);
        res.status(500).json({message:'Server error'})
    }
}

async function getResumes(req,res) {
    try {
        const resumes=await Resume.find({userId:req.user.id}).sort({createdAt:-1});
        res.status(200).json(resumes);
    } catch (error) {
        console.log(error);
        res.status(500).json({message:'Server error'})
    }
}

module.exports={
    upload,
    uploadResume,
    getResumes
}