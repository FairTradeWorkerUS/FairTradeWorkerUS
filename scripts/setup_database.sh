#!/bin/bash
# =============================================================================
# Database Setup Script - Run All Migrations in Order
# =============================================================================
# 
# This script helps you run all database migrations in the correct order.
# Copy the SQL files to Supabase SQL Editor manually (or use Supabase CLI).
# =============================================================================

set -e

echo "=============================================================================="
echo "FairTradeWorker Database Setup"
echo "=============================================================================="
echo ""

MIGRATIONS_DIR="supabase/migrations"

# Define migration order
declare -a migrations=(
    "20250101000001_complete_schema.sql"
    "20250101000000_add_scaling_indexes.sql"
    "20250102000000_migrate_to_counties.sql"
    "20250103000000_autonomous_engineering_team.sql"
    "20250103000001_dominos_referral_engine.sql"
    "20250103000002_add_delivery_address.sql"
    "20250103000003_load_all_counties.sql"  # Generated after county data
)

echo "📋 Migration Files (in order):"
echo ""

for i in "${!migrations[@]}"; do
    file="${migrations[$i]}"
    path="$MIGRATIONS_DIR/$file"
    
    if [ -f "$path" ]; then
        echo "  $((i+1)). ✅ $file"
    else
        echo "  $((i+1)). ⚠️  $file (not found)"
    fi
done

echo ""
echo "=============================================================================="
echo "INSTRUCTIONS:"
echo "=============================================================================="
echo ""
echo "1. Go to Supabase Dashboard → SQL Editor"
echo "2. Run each migration file in order (copy/paste SQL)"
echo "3. Verify each migration succeeds before moving to next"
echo ""
echo "For automated setup, use Supabase CLI:"
echo "  supabase db reset"
echo "  supabase migration up"
echo ""
echo "=============================================================================="

# Check if Supabase CLI is available
if command -v supabase &> /dev/null; then
    echo ""
    echo "✅ Supabase CLI detected!"
    echo ""
    read -p "Run migrations automatically? (y/n) " -n 1 -r
    echo
    if [[ $REPLY =~ ^[Yy]$ ]]; then
        echo "Running migrations..."
        supabase migration up
        echo "✅ Migrations complete!"
    fi
else
    echo ""
    echo "💡 Install Supabase CLI for automated migrations:"
    echo "   npm install -g supabase"
fi

