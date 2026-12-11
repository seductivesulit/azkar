param([switch]$Provision)
$ErrorActionPreference = 'Stop'
$root = Split-Path -Parent $PSScriptRoot
$store = Join-Path $env:LOCALAPPDATA 'AZKAR\telegram'
New-Item -ItemType Directory -Path $store -Force | Out-Null
$secretFile = Join-Path $store 'bot-token.dpapi'
if ($Provision) {
  $secret = Read-Host 'Enter the current BotFather token' -AsSecureString
  if ($secret.Length -lt 30) { throw 'Invalid bot token length' }
  $secret | ConvertFrom-SecureString | Set-Content -LiteralPath $secretFile
  $secret.Dispose()
  Write-Output 'Token encrypted for the current Windows account'
}
if (!(Test-Path -LiteralPath $secretFile)) { throw 'Run this script with -Provision first' }
$secret = (Get-Content -LiteralPath $secretFile -Raw).Trim() | ConvertTo-SecureString
$ptr = [Runtime.InteropServices.Marshal]::SecureStringToBSTR($secret)
try {
  $env:AZKAR_TELEGRAM_BOT_TOKEN = [Runtime.InteropServices.Marshal]::PtrToStringBSTR($ptr)
} finally {
  [Runtime.InteropServices.Marshal]::ZeroFreeBSTR($ptr)
  $secret.Dispose()
}
$env:AZKAR_TELEGRAM_STATE_DIR = Join-Path $store 'state'
$env:AZKAR_KNOWLEDGE_DIR = Join-Path $root 'knowledge\azkar'
$env:DATABASE_URL = 'file:./uat.db'
$env:AZKAR_SEMANTIC = '0'
$env:AZKAR_TELEGRAM_HOSTED = '0'
Set-Location -LiteralPath $root
try {
  & node node_modules/tsx/dist/cli.mjs scripts/telegram-bot.ts
  exit $LASTEXITCODE
} finally {
  Remove-Item Env:AZKAR_TELEGRAM_BOT_TOKEN -ErrorAction SilentlyContinue
}
