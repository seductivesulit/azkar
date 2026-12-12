[CmdletBinding()]
param()
$ErrorActionPreference='Stop'
$root=Split-Path $PSScriptRoot -Parent
$store=Join-Path $env:LOCALAPPDATA 'AZKAR\secrets'
foreach($name in @('OPENROUTER_API_KEY','NVIDIA_API_KEY','CLOUDFLARE_AI_TOKEN')){
  $file=Join-Path $store ($name+'.dpapi')
  if(Test-Path -LiteralPath $file){
    $encoded=(Get-Content -LiteralPath $file -Raw).Trim()
    if($encoded -notmatch '^[a-fA-F0-9]+$'){throw "Invalid encrypted credential file for $name. Re-run interactive provisioning."}
    try{$secret=ConvertTo-SecureString -String $encoded}catch{throw "Cannot decrypt $name under this Windows user. Re-run interactive provisioning."}
    Remove-Variable encoded
    $ptr=[Runtime.InteropServices.Marshal]::SecureStringToBSTR($secret)
    try{[Environment]::SetEnvironmentVariable($name,[Runtime.InteropServices.Marshal]::PtrToStringBSTR($ptr),'Process')}
    finally{[Runtime.InteropServices.Marshal]::ZeroFreeBSTR($ptr);$secret.Dispose()}
  }
}
$accountFile=Join-Path $store 'cloudflare-account-id.txt'
if(Test-Path -LiteralPath $accountFile){$env:CLOUDFLARE_ACCOUNT_ID=(Get-Content -LiteralPath $accountFile -Raw).Trim()}
foreach($provider in @('GROQ','NVIDIA','CLOUDFLARE','OPENROUTER')){
  $flag='AZKAR_'+$provider+'_FREE_ACCOUNT_VERIFIED'
  if([Environment]::GetEnvironmentVariable($flag,'Process') -ne '1'){
    $answer=Read-Host "Confirm $provider free-account usage and available allowance (yes/no)"
    [Environment]::SetEnvironmentVariable($flag, $(if($answer -eq 'yes'){'1'}else{'0'}),'Process')
  }
}
$listener=Get-NetTCPConnection -State Listen -LocalPort 3262 -ErrorAction SilentlyContinue
if($listener){
  $proc=Get-CimInstance Win32_Process -Filter ('ProcessId='+$listener.OwningProcess)
  if($proc.Name -ne 'node.exe' -or $proc.CommandLine -notmatch 'next'){throw 'Unexpected port owner; refusing to stop'}
  Stop-Process -Id $listener.OwningProcess -Force
}
Set-Location -LiteralPath $root
$groqEnv=if($env:AZKAR_ENV_FILE){$env:AZKAR_ENV_FILE}else{Join-Path $root '.env.local'}
if(Test-Path -LiteralPath $groqEnv){node "--env-file=$groqEnv" scripts/start-unified-uat-local.mjs}
else{node scripts/start-unified-uat-local.mjs}
