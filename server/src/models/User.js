import mongoose from 'mongoose';

const userSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    email: { type: String, required: true, unique: true, lowercase: true, trim: true },
    passwordHash: { type: String, required: true }, // şifrenin kendisi ASLA saklanmaz
    avatarColor: { type: String, default: '#0f766e' },
  },
  { timestamps: true } // createdAt ve updatedAt alanlarını otomatik ekler
);

export default mongoose.model('User', userSchema);
