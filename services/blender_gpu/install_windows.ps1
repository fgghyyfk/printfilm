$ErrorActionPreference = "Stop"
$dir = "C:\opt\blender-service"
Set-Location $dir

# Open Windows Firewall for LAN GPU calls on TCP 8205
if (-not (Get-NetFirewallRule -DisplayName "Blender GPU Service 8205" -ErrorAction SilentlyContinue)) {
    New-NetFirewallRule -DisplayName "Blender GPU Service 8205" -Direction Inbound -Protocol TCP -LocalPort 8205 -Action Allow | Out-Null
}

# Proxy LAN port 8195 (already whitelisted) -> local 127.0.0.1:8205
netsh interface portproxy delete v4tov4 listenport=8195 listenaddress=10.10.1.84 2>&1 | Out-Null
netsh interface portproxy add v4tov4 listenport=8195 listenaddress=10.10.1.84 connectport=8205 connectaddress=127.0.0.1 | Out-Null

# Stop existing blender-service server.py if running
Get-CimInstance Win32_Process | Where-Object { $_.CommandLine -like "*blender-service*server.py*" } | ForEach-Object {
    Stop-Process -Id $_.ProcessId -Force -ErrorAction SilentlyContinue
}

$py = (Get-Command python).Source
$env:BLENDER_SERVICE_PORT = "8205"
$env:BLENDER_SCENE_WORKERS = "4"

$act = New-ScheduledTaskAction -Execute $py -Argument "$dir\server.py" -WorkingDirectory $dir
$trig = New-ScheduledTaskTrigger -AtStartup
$set = New-ScheduledTaskSettingsSet -AllowStartIfOnBatteries -DontStopIfGoingOnBatteries -RestartCount 3 -RestartInterval (New-TimeSpan -Minutes 1) -ExecutionTimeLimit ([TimeSpan]::Zero)
Register-ScheduledTask -TaskName "BlenderGpuService8205" -Action $act -Trigger $trig -Settings $set -Force | Out-Null
Start-ScheduledTask -TaskName "BlenderGpuService8205"

Start-Sleep -Seconds 3
$resp = Invoke-RestMethod -Uri "http://127.0.0.1:8205/health"
Write-Output ("HEALTH_OK=" + ($resp | ConvertTo-Json -Compress))
