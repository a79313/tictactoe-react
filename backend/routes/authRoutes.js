import express from 'express';
import { generateCookie } from '../utils/cookie.js';
import User from '../models/User.js';
import { CRYPTO } from '../utils/crypto.js';
import { sign } from '../utils/token.js';
import { auth } from '../middleware/auth.js';
import {removeCookie } from '../utils/cookie.js';

const COOKIE_NAME = process.env.COOKIE_NAME || 'auth_token';

const router = express.Router();
router.post('/logout', (req, res) => {
  res.setHeader('Set-Cookie', removeCookie(COOKIE_NAME));
  return res.status(200).json({ ok: true });
});

// REGISTER
router.post('/register', async (req, res) => {
  try {
    const { username, password } = req.body;

    if (!username || !password) {
      return res.status(400).json({ error: 'Missing username or password' });
    }

    const userExists = await User.findOne({ username });
    if (userExists) return res.status(400).json({ error: 'Username already exists' });

    // hash the password
    const [hash, salt] = await CRYPTO.hash(password);

    // create the user
    const user = await User.create({
      username,
      hash,
      salt,
      wins: 0,
      losses: 0,
    });

    // sign token
    const token = await sign(user._id.toString());

    // set cookie
    res.setHeader('Set-Cookie', generateCookie(token, 'auth_token'));

    res.status(201).json({
      user: { username: user.username },
    });
  } catch (err) {
    console.error('Register error:', err);
    res.status(500).json({ error: err.message });
  }
});
router.get('/me', auth, async (req, res) => {
  try {
    const userId = req.user?.id;
    if (!userId) return res.status(401).json({ error: 'Unauthorized' });

const user = await User.findById(userId)
  .select('_id username avatarUrl wins losses')
  .lean();
    if (!user) return res.status(401).json({ error: 'User not found' });

    return res.json({
      user: { _id: user._id, username: user.username, avatarUrl: user.avatarUrl, wins: user.wins, losses: user.losses },
    });
  } catch (e) {
    return res.status(500).json({ error: 'Failed to load user' });
  }
});
// LOGIN
router.post('/login', async (req, res) => {
  try {
    const { username, password } = req.body;

    if (!username || !password) {
      return res.status(400).json({ error: 'Missing username or password' });
    }

    const user = await User.findOne({ username });
    if (!user) return res.status(400).json({ error: 'invalid username' });

    // compute hash
    const [computedHash] = await CRYPTO.hash(password, user.salt);
    if (computedHash !== user.hash) return res.status(400).json({ error: 'invalid password' });

    const token = await sign(user._id.toString());
    res.setHeader('Set-Cookie', generateCookie(token, 'auth_token'));
    


    res.json({
      user: { username: user.username, wins: user.wins, losses: user.losses },
      
    });
  } catch (err) {
    console.error('Login error:', err);
    res.status(500).json({ error: err.message });
  }
});

export default router;
