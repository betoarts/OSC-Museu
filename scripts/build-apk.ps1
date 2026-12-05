param(
    [switch]$Release
)

$ErrorActionPreference = 'Stop'
$projectRoot = Split-Path -Parent $PSScriptRoot
$javaVersion = cmd.exe /c 'java -version 2>&1' | Out-String

if ($javaVersion -notmatch 'version "(2[1-9]|[3-9][0-9])') {
    throw 'JDK 21 or later is required to build the APK. Install a compatible JDK and set JAVA_HOME.'
}

$sdkCandidates = @(
    @(
        $env:ANDROID_HOME,
        $env:ANDROID_SDK_ROOT,
        (Join-Path $env:LOCALAPPDATA 'Android\Sdk')
    ) | Where-Object { $_ -and (Test-Path -LiteralPath $_) }
)

if ($sdkCandidates.Count -eq 0) {
    throw 'Android SDK was not found. Run npm run android:sdk to install the required Command-line Tools and SDK packages.'
}

$sdkRoot = $sdkCandidates[0]
$env:ANDROID_HOME = $sdkRoot
$env:ANDROID_SDK_ROOT = $sdkRoot

Push-Location $projectRoot
try {
    npm run build
    npx cap sync android

    $gradle = Join-Path $projectRoot 'android\gradlew.bat'
    $androidProject = Join-Path $projectRoot 'android'
    $localProperties = Join-Path $androidProject 'local.properties'
    $sdkPropertyPath = $sdkRoot.Replace('\', '\\')
    Set-Content -LiteralPath $localProperties -Value "sdk.dir=$sdkPropertyPath" -Encoding Ascii
    $task = if ($Release) { 'assembleRelease' } else { 'assembleDebug' }
    & $gradle -p $androidProject $task
    if ($LASTEXITCODE -ne 0) {
        throw "Gradle finished with exit code $LASTEXITCODE."
    }

    $variant = if ($Release) { 'release' } else { 'debug' }
    $apkName = if ($Release) { 'app-release-unsigned.apk' } else { 'app-debug.apk' }
    $apk = Join-Path $projectRoot "android\app\build\outputs\apk\$variant\$apkName"
    if (Test-Path -LiteralPath $apk) {
        Write-Host "APK created: $apk"
        if ($Release) {
            Write-Warning 'The release APK must be signed before it can be installed or distributed.'
        }
    } else {
        throw "APK was not found at: $apk"
    }
}
finally {
    Pop-Location
}
