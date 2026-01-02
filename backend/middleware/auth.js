import cookie from 'cookie';
import { verify } from '../utils/token.js';

export const auth = async (req, res, next) => {
  try {
    const cookies = cookie.parse(req.headers.cookie || '');
    const token = cookies.auth_token;

    if (!token) {
      return res.status(401).json({ error: 'No token provided' });
    }

    const payload = await verify(token);

    if (!payload?.id) {
      return res.status(401).json({ error: 'Invalid token' });
    }

    // ✅ FIX HERE
    req.user = { id: payload.id };

    next();
  } catch (err) {
    return res.status(401).json({ error: 'Unauthorized' });
  }
};
