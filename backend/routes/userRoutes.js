import { Router } from 'express';
import User from '../models/User.js';
import { auth } from '../middleware/auth.js';
import FriendRequest from '../models/FriendRequest.js';
import avatarRoutes from './avatarRoutes.js';

import { addWin } from "../services/userStats.js";
import { get } from 'node:http';
const router = Router();


router.get('/leaderboard', async (req, res) => {
  try {
    const rows = await User.find({}, { username: 1, wins: 1, _id: 0 })
      .sort({ wins: -1, _id: 1 })
      .limit(50)
      .lean();

    return res.status(200).json({ data: rows });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ message: 'Failed to load leaderboard' });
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

router.get('/search', auth, async (req, res) => {
  try {
    const q = (req.query.q || '').trim();
    const currentUserId = req.user.id;

    if (q.length < 2) {
      return res.json([]);
    }

    const users = await User.find(
      {
        username: { $regex: `^${q}`, $options: 'i' },
        _id: { $ne: currentUserId },
      },
      { username: 1, wins: 1, losses: 1 }
    )
      .limit(10)
      .lean();

    if (!users.length) return res.json([]);

    const userIds = users.map(u => u._id);

    const currentUser = await User.findById(currentUserId, { friends: 1 }).lean();

    const friendsSet = new Set(
      (currentUser.friends || []).map(id => id.toString())
    );

    const requests = await FriendRequest.find({
      $or: [
        { requester: currentUserId, recipient: { $in: userIds } },
        { recipient: currentUserId, requester: { $in: userIds } },
      ],
      status: 1,
    }).lean();

    const sentSet = new Set();
    const receivedSet = new Set();

    for (const r of requests) {
      if (r.requester.toString() === currentUserId) {
        sentSet.add(r.recipient.toString());
      } else {
        receivedSet.add(r.requester.toString());
      }
    }

    res.json(
      users.map(u => ({
        ...u,
        isFriend: friendsSet.has(u._id.toString()),
        requestSent: sentSet.has(u._id.toString()),
        requestReceived: receivedSet.has(u._id.toString()),
      }))
    );
  } catch (err) {
    res.status(500).json({ error: err.message });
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
router.get('/friends', auth, async (req, res) => {
  try {
    const userId = req.user.id;

    const user = await User.findById(userId)
      .populate('friends', 'username wins losses')
      .lean();

    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }

    res.json(user.friends || []);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});
router.use('/', avatarRoutes);
export default router;