param(
    [string]$SdkRoot = "$env:LOCALAPPDATA\Android\Sdk"
)

$ErrorActionPreference = 'Stop'
$javaVersion = cmd.exe /c 'java -version 2>&1' | Out-String

if ($javaVersion -notmatch 'version "(2[1-9]|[3-9][0-9])') {
    throw 'JDK 21 or later is required. Install it and set JAVA_HOME before running this script.'
}

$toolsVersion = '15859902'
$toolsUrl = "https://dl.google.com/android/repository/commandlinetools-win-$toolsVersion`_latest.zip"
$toolsSha256 = '90ae805d20434428bffcb699c290860f19bb5f66a67e6b330067e3de801fb04a'
$sdkManager = Join-Path $SdkRoot 'cmdline-tools\latest\bin\sdkmanager.bat'

if (-not (Test-Path -LiteralPath $sdkManager)) {
    $downloadPath = Join-Path $env:TEMP "commandlinetools-win-$toolsVersion.zip"
    $extractPath = Join-Path $env:TEMP "commandlinetools-win-$toolsVersion"
    $latestPath = Join-Path $SdkRoot 'cmdline-tools\latest'

    Write-Host 'Downloading Android Command-line Tools...'
    Invoke-WebRequest -Uri $toolsUrl -OutFile $downloadPath

    $actualSha256 = (Get-FileHash -Algorithm SHA256 -LiteralPath $downloadPath).Hash.ToLowerInvariant()
    if ($actualSha256 -ne $toolsSha256) {
        throw 'Android Command-line Tools checksum did not match the official value.'
    }

    New-Item -ItemType Directory -Force -Path $extractPath, $latestPath | Out-Null
    Expand-Archive -LiteralPath $downloadPath -DestinationPath $extractPath -Force
    Copy-Item -Path (Join-Path $extractPath 'cmdline-tools\*') -Destination $latestPath -Recurse -Force
}

$env:ANDROID_HOME = $SdkRoot
$env:ANDROID_SDK_ROOT = $SdkRoot
[Environment]::SetEnvironmentVariable('ANDROID_HOME', $SdkRoot, 'User')
[Environment]::SetEnvironmentVariable('ANDROID_SDK_ROOT', $SdkRoot, 'User')

Write-Host 'Accepting Android SDK licenses...'
1..100 | ForEach-Object { 'y' } | & $sdkManager --sdk_root=$SdkRoot --licenses | Out-Host

Write-Host 'Installing Android SDK packages...'
& $sdkManager --sdk_root=$SdkRoot 'platform-tools' 'platforms;android-35' 'build-tools;35.0.0'
if ($LASTEXITCODE -ne 0) {
    throw "sdkmanager finished with exit code $LASTEXITCODE."
}

Write-Host "Android SDK is ready at: $SdkRoot"
