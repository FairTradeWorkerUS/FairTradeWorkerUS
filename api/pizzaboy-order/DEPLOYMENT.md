# Pizzaboy Service Deployment Guide

**Service**: PHP microservice for automated Domino's pizza ordering via Pizzaboy wrapper  
**Purpose**: Zero-budget, self-funding referral rewards  
**Deployment Options**: AWS Lambda, Vercel (via PHP runtime), or standalone PHP server

---

## Quick Start

### Option 1: AWS Lambda (Recommended)

**Deploy PHP to AWS Lambda using Bref:**

```bash
# Install Bref
composer require bref/bref bref/php-80-fpm

# Deploy
vendor/bin/bref deploy
```

**Configuration:**
- Runtime: PHP 8.0+
- Handler: `index.php`
- Environment variables: `DOMINOS_EMAIL`, `DOMINOS_PASSWORD`, `SUPABASE_URL`, `SUPABASE_SERVICE_ROLE_KEY`

---

### Option 2: Standalone PHP Server

**Deploy to any PHP hosting (shared hosting, VPS, etc.):**

```bash
# Install dependencies
composer install

# Set environment variables
export DOMINOS_EMAIL="your-platform-account@email.com"
export DOMINOS_PASSWORD="your-password"
export SUPABASE_URL="https://xxx.supabase.co"
export SUPABASE_SERVICE_ROLE_KEY="your-service-key"
export PIZZABOY_API_KEY="optional-api-key-for-auth"

# Run PHP server locally for testing
php -S localhost:8000
```

**Production deployment:**
- Upload files to your PHP server
- Set environment variables via `.env` file or hosting control panel
- Point domain/subdomain to service: `https://pizzaboy.fairtradeworker.com`

---

### Option 3: Vercel (via Serverless PHP)

**Use Vercel's PHP runtime:**

```bash
# Install Vercel CLI
npm i -g vercel

# Deploy
vercel --prod
```

**Note**: Vercel's PHP support is limited. AWS Lambda or standalone server recommended.

---

## Environment Variables

### Required

```env
DOMINOS_EMAIL=your-platform-account@email.com
DOMINOS_PASSWORD=your-account-password
SUPABASE_URL=https://xxx.supabase.co
SUPABASE_SERVICE_ROLE_KEY=your-service-role-key
```

### Optional

```env
PIZZABOY_API_KEY=optional-api-key-for-endpoint-auth
PIZZABOY_SERVICE_URL=https://pizzaboy.fairtradeworker.com
```

---

## Platform Account Setup

### 1. Create Domino's Account for Platform

1. Go to [Domino's website](https://www.dominos.com)
2. Create account: `platform@fairtradeworker.com` (or your domain)
3. Save credentials securely
4. **Security**: Rotate password monthly

### 2. Store Credentials

- **Production**: Store in environment variables (never commit)
- **Development**: Use `.env` file (add to `.gitignore`)

---

## Installation

```bash
cd api/pizzaboy-order

# Install Composer dependencies
composer install

# Verify Pizzaboy is installed
composer show wndrfl/pizzaboy
```

---

## Testing

### Local Test

```bash
# Start PHP server
php -S localhost:8000

# Test endpoint
curl -X POST http://localhost:8000/order \
  -H "Content-Type: application/json" \
  -d '{
    "referral_id": "test-123",
    "referrer_email": "test@example.com",
    "referrer_address": {
      "street": "123 Main St",
      "city": "New York",
      "state": "NY",
      "postal_code": "10001"
    },
    "reward_type": "contractor"
  }'
```

### Production Test

1. Complete a real referral → first job payment
2. Check Supabase `dominos_orders` table for order record
3. Verify order appears in Domino's tracker
4. Monitor logs for errors

---

## API Endpoint

**URL**: `POST /order`

**Request Body**:
```json
{
  "referral_id": "uuid",
  "referrer_email": "referrer@example.com",
  "referrer_name": "John Doe",
  "referrer_address": {
    "street": "123 Main St",
    "city": "New York",
    "state": "NY",
    "postal_code": "10001"
  },
  "reward_type": "contractor" | "homeowner"
}
```

**Response**:
```json
{
  "success": true,
  "order_id": "DOMINOS_ORDER_ID",
  "pizza_size": "large",
  "delivery_address": {
    "city": "New York",
    "state": "NY"
  },
  "estimated_delivery": "2025-01-03T19:30:00Z",
  "tracking_url": "https://..."
}
```

---

## Fallback Mechanism

If Pizzaboy API fails:
1. Logs error to Supabase
2. Falls back to e-gift card delivery
3. Notifies user via notification
4. Creates record in `dominos_orders` with status `fallback_gift_card`

---

## Security

1. **Credentials**: Never commit Domino's credentials to git
2. **API Key**: Optional API key for endpoint authentication
3. **HTTPS**: Always use HTTPS in production
4. **Rate Limiting**: Consider adding rate limiting
5. **Input Validation**: All inputs validated before processing

---

## Monitoring

### Logs

Errors logged to Supabase `agent_activity_log` table:
- Agent: `pizzaboy`
- Action: `order_failed`
- Success: `false`

### Metrics to Track

- Order success rate
- API failure rate
- Fallback usage
- Average delivery time

---

## Cost

- **Service hosting**: $0-5/month (shared hosting or small VPS)
- **Domino's pizza**: $15 per order (from $20 platform fee)
- **Net cost**: $0 (self-funding from fees)

---

## Legal Notes

Add to Terms of Service:
> "Pizza rewards fulfilled via third-party API (Pizzaboy wrapper for Domino's API); delivery subject to Domino's availability and not guaranteed 100%. This is an unofficial integration; we are not affiliated with Domino's Pizza, Inc."

---

## Troubleshooting

### Authentication Failed
- Check `DOMINOS_EMAIL` and `DOMINOS_PASSWORD`
- Verify account credentials are correct
- Check for account lockouts

### Order Failed
- Verify address is valid and deliverable
- Check Domino's store availability in area
- Review error logs in Supabase

### API Rate Limits
- Pizzaboy may have rate limits
- Implement retry logic with exponential backoff
- Use fallback for high-volume periods

---

## Updates & Maintenance

- **Monthly**: Rotate Domino's platform account password
- **Weekly**: Review error logs and success rates
- **As needed**: Update Pizzaboy wrapper if Domino's API changes

---

**Deploy in 2 hours. Zero budget. Pure automation.** 🍕

