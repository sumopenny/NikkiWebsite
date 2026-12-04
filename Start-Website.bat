@echo off
setlocal
set "NIKKI_WEBSITE_LAUNCHER=%~f0"
set "NIKKI_WEBSITE_CHECK=0"
if /i "%~1"=="--check" set "NIKKI_WEBSITE_CHECK=1"
title NikkiWebsite - Local Preview
powershell.exe -NoProfile -ExecutionPolicy Bypass -Command "$text=[IO.File]::ReadAllText($env:NIKKI_WEBSITE_LAUNCHER); $marker='# NIKKI_WEBSITE_POWERSHELL'; $code=$text.Substring($text.LastIndexOf($marker)+$marker.Length); & ([scriptblock]::Create($code)) -CheckOnly:($env:NIKKI_WEBSITE_CHECK -eq '1')"
if errorlevel 1 (
    echo.
    echo [ERROR] Website startup stopped. Check the message above and run this launcher again.
    if /i not "%~1"=="--check" pause
    exit /b 1
)
exit /b 0

# NIKKI_WEBSITE_POWERSHELL
param([switch]$CheckOnly)
$ErrorActionPreference = 'Stop'

function Read-OptionalJson([string]$File) {
    if (-not (Test-Path -LiteralPath $File)) { return $null }
    try { return Get-Content -LiteralPath $File -Raw -Encoding UTF8 | ConvertFrom-Json }
    catch { return $null }
}

function Test-NodePair([string]$Directory) {
    $nodeFile = Join-Path $Directory 'node.exe'
    $npmFile = Join-Path $Directory 'node_modules\npm\bin\npm-cli.js'
    if (-not (Test-Path -LiteralPath $nodeFile)) { return $false }
    if (-not (Test-Path -LiteralPath $npmFile)) { return $false }
    try {
        $actualVersion = & $nodeFile --version 2>$null
        if ($LASTEXITCODE -ne 0 -or $actualVersion -ne "v$requiredVersion") { return $false }
        $npmVersion = & $nodeFile $npmFile --version 2>$null
        return $LASTEXITCODE -eq 0 -and $npmVersion -match '^\d+\.\d+\.\d+$'
    } catch { return $false }
}

# The marker is inside node_modules, so replacing that directory invalidates it.
function Inspect-Dependencies {
    $manifestText = Get-Content -LiteralPath (Join-Path $projectDir 'package.json') -Raw -Encoding UTF8
    $lockText = Get-Content -LiteralPath (Join-Path $projectDir 'package-lock.json') -Raw -Encoding UTF8
    $manifest = $manifestText | ConvertFrom-Json
    $lock = (& $nodeFile -e "const lock=JSON.parse(require('fs').readFileSync('package-lock.json','utf8')); delete lock.packages['']; console.log(JSON.stringify(lock));") | ConvertFrom-Json
    $hasher = [Security.Cryptography.SHA256]::Create()
    try {
        $bytes = [Text.Encoding]::UTF8.GetBytes("1`n$requiredVersion`n$nodeArch`n$manifestText`n$lockText")
        $fingerprint = [BitConverter]::ToString($hasher.ComputeHash($bytes)).Replace('-', '').ToLowerInvariant()
    } finally { $hasher.Dispose() }
    $state = Read-OptionalJson $statePath
    $reasons = New-Object 'System.Collections.Generic.List[string]'
    $problems = New-Object 'System.Collections.Generic.List[string]'
    if ($state.fingerprint -ne $fingerprint) {
        $reasons.Add('Dependency files changed or this installation has not been verified.')
    }
    $names = @($manifest.dependencies.PSObject.Properties.Name) + @($manifest.devDependencies.PSObject.Properties.Name)
    foreach ($name in ($names | Sort-Object -Unique)) {
        if (-not $name) { continue }
        $expected = $lock.packages.PSObject.Properties["node_modules/$name"].Value
        if (-not $expected.version) { throw "package-lock.json is missing the version for $name." }
        $installed = Read-OptionalJson (Join-Path $projectDir "node_modules\$name\package.json")
        if (-not $installed) { $problems.Add("Missing dependency: $name") }
        elseif ($installed.version -ne $expected.version) {
            $problems.Add("Dependency version mismatch: $name ($($installed.version) instead of $($expected.version))")
        }
    }
    foreach ($problem in $problems) { $reasons.Add($problem) }
    return [PSCustomObject]@{ Fingerprint = $fingerprint; Reasons = $reasons.ToArray(); Problems = $problems.ToArray() }
}

