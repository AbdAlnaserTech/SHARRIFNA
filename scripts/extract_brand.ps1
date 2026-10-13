$desktopDirs = Get-ChildItem -Path "$env:USERPROFILE\OneDrive" -Directory | Where-Object { Test-Path (Join-Path $_.FullName "Desktop\SHARRAFNA") }
$desktopDir = Join-Path $desktopDirs[0].FullName "Desktop"
$projectRoot = Join-Path $desktopDir "SHARRAFNA"
$brandPublic = Join-Path $projectRoot "apps\web\public\brand"

New-Item -ItemType Directory -Force -Path $brandPublic | Out-Null

$zip1 = Join-Path $desktopDir "SHARRIFNA Brand guidlines.zip"
$temp1 = Join-Path $env:TEMP "brand_guidelines_temp"
if (Test-Path $temp1) { Remove-Item -Recurse -Force $temp1 }
Expand-Archive -LiteralPath $zip1 -DestinationPath $temp1 -Force

Get-ChildItem -Path $temp1 -Recurse -File | Where-Object { $_.Extension -match 'svg|png' } | ForEach-Object {
    $cleanName = $_.Name.Replace(" (1)", "").Replace(" ", "_").ToLower()
    Copy-Item $_.FullName -Destination (Join-Path $brandPublic $cleanName) -Force
}

$zip2 = Join-Path $desktopDir "SHARRIFNA LOGO FILES.zip"
$temp2 = Join-Path $env:TEMP "logo_files_temp"
if (Test-Path $temp2) { Remove-Item -Recurse -Force $temp2 }
Expand-Archive -LiteralPath $zip2 -DestinationPath $temp2 -Force

Get-ChildItem -Path $temp2 -Recurse -File | Where-Object { $_.Extension -match 'png|jpg' } | ForEach-Object {
    $cleanName = $_.Name.Replace("@3x", "").Replace(" ", "_").ToLower()
    Copy-Item $_.FullName -Destination (Join-Path $brandPublic $cleanName) -Force
}

Write-Output "Assets successfully extracted to:"
Write-Output $brandPublic
Get-ChildItem -Path $brandPublic | Select-Object Name, Length
