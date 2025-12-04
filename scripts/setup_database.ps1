# =============================================================================
# Database Setup Script (PowerShell) - Run All Migrations in Order
# =============================================================================

Write-Host "==============================================================================" -ForegroundColor Cyan
Write-Host "FairTradeWorker Database Setup" -ForegroundColor Cyan
Write-Host "==============================================================================" -ForegroundColor Cyan
Write-Host ""

$MIGRATIONS_DIR = "supabase\migrations"

# Define migration order
$migrations = @(
    "20250101000001_complete_schema.sql",
    "20250101000000_add_scaling_indexes.sql",
    "20250102000000_migrate_to_counties.sql",
    "20250103000000_autonomous_engineering_team.sql",
    "20250103000001_dominos_referral_engine.sql",
    "20250103000002_add_delivery_address.sql",
    "20250103000003_load_all_counties.sql"
)

Write-Host "📋 Migration Files (in order):" -ForegroundColor Yellow
Write-Host ""

$counter = 1
foreach ($file in $migrations) {
    $path = Join-Path $MIGRATIONS_DIR $file
    
    if (Test-Path $path) {
        Write-Host "  $counter. ✅ $file" -ForegroundColor Green
    } else {
        Write-Host "  $counter. ⚠️  $file (not found)" -ForegroundColor Yellow
    }
    $counter++
}

Write-Host ""
Write-Host "==============================================================================" -ForegroundColor Cyan
Write-Host "INSTRUCTIONS:" -ForegroundColor Cyan
Write-Host "==============================================================================" -ForegroundColor Cyan
Write-Host ""
Write-Host "1. Go to Supabase Dashboard → SQL Editor" -ForegroundColor White
Write-Host "2. Run each migration file in order (copy/paste SQL)" -ForegroundColor White
Write-Host "3. Verify each migration succeeds before moving to next" -ForegroundColor White
Write-Host ""
Write-Host "For automated setup, use Supabase CLI:" -ForegroundColor White
Write-Host "  supabase db reset" -ForegroundColor Gray
Write-Host "  supabase migration up" -ForegroundColor Gray
Write-Host ""
Write-Host "==============================================================================" -ForegroundColor Cyan

# Check if Supabase CLI is available
if (Get-Command supabase -ErrorAction SilentlyContinue) {
    Write-Host ""
    Write-Host "✅ Supabase CLI detected!" -ForegroundColor Green
    Write-Host ""
    $response = Read-Host "Run migrations automatically? (y/n)"
    if ($response -eq 'y' -or $response -eq 'Y') {
        Write-Host "Running migrations..."
        supabase migration up
        Write-Host "✅ Migrations complete!" -ForegroundColor Green
    }
} else {
    Write-Host ""
    Write-Host "💡 Install Supabase CLI for automated migrations:" -ForegroundColor Yellow
    Write-Host "   npm install -g supabase" -ForegroundColor Gray
}

