# CrackHunt 3.0 Vercel Deployment Script
# Run this script to deploy to Vercel

Write-Host "======================================" -ForegroundColor Cyan
Write-Host "🏴‍☠️ CrackHunt 3.0 Vercel Deployment" -ForegroundColor Cyan
Write-Host "======================================`n" -ForegroundColor Cyan

# Check if vercel is installed
Write-Host "Checking Vercel CLI installation..." -ForegroundColor Yellow
if (!(Get-Command vercel -ErrorAction SilentlyContinue)) {
    Write-Host "❌ Vercel CLI not found. Installing..." -ForegroundColor Red
    npm install -g vercel
    if ($LASTEXITCODE -ne 0) {
        Write-Host "❌ Failed to install Vercel CLI. Please install manually:" -ForegroundColor Red
        Write-Host "   npm install -g vercel" -ForegroundColor White
        exit 1
    }
    Write-Host "✅ Vercel CLI installed successfully!`n" -ForegroundColor Green
} else {
    Write-Host "✅ Vercel CLI found!`n" -ForegroundColor Green
}

# Navigate to frontend directory
$projectPath = "c:\Users\harir\Downloads\ALL\projects\Crackhunt 3.0\pirate-fleet"
Write-Host "Navigating to project directory..." -ForegroundColor Yellow
Set-Location $projectPath

# Check if package.json exists
if (!(Test-Path "package.json")) {
    Write-Host "❌ package.json not found! Are you in the right directory?" -ForegroundColor Red
    exit 1
}

# Install dependencies
Write-Host "Installing dependencies..." -ForegroundColor Yellow
npm install
if ($LASTEXITCODE -ne 0) {
    Write-Host "❌ Failed to install dependencies!" -ForegroundColor Red
    exit 1
}
Write-Host "✅ Dependencies installed!`n" -ForegroundColor Green

# Test build locally
Write-Host "Testing build locally..." -ForegroundColor Yellow
npm run build

if ($LASTEXITCODE -eq 0) {
    Write-Host "✅ Build successful!`n" -ForegroundColor Green
    
    # Prompt for deployment
    Write-Host "Ready to deploy to Vercel!" -ForegroundColor Cyan
    $deploy = Read-Host "Do you want to deploy now? (Y/N)"
    
    if ($deploy -eq "Y" -or $deploy -eq "y") {
        Write-Host "`nDeploying to Vercel..." -ForegroundColor Yellow
        Write-Host "Follow the prompts to complete deployment.`n" -ForegroundColor Cyan
        
        # Deploy to production
        vercel --prod
        
        if ($LASTEXITCODE -eq 0) {
            Write-Host "`n======================================" -ForegroundColor Green
            Write-Host "✅ Deployment Successful!" -ForegroundColor Green
            Write-Host "======================================" -ForegroundColor Green
            Write-Host "`nNext Steps:" -ForegroundColor Cyan
            Write-Host "1. Note your deployment URL from above" -ForegroundColor White
            Write-Host "2. Deploy your backend to get API URL" -ForegroundColor White
            Write-Host "3. Update REACT_APP_API_URL in Vercel dashboard" -ForegroundColor White
            Write-Host "4. Redeploy if needed: vercel --prod" -ForegroundColor White
            Write-Host "`nView your site and check Vercel dashboard for logs.`n" -ForegroundColor Yellow
        } else {
            Write-Host "`n❌ Deployment failed! Check the errors above." -ForegroundColor Red
        }
    } else {
        Write-Host "`nDeployment cancelled. You can deploy later with:" -ForegroundColor Yellow
        Write-Host "   vercel --prod" -ForegroundColor White
    }
} else {
    Write-Host "`n❌ Build failed! Fix the errors before deploying." -ForegroundColor Red
    Write-Host "Check the error messages above for details.`n" -ForegroundColor Yellow
}

Write-Host "`nPress any key to exit..." -ForegroundColor Gray
$null = $Host.UI.RawUI.ReadKey("NoEcho,IncludeKeyDown")
