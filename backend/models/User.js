import mongoose from 'mongoose';

const { Schema } = mongoose;

const UserSchema = new Schema({
  username: { type: String, required: true, unique: true },
  hash: String,
  salt: String,
  wins: Number,
  losses: Number,
  friends: [{ type: Schema.Types.ObjectId, ref: 'User' }],
  avatarUrl: {
    type: String,
    default: null,
  },
});

export default mongoose.model('User', UserSchema);
