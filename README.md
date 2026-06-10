# FIFA World Cup 2030 Ticket Booking Platform

A professional, realistic, and scalable web application for booking FIFA World Cup 2030 match tickets.

## Features

### For Fans

- User registration and authentication
- Browse and search matches
- View stadium information
- Interactive seat selection with stadium maps
- Accessibility support (wheelchair seating, companion seats)
- Digital ticket generation with QR codes
- Booking history and ticket management
- Cancel bookings

### For Administrators

- Dashboard with analytics and statistics
- Stadium management (CRUD operations)
- Match management (CRUD operations)
- View revenue by match and stadium
- Occupancy rates and remaining seats
- User and booking statistics

## Technology Stack

### Backend

- Node.js
- Express.js
- MySQL
- JWT Authentication
- bcrypt for password hashing
- REST API Architecture

### Frontend

- React.js
- React Router
- Axios
- Tailwind CSS
- Context API
- Lucide React Icons
- React QR Code

## Installation

### Prerequisites

- Node.js (v18 or higher)
- MySQL (v8 or higher)

### Backend Setup

1. Navigate to the backend directory:

```bash
cd backend
```

2. Install dependencies:

```bash
npm install
```

3. Configure environment variables:
   Copy `.env.example` to `.env` and update the values:

```bash
cp .env.example .env
```

Update the following in `.env`:

```
PORT=5000
DB_HOST=localhost
DB_USER=root
DB_PASSWORD=your_mysql_password
DB_NAME=fifa_world_cup_2030
JWT_SECRET=your_jwt_secret_key_here
JWT_EXPIRE=7d
```

4. Initialize the database:

```bash
npm run init-db
```

5. Seed the database with sample data:

```bash
npm run seed
```

6. Start the backend server:

```bash
npm run dev
```

The backend will run on `http://localhost:5000`

### Frontend Setup

1. Navigate to the frontend directory:

```bash
cd frontend
```

2. Install dependencies:

```bash
npm install
```

3. Start the frontend development server:

```bash
npm run dev
```

The frontend will run on `http://localhost:3000`

## Default Admin Account

After seeding the database, you can login with the default admin account:

- Email: `admin@fifa2030.com`
- Password: `admin123`

**Important:** Change this password in production!

## Database Schema

The application uses the following main tables:

- `users` - User accounts (fans and admins)
- `stadiums` - Stadium information
- `stadium_sections` - Stadium sections (North, South, East, West, VIP, etc.)
- `seat_categories` - Ticket categories (Category 1, 2, 3, VIP)
- `seats` - Individual seats with accessibility options
- `matches` - Match information
- `match_pricing` - Pricing per match and category
- `bookings` - Booking records
- `booking_seats` - Seats booked per booking
- `tickets` - Digital tickets with QR codes

## API Endpoints

### Authentication

- `POST /api/auth/register` - Register new user
- `POST /api/auth/login` - Login user
- `GET /api/auth/me` - Get current user

### Stadiums

- `GET /api/stadiums` - Get all stadiums
- `GET /api/stadiums/:id` - Get stadium by ID
- `POST /api/stadiums` - Create stadium (admin only)
- `PUT /api/stadiums/:id` - Update stadium (admin only)
- `DELETE /api/stadiums/:id` - Delete stadium (admin only)

### Matches

- `GET /api/matches` - Get all matches
- `GET /api/matches/:id` - Get match by ID
- `POST /api/matches` - Create match (admin only)
- `PUT /api/matches/:id` - Update match (admin only)
- `DELETE /api/matches/:id` - Delete match (admin only)

### Seats

- `GET /api/seats/match/:matchId` - Get seats for a match
- `GET /api/seats/match/:matchId/available` - Get available seats
- `POST /api/seats/generate/:stadiumId` - Generate seats (admin only)

### Bookings

- `POST /api/bookings` - Create booking
- `GET /api/bookings/my-bookings` - Get user bookings
- `GET /api/bookings/:id` - Get booking by ID
- `PUT /api/bookings/:id/cancel` - Cancel booking

### Tickets

- `POST /api/tickets/generate/:bookingId` - Generate tickets
- `GET /api/tickets/booking/:bookingId` - Get tickets for booking
- `POST /api/tickets/validate/:ticketId` - Validate ticket

### Admin

- `GET /api/admin/stats` - Get dashboard statistics
- `GET /api/admin/users` - Get all users
- `GET /api/admin/bookings` - Get all bookings

## Accessibility Features

The platform supports:

- Wheelchair-accessible seating
- Companion seating
- Easy-access locations
- Dedicated accessibility zones
- Filter for accessible seats during booking

## Security Features

- JWT token-based authentication
- Password hashing with bcrypt
- Role-based access control (RBAC)
- Protected API routes
- Input validation
- Environment variable configuration

## Future Enhancements

- Multi-language support (Arabic, English, French, Spanish, Portuguese)
- Online payment integration (Stripe, PayPal)
- Email notifications
- Mobile responsive design optimization
- Ticket transfer system
- Waiting list system
- AI-based match recommendations

## Development

### Running in Development Mode

Backend:

```bash
cd backend
npm run dev
```

Frontend:

```bash
cd frontend
npm start
```

### Building for Production

Frontend:

```bash
cd frontend
npm run build
```

Backend:

```bash
cd backend
npm start
```

## License

ISC

## Support

For issues or questions, please contact the development team.
