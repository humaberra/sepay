// Backend'e istek atan TEK fonksiyon. Tüm modüller bunu kullanır.
//
// - Adresin başına otomatik '/api' ekler.
// - Giriş yapılmışsa token'ı Authorization başlığına ekler.
// - Gövdeyi JSON'a çevirir, cevabı JSON olarak döndürür.
// - Sunucu hata dönerse (4xx/5xx) sunucunun mesajıyla Error fırlatır.
//
// Kullanım örnekleri:
//   const expenses = await api.get(`/groups/${groupId}/expenses?category=Food`);
//   const created  = await api.post(`/groups/${groupId}/expenses`, { description: 'Market', amount: 40000 });
//   await api.put(`/expenses/${id}`, { amount: 50000 });
//   await api.del(`/expenses/${id}`);
//
// Hata yakalama:
//   try { ... } catch (err) { setError(err.message); }

const TOKEN_KEY = 'sepay_token';

export const tokenStorage = {
  get: () => localStorage.getItem(TOKEN_KEY),
  set: (t) => localStorage.setItem(TOKEN_KEY, t),
  clear: () => localStorage.removeItem(TOKEN_KEY),
};

async function request(method, path, body) {
  const headers = {};
  const token = tokenStorage.get();
  if (token) headers.Authorization = `Bearer ${token}`;
  if (body !== undefined) headers['Content-Type'] = 'application/json';

  const res = await fetch(`/api${path}`, {
    method,
    headers,
    body: body !== undefined ? JSON.stringify(body) : undefined,
  });

  const data = res.status === 204 ? null : await res.json().catch(() => null);
  if (!res.ok) {
    const err = new Error(data?.error || `İstek başarısız (${res.status})`);
    err.status = res.status;
    throw err;
  }
  return data;
}

export const api = {
  get: (path) => request('GET', path),
  post: (path, body) => request('POST', path, body),
  put: (path, body) => request('PUT', path, body),
  del: (path) => request('DELETE', path),
};
