# FairTradeWorker

> **Revolutionary Home Services Marketplace. The Complete Trade Infrastructure Platform.**

[![MIT License](https://img.shields.io/badge/License-MIT-blue.svg)](LICENSE)
[![TypeScript](https://img.shields.io/badge/TypeScript-100%25-blue)](https://www.typescriptlang.org/)
[![React](https://img.shields.io/badge/React-19.0-61dafb)](https://react.dev/)
[![Production Ready](https://img.shields.io/badge/Status-Production%20Ready-success)](https://fairtradeworker.com)

**The revolutionary platform connecting homeowners directly with trusted contractors through AI-powered job matching, eliminating middlemen and creating fair opportunities for skilled tradespeople.**

---

## 🚀 Quick Start

### Prerequisites
- Node.js 18+ and npm
- Supabase account (free tier works)
- Git

### Installation

```bash
# Clone repository
git clone https://github.com/FairTradeWorkerUS/FairTradeWorkerUS.git
cd FTWUS

# Install dependencies
npm install
cd mobile && npm install && cd ..

# Set up environment variables
cp env.example .env
# Edit .env with your Supabase credentials (see SUPABASE_INTEGRATION.md)
```

### Development

```bash
# Start web application
npm run dev

# Start mobile app (in separate terminal)
cd mobile
npm start
```

- **Web App**: http://localhost:5173
- **Mobile**: Scan QR code with Expo Go app

See [QUICK_START.md](QUICK_START.md) for detailed setup instructions.

---

## 📚 Documentation

| Document | Description |
|----------|-------------|
| [QUICK_START.md](QUICK_START.md) | 5-minute setup guide |
| [SUPABASE_INTEGRATION.md](SUPABASE_INTEGRATION.md) | Complete Supabase setup and configuration |
| [DEPLOYMENT.md](DEPLOYMENT.md) | Production deployment guide |
| [ARCHITECTURE.md](ARCHITECTURE.md) | System architecture overview |
| [api/README.md](api/README.md) | API endpoint documentation |
| [SECURITY.md](SECURITY.md) | Security practices and guidelines |
| [TROUBLESHOOTING.md](TROUBLESHOOTING.md) | Common issues and solutions |
| [FAQ.md](FAQ.md) | Frequently asked questions |
| [CONTRIBUTING.md](CONTRIBUTING.md) | Contribution guidelines |
| [CHANGELOG.md](CHANGELOG.md) | Version history |

---

## ✨ Key Features

### For Homeowners 🏠
- **Video Job Posting** - Record 60-second job descriptions
- **AI-Powered Estimates** - Get instant, accurate cost estimates
- **Real-Time Bidding** - Watch contractors compete for your job
- **Secure Payments** - Escrow-protected transactions via Stripe
- **Verified Contractors** - Background-checked professionals

### For Contractors 🔧
- **Territory System** - Claim exclusive service areas
- **Route Optimization** - AI-optimized job scheduling
- **Instant Notifications** - Never miss a job opportunity
- **Fair Pricing** - Zero platform markup on earnings
- **Earnings Dashboard** - Track income and analytics

### For Territory Operators 🗺️
- **First 300 Program** - Exclusive early adopter benefits
- **Passive Income** - Earn from territory activity
- **Analytics Dashboard** - Real-time territory insights
- **Subscription Management** - Flexible pricing tiers

### Intelligence API 🧠
- **Market Intelligence** - Trade industry analytics
- **Pricing Algorithms** - Dynamic pricing optimization
- **Demand Forecasting** - Predictive job volume
- **Contractor Analytics** - Performance metrics

---

## 🛠️ Technology Stack

### Frontend
- **React** 19.0.0 - UI framework
- **TypeScript** 5.7.2 - Type safety
- **Vite** 6.4.1 - Build tool
- **Tailwind CSS** 4.1.11 - Styling
- **shadcn/ui** - Component library
- **Framer Motion** - Animations

### Mobile
- **React Native** 0.73.2
- **Expo** SDK 50
- **NativeWind** - Tailwind for React Native
- **React Navigation** 6.x

### Backend
- **Supabase** - Database, Authentication, Storage
- **Stripe** - Payment processing
- **Upstash Redis** - Rate limiting & caching
- **Vercel** - Serverless functions & hosting

### DevOps
- **Vitest** - Testing framework
- **ESLint** - Code linting
- **GitHub Actions** - CI/CD

---

## 📁 Project Structure

```
FTWUS/
├── src/                    # Web application source
│   ├── components/         # React components (176)
│   ├── pages/              # Page components
│   ├── hooks/              # Custom React hooks
│   ├── lib/                # Utility libraries
│   └── types/              # TypeScript definitions
├── mobile/                 # Mobile application
│   └── src/
│       ├── components/     # React Native components
│       ├── screens/        # Mobile screens (20)
│       └── navigation/     # Navigation setup
├── api/                    # Backend API endpoints (22)
│   ├── auth/               # Authentication routes
│   ├── jobs/               # Job management
│   ├── payments/           # Stripe integration
│   └── territories/        # Territory system
├── supabase/               # Database migrations
│   ├── migrations/         # SQL migration files
│   └── functions/          # Edge functions
├── public/                 # Static assets
└── docs/                   # Additional documentation
```

---

## ⚙️ Environment Variables

Required environment variables (see `env.example`):

```bash
# Supabase Configuration (Required)
VITE_SUPABASE_URL=https://your-project.supabase.co
VITE_SUPABASE_ANON_KEY=your-anon-key

# JWT Configuration (Required)
JWT_SECRET=your-jwt-secret-key

# Stripe Configuration (Optional - for payments)
VITE_STRIPE_PUBLISHABLE_KEY=pk_test_xxx
STRIPE_SECRET_KEY=sk_test_xxx

# Upstash Redis (Optional - for rate limiting)
UPSTASH_REDIS_REST_URL=https://xxx.upstash.io
UPSTASH_REDIS_REST_TOKEN=xxx

# KV Proxy (Optional - for Supabase KV)
VITE_USE_KV_PROXY=true
```

See [SUPABASE_INTEGRATION.md](SUPABASE_INTEGRATION.md) for detailed Supabase setup.

---

## 🧪 Testing

```bash
# Run all tests
npm run test

# Run tests with UI
npm run test:ui

# Run tests with coverage
npm run test:coverage

# Run tests in watch mode
npm run test:watch
```

---

## 🚢 Deployment

### Vercel (Recommended)

```bash
npm install -g vercel
vercel login
vercel --prod
```

### Netlify

```bash
npm install -g netlify-cli
netlify login
netlify deploy --prod
```

See [DEPLOYMENT.md](DEPLOYMENT.md) for detailed deployment instructions.

---

## 📊 Project Statistics

| Category | Count |
|----------|-------|
| **Total Files** | 200+ |
| **Lines of Code** | 13,000+ |
| **UI Components** | 176 |
| **API Endpoints** | 22 |
| **TypeScript Coverage** | 100% |
| **Mobile Screens** | 20 |
| **Custom Hooks** | 8 |
| **Service Layers** | 6 |

---

## 🤝 Contributing

We welcome contributions! Please see [CONTRIBUTING.md](CONTRIBUTING.md) for guidelines.

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'feat: add amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

---

## 📄 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

---

## 🔗 Links

- **Website**: [fairtradeworker.com](https://fairtradeworker.com)
- **Documentation**: See `/docs` directory
- **Support**: support@fairtradeworker.com

---

**Built with ❤️ for the trade industry**

*Revolutionary Home Services Marketplace. The Complete Trade Infrastructure Platform.*
