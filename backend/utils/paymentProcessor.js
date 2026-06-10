const db = require('../config/database');
const { generateBookingReference, generatePaymentReference } = require('./referenceGenerator');
const { processPaymentConfirmation } = require('./paymentConfirmation');

function validateCardPayment(cardData) {
  const digits = (cardData.number || '').replace(/\s/g, '');
  if (digits.length < 16) {
    return { valid: false, message: 'Invalid card number' };
  }
  if (!/^\d{2}\/\d{2}$/.test(cardData.expiry || '')) {
    return { valid: false, message: 'Invalid card expiry' };
  }
  if ((cardData.cvv || '').length < 3) {
    return { valid: false, message: 'Invalid CVV' };
  }
  if (!(cardData.name || '').trim()) {
    return { valid: false, message: 'Cardholder name required' };
  }
  return { valid: true, cardLastFour: digits.slice(-4) };
}

async function processPayment(connection, bookingId, paymentMethod, amount, cardData = null) {
  let cardLastFour = null;
  let transactionId = generatePaymentReference();

  if (paymentMethod === 'card') {
    const validation = validateCardPayment(cardData || {});
    if (!validation.valid) {
      throw new Error(validation.message);
    }
    cardLastFour = validation.cardLastFour;
  } else if (paymentMethod === 'paypal' || paymentMethod === 'wallet') {
    transactionId = `${paymentMethod.toUpperCase()}-${transactionId}`;
  } else {
    throw new Error('Unsupported payment method');
  }

  const paymentReference = generatePaymentReference();

  const [existingPayments] = await connection.execute(
    'SELECT id FROM payments WHERE booking_id = ? AND status = ?',
    [bookingId, 'completed']
  );

  if (existingPayments.length > 0) {
    const [payments] = await connection.execute(
      'SELECT * FROM payments WHERE booking_id = ? AND status = ? ORDER BY id DESC LIMIT 1',
      [bookingId, 'completed']
    );
    return payments[0];
  }

  const [paymentResult] = await connection.execute(
    `INSERT INTO payments (booking_id, payment_reference, payment_method, amount, status, transaction_id, card_last_four, paid_at)
     VALUES (?, ?, ?, ?, 'completed', ?, ?, NOW())`,
    [bookingId, paymentReference, paymentMethod, amount, transactionId, cardLastFour]
  );

  const [payments] = await connection.execute(
    'SELECT * FROM payments WHERE id = ?',
    [paymentResult.insertId]
  );

  return payments[0];
}

async function createBookingWithPayment({
  connection,
  userId,
  matchId,
  seatIds,
  paymentMethod,
  cardData,
  totalAmount
}) {
  const placeholders = seatIds.map(() => '?').join(',');
  const [seats] = await connection.execute(
    `SELECT s.*, mp.price
     FROM seats s
     JOIN match_pricing mp ON s.category_id = mp.category_id AND mp.match_id = ?
     WHERE s.id IN (${placeholders}) AND s.status = 'available'`,
    [matchId, ...seatIds]
  );

  if (seats.length !== seatIds.length) {
    throw new Error('Some seats are not available');
  }

  const calculatedTotal = seats.reduce((sum, seat) => sum + parseFloat(seat.price), 0);
  const bookingReference = generateBookingReference();

  const [bookingResult] = await connection.execute(
    `INSERT INTO bookings (user_id, match_id, total_amount, booking_reference, status)
     VALUES (?, ?, ?, ?, 'payment_pending')`,
    [userId, matchId, totalAmount || calculatedTotal, bookingReference]
  );

  const bookingId = bookingResult.insertId;

  for (const seat of seats) {
    await connection.execute(
      'UPDATE seats SET status = ? WHERE id = ?',
      ['sold', seat.id]
    );
    await connection.execute(
      'INSERT INTO booking_seats (booking_id, seat_id, price) VALUES (?, ?, ?)',
      [bookingId, seat.id, seat.price]
    );
  }

  const payment = await processPayment(
    connection,
    bookingId,
    paymentMethod,
    totalAmount || calculatedTotal,
    cardData
  );

  await connection.execute(
    'UPDATE bookings SET status = ? WHERE id = ?',
    ['confirmed', bookingId]
  );

  return { bookingId, bookingReference, payment, totalAmount: totalAmount || calculatedTotal };
}

module.exports = {
  validateCardPayment,
  processPayment,
  createBookingWithPayment
};
