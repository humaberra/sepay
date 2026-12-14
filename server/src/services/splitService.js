// splitService.js — Module B (Azra)
// Splits an expense EQUALLY between participants. Amounts are in kuruş.
// Leftover kuruş goes to the payer if they participate, otherwise to the first participant.
import { httpError } from '../utils/httpError.js';

export function splitEqually(amount, participants, paidBy) {
  if (!Number.isInteger(amount) || amount <= 0) {
    throw httpError(400, 'Amount must be a positive whole number (in kuruş)');
  }
  if (!Array.isArray(participants) || participants.length === 0) {
    throw httpError(400, 'Select at least one participant');
  }

  // Count each person once and turn ids into strings
  const people = [...new Set(participants.map(String))];
  const payer = String(paidBy);

  const perPerson = Math.floor(amount / people.length); // 10000 / 3 → 3333
  const remainder = amount - perPerson * people.length; // 10000 - 9999 → 1
  const remainderGoesTo = people.includes(payer) ? payer : people[0];

  return people.map((user) => ({
    user,
    amount: user === remainderGoesTo ? perPerson + remainder : perPerson,
  }));
}
