import mongoose from 'mongoose';

const groupSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    description: { type: String, default: '', trim: true },
    type: { type: String, enum: ['Home', 'Trip', 'Project', 'Other'], default: 'Other' },
    inviteCode: { type: String, required: true, unique: true }, // 6 karakter, ör. K7P2QX
    // M:N ilişki: grubun üyeleri, User belgelerine referans dizisi
    members: [{ type: mongoose.Schema.Types.ObjectId, ref: 'User' }],
    createdBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  },
  { timestamps: true }
);

export default mongoose.model('Group', groupSchema);
