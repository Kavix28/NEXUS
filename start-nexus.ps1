#!/usr/bin/env pwsh
# Nexus Startup Script
# Starts Ollama and Nexus dev servers automatically

Write-Host "🚀 Starting Nexus with Local AI..." -ForegroundColor Green
Write-Host ""

# Check if Ollama is installed
Write-Host "📦 Checking Ollama installation..." -ForegroundColor Cyan
$ollamaInstalled = Get-Command ollama -ErrorAction SilentlyContinue

if (-not $ollamaInstalled) {
    Write-Host "❌ Ollama not found!" -ForegroundColor Red
    Write-Host ""
    Write-Host "Please install Ollama first:" -ForegroundColor Yellow
    Write-Host "  1. Visit: https://ollama.ai" -ForegroundColor White
    Write-Host "  2. Download and install for Windows" -ForegroundColor White
    Write-Host "  3. Run: ollama pull llama3" -ForegroundColor White
    Write-Host "  4. Run: ollama pull phi" -ForegroundColor White
    Write-Host ""
    Write-Host "After installation, run this script again." -ForegroundColor Yellow
    Write-Host ""
    Read-Host "Press Enter to exit"
    exit 1
}

Write-Host "✅ Ollama is installed" -ForegroundColor Green
Write-Host ""

# Check if Ollama is already running
Write-Host "🔍 Checking if Ollama is running..." -ForegroundColor Cyan
$ollamaRunning = Test-NetConnection -ComputerName localhost -Port 11434 -WarningAction SilentlyContinue -InformationLevel Quiet

if ($ollamaRunning) {
    Write-Host "✅ Ollama is already running on port 11434" -ForegroundColor Green
}
else {
    Write-Host "🔄 Starting Ollama..." -ForegroundColor Yellow
    
    # Start Ollama in background
    Start-Process -FilePath "ollama" -ArgumentList "serve" -WindowStyle Hidden
    
    # Wait for Ollama to start
    Write-Host "⏳ Waiting for Ollama to start..." -ForegroundColor Yellow
    $attempts = 0
    $maxAttempts = 10
    
    while ($attempts -lt $maxAttempts) {
        Start-Sleep -Seconds 1
        $ollamaRunning = Test-NetConnection -ComputerName localhost -Port 11434 -WarningAction SilentlyContinue -InformationLevel Quiet
        
        if ($ollamaRunning) {
            Write-Host "✅ Ollama started successfully!" -ForegroundColor Green
            break
        }
        
        $attempts++
        Write-Host "." -NoNewline
    }
    
    if (-not $ollamaRunning) {
        Write-Host ""
        Write-Host "⚠️  Ollama might not have started. Continuing anyway..." -ForegroundColor Yellow
    }
}

Write-Host ""

# List available Ollama models
Write-Host "🤖 Available Ollama models:" -ForegroundColor Cyan
try {
    $models = ollama list 2>$null
    if ($models) {
        Write-Host $models -ForegroundColor White
    }
    else {
        Write-Host "  No models installed yet" -ForegroundColor Yellow
        Write-Host ""
        Write-Host "  To install models, run:" -ForegroundColor Yellow
        Write-Host "    ollama pull llama3" -ForegroundColor White
        Write-Host "    ollama pull phi" -ForegroundColor White
    }
}
catch {
    Write-Host "  Could not list models" -ForegroundColor Yellow
}

Write-Host ""
Write-Host "─────────────────────────────────────────────" -ForegroundColor Gray
Write-Host ""

# Start Nexus dev servers
Write-Host "🌐 Starting Nexus dev servers..." -ForegroundColor Cyan
Write-Host ""
Write-Host "  Frontend: http://localhost:3000" -ForegroundColor White
Write-Host "  Backend:  http://localhost:3001" -ForegroundColor White
Write-Host "  Ollama:   http://localhost:11434" -ForegroundColor White
Write-Host ""
Write-Host "─────────────────────────────────────────────" -ForegroundColor Gray
Write-Host ""
Write-Host "Press Ctrl+C to stop all servers" -ForegroundColor Yellow
Write-Host ""

# Start pnpm dev (this will run both frontend and backend)
pnpm dev
