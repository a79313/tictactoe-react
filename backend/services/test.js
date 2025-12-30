import mongoose from 'mongoose';
import User from '../models/User.js';


async function main() {
  try {
    await mongoose
      .connect(process.env.MONGO_URI)
      .then(() => console.log('✅ MongoDB connected'))
      .catch((err) => console.error('❌ MongoDB error:', err));
    
    console.log("✅ Connected to MongoDB");

    const u = await User.findOne({ username: "marco12345" });
    console.log("User found:", u);
  } catch (err) {
    console.error("❌ Error:", err);
  } finally {
    mongoose.connection.close(); // optional for script
  }
}

main();
