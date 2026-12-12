[CmdletBinding()]
param(
  [switch]$Provision,
  [switch]$EnableHosted,
  [switch]$EnableLocal,
  [ValidateSet('groq','nvidia','cloudflare','openrouter')][string[]]$VerifiedFreeProviders = @(),
  [string]$WebUrl,
  [string]$ProviderEnvFile
)
$ErrorActionPreference = 'Stop'
$root = Split-Path -Parent $PSScriptRoot
$store = Join-Path $env:LOCALAPPDATA 'AZKAR\telegram'
New-Item -ItemType Directory -Path $store -Force | Out-Null
$secretFile = Join-Path $store 'bot-token.dpapi'
function Import-ProtectedCredential([string]$File,[string]$Name) {
  if (!(Test-Path -LiteralPath $File)) { return }
  $encoded = (Get-Content -LiteralPath $File -Raw).Trim()
  if ($encoded -notmatch '^[a-fA-F0-9]+$') { throw 'Invalid protected credential format' }
  $secret = ConvertTo-SecureString -String $encoded
  $ptr = [Runtime.InteropServices.Marshal]::SecureStringToBSTR($secret)
  try { [Environment]::SetEnvironmentVariable($Name,[Runtime.InteropServices.Marshal]::PtrToStringBSTR($ptr),'Process') }
  finally { [Runtime.InteropServices.Marshal]::ZeroFreeBSTR($ptr); $secret.Dispose() }
}
if ($Provision) {
  $secret = Read-Host 'Enter the current BotFather token' -AsSecureString
  if ($secret.Length -lt 30) { $secret.Dispose(); throw 'Invalid bot token length' }
  try {
    $encoded = ConvertFrom-SecureString $secret
    [IO.File]::WriteAllText($secretFile,$encoded,[Text.UTF8Encoding]::new($false))
  } finally { $secret.Dispose() }
  Write-Output 'Token encrypted for the current Windows account'
}
if (!(Test-Path -LiteralPath $secretFile)) { throw 'Run this script with -Provision first' }
Import-ProtectedCredential $secretFile 'AZKAR_TELEGRAM_BOT_TOKEN'
$env:AZKAR_TELEGRAM_STATE_DIR = Join-Path $store 'state'
$env:AZKAR_KNOWLEDGE_DIR = Join-Path $root 'knowledge\azkar'
$env:DATABASE_URL = 'file:./uat.db'
$env:AZKAR_SEMANTIC = '0'
$env:AZKAR_TELEGRAM_HOSTED = if($EnableHosted){'1'}else{'0'}
$env:AZKAR_TELEGRAM_LOCAL = if($EnableLocal){'1'}else{'0'}
if ($WebUrl) {
  $uri = [uri]$WebUrl
  if (!$uri.IsAbsoluteUri -or $uri.Scheme -ne 'https' -or $uri.UserInfo -or $uri.Query -or $uri.Fragment) { throw 'Invalid HTTPS AZKAR web origin' }
  $env:AZKAR_TELEGRAM_WEB_URL = $uri.GetLeftPart([UriPartial]::Authority)
}
# Hosted AI requires current operator confirmation of free-account eligibility.
# Only approved providers are enabled. The public bot never receives tenant records.
if ($EnableHosted) {
  if (!$VerifiedFreeProviders.Count) { throw 'Specify currently verified free providers with -VerifiedFreeProviders' }
  $providerStore=Join-Path $env:LOCALAPPDATA 'AZKAR\secrets'
  foreach ($name in @('OPENROUTER_API_KEY','NVIDIA_API_KEY','CLOUDFLARE_AI_TOKEN','GROQ_API_KEY')) {
    Import-ProtectedCredential (Join-Path $providerStore ($name+'.dpapi')) $name
  }
  $accountFile=Join-Path $providerStore 'cloudflare-account-id.txt'
  if(Test-Path -LiteralPath $accountFile){$env:CLOUDFLARE_ACCOUNT_ID=(Get-Content -LiteralPath $accountFile -Raw).Trim()}
  foreach($provider in @('groq','nvidia','cloudflare','openrouter')){
    $flag='AZKAR_'+$provider.ToUpperInvariant()+'_FREE_ACCOUNT_VERIFIED'
    [Environment]::SetEnvironmentVariable($flag,$(if($VerifiedFreeProviders -contains $provider){'1'}else{'0'}),'Process')
  }
  $env:AZKAR_ENABLE_GROQ = if($VerifiedFreeProviders -contains 'groq'){'1'}else{'0'}
  $env:AZKAR_AI_ENVIRONMENT='uat'
}
Set-Location -LiteralPath $root
try {
  if ($ProviderEnvFile) {
    if (!$EnableHosted -or !(Test-Path -LiteralPath $ProviderEnvFile)) { throw 'Invalid operator-authorized provider environment file' }
    # Load only GROQ_API_KEY, not unrelated credentials. Node's native parser is used in-process.
    & node --import tsx -e "const {parseEnv}=require('node:util');const {readFileSync}=require('node:fs');const c=parseEnv(readFileSync(process.argv[1],'utf8'));if(c.GROQ_API_KEY)process.env.GROQ_API_KEY=c.GROQ_API_KEY;process.argv[1]='scripts/telegram-bot.ts';import('./scripts/telegram-bot.ts');" $ProviderEnvFile
  } else {
    & node node_modules/tsx/dist/cli.mjs scripts/telegram-bot.ts
  }
  exit $LASTEXITCODE
} finally {
  foreach($name in @('AZKAR_TELEGRAM_BOT_TOKEN','GROQ_API_KEY','NVIDIA_API_KEY','CLOUDFLARE_AI_TOKEN','OPENROUTER_API_KEY')) {
    Remove-Item "Env:$name" -ErrorAction SilentlyContinue
  }
}
