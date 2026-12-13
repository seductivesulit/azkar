param([string]$CorpusDirectory = "", [int]$Port = 3274)
$ErrorActionPreference = 'Stop'
if ($Port -lt 1024 -or $Port -gt 65535) { throw 'Invalid port' }
$Root = $PSScriptRoot
$Data = Join-Path $env:LOCALAPPDATA 'AZKAR-MCP-UAT'
New-Item -ItemType Directory -Force -Path $Data | Out-Null
if (Get-NetTCPConnection -LocalPort $Port -State Listen -ErrorAction SilentlyContinue) {
  throw "Port $Port already in use; no existing process was stopped"
}
if (!(Test-Path (Join-Path $Root 'dist\internal.html'))) { throw 'Run npm run build first' }
if ($CorpusDirectory) {
  $resolved = (Resolve-Path -LiteralPath $CorpusDirectory).Path
  if (!(Test-Path (Join-Path $resolved 'manifest.json'))) { throw 'Corpus manifest missing' }
  $env:AZKAR_MCP_CORPUS_DIR = $resolved
}
$env:AZKAR_MCP_ALLOW_SOURCE_TEXT = '0'
$env:AZKAR_UAT_PORT = "$Port"
$node = (Get-Command node -CommandType Application).Source
$stdout = Join-Path $Data 'internal-server.out.log'
$stderr = Join-Path $Data 'internal-server.err.log'
$p = Start-Process -FilePath $node -ArgumentList 'internal-server.mjs' -WorkingDirectory $Root -WindowStyle Hidden -PassThru -RedirectStandardOutput $stdout -RedirectStandardError $stderr
$ready = $false
for ($i = 0; $i -lt 30; $i++) {
  if ($p.HasExited) { break }
  try {
    $health = Invoke-RestMethod -Uri "http://127.0.0.1:$Port/health" -TimeoutSec 2
    if ($health.status -eq 'ok' -and $health.mode -eq 'synthetic-local-uat') { $ready = $true; break }
  } catch {}
  Start-Sleep -Milliseconds 400
}
if (!$ready) { if (!$p.HasExited) { Stop-Process -Id $p.Id }; throw "Internal startup failed; inspect $stderr" }
$listener = Get-NetTCPConnection -LocalPort $Port -State Listen | Where-Object OwningProcess -eq $p.Id
if (!$listener -or @($listener | Where-Object LocalAddress -ne '127.0.0.1').Count) { Stop-Process -Id $p.Id; throw 'Unexpected listening interface' }
Set-Content -LiteralPath (Join-Path $Data 'internal-server.pid') -Value $p.Id
Write-Output "AZKAR internal UAT: http://127.0.0.1:$Port/"
Write-Output "Account file: $(Join-Path $Data 'internal-test-accounts.json')"
Write-Output "PID: $($p.Id); bound to loopback only"
