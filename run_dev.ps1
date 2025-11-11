# Run development server for CalcHub on Windows (PowerShell)
# Usage: Right-click -> Run with PowerShell, or from PowerShell: .\run_dev.ps1

$ErrorActionPreference = 'Stop'

# Paths
$projectRoot = Split-Path -Parent $MyInvocation.MyCommand.Definition
$venvPath = Join-Path $projectRoot '.venv'
$python = "$venvPath\Scripts\python.exe"

Write-Host "Project root: $projectRoot"

# Create virtual env if missing
if (!(Test-Path $venvPath)) {
    Write-Host "Creating virtual environment..."
    python -m venv $venvPath
}

# Upgrade pip and install requirements
Write-Host "Installing requirements..."
& $python -m pip install --upgrade pip
if (Test-Path (Join-Path $projectRoot 'requirements.txt')) {
    & $python -m pip install -r (Join-Path $projectRoot 'requirements.txt')
}

# Apply migrations
Write-Host "Applying migrations..."
& $python manage.py migrate

# Collect static (optional) - comment/uncomment depending on your setup
# Write-Host "Collecting static files..."
# & $python manage.py collectstatic --noinput

# Run server
Write-Host "Starting development server on http://127.0.0.1:8000"
& $python manage.py runserver
