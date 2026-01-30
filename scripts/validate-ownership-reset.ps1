# Ownership Reset - Final Validation Script

Write-Host "=== CodeX Ownership Reset Validation ===" -ForegroundColor Cyan
Write-Host ""

$failedChecks = @()
$passedChecks = @()

# Check 1: LICENSE file deleted
Write-Host "Checking LICENSE file..." -NoNewline
if (Test-Path "LICENSE") {
    Write-Host " FAIL" -ForegroundColor Red
    $failedChecks += "LICENSE file still exists"
}
else {
    Write-Host " PASS" -ForegroundColor Green
    $passedChecks += "LICENSE file removed"
}

# Check 2: PDF files deleted
Write-Host "Checking PDF files..." -NoNewline
$pdfs = @("README.pdf", "manual.pdf")
$pdfExists = $false
foreach ($pdf in $pdfs) {
    if (Test-Path $pdf) {
        $pdfExists = $true
        $failedChecks += "$pdf still exists"
    }
}
if ($pdfExists) {
    Write-Host " FAIL" -ForegroundColor Red
}
else {
    Write-Host " PASS" -ForegroundColor Green
    $passedChecks += "PDF files removed"
}

# Check 3: FUNDING.yml deleted
Write-Host "Checking FUNDING.yml..." -NoNewline
if (Test-Path ".github/FUNDING.yml") {
    Write-Host " FAIL" -ForegroundColor Red
    $failedChecks += "FUNDING.yml still exists"
}
else {
    Write-Host " PASS" -ForegroundColor Green
    $passedChecks += "FUNDING.yml removed"
}

# Check 4: Search for "Kavix28" in key files
Write-Host "Searching for 'Kavix28' references..." -NoNewline
$Kavix28Found = $false
$searchFiles = @(
    "package.json",
    "apps/client/package.json",
    "apps/server/package.json",
    "packages/types/package.json",
    "apps/client/lib/constants.ts",
    "apps/server/src/cors-config.ts",
    "apps/server/src/index.ts",
    "apps/client/next.config.ts",
    "README.md"
)

foreach ($file in $searchFiles) {
    if (Test-Path $file) {
        $content = Get-Content $file -Raw -ErrorAction SilentlyContinue
        if ($content -match "Kavix28") {
            $Kavix28Found = $true
            $failedChecks += "Found 'Kavix28' in $file"
        }
    }
}

if ($Kavix28Found) {
    Write-Host " FAIL" -ForegroundColor Red
}
else {
    Write-Host " PASS" -ForegroundColor Green
    $passedChecks += "No 'Kavix28' references in key files"
}

# Check 5: Verify package.json license fields
Write-Host "Checking package.json license fields..." -NoNewline
$licenseCorrect = $true
$packageJsons = @(
    "package.json",
    "apps/client/package.json",
    "apps/server/package.json",
    "packages/types/package.json"
)

foreach ($pkgJson in $packageJsons) {
    if (Test-Path $pkgJson) {
        $content = Get-Content $pkgJson -Raw
        if ($content -notmatch '"license":\s*"UNLICENSED"') {
            $licenseCorrect = $false
            $failedChecks += "License not set to UNLICENSED in $pkgJson"
        }
    }
}

if (!$licenseCorrect) {
    Write-Host " FAIL" -ForegroundColor Red
}
else {
    Write-Host " PASS" -ForegroundColor Green
    $passedChecks += "All package.json files have UNLICENSED license"
}

# Summary
Write-Host ""
Write-Host "=== Validation Summary ===" -ForegroundColor Cyan
Write-Host "Passed: $($passedChecks.Count)" -ForegroundColor Green
Write-Host "Failed: $($failedChecks.Count)" -ForegroundColor Red
Write-Host ""

if ($failedChecks.Count -eq 0) {
    Write-Host "✓ All validation checks passed!" -ForegroundColor Green
    Write-Host "Ownership reset completed successfully." -ForegroundColor Green
}
else {
    Write-Host "✗ Some checks failed:" -ForegroundColor Red
    foreach ($fail in $failedChecks) {
        Write-Host "  - $fail" -ForegroundColor Yellow
    }
}
