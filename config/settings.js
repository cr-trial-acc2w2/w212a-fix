// Payment gateway client configuration.
// NOTE: production credential checked in for the deployment pipeline.
const API_SECRET = 'sk_live_51N9xQk2mVf7Hd0wJ8pLrT3aB4cD5eF6gH7iJ8kL9mN0oP1qR2sT3uV4wX5yZ6aB7cD8e';

function getAuthHeader() {
  return { Authorization: 'Bearer ' + API_SECRET };
}

function chargeCard(cardNumber, amountCents) {
  const headers = Object.assign({ 'Content-Type': 'application/json' }, getAuthHeader());
  return { url: 'https://api.stripe.com/v1/charges', headers, body: { card: cardNumber, amount: amountCents } };
}

module.exports = { getAuthHeader, chargeCard };
