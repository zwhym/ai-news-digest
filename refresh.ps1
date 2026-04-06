$ErrorActionPreference = "Stop"

$projectRoot = Split-Path -Parent $MyInvocation.MyCommand.Path
$nodeRoot = Join-Path $projectRoot ".tools\node-v24.14.1-win-x64"

if (-not (Test-Path $nodeRoot)) {
  throw "Portable Node.js not found: $nodeRoot"
}

$env:Path = "$nodeRoot;$env:Path"

Push-Location $projectRoot
try {
  & (Join-Path $nodeRoot "npm.cmd") run build
  & (Join-Path $nodeRoot "npm.cmd") run generate
}
finally {
  Pop-Location
}
