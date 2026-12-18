$ErrorActionPreference = 'Stop'

$root = Split-Path -Parent $PSScriptRoot
$manifestPath = Join-Path $root 'manifest.json'
$manifest = Get-Content $manifestPath -Raw | ConvertFrom-Json
$version = $manifest.version

$distDir = Join-Path $root 'dist'
$stagingDir = Join-Path $distDir 'staging'
$zipPath = Join-Path $distDir "sanefeed-v$version.zip"

if (Test-Path $stagingDir) { Remove-Item $stagingDir -Recurse -Force }
if (Test-Path $zipPath) { Remove-Item $zipPath -Force }
New-Item -ItemType Directory -Force -Path $stagingDir | Out-Null

$runtimeFiles = @(
  'manifest.json',
  'background.js',
  'content.js',
  'content.css',
  'popup.html',
  'popup.css',
  'popup.js',
  'icons'
)

foreach ($item in $runtimeFiles) {
  $src = Join-Path $root $item
  if (-not (Test-Path $src)) {
    throw "Missing required extension file: $item"
  }
  Copy-Item -Path $src -Destination $stagingDir -Recurse -Force
}

Compress-Archive -Path (Join-Path $stagingDir '*') -DestinationPath $zipPath -CompressionLevel Optimal
Remove-Item $stagingDir -Recurse -Force

Write-Host "Built store package: $zipPath"
