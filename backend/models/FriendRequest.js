// models/FriendRequest.ts
import mongoose, { Schema, Types } from 'mongoose';

const FriendRequestSchema = new Schema(
  {
    requester: {
      type: Types.ObjectId,
      ref: 'User',
      required: true,
    },
    recipient: {
      type: Types.ObjectId,
      ref: 'User',
      required: true,
    },
    status: {
      type: Number,
      enum: [1, 2, 3],
      default: 1,
      required: true,
    },
  },
  { timestamps: true }
);

// prevent duplicate pending requests
FriendRequestSchema.index(
  { requester: 1, recipient: 1 },
  { unique: true }
);

export default mongoose.model('FriendRequest', FriendRequestSchema);
