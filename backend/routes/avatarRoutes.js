import multer from 'multer';
import path from 'path';
import fs from 'fs';
import User from '../models/User.js';
import {auth} from '../middleware/auth.js';
import express from 'express';



const AVATAR_DIR = path.join(process.cwd(), 'uploads/avatars');
fs.mkdirSync(AVATAR_DIR, { recursive: true });

const storage = multer.diskStorage({
  destination: AVATAR_DIR,
  filename: (req, file, cb) => {
    cb(null, `${req.user.id}.webp`);
  },
});

const upload = multer({
  storage,
  limits: { fileSize: 2 * 1024 * 1024 }, // 2MB
  fileFilter: (req, file, cb) => {
    if (!file.mimetype.startsWith('image/')) {
      return cb(new Error('Only images allowed'));
    }
    cb(null, true);
  },
});

const router = express.Router();

router.post(
  '/me/avatar',
  auth,
  upload.single('avatar'),
  async (req, res) => {
    const avatarUrl = `/uploads/avatars/${req.user.id}.webp`;

    await User.findByIdAndUpdate(req.user.id, { avatarUrl });

    res.json({ avatarUrl });
  }
);

export default router;
