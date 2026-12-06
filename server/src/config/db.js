import mongoose from 'mongoose';

// MongoDB'ye bağlanan fonksiyon.
// Bağlantı adresi koda yazılmaz, .env dosyasından (process.env) okunur.
export async function connectDB() {
  const uri = process.env.MONGODB_URI;
  if (!uri) {
    throw new Error('MONGODB_URI tanımlı değil. server/.env dosyasını kontrol edin.');
  }
  await mongoose.connect(uri);
  console.log('✅ MongoDB bağlantısı kuruldu');
}
