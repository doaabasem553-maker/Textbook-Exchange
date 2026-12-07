import mongoose from 'mongoose';

const userSchema = new mongoose.Schema({
  name: { type: String, required: true, trim: true, maxlength: 80 },
  email: { type: String, required: true, unique: true, lowercase: true, trim: true },
  passwordHash: { type: String, required: true },
  campus: { type: String, required: true, trim: true },
  role: { type: String, enum: ['student', 'moderator'], default: 'student' },
  wishlist: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Book' }],
}, { timestamps: true });

export default mongoose.model('User', userSchema);
