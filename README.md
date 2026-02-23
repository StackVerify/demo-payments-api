# Payments API

A TypeScript/Express payment processing service built with Stripe integration, Prisma ORM, and JWT authentication.

## Setup

```bash
npm install
cp .env.example .env    # Edit with your credentials
npm run db:migrate
npm run dev
```

## API Endpoints

| Method | Path | Description |
|--------|------|-------------|
| POST | /api/auth/login | Authenticate and receive JWT |
| POST | /api/auth/refresh-token | Refresh an expired token |
| GET | /api/payments | List payments (paginated) |
| GET | /api/payments/:id | Get payment details |
| POST | /api/payments | Create a new payment |
| POST | /api/payments/:id/refund | Refund a payment |

All `/api/payments` endpoints require a valid JWT in the `Authorization: Bearer <token>` header.

## Testing

```bash
npm test              # Run tests with coverage
npm run test:watch    # Watch mode
```

## Deployment

```bash
docker compose up -d
```

The app runs on port 3001 by default. Set `PORT` in your environment to change this.
