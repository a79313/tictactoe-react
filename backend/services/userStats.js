import User from "../models/User.js";

export async function addWin(username) {
  const user = await User.findOne({ username });
  if (!user) throw new Error("User not found");

  user.wins += 1;
  await user.save();

  return user;
}

export async function addLoss(username) {
  const user = await User.findOne({ username });
  if (!user) throw new Error("User not found");

  user.losses += 1;
  await user.save();

  return user;
}

export async function addDraw(username) {
  const user = await User.findOne({ username });
  if (!user) throw new Error("User not found");

  user.draws += 1;
  await user.save();

  return user;
}
