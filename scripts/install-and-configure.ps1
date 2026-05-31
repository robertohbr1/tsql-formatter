# SQL Format P - Automated Installer
param([switch]$SkipSettings, [switch]$SkipBuild)

"SQL Format P Installation" | Write-Host -ForegroundColor Cyan
"" | Write-Host

# Check dependencies
foreach ($cmd in @('node', 'npm', 'code')) {
    if (Get-Command $cmd -EA 0) {
        "[+] $cmd" | Write-Host -ForegroundColor Green
    } else {
        "[-] $cmd not found" | Write-Host -ForegroundColor Red
        exit 1
    }
}

$root = Split-Path -Parent (Split-Path -Parent $PSCommandPath)
$ext = "$root\packages\vscode-extension"
$cfg = "$env:APPDATA\Code\User\settings.json"

"" | Write-Host

# Stage 1: Settings
if (-not $SkipSettings) {
    "Updating settings.json..." | Write-Host -ForegroundColor Cyan
    
    $cfgDir = Split-Path -Parent $cfg
    if (-not (Test-Path $cfgDir)) { New-Item -Type Directory -Path $cfgDir | Out-Null }
    
    $json = if (Test-Path $cfg) { Get-Content $cfg | ConvertFrom-Json } else { New-Object PSObject }
    
    $settings = @{
        'sqlFormatP.indentSize' = 4
        'sqlFormatP.keywordCase' = 'upper'
        'sqlFormatP.commaPosition' = 'before'
        'sqlFormatP.alignColumns' = $false
        'sqlFormatP.newlineBeforeJoin' = $true
    }
    
    $settings.GetEnumerator() | ForEach-Object {
        $json | Add-Member -Name $_.Key -Value $_.Value -MemberType NoteProperty -Force
    }
    
    $json | ConvertTo-Json | Set-Content $cfg -Encoding UTF8
    "Settings updated" | Write-Host -ForegroundColor Green
} else {
    "Settings skipped" | Write-Host -ForegroundColor Yellow
}

# Stage 2-3: Build
if (-not $SkipBuild) {
    "" | Write-Host
    "Installing dependencies..." | Write-Host -ForegroundColor Cyan
    Push-Location $root
    npm install 2>&1 | Out-Null
    "Dependencies installed" | Write-Host -ForegroundColor Green
    
    "" | Write-Host
    "Building..." | Write-Host -ForegroundColor Cyan
    npm run build 2>&1 | Out-Null
    "Build complete" | Write-Host -ForegroundColor Green
    Pop-Location
} else {
    "Build skipped" | Write-Host -ForegroundColor Yellow
}

# Stage 4: Package and install
"" | Write-Host
"Packaging extension..." | Write-Host -ForegroundColor Cyan
Push-Location $ext

# Clean old .vsix files first to ensure only the latest compiled extension remains
Get-ChildItem *.vsix -EA 0 | Remove-Item -Force

npx vsce package --allow-missing-repository --no-dependencies 2>&1 | Out-Null
$vsix = Get-ChildItem *.vsix -EA 0 | Select-Object -First 1

if ($vsix) {
    "VSIX created: $vsix" | Write-Host -ForegroundColor Green
    "Installing extension..." | Write-Host -ForegroundColor Cyan
    
    $installFailed = $false
    try {
        # Execute the code installation command and check if it finishes with errors
        $output = code --install-extension $vsix --force 2>&1
        if ($LASTEXITCODE -ne 0) {
            $installFailed = $true
        }
    } catch {
        $installFailed = $true
    }

    if ($installFailed) {
        "" | Write-Host
        "⚠️  Não foi possível instalar a extensão automaticamente via linha de comando." | Write-Host -ForegroundColor Yellow
        "Por favor, faça a instalação manual pela interface gráfica do VS Code:" | Write-Host -ForegroundColor Yellow
        "  1. Abra o VS Code." | Write-Host
        "  2. Vá na aba de Extensões (Ctrl+Shift+X)." | Write-Host
        "  3. Clique no menu de três pontos (...) no canto superior direito." | Write-Host
        "  4. Selecione 'Install from VSIX...' e escolha o arquivo:" | Write-Host
        "     $($vsix.FullName)" | Write-Host -ForegroundColor Cyan
        "" | Write-Host
    } else {
        "Extension installed successfully via CLI" | Write-Host -ForegroundColor Green
    }
} else {
    "Error: VSIX not found" | Write-Host -ForegroundColor Red
    Pop-Location
    exit 1
}

Pop-Location

"" | Write-Host
"========================================" | Write-Host -ForegroundColor Green
"Installation completed successfully!" | Write-Host -ForegroundColor Green
"========================================" | Write-Host -ForegroundColor Green
"" | Write-Host
