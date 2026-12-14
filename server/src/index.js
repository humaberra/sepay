import 'dotenv/config'; // .env dosyasındaki değerleri process.env'e yükler
import express from 'express';
import cors from 'cors';
import { connectDB } from './config/db.js';
import authRoutes from './routes/auth.routes.js';
import userRoutes from './routes/users.routes.js';
import groupRoutes from './routes/groups.routes.js';
import expenseRoutes from './routes/expenses.routes.js';
import balanceRoutes from './routes/balances.routes.js';
import dashboardRoutes from './routes/dashboard.routes.js';

const app = express();

// ---------- Middleware'ler (her istekte sırayla çalışır) ----------
// 1) CORS: React uygulamasının (başka bir adres/port) bu API'ye istek atmasına izin verir.
app.use(cors({ origin: process.env.CLIENT_URL }));
// 2) Gelen isteklerin JSON gövdesini okuyup req.body'ye koyar.
app.use(express.json());

// ---------- Route'lar ----------
// Sunucunun ayakta olduğunu test etmek için basit bir endpoint.
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', message: '$ePay API çalışıyor' });
});

// Modül route'ları
app.use('/api/auth', authRoutes);
app.use('/api/users', userRoutes);
app.use('/api/groups', groupRoutes);
app.use('/api', expenseRoutes); // /api/groups/:groupId/expenses ve /api/expenses/:id
app.use('/api/groups', balanceRoutes); // Modül C: /:groupId/balances, /settlements, /reports
app.use('/api/dashboard', dashboardRoutes);

// ---------- Bulunamayan adresler (404) ----------
app.use((req, res) => {
  res.status(404).json({ error: 'Endpoint bulunamadı' });
});

// ---------- Merkezi hata yakalayıcı ----------
// Bir route'ta hata fırlatılırsa (throw) Express onu buraya getirir.
// 4 parametre alması Express'e bunun hata middleware'i olduğunu söyler.
app.use((err, req, res, next) => {
  // Mongoose doğrulama hataları (ör. çok uzun açıklama, geçersiz id) kullanıcı hatasıdır → 400
  if (!err.status && (err.name === 'ValidationError' || err.name === 'CastError')) err.status = 400;
   // Sadece beklenmedik sunucu hatalarını (500) terminale yaz; 400/401/404 gibi beklenen hataları değil
  if (!err.status || err.status >= 500) console.error(err);
  res.status(err.status || 500).json({ error: err.message || 'Sunucu hatası' });
});

// ---------- Sunucuyu başlat ----------
const PORT = process.env.PORT || 5000;

connectDB()
  .then(() => {
    app.listen(PORT, () => console.log(`🚀 Sunucu http://localhost:${PORT} adresinde çalışıyor`));
  })
  .catch((err) => {
    console.error('❌ MongoDB bağlantı hatası:', err.message);
    process.exit(1);
  });
