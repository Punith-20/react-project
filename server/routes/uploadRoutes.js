import express from 'express';
import multer from 'multer';
import { protect } from '../middleware/auth.js';
import { uploadImageBuffer } from '../config/cloudinary.js';

const router = express.Router();
const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 5 * 1024 * 1024 }
});

router.post('/', protect, upload.single('image'), async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ message: 'No image file provided.' });
    }
    const baseUrl = `${req.protocol}://${req.get('host')}`;
    const result = await uploadImageBuffer(req.file, baseUrl);
    res.status(201).json(result);
  } catch (err) {
    res.status(500).json({ message: err.message || 'Image upload failed.' });
  }
});

export default router;
