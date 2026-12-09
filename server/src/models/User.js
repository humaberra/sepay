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


// Kullanıcıyı istemciye gönderilecek güvenli hale çevirir (passwordHash ASLA gönderilmez).
export function toPublicUser(user) {
  return {
    id: user._id.toString(),
    name: user.name,
    email: user.email,
    avatarColor: user.avatarColor,
  };
}