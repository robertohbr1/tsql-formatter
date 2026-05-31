param(
  [string]$ExtensionDir = "packages\vscode-extension",
  [string]$FormatterDir = "packages\formatter",
  [string]$OutVsixName = "sql-format-p-1.0.0.vsix"
)

# Run from repository root (parent of scripts folder)
Set-Location -Path (Split-Path -Path $PSScriptRoot -Parent)

Write-Host "Building formatter..."
Push-Location $FormatterDir
npm run build
Pop-Location

Write-Host "Building extension..."
Push-Location $ExtensionDir
npm run build
Pop-Location

$pkgTmp = Join-Path $ExtensionDir "package_tmp"
if (Test-Path $pkgTmp) { Remove-Item -Recurse -Force $pkgTmp }
New-Item -ItemType Directory -Path $pkgTmp\dist | Out-Null

# Construct a clean package.json for packaging preserving all metadata and contributes
$extPkgPath = Join-Path $PSScriptRoot "..\packages\vscode-extension\package.json"
$extPkgRaw = Get-Content $extPkgPath -Raw -Encoding UTF8
$extPkg = $extPkgRaw | ConvertFrom-Json

$pkgJsonObj = [Ordered]@{
  name             = $extPkg.name
  displayName      = $extPkg.displayName
  description      = $extPkg.description
  version          = $extPkg.version
  publisher        = $extPkg.publisher
  engines          = $extPkg.engines
  categories       = $extPkg.categories
  activationEvents = $extPkg.activationEvents
  main             = $extPkg.main
  repository       = $extPkg.repository
  license          = $extPkg.license
  contributes      = $extPkg.contributes
}

$packageJson = $pkgJsonObj | ConvertTo-Json -Depth 10
$utf8NoBom = New-Object System.Text.UTF8Encoding($false)
[System.IO.File]::WriteAllText((Join-Path $pkgTmp "package.json"), $packageJson, $utf8NoBom)


# Copy bundled extension (already includes runtime code)
Copy-Item -Path (Join-Path $ExtensionDir "dist\extension.js") -Destination (Join-Path $pkgTmp "dist\extension.js") -Force

# Clean old .vsix files first to ensure only the latest compiled extension remains
Get-ChildItem -Path $ExtensionDir -Filter "*.vsix" | Remove-Item -Force

Push-Location $pkgTmp
npx vsce package --allow-missing-repository --allow-unused-files-pattern
$vsix = Get-ChildItem -Filter "*.vsix" | Select-Object -First 1
if ($vsix) {
  Move-Item -Path $vsix.FullName -Destination (Join-Path (Resolve-Path ..) $vsix.Name) -Force
  Write-Host "Packaged: " $vsix.Name
} else {
  Write-Host "Packaging failed: no vsix produced"
}
Pop-Location

# leave the temp folder in place for debugging; user can remove it later
Write-Host "Done. VSIX placed in $ExtensionDir`n"