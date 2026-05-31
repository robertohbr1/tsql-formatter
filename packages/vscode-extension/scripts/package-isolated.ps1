param()

$extRoot = Resolve-Path "$(Split-Path -Parent $MyInvocation.MyCommand.Path)\.."
$work = Join-Path $extRoot ".pack_temp"

# Cleanup
if (Test-Path $work) { Remove-Item $work -Recurse -Force }
New-Item -ItemType Directory -Path $work | Out-Null

# Copy minimal files
Copy-Item -Path (Join-Path $extRoot 'package.json') -Destination $work -Force
if (Test-Path (Join-Path $extRoot 'README.md')) { Copy-Item -Path (Join-Path $extRoot 'README.md') -Destination $work -Force }
if (Test-Path (Join-Path $extRoot 'LICENSE')) { Copy-Item -Path (Join-Path $extRoot 'LICENSE') -Destination $work -Force }
Copy-Item -Path (Join-Path $extRoot 'dist') -Destination $work -Recurse -Force

# Package
$null = Push-Location $work
npx vsce package --allow-missing-repository --allow-unused-files-pattern
$vsix = Get-ChildItem -Filter *.vsix | Select-Object -Last 1
if ($vsix) { Move-Item $vsix.FullName (Join-Path $extRoot $vsix.Name) -Force }
Pop-Location

# Cleanup
Remove-Item $work -Recurse -Force

Write-Output "Isolated packaging complete."