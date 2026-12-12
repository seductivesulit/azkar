[CmdletBinding()]
param([switch]$CheckOnly)
$ErrorActionPreference = 'Stop'
$root = Split-Path -Parent $PSScriptRoot
$state = Join-Path $env:LOCALAPPDATA 'AZKAR'
$log = Join-Path $state 'recovery-logs'
New-Item -ItemType Directory -Path $log -Force | Out-Null
$mutex = [Threading.Mutex]::new($false,'Local\AZKAR-Platform-Recovery')
try { $acquired=$mutex.WaitOne(0) } catch [Threading.AbandonedMutexException] { $acquired=$true }
if(!$acquired){Write-Output 'Recovery already active';$mutex.Dispose();exit 0}
$failed = $false
function Report([string]$Message) {
  Write-Output ('{0:o} {1}' -f [DateTime]::UtcNow,$Message)
}
function Launch([string]$Name,[string]$Exe,[string[]]$Arguments) {
  if($CheckOnly){Report "$Name missing; check only";$script:failed=$true;return}
  foreach($suffix in @('stdout','stderr')){
    $file=Join-Path $log ($Name+'.'+$suffix+'.log')
    if(Test-Path -LiteralPath $file){Move-Item -LiteralPath $file -Destination ($file+'.previous') -Force}
  }
  $p=Start-Process -FilePath $Exe -ArgumentList $Arguments -WorkingDirectory $root -WindowStyle Hidden -RedirectStandardOutput (Join-Path $log ($Name+'.stdout.log')) -RedirectStandardError (Join-Path $log ($Name+'.stderr.log')) -PassThru
  Report "$Name start requested (PID $($p.Id))"
}
function Listener([int]$Port,[string]$Name,[string]$Pattern,[string]$Exe,[string[]]$Arguments) {
  $listeners=@(Get-NetTCPConnection -State Listen -LocalPort $Port -ErrorAction SilentlyContinue)
  if($listeners.Count){
    foreach($l in $listeners){
      $p=Get-CimInstance Win32_Process -Filter ("ProcessId="+$l.OwningProcess)
      if(!$p -or $p.CommandLine -notmatch $Pattern){Report "$Name port $Port has unexpected owner; no change";$script:failed=$true;return}
    }
    Report "$Name listening at $Port";return
  }
  $pending=@(Get-CimInstance Win32_Process | Where-Object {$_.Name -match '^(node|ollama)\.exe$' -and $_.CommandLine -match $Pattern})
  if($pending.Count){Report "$Name process present but not listening; no duplicate start";$script:failed=$true;return}
  Launch $Name $Exe $Arguments
}
try {
  Set-Location -LiteralPath $root
  $node=(Get-Command node.exe -ErrorAction Stop).Source
  $ps=Join-Path $env:SystemRoot 'System32\WindowsPowerShell\v1.0\powershell.exe'
  $cloud=(Get-Command cloudflared.exe -ErrorAction SilentlyContinue).Source
  if(!$cloud){$cloud='C:\Program Files (x86)\cloudflared\cloudflared.exe'}
  $tokenFile=Join-Path $state 'named-tunnel\origin.token'
  if(!(Test-Path -LiteralPath '.next\BUILD_ID')){throw 'Built release missing; refusing to start'}
  if(!(Test-Path -LiteralPath 'prisma\uat.db')){throw 'UAT database missing; refusing to start'}
  if(!(Test-Path -LiteralPath 'staging-access.local.txt')){throw 'Protected gateway credential missing'}
  # Never enable hosted AI as a side effect of recovery.
  foreach($provider in @('GROQ','NVIDIA','CLOUDFLARE','OPENROUTER','TAVILY')) {
    [Environment]::SetEnvironmentVariable(('AZKAR_'+$provider+'_FREE_ACCOUNT_VERIFIED'),'0','Process')
  }
  Listener 3262 'web' 'next-server|next.*start|start-unified-uat-local\.mjs' $node @('scripts/start-unified-uat-local.mjs')
  Listener 3263 'gateway' 'private-uat-gateway\.mjs' $node @('scripts/private-uat-gateway.mjs')
  $tunnels=@(Get-CimInstance Win32_Process -Filter "Name='cloudflared.exe'" | Where-Object {$_.CommandLine -match 'origin\.token'})
  if($tunnels.Count -eq 1){Report 'Named tunnel process present'}
  elseif($tunnels.Count -gt 1){Report 'Duplicate named tunnel processes; no change';$failed=$true}
  elseif((Test-Path -LiteralPath $cloud) -and (Test-Path -LiteralPath $tokenFile)){
    Launch 'tunnel' $cloud @('tunnel','--protocol','quic','run','--token-file',('"' + $tokenFile + '"'))
  }else{Report 'Named tunnel connector or credential missing';$failed=$true}
  $workers=@(Get-CimInstance Win32_Process -Filter "Name='node.exe'" | Where-Object {$_.CommandLine -match 'scripts[\\/]telegram-bot\.ts' -and $_.CommandLine -notmatch '--self-test'})
  if($workers.Count -eq 1 -or $workers.Count -eq 2){Report 'Telegram worker present'}
  elseif($workers.Count -gt 2){Report 'Unexpected Telegram worker count; no change';$failed=$true}
  else {
    $secretFile=Join-Path $state 'telegram\bot-token.dpapi'
    if(!(Test-Path -LiteralPath $secretFile)){Report 'Telegram encrypted credential missing';$failed=$true}
    else {
      if(!$CheckOnly){
        $lock=Join-Path $state 'telegram\state\worker.lock'
        if(Test-Path -LiteralPath $lock){Remove-Item -LiteralPath $lock}
      }
      Launch 'telegram' $ps @('-NoLogo','-NoProfile','-File','scripts/start-telegram.ps1','-EnableLocal','-WebUrl','https://azkar-platform.seductivesulit.workers.dev')
    }
  }
  $ollama=Get-Command ollama.exe -ErrorAction SilentlyContinue
  if(Get-NetTCPConnection -State Listen -LocalPort 11434 -ErrorAction SilentlyContinue){
  try{
    $version=Invoke-RestMethod 'http://127.0.0.1:11434/api/version' -TimeoutSec 5
    if(!$version.version){throw 'Invalid Ollama response'}
    Report "Local Ollama API healthy ($($version.version))"
  }catch{Report 'Port 11434 occupied but Ollama API unavailable; no change';$failed=$true}
}elseif($ollama){Listener 11434 'ollama' 'ollama' $ollama.Source @('serve')}
  else {Report 'Local Ollama executable not found on PATH; check manually';$failed=$true}
  try {
    $h=Invoke-RestMethod 'http://127.0.0.1:3262/api/health' -TimeoutSec 8
    if($h.status -ne 'ok'){throw 'Unexpected health response'}
    Report "AZKAR health OK; migration $($h.databaseMigrationVersion)"
  }catch{Report 'AZKAR health not ready; check service logs';$failed=$true}
  try {
    $r=Invoke-WebRequest 'https://azkar-platform.seductivesulit.workers.dev/api/health' -UseBasicParsing -TimeoutSec 10
    Report "Unexpected anonymous status $($r.StatusCode)";$failed=$true
  }catch{
    if($_.Exception.Response -and [int]$_.Exception.Response.StatusCode -eq 401){Report 'Edge anonymous access blocked (401)'}
    else{Report 'Edge health not confirmed';$failed=$true}
  }
}finally{$mutex.ReleaseMutex();$mutex.Dispose()}
if($failed){exit 1}
exit 0
