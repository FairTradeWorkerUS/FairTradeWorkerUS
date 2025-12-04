#!/bin/bash
# =============================================================================
# Quick Setup Script - One-Command Setup Assistant
# =============================================================================

set -e

echo "=============================================================================="
echo "FairTradeWorker Quick Setup Assistant"
echo "=============================================================================="
echo ""

# Check if .env exists
if [ ! -f ".env" ]; then
    echo "📝 Creating .env file from template..."
    cp env.example .env
    echo "✅ Created .env file"
    echo ""
    echo "⚠️  IMPORTANT: Edit .env file and add your credentials!"
    echo ""
    read -p "Press Enter after you've added your credentials to .env..."
fi

# Check Python
if ! command -v python3 &> /dev/null; then
    echo "⚠️  Python 3 not found. Install Python 3.8+ to continue."
    exit 1
fi

# Check Node
if ! command -v node &> /dev/null; then
    echo "⚠️  Node.js not found. Install Node.js 18+ to continue."
    exit 1
fi

echo "✅ Prerequisites check passed"
echo ""

# Run verification
echo "Running setup verification..."
python3 scripts/verify_setup.py

echo ""
echo "=============================================================================="
echo "Setup Assistant Complete!"
echo "=============================================================================="
echo ""
echo "Next steps:"
echo "1. Run database migrations in Supabase SQL Editor"
echo "2. Load county FIPS data (3,144 counties)"
echo "3. Deploy edge functions"
echo "4. Configure external services (Stripe, DoorDash, etc.)"
echo ""
echo "See COMPLETE_SETUP_CHECKLIST.md for detailed instructions."

