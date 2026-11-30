param(
    [string]$TargetDir = "public/screenshots/audit"
)

$chrome = "C:\Program Files\Google\Chrome\Application\chrome.exe"
$base = "http://localhost:3000"

$screens = @(
    @{ name = "home_desktop"; url = "$base/"; width = 1440; height = 900 },
    @{ name = "home_mobile"; url = "$base/"; width = 390; height = 844 },
    @{ name = "portal_desktop"; url = "$base/portal"; width = 1440; height = 900 },
    @{ name = "portal_mobile"; url = "$base/portal"; width = 390; height = 844 },
    @{ name = "customer_desktop"; url = "$base/dashboard/user"; width = 1440; height = 900 },
    @{ name = "customer_mobile"; url = "$base/dashboard/user"; width = 390; height = 844 },
    @{ name = "vendor_desktop"; url = "$base/dashboard/vendor/b2c"; width = 1440; height = 900 },
    @{ name = "vendor_mobile"; url = "$base/dashboard/vendor/b2c"; width = 390; height = 844 }
)

foreach ($s in $screens) {
    $outPath = (Resolve-Path .).Path + "\" + $TargetDir.Replace("/", "\") + "\" + $s.name + ".png"
    Write-Host "Capturing $($s.name) -> $outPath"
    Start-Process -FilePath $chrome -ArgumentList "--headless=new", "--disable-gpu", "--virtual-time-budget=3500", "--window-size=$($s.width),$($s.height)", "--screenshot=$outPath", $s.url -Wait
}

Write-Host "Capture completed."
