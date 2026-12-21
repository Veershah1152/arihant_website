import express from 'express';
import { protect, requireAdmin } from '../middleware/auth.js';
import { uploadImage } from '../middleware/upload.js';
import { ApiError } from '../utils/apiError.js';

const router = express.Router();

// POST /api/uploads/image (admin)
router.post('/image', protect, requireAdmin, uploadImage.single('image'), (req, res, next) => {
  if (!req.file) {
    return next(new ApiError(400, 'Please select an image file to upload.'));
  }
  const baseUrl = `${req.protocol}://${req.get('host')}`;
  res.status(201).json({
    success: true,
    url: `${baseUrl}/uploads/${req.file.filename}`,
    filename: req.file.filename,
  });
});

export default router;
