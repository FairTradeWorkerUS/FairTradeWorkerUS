# 🍕 Pizzaboy Order Service

PHP microservice for automated Domino's pizza ordering via Pizzaboy wrapper.

## Quick Start

```bash
# Install dependencies
composer install

# Set environment variables
export DOMINOS_EMAIL="your-account@email.com"
export DOMINOS_PASSWORD="your-password"
export SUPABASE_URL="https://xxx.supabase.co"
export SUPABASE_SERVICE_ROLE_KEY="your-key"

# Run locally
php -S localhost:8000
```

## Usage

POST to `/order` with:

```json
{
  "referral_id": "uuid",
  "referrer_email": "user@example.com",
  "referrer_address": {
    "street": "123 Main St",
    "city": "New York",
    "state": "NY",
    "postal_code": "10001"
  },
  "reward_type": "contractor"
}
```

## Requirements

- PHP 8.0+
- Composer
- Pizzaboy wrapper: `wndrfl/pizzaboy`

See [DEPLOYMENT.md](./DEPLOYMENT.md) for full deployment guide.

