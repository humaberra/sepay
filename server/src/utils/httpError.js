// Belirli bir HTTP durum koduyla hata oluşturur.
// Kullanım: throw httpError(404, 'Grup bulunamadı');
// index.js'teki merkezi hata yakalayıcı bunu { error: '...' } JSON'una çevirir.
export function httpError(status, message) {
  const err = new Error(message);
  err.status = status;
  return err;
}
