# Runs the Playwright suite on a machine that does other work, inside limits given as parameters:
# a time window (-From, -Until), a memory floor to start (-StartAboveMB) and one to keep running
# (-StopBelowMB), BelowNormal priority, and a number of workers (-Workers). It refuses to start
# outside the window, under the start floor, while another guarded run holds the folder's lock, or
# on a port already in use; it stops the whole run at the end of the window or under the floor.
#
# Chromium sets its renderers back to Normal priority by itself (Playwright starts it with
# --disable-renderer-backgrounding, so every renderer counts as in the foreground), so BelowNormal
# is not simply inherited. Every second the guard lowers any test browser process above
# BelowNormal: one started after the run began, from the browser folder (-BrowsersPath, or
# Playwright's default folder). Other Playwright runs sharing that folder are lowered too.
#
# Every 15 s it writes the time, available memory, CPU load, the number of test browser processes,
# how many of them still run above BelowNormal after the lowering (should stay 0) and how many it
# lowered since the last sample, and, when -ReadyUrl is given, how long that URL took to answer and
# with which status, to <Out>.csv. Playwright's output goes to <Out>.log.
#
#   powershell -NoProfile -ExecutionPolicy Bypass -File scripts\e2e-runner-guard.ps1 `
#     -Repo <runner folder>\udesign-design-system -BrowsersPath <runner folder>\ms-playwright `
#     -Port <port> -From <HH:mm> -Until <HH:mm> -StartAboveMB <MB> -StopBelowMB <MB> `
#     [-Grep "<title pattern>"] [-ReadyUrl <url>]
#
# For one side of a split run (scripts/e2e-split.mjs): -Project and -Files from the plan, each a
# comma-separated list, -Retries 1 as validate's main run, and -JsonOut <file> for the report that
# `e2e-split.mjs summarize` reads.
#
# Exit codes: Playwright's own (0 passed), 3 outside the window, 4 not enough memory to start,
# 5 port in use or another run holds the lock, 6 stopped by the guard (memory or window).
param(
  [Parameter(Mandatory = $true)] [string] $Repo,
  [Parameter(Mandatory = $true)] [int] $Port,
  [Parameter(Mandatory = $true)] [string] $From,
  [Parameter(Mandatory = $true)] [string] $Until,
  [Parameter(Mandatory = $true)] [int] $StartAboveMB,
  [Parameter(Mandatory = $true)] [int] $StopBelowMB,
  [int] $Workers = 2,
  [string[]] $Project = @("chromium"),
  [int] $Retries = -1,
  [string] $JsonOut = "",
  [string] $Grep = "",
  [string[]] $Files = @(),
  [string] $ReadyUrl = "",
  [string] $BrowsersPath = "",
  [string] $Out = ""
)

$ErrorActionPreference = "Stop"
# Through `powershell -File`, a list arrives as one string: "chromium,engines" or "a.spec.ts,b.spec.ts".
$Project = @($Project | ForEach-Object { $_ -split "," } | ForEach-Object { $_.Trim() } | Where-Object { $_ })
$Files = @($Files | ForEach-Object { $_ -split "," } | ForEach-Object { $_.Trim() } | Where-Object { $_ })
function Get-AvailableMB { [math]::Round((Get-CimInstance Win32_OperatingSystem).FreePhysicalMemory / 1KB) }
function Get-Cpu { [math]::Round((Get-CimInstance Win32_Processor | Measure-Object LoadPercentage -Average).Average) }
function Get-RunBrowsers([string] $root, [datetime] $since) {
  @(Get-Process -Name "chrome-headless-shell" -ErrorAction SilentlyContinue | Where-Object {
    try { $_.Path -and $_.Path.StartsWith($root, [System.StringComparison]::OrdinalIgnoreCase) -and $_.StartTime -ge $since } catch { $false }
  })
}
function Test-AboveBelowNormal($process) { try { $process.PriorityClass -notin @("BelowNormal", "Idle") } catch { $false } }

$today = (Get-Date).Date
$start = $today.Add([timespan]::Parse($From))
$end = $today.Add([timespan]::Parse($Until))
if ((Get-Date) -lt $start -or (Get-Date) -ge $end) { Write-Output "refused: outside $From to $Until"; exit 3 }
$available = Get-AvailableMB
if ($available -lt $StartAboveMB) { Write-Output "refused: $available MB available, under $StartAboveMB"; exit 4 }
if (Get-NetTCPConnection -LocalPort $Port -State Listen -ErrorAction SilentlyContinue) { Write-Output "refused: port $Port is in use"; exit 5 }
# A port check alone misses a run that is still building before it listens: the folder's lock does not.
$lock = Join-Path (Split-Path $Repo -Parent) "run.lock"
try { $null = New-Item -ItemType Directory -Path $lock -ErrorAction Stop } catch { Write-Output "refused: $lock exists, another run holds it"; exit 5 }

