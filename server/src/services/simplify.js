// Borç sadeleştirme algoritması (F6).
//
// Girdi:  bakiyeler → { userId: kuruş }
//         pozitif = alacaklı (para alacak), negatif = borçlu (para ödeyecek)
//         Toplamları her zaman 0'dır (biri ne kadar alacaklıysa diğerleri o kadar borçlu).
// Çıktı:  ödeme listesi → [{ from, to, amount }]
//
// Fikir (açgözlü / greedy yöntem):
//   1) En çok borçlu olan kişiyi ve en çok alacaklı olan kişiyi bul.
//   2) Borçlu, alacaklıya ikisinin tutarından KÜÇÜK olanı öder.
//   3) Bu ödemeyle en az biri sıfırlanır ve listeden çıkar.
//   4) Herkes sıfırlanana kadar tekrarla.
// Her adımda en az bir kişi kapandığı için en fazla (kişi sayısı − 1) ödeme çıkar.
//
// Örnek: Ali +260, Ayşe 0, Can −120, Deniz −140
//   → Deniz → Ali 140, Can → Ali 120   (2 ödeme)
export function simplifyDebts(balances) {
  const debtors = []; // { id, amount } amount pozitif tutulur (ne kadar borçlu)
  const creditors = [];

  for (const [id, balance] of Object.entries(balances)) {
    if (balance < 0) debtors.push({ id, amount: -balance });
    else if (balance > 0) creditors.push({ id, amount: balance });
  }

  const payments = [];

  while (debtors.length > 0 && creditors.length > 0) {
    // En büyükler başta olsun. Eşitlikte id'ye göre sırala → sonuç her seferinde aynı çıkar.
    const byAmountDesc = (a, b) => b.amount - a.amount || a.id.localeCompare(b.id);
    debtors.sort(byAmountDesc);
    creditors.sort(byAmountDesc);

    const debtor = debtors[0];
    const creditor = creditors[0];
    const amount = Math.min(debtor.amount, creditor.amount);

    payments.push({ from: debtor.id, to: creditor.id, amount });

    debtor.amount -= amount;
    creditor.amount -= amount;
    if (debtor.amount === 0) debtors.shift();
    if (creditor.amount === 0) creditors.shift();
  }

  return payments;
}
