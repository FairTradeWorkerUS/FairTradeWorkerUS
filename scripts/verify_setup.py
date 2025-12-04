#!/usr/bin/env python3
"""
Setup Verification Script
Checks that all required components are configured correctly
"""

import os
import sys
import json
from pathlib import Path
from typing import Dict, List, Tuple

def check_env_vars() -> Tuple[bool, List[str]]:
    """Check if required environment variables are set"""
    required = {
        'VITE_SUPABASE_URL': 'Supabase Project URL',
        'VITE_SUPABASE_ANON_KEY': 'Supabase Anon Key',
        'SUPABASE_SERVICE_ROLE_KEY': 'Supabase Service Role Key',
        'JWT_SECRET': 'JWT Secret',
    }
    
    high_priority = {
        'STRIPE_SECRET_KEY': 'Stripe Secret Key',
        'STRIPE_WEBHOOK_SECRET': 'Stripe Webhook Secret',
        'DOORDASH_CLIENT_ID': 'DoorDash Client ID',
        'DOORDASH_CLIENT_SECRET': 'DoorDash Client Secret',
    }
    
    optional = {
        'GROQ_API_KEY': 'Groq API Key',
        'VITE_TRUEWAY_API_KEY': 'Trueway API Key',
        'VITE_UPSTASH_REDIS_REST_URL': 'Upstash Redis URL',
    }
    
    missing_required = []
    missing_high = []
    
    # Load from .env file
    env_file = Path('.env')
    env_vars = {}
    
    if env_file.exists():
        with open(env_file, 'r') as f:
            for line in f:
                line = line.strip()
                if line and not line.startswith('#') and '=' in line:
                    key, value = line.split('=', 1)
                    env_vars[key.strip()] = value.strip()
    
    # Check required
    for var, desc in required.items():
        if not env_vars.get(var) and not os.getenv(var):
            missing_required.append(f"  ❌ {var} - {desc}")
        else:
            print(f"  ✅ {var}")
    
    # Check high priority
    for var, desc in high_priority.items():
        if not env_vars.get(var) and not os.getenv(var):
            missing_high.append(f"  ⚠️  {var} - {desc}")
        else:
            print(f"  ✅ {var}")
    
    return len(missing_required) == 0, missing_required + missing_high

def check_migration_files() -> Tuple[bool, List[str]]:
    """Check if all migration files exist"""
    migrations_dir = Path('supabase/migrations')
    expected = [
        '20250101000001_complete_schema.sql',
        '20250101000000_add_scaling_indexes.sql',
        '20250102000000_migrate_to_counties.sql',
        '20250103000000_autonomous_engineering_team.sql',
        '20250103000001_dominos_referral_engine.sql',
        '20250103000002_add_delivery_address.sql',
    ]
    
    missing = []
    for migration in expected:
        path = migrations_dir / migration
        if path.exists():
            print(f"  ✅ {migration}")
        else:
            missing.append(f"  ❌ {migration}")
            print(f"  ❌ {migration}")
    
    return len(missing) == 0, missing

def check_edge_functions() -> Tuple[bool, List[str]]:
    """Check if edge functions exist"""
    functions_dir = Path('supabase/functions')
    expected = [
        'trigger-weird-pizza/index.ts',
    ]
    
    missing = []
    for func in expected:
        path = functions_dir / func
        if path.exists():
            print(f"  ✅ {func}")
        else:
            missing.append(f"  ❌ {func}")
            print(f"  ❌ {func}")
    
    return len(missing) == 0, missing

def check_county_data() -> bool:
    """Check if county data file exists"""
    county_sql = Path('supabase/migrations/20250103000003_load_all_counties.sql')
    county_csv = Path('data/us-counties-census-data.csv')
    
    if county_sql.exists():
        # Check file size (should be large if it has all counties)
        size = county_sql.stat().st_size
        if size > 100000:  # Rough estimate for 3,144 counties
            print(f"  ✅ County data SQL exists ({size:,} bytes)")
            return True
        else:
            print(f"  ⚠️  County data SQL exists but seems incomplete ({size:,} bytes)")
            return False
    elif county_csv.exists():
        print(f"  ⚠️  County CSV exists but SQL not generated yet")
        print(f"     Run: python scripts/generate_county_fips_data.py")
        return False
    else:
        print(f"  ❌ County data not found")
        print(f"     Download county data and generate SQL file")
        return False

def main():
    print("="*70)
    print("FairTradeWorker Setup Verification")
    print("="*70)
    print()
    
    all_passed = True
    
    # 1. Check environment variables
    print("📋 Checking Environment Variables...")
    env_ok, env_issues = check_env_vars()
    if env_issues:
        print("\nMissing/Issues:")
        for issue in env_issues:
            print(issue)
    print()
    
    # 2. Check migration files
    print("📋 Checking Migration Files...")
    migrations_ok, migration_issues = check_migration_files()
    if migration_issues:
        print("\nMissing:")
        for issue in migration_issues:
            print(issue)
    print()
    
    # 3. Check edge functions
    print("📋 Checking Edge Functions...")
    functions_ok, function_issues = check_edge_functions()
    if function_issues:
        print("\nMissing:")
        for issue in function_issues:
            print(issue)
    print()
    
    # 4. Check county data
    print("📋 Checking County FIPS Data...")
    county_ok = check_county_data()
    print()
    
    # Summary
    print("="*70)
    print("SUMMARY")
    print("="*70)
    print()
    
    if env_ok and migrations_ok and functions_ok and county_ok:
        print("✅ All checks passed! Setup looks good.")
        return 0
    else:
        print("⚠️  Some checks failed. Review issues above.")
        print()
        print("Next steps:")
        if not env_ok:
            print("  1. Set up environment variables (see env.example)")
        if not migrations_ok:
            print("  2. Run database migrations in Supabase SQL Editor")
        if not functions_ok:
            print("  3. Deploy edge functions: supabase functions deploy")
        if not county_ok:
            print("  4. Load county FIPS data (see scripts/generate_county_fips_data.py)")
        return 1

if __name__ == "__main__":
    sys.exit(main())

