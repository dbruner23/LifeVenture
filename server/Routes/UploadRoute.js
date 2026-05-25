import express from "express";
import multer from "multer";
import { S3Client } from "@aws-sdk/client-s3";
import multerS3 from "multer-s3";
import path from "path";
import { fileURLToPath } from "url";
import { mkdirSync } from "fs";

const router = express.Router();
const __dirname = path.dirname(fileURLToPath(import.meta.url));

const buildUpload = () => {
    if (process.env.AWS_ACCESS_KEY && process.env.AWS_BUCKET_NAME) {
        const s3 = new S3Client({
            credentials: {
                accessKeyId: process.env.AWS_ACCESS_KEY,
                secretAccessKey: process.env.AWS_SECRET_KEY,
            },
            region: process.env.AWS_BUCKET_REGION,
        });

        return multer({
            storage: multerS3({
                s3,
                bucket: process.env.AWS_BUCKET_NAME,
                metadata: (req, file, cb) => cb(null, { fieldName: file.fieldname }),
                key: (req, file, cb) => {
                    const ext = path.extname(file.originalname);
                    cb(null, `uploads/${Date.now()}_${Math.random().toString(36).slice(2)}${ext}`);
                },
            }),
            limits: { fileSize: 15 * 1024 * 1024 },
            fileFilter: (req, file, cb) => {
                if (file.mimetype.startsWith("image/")) cb(null, true);
                else cb(new Error("Only image files are allowed"));
            },
        });
    }

    // Fallback to local disk storage
    const uploadDir = path.join(__dirname, "../public/images");
    mkdirSync(uploadDir, { recursive: true });

    return multer({
        storage: multer.diskStorage({
            destination: (req, file, cb) => cb(null, uploadDir),
            filename: (req, file, cb) => {
                const ext = path.extname(file.originalname);
                cb(null, `${Date.now()}_${Math.random().toString(36).slice(2)}${ext}`);
            },
        }),
        limits: { fileSize: 15 * 1024 * 1024 },
        fileFilter: (req, file, cb) => {
            if (file.mimetype.startsWith("image/")) cb(null, true);
            else cb(new Error("Only image files are allowed"));
        },
    });
};

const upload = buildUpload();

const getFileInfo = (file) => {
    // S3 upload via multer-s3 provides key and location
    if (file.key && file.location) {
        return { key: file.key, location: file.location };
    }
    // Local disk upload
    return {
        key: `images/${file.filename}`,
        location: null, // caller constructs local URL
    };
};

router.post("/", upload.single("file"), (req, res) => {
    try {
        if (!req.file) return res.status(400).json({ message: "No file uploaded" });
        res.status(200).json({ message: "File uploaded successfully", ...getFileInfo(req.file) });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

router.post("/multiple", upload.array("files", 5), (req, res) => {
    try {
        if (!req.files?.length) return res.status(400).json({ message: "No files uploaded" });
        const files = req.files.map(getFileInfo);
        res.status(200).json({ message: "Files uploaded successfully", files });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

export default router;