try {
  if (-not $Out) { $Out = Join-Path (Split-Path $Repo -Parent) ("run-" + (Get-Date -Format "yyyyMMdd-HHmmss")) }
  $log = "$Out.log"
  $csv = "$Out.csv"

  # A process started by a BelowNormal process is BelowNormal too, unless it asks otherwise: setting
  # this process first puts npx, node, the preview server and the browsers at BelowNormal. Chromium
  # asks otherwise for its renderers, which the loop below lowers again.
  (Get-Process -Id $PID).PriorityClass = "BelowNormal"
  $browserRoot = if ($BrowsersPath) { $BrowsersPath } else { Join-Path $env:LOCALAPPDATA "ms-playwright" }
  $env:E2E_PORT = "$Port"
  $env:E2E_WORKERS = "$Workers"
  if ($BrowsersPath) { $env:PLAYWRIGHT_BROWSERS_PATH = $BrowsersPath }
  # npx keeps its cache beside the clone too, so the run writes nothing outside the runner folder.
  $env:npm_config_cache = Join-Path (Split-Path $Repo -Parent) "npm-cache"

  $command = "npx playwright test " + (($Project | ForEach-Object { "--project=$_" }) -join " ") + " --workers=$Workers"
  if ($Retries -ge 0) { $command += " --retries=$Retries" }
  if ($JsonOut) {
    # Playwright's JSON reporter writes to the file this names; the list reporter still fills the log.
    $env:PLAYWRIGHT_JSON_OUTPUT_FILE = $JsonOut
    $command += " --reporter=list,json"
  }
  if ($Grep) { $command += " --grep `"$Grep`"" }
  if ($Files.Count) { $command += " " + ($Files -join " ") }
  $command += " > `"$log`" 2>&1"
  Write-Output "guard: $command (in $Repo, port $Port, from $available MB available)"

  "time,available_mb,cpu_percent,browsers,browsers_above_belownormal,browsers_lowered,ready_ms,ready_status" | Out-File -FilePath $csv -Encoding utf8
  $run = Start-Process -FilePath "cmd.exe" -ArgumentList @("/d", "/c", $command) -WorkingDirectory $Repo -WindowStyle Hidden -PassThru
  $null = $run.Handle # keeps the exit code readable after the process ends
  $began = Get-Date
  $stopped = ""
  $nextSample = Get-Date
  $lowered = 0

  while (-not $run.HasExited) {
    Start-Sleep -Seconds 1
    foreach ($browser in (Get-RunBrowsers $browserRoot $began)) {
      if (Test-AboveBelowNormal $browser) {
        try { $browser.PriorityClass = "BelowNormal"; $lowered++ } catch { }
      }
    }
    $available = Get-AvailableMB
    if ($available -lt $StopBelowMB) { $stopped = "memory: $available MB available, under $StopBelowMB"; break }
    if ((Get-Date) -ge $end) { $stopped = "window: $Until reached"; break }
    if ((Get-Date) -ge $nextSample) {
      $ready = ""
      $status = ""
      if ($ReadyUrl) {
        # Any HTTP answer counts, 401 included: a health URL may want a token, which never goes in a
        # command line, and the time to answer still shows a stalled server. Only no answer is an error.
        $watch = [System.Diagnostics.Stopwatch]::StartNew()
        try { $null = Invoke-WebRequest -Uri $ReadyUrl -UseBasicParsing -TimeoutSec 10; $ready = $watch.ElapsedMilliseconds; $status = 200 }
        catch {
          $ms = $watch.ElapsedMilliseconds
          $answer = $_.Exception.Response
          if ($answer) { $ready = $ms; $status = [int]$answer.StatusCode } else { $status = "none after $ms" }
        }
      }
      $browsers = Get-RunBrowsers $browserRoot $began
      $above = @($browsers | Where-Object { Test-AboveBelowNormal $_ }).Count
      "{0},{1},{2},{3},{4},{5},{6},{7}" -f (Get-Date -Format "HH:mm:ss"), $available, (Get-Cpu), $browsers.Count, $above, $lowered, $ready, $status | Out-File -FilePath $csv -Append -Encoding utf8
      $lowered = 0
      $nextSample = (Get-Date).AddSeconds(15)
    }
  }

  $minutes = [math]::Round(((Get-Date) - $began).TotalMinutes, 1)
  if ($stopped) {
    & taskkill.exe /T /F /PID $run.Id | Out-Null
    Write-Output "guard: stopped, $stopped, after $minutes min; log $log, samples $csv"
    $code = 6
  } else {
    $run.WaitForExit()
    Write-Output "guard: Playwright exited $($run.ExitCode) after $minutes min; log $log, samples $csv"
    $code = $run.ExitCode
  }
} finally {
  Remove-Item -LiteralPath $lock -Force -ErrorAction SilentlyContinue
}
exit $code
