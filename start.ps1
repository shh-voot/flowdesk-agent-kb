param(
  [int]$Port = 4176
)

$localEnv = Join-Path $PSScriptRoot ".env.local"
if (-not $env:ZHONGZHUAN_API_KEY -and -not (Test-Path -LiteralPath $localEnv)) {
  $secureKey = Read-Host '请输入中转 API Key' -AsSecureString
  $env:ZHONGZHUAN_API_KEY = [System.Net.NetworkCredential]::new('', $secureKey).Password
}

node server.js $Port
