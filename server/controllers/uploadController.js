import multer from 'multer';
import path from 'path';
import fs from 'fs';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Detect Vercel serverless environment
const isVercel = process.env.VERCEL || process.env.NOW_BUILDER;
const uploadsDir = isVercel ? '/tmp' : path.join(__dirname, '../uploads');

if (!fs.existsSync(uploadsDir)) {
  try {
    fs.mkdirSync(uploadsDir, { recursive: true });
  } catch (e) {
    console.error('Could not create uploads directory:', e.message);
  }
}

// Memory storage fallback for serverless lambda if disk is restricted
const storage = isVercel
  ? multer.memoryStorage()
  : multer.diskStorage({
      destination: (req, file, cb) => {
        cb(null, uploadsDir);
      },
      filename: (req, file, cb) => {
        const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1e9);
        const ext = path.extname(file.originalname);
        cb(null, `file-${uniqueSuffix}${ext}`);
      }
    });

const fileFilter = (req, file, cb) => {
  const allowedMimeTypes = [
    'image/jpeg', 'image/png', 'image/webp', 'image/gif',
    'video/mp4', 'video/webm', 'video/ogg', 'video/quicktime', 'video/x-msvideo'
  ];
  const allowedExtensions = ['.jpg', '.jpeg', '.png', '.webp', '.gif', '.mp4', '.webm', '.ogg', '.mov', '.avi', '.mkv'];
  const ext = path.extname(file.originalname).toLowerCase();

  if (allowedMimeTypes.includes(file.mimetype) || allowedExtensions.includes(ext)) {
    cb(null, true);
  } else {
    cb(new Error('Invalid file format. Only video and image files are allowed.'));
  }
};

export const upload = multer({
  storage,
  fileFilter,
  limits: { fileSize: 50 * 1024 * 1024 } // 50MB limit
});

export const handleSingleUpload = (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ message: 'No file uploaded.' });
    }

    let fileUrl = '';
    if (isVercel || req.file.buffer) {
      // In serverless environment, convert to data URI
      const base64 = req.file.buffer.toString('base64');
      fileUrl = `data:${req.file.mimetype};base64,${base64}`;
    } else {
      fileUrl = `/uploads/${req.file.filename}`;
    }

    res.status(200).json({
      success: true,
      url: fileUrl,
      filename: req.file.filename || req.file.originalname,
      originalName: req.file.originalname,
      size: req.file.size,
      mimetype: req.file.mimetype
    });
  } catch (error) {
    res.status(500).json({ message: 'Error processing upload.', error: error.message });
  }
};

export const handleMultipleUpload = (req, res) => {
  try {
    if (!req.files || req.files.length === 0) {
      return res.status(400).json({ message: 'No files uploaded.' });
    }

    const uploadedFiles = req.files.map(file => {
      let fileUrl = '';
      if (isVercel || file.buffer) {
        const base64 = file.buffer.toString('base64');
        fileUrl = `data:${file.mimetype};base64,${base64}`;
      } else {
        fileUrl = `/uploads/${file.filename}`;
      }
      return {
        url: fileUrl,
        filename: file.filename || file.originalname,
        originalName: file.originalname,
        size: file.size,
        mimetype: file.mimetype
      };
    });

    res.status(200).json({
      success: true,
      files: uploadedFiles
    });
  } catch (error) {
    res.status(500).json({ message: 'Error processing uploads.', error: error.message });
  }
};
