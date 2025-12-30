import { Router } from 'express';
import User from '../models/User.js';
import { auth } from '../middleware/auth.js';

import { addWin } from "../services/userStats.js";
import { get } from 'node:http';
const router = Router();


router.get('/leaderboard', auth, async (req, res, next) => {
  try {
    const rows = await User.find({}, { username: 1, wins: 1, _id: 0 })
      .sort({ wins: -1, _id: 1 })
      .lean();
    return res.status(200).json({ data: rows });
  } catch (err) {
    console.log(err.message);
  }
});

router.get('/deleteUsers', async (req, res, next) => {
  try {
    const result = await User.deleteMany({});
    return res.json({ deleted: result.deletedCount });
  } catch (err) {
    next(err);
  }
});

router.get('/getUsers', async (req, res) => {
  try {
    const users = await User.find({});
    return res.json({ users: [users] });
  } catch (err) {
    console.log(err.message);
  }
});
router.get('/getUser/:username', async (req, res) => {
  try {
    const { username } = req.params;
    const user = await User.findOne({ username });
    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }
    return res.status(200).json({ user });
  } catch (err) {
    console.log(err.message);
  }
});

router.put('/updateWins', async (req, res) => {
  try {
    const { username } = req.body;
    const user = await addWin(username);
    res.status(200).json({
      message: "Wins updated",
      wins: user.wins,
    });
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

export default router;