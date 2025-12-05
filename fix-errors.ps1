# Fix TypeScript errors in components
$files = Get-ChildItem -Path "src/components" -Filter "*.tsx" -Recurse

foreach ($file in $files) {
    $content = Get-Content $file.FullName -Raw
    $modified = $false
    
    # Fix TrendingUp -> TrendUp
    if ($content -match "TrendingUp") {
        $content = $content -replace "TrendingUp", "TrendUp"
        $modified = $true
    }
    
    # Fix TrendingDown -> TrendDown
    if ($content -match "TrendingDown") {
        $content = $content -replace "TrendingDown", "TrendDown"
        $modified = $true
    }
    
    # Fix Sparkles -> Sparkle
    if ($content -match "Sparkles") {
        $content = $content -replace "Sparkles", "Sparkle"
        $modified = $true
    }
    
    if ($modified) {
        Set-Content -Path $file.FullName -Value $content -NoNewline
        Write-Host "Fixed: $($file.Name)"
    }
}

Write-Host "Done fixing icon imports"

