# $ePay

Grup harcama paylaşımı ve borç kapatma web uygulaması. Web Programming dersi, 2026.

| Üye | Modül |
|---|---|
| Hüma Berra Kolukısa | A: Kullanıcılar, Kimlik Doğrulama ve Gruplar |
| Azra Ucun | B: Harcamalar, Döviz ve Geçmiş |
| Berra Ceyda Umutlu | C: Bakiyeler, Ödemeler, Raporlar ve Dashboard |

## Klasör yapısı

```
sepay/
├── server/                 → Node.js + Express REST API
│   ├── .env.example        → .env için örnek (kopyalayıp doldurun)
│   └── src/
│       ├── index.js        → sunucu, middleware sırası, route bağlantıları
│       ├── config/db.js    → MongoDB bağlantısı
│       ├── models/         → Mongoose modelleri (User, Group, Expense, Settlement)
│       ├── middleware/     → auth.js, membership.js
│       ├── routes/         → her modülün route dosyaları
│       ├── services/       → iş mantığı (bölüştürme, döviz, bakiye, sadeleştirme)
│       └── utils/          → httpError vb.
└── client/                 → React + Vite
    └── src/
        ├── api/client.js   → backend'e istek atan tek fonksiyon (api.get/post/put/del)
        ├── context/        → AuthContext (giriş yapan kullanıcı)
        ├── components/     → ortak bileşenler (ProtectedRoute, Navbar, Modal, Toast...)
        └── pages/          → sayfalar
```

## Çalıştırma

İki terminal açın, biri backend, biri frontend için.

**Backend** (`http://localhost:5000`):
```bash
cd server
npm install
cp .env.example .env      # Windows PowerShell'de de çalışır
npm run dev
```
`server/.env` içine yazılacaklar:
- `MONGODB_URI`: Grup Atlas adresi (Hüma özelden gönderir, **GitHub'a koymayın**)
- `JWT_SECRET`: Herhangi uzun bir metin
- `PORT` ve `CLIENT_URL`: Örnekteki gibi kalabilir

Test: http://localhost:5000/api/health

**Frontend** (`http://localhost:5173`):
```bash
cd client
npm install
npm run dev
```
Vite, `/api/...` isteklerini otomatik olarak 5000 portuna yönlendirir (`vite.config.js` içindeki proxy).

## Ekip sözleşmesi (ortak kurallar)

### Para
Tüm tutarlar **kuruş cinsinden tam sayı** olarak saklanır ve gönderilir: 125,50 ₺ → `12550`. Sadece ekranda gösterirken 100'e bölünür.

### Hata formatı
Backend her hatada `{ "error": "mesaj" }` döner. Route içinde hata vermek için:
```js
import { httpError } from '../utils/httpError.js';
throw httpError(404, 'Harcama bulunamadı');
```
Express 5 kullandığımız için `async` route'larda `try/catch` gerekmez; fırlatılan hata otomatik olarak merkezi hata yakalayıcıya gider.

### Backend: `requireAuth` (server/src/middleware/auth.js)
Giriş zorunlu endpoint'lerde kullanılır. İstemci `Authorization: Bearer <token>` başlığı gönderir. Başarılı olursa:
```js
req.user = { id: '665f1c...', name: 'Ali', email: 'ali@x.com', avatarColor: '#0f766e' }
// id bir STRING'dir
```

### Backend: `requireGroupMember` (server/src/middleware/membership.js)
Adresinde grup id'si olan endpoint'lerde `requireAuth`'tan **sonra** kullanılır. Grup id'sini `req.params.groupId` ya da `req.params.id`'den okur. Kullanıcı üye değilse 403 döner. Başarılı olursa grup belgesini `req.group`'a koyar:
```js
import { requireAuth } from '../middleware/auth.js';
import { requireGroupMember, loadGroupAsMember } from '../middleware/membership.js';

router.get('/:groupId/expenses', requireAuth, requireGroupMember, async (req, res) => {
  // req.user.id, req.group._id, req.group.members (ObjectId dizisi)
});
```
Adresinde grup id'si **olmayan** endpoint'lerde (ör. `PUT /api/expenses/:id`) önce kaydı bulun, sonra:
```js
await loadGroupAsMember(expense.group, req.user.id); // üye değilse 403 fırlatır
```

### Frontend: giriş yapan kullanıcı
```jsx
import { useAuth } from '../context/AuthContext.jsx';
const { user, logout } = useAuth();   // user: { id, name, email, avatarColor } ya da null
```
Korumalı sayfalar `App.jsx` içinde `<ProtectedRoute>` ile sarılır.

### Frontend: API istekleri
```js
import { api } from '../api/client.js';
const list = await api.get(`/groups/${groupId}/expenses`);
await api.post(`/groups/${groupId}/expenses`, { description: 'Market', amount: 40000 });
await api.put(`/expenses/${id}`, { amount: 50000 });
await api.del(`/expenses/${id}`);
```
Token otomatik eklenir. Hata durumunda `err.message` sunucunun mesajıdır.

### Git akışı
- `main` dalına doğrudan push yapmayın.
- Her iş için kendi dalınızı açın: `git checkout -b expenses-model`
- İşiniz bitince Pull Request açın. Code review rotasyonu: Hüma → Azra, Azra → Berra Ceyda, Berra Ceyda → Hüma.
