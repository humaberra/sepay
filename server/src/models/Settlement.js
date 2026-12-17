import mongoose from 'mongoose';

// Bir üyenin başka bir üyeye yaptığı geri ödeme ("Mark as paid").
// Örnek: Deniz, Ali'ye 140,00 ₺ öder → { from: Deniz, to: Ali, amount: 14000 }
//
// Bakiyeler hiçbir yerde SAKLANMAZ; harcamalar + bu kayıtlardan her istekte
// yeniden hesaplanır (bkz. services/balance.service.js).
const settlementSchema = new mongoose.Schema(
  {
    group: { type: mongoose.Schema.Types.ObjectId, ref: 'Group', required: true, index: true },
    from: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true }, // ödeyen (borçlu)
    to: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true }, // alan (alacaklı)
    amount: { type: Number, required: true, min: 1 }, // kuruş cinsinden tam sayı
    date: { type: Date, default: Date.now },
    createdBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' }, // kaydı giren kişi
  },
  { timestamps: true }
);

export default mongoose.model('Settlement', settlementSchema);
