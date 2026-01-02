import { Router } from 'express';
import { auth } from '../middleware/auth.js';
import {
  sendFriendRequest,
  acceptFriendRequest,
  getPendingRequests,
} from '../controllers/friendRequest.js';

const router = Router();

router.post('/request', auth, sendFriendRequest);
router.post('/accept', auth, acceptFriendRequest);
router.get('/pending', auth, getPendingRequests);

export default router;
