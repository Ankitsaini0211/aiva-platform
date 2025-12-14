# Quick Start - User Service with Messaging
# Run this script to start the user-service in development mode

Write-Host "Starting User Service with Messaging Features..." -ForegroundColor Cyan
Write-Host ""

# Check if in correct directory
if (!(Test-Path ".\src\messaging")) {
    Write-Host "❌ Not in user-service directory!" -ForegroundColor Red
    Write-Host "Please run from: services\user-service" -ForegroundColor Yellow
    exit 1
}

# Check if dependencies are installed
if (!(Test-Path ".\node_modules")) {
    Write-Host "📦 Installing dependencies..." -ForegroundColor Yellow
    pnpm install
}

Write-Host "🚀 Starting development server..." -ForegroundColor Green
Write-Host "   Port: 3002" -ForegroundColor White
Write-Host "   Features: REST API + Socket.IO + WebRTC Signaling" -ForegroundColor White
Write-Host ""
Write-Host "Press Ctrl+C to stop" -ForegroundColor Yellow
Write-Host ""

pnpm run start:dev
