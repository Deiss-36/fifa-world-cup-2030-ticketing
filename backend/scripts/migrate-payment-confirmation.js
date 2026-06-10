const mysql = require('mysql2/promise');
require('dotenv').config();

async function migrate() {
  const connection = await mysql.createConnection({
    host: process.env.DB_HOST || 'localhost',
    user: process.env.DB_USER || 'root',
    password: process.env.DB_PASSWORD || '',
    database: process.env.DB_NAME || 'fifa_world_cup_2030'
  });

  try {
    console.log('Running payment confirmation migration...');

    const [bookingRefCol] = await connection.execute(
      `SELECT COLUMN_NAME FROM INFORMATION_SCHEMA.COLUMNS
       WHERE TABLE_SCHEMA = ? AND TABLE_NAME = 'bookings' AND COLUMN_NAME = 'booking_reference'`,
      [process.env.DB_NAME || 'fifa_world_cup_2030']
    );
    if (bookingRefCol.length === 0) {
      await connection.execute(
        'ALTER TABLE bookings ADD COLUMN booking_reference VARCHAR(50) UNIQUE AFTER total_amount'
      );
      console.log('Added booking_reference column to bookings');
    }

    await connection.execute(`
      ALTER TABLE bookings
      MODIFY COLUMN status ENUM('pending', 'payment_pending', 'confirmed', 'cancelled') DEFAULT 'pending'
    `);
    console.log('Updated bookings status enum');

    await connection.execute(`
      CREATE TABLE IF NOT EXISTS payments (
        id INT AUTO_INCREMENT PRIMARY KEY,
        booking_id INT NOT NULL,
        payment_reference VARCHAR(50) UNIQUE NOT NULL,
        payment_method ENUM('card', 'paypal', 'wallet') NOT NULL DEFAULT 'card',
        amount DECIMAL(10,2) NOT NULL,
        currency VARCHAR(3) NOT NULL DEFAULT 'USD',
        status ENUM('pending', 'completed', 'failed', 'refunded') DEFAULT 'pending',
        transaction_id VARCHAR(255),
        card_last_four VARCHAR(4),
        paid_at TIMESTAMP NULL,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
        FOREIGN KEY (booking_id) REFERENCES bookings(id) ON DELETE CASCADE
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4
    `);
    console.log('Payments table ready');

    await connection.execute(`
      CREATE TABLE IF NOT EXISTS email_logs (
        id INT AUTO_INCREMENT PRIMARY KEY,
        booking_id INT NOT NULL,
        email_type ENUM('payment_confirmation', 'ticket_resend') NOT NULL DEFAULT 'payment_confirmation',
        recipient_email VARCHAR(255) NOT NULL,
        status ENUM('pending', 'sent', 'failed') DEFAULT 'pending',
        message_id VARCHAR(255),
        error_message TEXT,
        sent_at TIMESTAMP NULL,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (booking_id) REFERENCES bookings(id) ON DELETE CASCADE,
        INDEX idx_booking_email_type (booking_id, email_type, status)
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4
    `);
    console.log('Email logs table ready');

    console.log('Migration completed successfully!');
  } catch (error) {
    console.error('Migration failed:', error);
    process.exit(1);
  } finally {
    await connection.end();
  }
}

migrate();
