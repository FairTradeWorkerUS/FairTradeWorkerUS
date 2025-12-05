# Exact LOC Count Command

To get the exact line count, run this command in PowerShell:

```powershell
cd "c:\Users\Walt\Desktop\FTWUS"
$src = 0; Get-ChildItem -Path src -Recurse -Include *.ts,*.tsx,*.css | Where-Object { $_.FullName -notmatch 'node_modules' } | ForEach-Object { $src += (Get-Content $_.FullName -ErrorAction SilentlyContinue | Measure-Object -Line).Lines }; $mobile = 0; Get-ChildItem -Path mobile -Recurse -Include *.ts,*.tsx,*.css | Where-Object { $_.FullName -notmatch 'node_modules' } | ForEach-Object { $mobile += (Get-Content $_.FullName -ErrorAction SilentlyContinue | Measure-Object -Line).Lines }; $api = 0; Get-ChildItem -Path api -Recurse -Include *.ts | Where-Object { $_.FullName -notmatch 'node_modules' } | ForEach-Object { $api += (Get-Content $_.FullName -ErrorAction SilentlyContinue | Measure-Object -Line).Lines }; $supabase = 0; Get-ChildItem -Path supabase -Recurse -Include *.ts,*.sql | ForEach-Object { $supabase += (Get-Content $_.FullName -ErrorAction SilentlyContinue | Measure-Object -Line).Lines }; $scripts = 0; Get-ChildItem -Path scripts -Recurse -Include *.ts,*.js,*.py,*.sh,*.ps1 | ForEach-Object { $scripts += (Get-Content $_.FullName -ErrorAction SilentlyContinue | Measure-Object -Line).Lines }; $tests = 0; Get-ChildItem -Path tests -Recurse -Include *.ts | ForEach-Object { $tests += (Get-Content $_.FullName -ErrorAction SilentlyContinue | Measure-Object -Line).Lines }; $json = 0; Get-ChildItem -Path . -Recurse -Include *.json | Where-Object { $_.FullName -notmatch 'node_modules' -and $_.FullName -notmatch '\.git' } | ForEach-Object { $json += (Get-Content $_.FullName -ErrorAction SilentlyContinue | Measure-Object -Line).Lines }; $md = 0; Get-ChildItem -Path . -Recurse -Include *.md | Where-Object { $_.FullName -notmatch 'node_modules' -and $_.FullName -notmatch '\.git' } | ForEach-Object { $md += (Get-Content $_.FullName -ErrorAction SilentlyContinue | Measure-Object -Line).Lines }; $production = $src + $mobile + $api + $supabase + $scripts + $tests; $total = $production + $json + $md; Write-Host "src: $src"; Write-Host "mobile: $mobile"; Write-Host "api: $api"; Write-Host "supabase: $supabase"; Write-Host "scripts: $scripts"; Write-Host "tests: $tests"; Write-Host "json: $json"; Write-Host "docs: $md"; Write-Host "Production: $production"; Write-Host "TOTAL: $total"
```

Or use the Python script:

```bash
cd "c:\Users\Walt\Desktop\FTWUS"
python simple_count.py
```
