const mysql = require('mysql2/promise');
require('dotenv').config();

async function initDatabase() {
  try {
    console.log('Connecting to MySQL to verify/create database...');
    const dbName = process.env.DB_NAME || 'fifa_world_cup_2030';
    
    // Connect without a database name to create it if it doesn't exist
    const tempConnection = await mysql.createConnection({
      host: process.env.DB_HOST || 'localhost',
      user: process.env.DB_USER || 'root',
      password: process.env.DB_PASSWORD || ''
    });
    
    await tempConnection.query(`CREATE DATABASE IF NOT EXISTS \`${dbName}\``);
    console.log(`Database '${dbName}' verified/created.`);
    await tempConnection.end();

    // Now import config/database, which will successfully connect
    const db = require('../config/database');
    const bcrypt = require('bcryptjs');

    console.log('Initializing MySQL database...');

    // Disable foreign key checks to avoid drop order issues
    await db.execute('SET FOREIGN_KEY_CHECKS = 0');

    // Drop existing tables
    const tables = [
      'email_logs', 'payments', 'booking_seats', 'bookings', 'tickets', 'match_pricing',
      'seats', 'stadium_sections', 'seat_categories', 'matches', 'stadiums', 'teams', 'users'
    ];

    for (const table of tables) {
      await db.execute(`DROP TABLE IF EXISTS ${table}`);
    }
    console.log('Existing tables dropped');

    // Enable foreign key checks back
    await db.execute('SET FOREIGN_KEY_CHECKS = 1');

    // Users table
    await db.execute(`
      CREATE TABLE users (
        id INT AUTO_INCREMENT PRIMARY KEY,
        email VARCHAR(255) UNIQUE NOT NULL,
        password VARCHAR(255) NOT NULL,
        first_name VARCHAR(255) NOT NULL,
        last_name VARCHAR(255) NOT NULL,
        role ENUM('fan', 'admin') DEFAULT 'fan',
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4
    `);
    console.log('Users table created');

    // Teams table
    await db.execute(`
      CREATE TABLE teams (
        id INT AUTO_INCREMENT PRIMARY KEY,
        team_name VARCHAR(255) NOT NULL UNIQUE,
        team_code VARCHAR(3) NOT NULL UNIQUE,
        country VARCHAR(255) NOT NULL,
        flag_url VARCHAR(500),
        logo_url VARCHAR(500),
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4
    `);
    console.log('Teams table created');

    // Stadiums table
    await db.execute(`
      CREATE TABLE stadiums (
        id INT AUTO_INCREMENT PRIMARY KEY,
        name VARCHAR(255) NOT NULL,
        city VARCHAR(255) NOT NULL,
        country VARCHAR(255) NOT NULL,
        capacity INT NOT NULL,
        map_data TEXT,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4
    `);
    console.log('Stadiums table created');

    // Stadium sections table
    await db.execute(`
      CREATE TABLE stadium_sections (
        id INT AUTO_INCREMENT PRIMARY KEY,
        stadium_id INT NOT NULL,
        name VARCHAR(255) NOT NULL,
        description TEXT,
        FOREIGN KEY (stadium_id) REFERENCES stadiums(id) ON DELETE CASCADE
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4
    `);
    console.log('Stadium sections table created');

    // Seat categories table
    await db.execute(`
      CREATE TABLE seat_categories (
        id INT AUTO_INCREMENT PRIMARY KEY,
        name VARCHAR(255) NOT NULL,
        description TEXT,
        base_price_multiplier DECIMAL(3,2) DEFAULT 1.00
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4
    `);
    console.log('Seat categories table created');

    // Seats table
    await db.execute(`
      CREATE TABLE seats (
        id INT AUTO_INCREMENT PRIMARY KEY,
        stadium_id INT NOT NULL,
        section_id INT,
        block_name VARCHAR(50),
        row_number INT,
        seat_number INT,
        category_id INT,
        is_accessible TINYINT(1) DEFAULT 0,
        is_companion_seat TINYINT(1) DEFAULT 0,
        status ENUM('available', 'reserved', 'sold') DEFAULT 'available',
        FOREIGN KEY (stadium_id) REFERENCES stadiums(id) ON DELETE CASCADE,
        FOREIGN KEY (section_id) REFERENCES stadium_sections(id) ON DELETE CASCADE,
        FOREIGN KEY (category_id) REFERENCES seat_categories(id)
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4
    `);
    console.log('Seats table created');

    // Matches table
    await db.execute(`
      CREATE TABLE matches (
        id INT AUTO_INCREMENT PRIMARY KEY,
        team_a VARCHAR(255) NOT NULL,
        team_b VARCHAR(255) NOT NULL,
        stadium_id INT NOT NULL,
        match_date DATE NOT NULL,
        match_time TIME NOT NULL,
        stage ENUM('group_stage', 'round_of_16', 'quarter_finals', 'semi_finals', 'final') NOT NULL,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
        FOREIGN KEY (stadium_id) REFERENCES stadiums(id)
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4
    `);
    console.log('Matches table created');

    // Match pricing table
    await db.execute(`
      CREATE TABLE match_pricing (
        id INT AUTO_INCREMENT PRIMARY KEY,
        match_id INT NOT NULL,
        category_id INT NOT NULL,
        price DECIMAL(10,2) NOT NULL,
        FOREIGN KEY (match_id) REFERENCES matches(id) ON DELETE CASCADE,
        FOREIGN KEY (category_id) REFERENCES seat_categories(id)
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4
    `);
    console.log('Match pricing table created');

    // Bookings table
    await db.execute(`
      CREATE TABLE bookings (
        id INT AUTO_INCREMENT PRIMARY KEY,
        user_id INT NOT NULL,
        match_id INT NOT NULL,
        total_amount DECIMAL(10,2) NOT NULL,
        booking_reference VARCHAR(50) UNIQUE,
        status ENUM('pending', 'payment_pending', 'confirmed', 'cancelled') DEFAULT 'pending',
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
        FOREIGN KEY (user_id) REFERENCES users(id),
        FOREIGN KEY (match_id) REFERENCES matches(id)
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4
    `);
    console.log('Bookings table created');

    // Payments table
    await db.execute(`
      CREATE TABLE payments (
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
    console.log('Payments table created');

    // Email logs table
    await db.execute(`
      CREATE TABLE email_logs (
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
    console.log('Email logs table created');

    // Booking seats table
    await db.execute(`
      CREATE TABLE booking_seats (
        id INT AUTO_INCREMENT PRIMARY KEY,
        booking_id INT NOT NULL,
        seat_id INT NOT NULL,
        price DECIMAL(10,2) NOT NULL,
        FOREIGN KEY (booking_id) REFERENCES bookings(id) ON DELETE CASCADE,
        FOREIGN KEY (seat_id) REFERENCES seats(id)
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4
    `);
    console.log('Booking seats table created');

    // Tickets table
    await db.execute(`
      CREATE TABLE tickets (
        id INT AUTO_INCREMENT PRIMARY KEY,
        booking_id INT NOT NULL,
        ticket_id VARCHAR(255) UNIQUE NOT NULL,
        qr_code TEXT,
        status ENUM('available', 'reserved', 'paid', 'used', 'cancelled') DEFAULT 'reserved',
        issued_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (booking_id) REFERENCES bookings(id) ON DELETE CASCADE
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4
    `);
    console.log('Tickets table created');

    // Insert default seat categories
    await db.execute(`
      INSERT INTO seat_categories (name, description, base_price_multiplier) VALUES
      ('Category 1', 'Best view', 1.50),
      ('Category 2', 'Side view', 1.20),
      ('Category 3', 'Behind goal', 1.00),
      ('VIP', 'Premium experience', 3.00)
    `);
    console.log('Default seat categories inserted');

    // Insert default admin user
    const hashedPassword = await bcrypt.hash('admin123', 10);
    await db.execute(
      'INSERT INTO users (email, password, first_name, last_name, role) VALUES (?, ?, ?, ?, ?)',
      ['admin@fifa2030.com', hashedPassword, 'Admin', 'User', 'admin']
    );
    console.log('Default admin user created (email: admin@fifa2030.com, password: admin123)');

    console.log('Database initialization completed successfully!');

  } catch (error) {
    console.error('Error initializing database:', error);
    process.exit(1);
  }
}

initDatabase();
