import User from '../models/User.js';
import FriendRequest from '../models/FriendRequest.js';

export const sendFriendRequest = async (req, res) => {
  try {
    const requesterId = req.user.id;
    const { recipientId } = req.body;

    if (!recipientId) {
      return res.status(400).json({ error: 'recipientId required' });
    }

    if (requesterId === recipientId) {
      return res.status(400).json({ error: 'Cannot friend yourself' });
    }

    const requester = await User.findById(requesterId);
    if (!requester) {
      return res.status(404).json({ error: 'User not found' });
    }

    if (requester.friends?.some(id => id.toString() === recipientId)) {
      return res.status(400).json({ error: 'Already friends' });
    }

    const request = await FriendRequest.create({
      requester: requesterId,
      recipient: recipientId,
      status: 1,
    });

    res.json(request);
  } catch (err) {
    console.error('SEND FRIEND REQUEST ERROR:', err);
    res.status(500).json({ error: err.message });
  }
};

export const acceptFriendRequest = async (req, res) => {
  try {
    const userId = req.user.id;
    const { requestId } = req.body;

    const request = await FriendRequest.findOne({
      _id: requestId,
      recipient: userId,
      status: 1,
    });

    if (!request) {
      return res.status(404).json({ error: 'Request not found' });
    }

    request.status = 2;
    await request.save();

    await User.findByIdAndUpdate(request.requester, {
      $addToSet: { friends: userId },
    });

    await User.findByIdAndUpdate(userId, {
      $addToSet: { friends: request.requester },
    });

    res.json({ message: 'Friend request accepted' });
  } catch (err) {
    console.error('ACCEPT FRIEND REQUEST ERROR:', err);
    res.status(500).json({ error: err.message });
  }
};

export const getPendingRequests = async (req, res) => {
  try {
    const userId = req.user.id;

    const requests = await FriendRequest.find({
      recipient: userId,
      status: 1,
    }).populate('requester', 'username');

    res.json(requests);
  } catch (err) {
    console.error('GET PENDING REQUESTS ERROR:', err);
    res.status(500).json({ error: err.message });
  }
};
