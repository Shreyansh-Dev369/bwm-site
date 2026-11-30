$chrome = 'C:\Program Files\Google\Chrome\Application\chrome.exe'
$targets = @(
  @{ url = 'http://localhost:3000'; file = 'D:\bwm-site-UpdatedPixels\public\screenshots\after\home_mobile_390.png'; w = 390; h = 844 },
  @{ url = 'http://localhost:3000'; file = 'D:\bwm-site-UpdatedPixels\public\screenshots\after\home_tablet_768.png'; w = 768; h = 1024 },
  @{ url = 'http://localhost:3000/portal'; file = 'D:\bwm-site-UpdatedPixels\public\screenshots\after\portal_mobile_390.png'; w = 390; h = 844 },
  @{ url = 'http://localhost:3000/dashboard/user'; file = 'D:\bwm-site-UpdatedPixels\public\screenshots\after\customer_mobile_390.png'; w = 390; h = 844 },
  @{ url = 'http://localhost:3000/dashboard/vendor/b2c'; file = 'D:\bwm-site-UpdatedPixels\public\screenshots\after\vendor_mobile_390.png'; w = 390; h = 844 },
  @{ url = 'http://localhost:3000/dashboard/user?tab=sell'; file = 'D:\bwm-site-UpdatedPixels\public\screenshots\after\customer_sell_desktop.png'; w = 1440; h = 900 },
  @{ url = 'http://localhost:3000/dashboard/user?tab=pickups'; file = 'D:\bwm-site-UpdatedPixels\public\screenshots\after\customer_pickups_desktop.png'; w = 1440; h = 900 },
  @{ url = 'http://localhost:3000/dashboard/vendor/b2c?tab=fleet'; file = 'D:\bwm-site-UpdatedPixels\public\screenshots\after\vendor_fleet_desktop.png'; w = 1440; h = 900 },
  @{ url = 'http://localhost:3000/dashboard/vendor/b2c?tab=earnings'; file = 'D:\bwm-site-UpdatedPixels\public\screenshots\after\vendor_earnings_desktop.png'; w = 1440; h = 900 }
)

foreach ($t in $targets) {
  $winArg = "--window-size=$($t.w),$($t.h)"
  $shotArg = "--screenshot=$($t.file)"
  Start-Process $chrome -ArgumentList '--headless=new', '--disable-gpu', $winArg, '--virtual-time-budget=3500', $shotArg, $t.url -Wait
  Get-Item $t.file | Select-Object Name, Length, LastWriteTime
}
