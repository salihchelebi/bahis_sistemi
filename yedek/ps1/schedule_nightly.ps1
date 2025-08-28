# Telif Hakkı © 2025 Salih Çelebi
# Ticari kullanım yasaktır.
# Dosya: schedule_nightly.ps1
# Konum: C:\codes\bahis\yedek\ps1\schedule_nightly.ps1
param(
  [string]$Time = "03:00",
  [string]$TaskName = "Bahis_Nightly_Run"
)

$script = "C:\\codes\\bahis\\run_nightly.ps1"
if (!(Test-Path $script)) { Write-Error "Script bulunamadı: $script"; exit 1 }

$action = New-ScheduledTaskAction -Execute "pwsh.exe" -Argument "-NoLogo -NoProfile -ExecutionPolicy Bypass -File `"$script`""
$trigger = New-ScheduledTaskTrigger -Daily -At $Time
$settings = New-ScheduledTaskSettingsSet -AllowStartIfOnBatteries -DontStopIfGoingOnBatteries -StartWhenAvailable

# Görev zaten varsa silip yeniden oluştur
try { Unregister-ScheduledTask -TaskName $TaskName -Confirm:$false -ErrorAction SilentlyContinue } catch {}
Register-ScheduledTask -TaskName $TaskName -Action $action -Trigger $trigger -Settings $settings -RunLevel Highest
Write-Host "✅ Zamanlanmış görev oluşturuldu: $TaskName @ $Time"
