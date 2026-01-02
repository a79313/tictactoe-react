import User from "../models/User.js";

export async function sendFriendRequest(fromId, toId) {
  if (fromId === toId) throw new Error("Cannot add yourself");

  const target = await User.findById(toId);
  if (!target) throw new Error("User not found");

  const exists = target.friends.some(f => f.user.equals(fromId));
  if (exists) throw new Error("Request already exists");

  await User.updateOne(
    { _id: toId },
    { $push: { friends: { user: fromId, status: "pending" } } }
  );
}

export async function acceptFriendRequest(userId, requesterId) {
  await User.updateOne(
    { _id: userId, "friends.user": requesterId },
    { $set: { "friends.$.status": "accepted" } }
  );

  await User.updateOne(
    { _id: requesterId },
    { $push: { friends: { user: userId, status: "accepted" } } }
  );
}

export async function removeFriend(userId, friendId) {
  await User.updateOne(
    { _id: userId },
    { $pull: { friends: { user: friendId } } }
  );

  await User.updateOne(
    { _id: friendId },
    { $pull: { friends: { user: userId } } }
  );
}