try {
    $projectDir = Split-Path -Parent $env:NIKKI_WEBSITE_LAUNCHER
    Set-Location -LiteralPath $projectDir
    Write-Host 'NikkiWebsite - checking runtime and dependencies...'
    foreach ($file in @('package.json', 'package-lock.json', '.node-version')) {
        if (-not (Test-Path -LiteralPath (Join-Path $projectDir $file))) { throw "Missing project file: $file" }
    }
    $requiredVersion = (Get-Content -LiteralPath (Join-Path $projectDir '.node-version') -Raw).Trim()
    if ($requiredVersion -notmatch '^\d+\.\d+\.\d+$') { throw 'Invalid .node-version.' }
    $toolDir = Join-Path $projectDir '.tools'
    $architecture = $env:PROCESSOR_ARCHITEW6432
    if (-not $architecture) { $architecture = $env:PROCESSOR_ARCHITECTURE }
    switch ($architecture.ToUpperInvariant()) {
        'AMD64' { $nodeArch = 'x64' }
        'ARM64' { $nodeArch = 'arm64' }
        default { throw "Unsupported Windows architecture: $architecture" }
    }
    $distribution = "node-v$requiredVersion-win-$nodeArch"
    $localDir = Join-Path $toolDir $distribution
    $runtimeDir = $null
    $systemNode = Get-Command node.exe -CommandType Application -ErrorAction SilentlyContinue | Select-Object -First 1
    if ($systemNode -and (Test-NodePair (Split-Path -Parent $systemNode.Path))) {
        $runtimeDir = Split-Path -Parent $systemNode.Path
    } elseif (Test-NodePair $localDir) {
        $runtimeDir = $localDir
    }
    if (-not $runtimeDir) {
        New-Item -ItemType Directory -Path $toolDir -Force | Out-Null
        $archiveName = "$distribution.zip"
        $archiveZip = Join-Path $toolDir ($archiveName + '.' + [Guid]::NewGuid().ToString('N') + '.zip')
        $origin = "https://nodejs.org/dist/v$requiredVersion"
        Write-Host "Installing project-local Node.js $requiredVersion ($nodeArch)..."
        [Net.ServicePointManager]::SecurityProtocol = [Net.SecurityProtocolType]::Tls12
        try {
            $checksums = (Invoke-WebRequest -UseBasicParsing -Uri "$origin/SHASUMS256.txt").Content
            $line = @($checksums -split "`n" | Where-Object { $_.Trim().EndsWith("  $archiveName") })
            if ($line.Count -ne 1) { throw 'Could not find the Node.js archive checksum.' }
            $expectedHash = ($line[0].Trim() -split '\s+')[0]
            Invoke-WebRequest -UseBasicParsing -Uri "$origin/$archiveName" -OutFile $archiveZip
            if ((Get-FileHash -LiteralPath $archiveZip -Algorithm SHA256).Hash -ne $expectedHash) {
                throw 'Node.js download checksum mismatch. Please retry.'
            }
            Expand-Archive -LiteralPath $archiveZip -DestinationPath $toolDir -Force
        } finally {
            if (Test-Path -LiteralPath $archiveZip) { Remove-Item -LiteralPath $archiveZip -Force }
        }
        if (-not (Test-NodePair $localDir)) { throw 'The downloaded Node.js/npm runtime is incomplete.' }
        $runtimeDir = $localDir
    }
    $env:PATH = "$runtimeDir;$env:PATH"
    $nodeFile = Join-Path $runtimeDir 'node.exe'
    $npmFile = Join-Path $runtimeDir 'node_modules\npm\bin\npm-cli.js'
    Write-Host "Node.js $requiredVersion and npm are ready."
    $statePath = Join-Path $projectDir 'node_modules\.nikkiwebsite-dependencies.json'
    $before = Inspect-Dependencies
    if ($before.Reasons.Length -gt 0) {
        foreach ($reason in $before.Reasons) { Write-Host $reason }
        Write-Host 'Installing locked dependencies. This may take a few minutes...'
        & $nodeFile $npmFile ci --include=dev
        if ($LASTEXITCODE -ne 0) { throw "npm ci failed (exit code $LASTEXITCODE). Check your network and npm output." }
        $after = Inspect-Dependencies
        if ($after.Fingerprint -ne $before.Fingerprint) { throw 'Dependency files changed during installation. Run the launcher again.' }
        if ($after.Problems.Length -gt 0) { throw ('Dependency installation is incomplete: ' + ($after.Problems -join '; ')) }
        $temporary = "$statePath.$PID.tmp"
        try {
            [IO.File]::WriteAllText($temporary, (@{ fingerprint = $after.Fingerprint } | ConvertTo-Json), [Text.Encoding]::UTF8)
            Move-Item -LiteralPath $temporary -Destination $statePath -Force
        } finally {
            if (Test-Path -LiteralPath $temporary) { Remove-Item -LiteralPath $temporary -Force }
        }
        Write-Host 'Dependencies are ready.'
    } else { Write-Host 'Dependencies are up to date.' }
    if ($CheckOnly) { Write-Host 'Startup check completed. No server was started.'; exit 0 }
    $port = $null
    foreach ($candidate in 5180..5190) {
        $listener = [Net.Sockets.TcpListener]::new([Net.IPAddress]::Loopback, $candidate)
        try { $listener.Start(); $port = $candidate; break } catch { } finally { $listener.Stop() }
    }
    if (-not $port) { throw 'No available local port was found between 5180 and 5190.' }
    Write-Host 'Likes use the same live counter as the toolkit.'
    Write-Host "Starting at http://127.0.0.1:$port. Press Ctrl+C here to stop."
    & $nodeFile $npmFile run dev -- --port $port --strictPort --open "http://127.0.0.1:$port"
    if ($LASTEXITCODE -ne 0) { throw "The dev server exited with code $LASTEXITCODE." }
} catch {
    Write-Host "[ERROR] $($_.Exception.Message)"
    exit 1
}