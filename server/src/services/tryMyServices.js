// tryMyServices.js — quick manual test for Azra's services. Run: node src/services/tryMyServices.js
// (not part of the PR, just for trying things out)
import { splitEqually } from './splitService.js';
import { convertToTRY } from './currencyService.js';

function check(name, amount, participants, paidBy) {
  const shares = splitEqually(amount, participants, paidBy);
  const total = shares.reduce((s, x) => s + x.amount, 0);
  console.log(total === amount ? 'PASS ✅' : 'FAIL ❌', '-', name, JSON.stringify(shares));
}

check('400 TL, 4 people', 40000, ['ali', 'ayse', 'can', 'deniz'], 'ali');
check('100 TL, 3 people, leftover goes to payer', 10000, ['ali', 'ayse', 'can'], 'ayse');
check('100 TL, payer does not participate', 10000, ['ayse', 'can', 'deniz'], 'ali');

console.log('TRY →', await convertToTRY(40000, 'TRY'));
console.log('Manual rate (45 € × 36) →', await convertToTRY(4500, 'EUR', 36));
try {
  console.log('Live rate (45 €) →', await convertToTRY(4500, 'EUR'));
} catch (e) {
  console.log('Live rate failed:', e.message);
}
