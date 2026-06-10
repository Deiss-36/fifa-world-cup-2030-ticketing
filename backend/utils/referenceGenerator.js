const crypto = require('crypto');

function generateBookingReference() {
  const suffix = crypto.randomBytes(4).toString('hex').toUpperCase();
  return `BK-2030-${suffix}`;
}

function generateTicketId(seatId) {
  const suffix = crypto.randomBytes(4).toString('hex').toUpperCase();
  return `TIC-2030-${suffix}-S${seatId}`;
}

function generatePaymentReference() {
  const suffix = crypto.randomBytes(5).toString('hex').toUpperCase();
  return `PAY-2030-${suffix}`;
}

module.exports = {
  generateBookingReference,
  generateTicketId,
  generatePaymentReference
};
