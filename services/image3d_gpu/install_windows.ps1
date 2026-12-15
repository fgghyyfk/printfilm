$ErrorActionPreference = "Stop"
$dir = "C:\opt\image3d-service"
Set-Location $dir

# 1. 放行本地监听端口 8206，并通过 portproxy 暴露 10.10.1.84:8196
if (-not (Get-NetFirewallRule -DisplayName "Image3D GPU Service 8206" -ErrorAction SilentlyContinue)) {
    New-NetFirewallRule -DisplayName "Image3D GPU Service 8206" -Direction Inbound -Protocol TCP -LocalPort 8206 -Action Allow | Out-Null
}
if (-not (Get-NetFirewallRule -DisplayName "Image3D GPU Proxy 8196" -ErrorAction SilentlyContinue)) {
    New-NetFirewallRule -DisplayName "Image3D GPU Proxy 8196" -Direction Inbound -Protocol TCP -LocalPort 8196 -Action Allow | Out-Null
}

netsh interface portproxy delete v4tov4 listenport=8196 listenaddress=10.10.1.84 2>&1 | Out-Null
netsh interface portproxy add v4tov4 listenport=8196 listenaddress=10.10.1.84 connectport=8206 connectaddress=127.0.0.1 | Out-Null

# 2. 停掉旧进程
Get-CimInstance Win32_Process | Where-Object { $_.CommandLine -like "*image3d-service*server.py*" } | ForEach-Object {
    Stop-Process -Id $_.ProcessId -Force -ErrorAction SilentlyContinue
}

# 3. 优先使用 hy3d conda 环境里的 python
$py = "C:\Users\$env:USERNAME\miniconda3\envs\hy3d\python.exe"
if (-not (Test-Path $py)) { $py = "C:\ProgramData\miniconda3\envs\hy3d\python.exe" }
if (-not (Test-Path $py)) { $py = (Get-Command python).Source }

$env:IMAGE3D_BACKEND = "hunyuan3d2"
$env:IMAGE3D_PORT = "8206"

$act = New-ScheduledTaskAction -Execute $py -Argument "$dir\server.py" -WorkingDirectory $dir
$trig = New-ScheduledTaskTrigger -AtStartup
$set = New-ScheduledTaskSettingsSet -AllowStartIfOnBatteries -DontStopIfGoingOnBatteries -RestartCount 3 -RestartInterval (New-TimeSpan -Minutes 1) -ExecutionTimeLimit ([TimeSpan]::Zero)
Register-ScheduledTask -TaskName "Image3dGpuService8206" -Action $act -Trigger $trig -Settings $set -Force | Out-Null
Start-ScheduledTask -TaskName "Image3dGpuService8206"

Start-Sleep -Seconds 3
$resp = Invoke-RestMethod -Uri "http://127.0.0.1:8206/health"
Write-Output ("IMAGE3D_HEALTH_OK=" + ($resp | ConvertTo-Json -Compress))
