# AZKAR private staging: interactive credential provisioning, not a production deployment.
# Run as the same Windows user that runs AZKAR. Values are never echoed or written to Git.
[CmdletBinding()]
param([switch]$Restart)
$ErrorActionPreference = 'Stop'
$store = Join-Path $env:LOCALAPPDATA 'AZKAR\secrets'
New-Item -ItemType Directory -Path $store -Force | Out-Null
$names = @('OPENROUTER_API_KEY','NVIDIA_API_KEY','CLOUDFLARE_AI_TOKEN')
foreach ($name in $names) {
  $file = Join-Path $store ($name + '.dpapi')
  $value = Read-Host "Enter rotated $name (blank keeps existing)" -AsSecureString
  if ($value.Length -gt 0) {
    $value | ConvertFrom-SecureString | Set-Content -LiteralPath $file -Encoding ascii
    Write-Host "$name stored using Windows user-scoped DPAPI"
  }
  $value.Dispose()
}
$account = Read-Host 'Cloudflare account ID (32 hexadecimal characters)'
if ($account -and $account -notmatch '^[a-fA-F0-9]{32}$') { throw 'Invalid account ID' }
if ($account) { Set-Content -LiteralPath (Join-Path $store 'cloudflare-account-id.txt') -Value $account -Encoding ascii }
if ($Restart) {
  & (Join-Path $PSScriptRoot 'restart-unified-uat.ps1')
} else {
  Write-Host 'Run restart-unified-uat.ps1 to load credentials and restart isolated staging.'
}
