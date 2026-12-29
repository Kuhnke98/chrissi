$ErrorActionPreference = "Stop"

$root = $PSScriptRoot
$hugoVersion = "0.123.7"
$fixItVersion = "0.2.18"
$hugoDirectory = Join-Path $root ".hugo"
$hugoExecutable = Join-Path $hugoDirectory "hugo.exe"
$themeDirectory = Join-Path $root "themes/FixIt"
[Net.ServicePointManager]::SecurityProtocol = [Net.SecurityProtocolType]::Tls12

if (-not (Test-Path -LiteralPath $hugoExecutable -PathType Leaf)) {
    New-Item -ItemType Directory -Path $hugoDirectory -Force | Out-Null
    $hugoArchive = Join-Path ([IO.Path]::GetTempPath()) ("hugo-{0}-{1}.zip" -f $hugoVersion, [Guid]::NewGuid())
    try {
        $hugoUrl = "https://github.com/gohugoio/hugo/releases/download/v$hugoVersion/hugo_extended_${hugoVersion}_windows-amd64.zip"
        Invoke-WebRequest -Uri $hugoUrl -OutFile $hugoArchive -UseBasicParsing
        Expand-Archive -LiteralPath $hugoArchive -DestinationPath $hugoDirectory -Force
    }
    finally {
        if (Test-Path -LiteralPath $hugoArchive) {
            Remove-Item -LiteralPath $hugoArchive -Force
        }
    }
    if (-not (Test-Path -LiteralPath $hugoExecutable -PathType Leaf)) {
        throw "Hugo Extended $hugoVersion konnte nicht installiert werden."
    }
}

if (-not (Test-Path -LiteralPath (Join-Path $themeDirectory "config.toml") -PathType Leaf) -or
    -not (Test-Path -LiteralPath (Join-Path $themeDirectory "theme.toml") -PathType Leaf)) {
    if (Test-Path -LiteralPath $themeDirectory) {
        throw "Der Ordner themes/FixIt ist vorhanden, aber unvollständig. Bitte den Ordner umbenennen oder entfernen und den Wrapper erneut starten."
    }

    $themesDirectory = Split-Path -Parent $themeDirectory
    New-Item -ItemType Directory -Path $themesDirectory -Force | Out-Null
    $temporaryDirectory = Join-Path ([IO.Path]::GetTempPath()) ("fixit-{0}" -f [Guid]::NewGuid())
    New-Item -ItemType Directory -Path $temporaryDirectory | Out-Null
    try {
        $themeArchive = Join-Path $temporaryDirectory "FixIt.zip"
        $extractDirectory = Join-Path $temporaryDirectory "extract"
        New-Item -ItemType Directory -Path $extractDirectory | Out-Null
        $themeUrl = "https://codeload.github.com/hugo-fixit/FixIt/zip/refs/tags/v$fixItVersion"
        Invoke-WebRequest -Uri $themeUrl -OutFile $themeArchive -UseBasicParsing
        Expand-Archive -LiteralPath $themeArchive -DestinationPath $extractDirectory
        $extractedTheme = Get-ChildItem -LiteralPath $extractDirectory -Directory | Select-Object -First 1
        if ($null -eq $extractedTheme) {
            throw "Das FixIt-Archiv enthält keinen Theme-Ordner."
        }
        Move-Item -LiteralPath $extractedTheme.FullName -Destination $themeDirectory
    }
    finally {
        if (Test-Path -LiteralPath $temporaryDirectory) {
            Remove-Item -LiteralPath $temporaryDirectory -Recurse -Force
        }
    }
}

Push-Location $root
try {
    & $hugoExecutable @args
    $hugoExitCode = $LASTEXITCODE
}
finally {
    Pop-Location
}
exit $hugoExitCode