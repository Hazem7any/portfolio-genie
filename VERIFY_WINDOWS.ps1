# Portfolio Genie V45 - non-destructive release checks. Does NOT deploy or expose API keys.
$ErrorActionPreference = 'Continue'
Set-Location $PSScriptRoot
$evidence = Join-Path $PSScriptRoot 'QA_EVIDENCE'
New-Item -ItemType Directory -Force -Path $evidence | Out-Null
$timestamp = Get-Date -Format 'yyyy-MM-dd_HH-mm-ss'
Write-Host 'Portfolio Genie V45 | Release verification (non-destructive)' -ForegroundColor Cyan
Write-Host 'Checking Node version, automated tests, build and audits. No deployment will be performed.'
node --version | Out-File (Join-Path $evidence "$timestamp-node.txt")
function Run-Check($label, $command) {
    Write-Host "`n=== $label ===" -ForegroundColor Cyan
    $path = Join-Path $evidence "$timestamp-$label.log"
    & cmd.exe /c "$command 2>&1" | Tee-Object -FilePath $path
    $exitCode = $LASTEXITCODE
    Write-Host "$label exit code: $exitCode" -ForegroundColor $(if($exitCode -eq 0){'Green'}else{'Yellow'})
    return $exitCode
}
$tests = Run-Check 'tests' 'npm test'
$build = Run-Check 'build' 'npm run build'
$frontAudit = Run-Check 'frontend-audit' 'npm audit --json'
Push-Location (Join-Path $PSScriptRoot 'server')
$serverBuild = Run-Check 'server-build' 'npm run build'
$backendAudit = Run-Check 'server-audit' 'npm audit --json'
Pop-Location
Write-Host "`nEvidence files saved in $evidence" -ForegroundColor Cyan
Write-Host "Tests=$tests | Frontend build=$build | Server build=$serverBuild | Audit codes: front=$frontAudit server=$backendAudit"
if($tests -ne 0 -or $build -ne 0 -or $serverBuild -ne 0){
  Write-Host 'Fix build/test errors before Vercel deployment.' -ForegroundColor Red
} else {
  Write-Host 'Build/test checks passed. Review audit reports and manual QA before deployment.' -ForegroundColor Green
}
Write-Host 'For preview deployment after reviewing evidence: vercel'
Write-Host 'For production update only after acceptance: vercel --prod'
