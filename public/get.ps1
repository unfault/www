# Unfault CLI Installer for Windows
# Usage: irm https://unfault.dev/get.ps1 | iex

$ErrorActionPreference = "Stop"

$Repo = "unfault/cli"
$BinaryName = "unfault.exe"
$InstallDir = "$env:LOCALAPPDATA\unfault"

function Write-Info {
    param([string]$Message)
    Write-Host "==> " -ForegroundColor Blue -NoNewline
    Write-Host $Message
}

function Write-Success {
    param([string]$Message)
    Write-Host "==> " -ForegroundColor Green -NoNewline
    Write-Host $Message
}

function Write-Warn {
    param([string]$Message)
    Write-Host "warning: " -ForegroundColor Yellow -NoNewline
    Write-Host $Message
}

function Write-Err {
    param([string]$Message)
    Write-Host "error: " -ForegroundColor Red -NoNewline
    Write-Host $Message
    exit 1
}

function Get-Architecture {
    $arch = [System.Environment]::GetEnvironmentVariable("PROCESSOR_ARCHITECTURE")
    switch ($arch) {
        "AMD64" { return "x86_64" }
        "ARM64" { return "aarch64" }
        "x86"   { return "i686" }
        default { Write-Err "Unsupported architecture: $arch" }
    }
}

function Get-LatestVersion {
    try {
        $response = Invoke-RestMethod -Uri "https://api.github.com/repos/$Repo/releases/latest" -UseBasicParsing
        return $response.tag_name
    }
    catch {
        Write-Err "Failed to fetch latest version from GitHub: $_"
    }
}

function Install-Unfault {
    Write-Host ""
    Write-Host "  █░█ █▄░█ █▀▀ ▄▀█ █░█ █░░ ▀█▀" -ForegroundColor Blue
    Write-Host "  █▄█ █░▀█ █▀░ █▀█ █▄█ █▄▄ ░█░" -ForegroundColor Blue
    Write-Host ""
    Write-Info "Installing Unfault CLI..."
    Write-Host ""

    # Detect architecture
    $arch = Get-Architecture
    Write-Info "Detected architecture: windows/$arch"

    # Get latest version
    Write-Info "Fetching latest release..."
    $version = Get-LatestVersion
    Write-Info "Latest version: $version"

    # Build download URL
    $downloadUrl = "https://github.com/$Repo/releases/download/$version/unfault-$arch-pc-windows-msvc.exe"
    Write-Info "Downloading from: $downloadUrl"

    # Create install directory
    if (-not (Test-Path $InstallDir)) {
        New-Item -ItemType Directory -Path $InstallDir -Force | Out-Null
    }

    $installPath = Join-Path $InstallDir $BinaryName

    # Download
    try {
        Invoke-WebRequest -Uri $downloadUrl -OutFile $installPath -UseBasicParsing
    }
    catch {
        Write-Err "Failed to download Unfault CLI: $_"
    }

    # Verify the binary exists and is executable
    if (-not (Test-Path $installPath)) {
        Write-Err "Download failed - binary not found"
    }

    # Verify the binary works
    try {
        $versionOutput = & $installPath --version 2>&1
        if ($LASTEXITCODE -ne 0) {
            throw "Binary verification failed"
        }
    }
    catch {
        Write-Err "Downloaded binary verification failed: $_"
    }

    # Add to PATH if not already there
    $userPath = [Environment]::GetEnvironmentVariable("Path", "User")
    if ($userPath -notlike "*$InstallDir*") {
        Write-Info "Adding $InstallDir to PATH..."
        [Environment]::SetEnvironmentVariable(
            "Path",
            "$userPath;$InstallDir",
            "User"
        )
        $env:Path = "$env:Path;$InstallDir"
        Write-Warn "PATH updated. You may need to restart your terminal."
    }

    Write-Host ""
    Write-Success "Unfault CLI installed successfully!"
    Write-Host ""
    & $installPath --version
    Write-Host ""
    Write-Success "Ready. Run 'unfault --help' to get started."
    Write-Host ""
}

Install-Unfault