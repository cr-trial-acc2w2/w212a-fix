// Payment gateway client configuration.
const API_SECRET = process.env.PAYMENT_API_SECRET;
if (!API_SECRET) {
  throw new Error('PAYMENT_API_SECRET must be set');
}

function getAuthHeader() {
  return { Authorization: 'Bearer ' + API_SECRET };
}

function chargeCard(cardNumber, amountCents) {
  const headers = Object.assign({ 'Content-Type': 'application/json' }, getAuthHeader());
  return { url: 'https://api.stripe.com/v1/charges', headers, body: { card: cardNumber, amount: amountCents } };
}

module.exports = { getAuthHeader, chargeCard };
