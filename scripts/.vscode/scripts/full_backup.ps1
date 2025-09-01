param(
  [string]$Source = 'C:\codes\bahis',
  [string]$Destination = 'C:\codes\bahis\x\y\z\.yedek'
)

# Safety checks
if (-not (Test-Path -Path $Source)){
  Write-Error "Source path does not exist: $Source"; exit 1
}

# Resolve full paths
$srcFull = (Get-Item -LiteralPath $Source).FullName
# create destination directory if needed
if (-not (Test-Path -Path $Destination)){
  New-Item -ItemType Directory -Path $Destination -Force | Out-Null
}
$dstFull = (Get-Item -LiteralPath $Destination).FullName

# Prevent accidental destructive operations: fail if destination equals source
if ($srcFull -eq $dstFull){ Write-Error "Destination equals source. Aborting."; exit 1 }

# If destination is inside source, exclude it from traversal to avoid recursion
$dstInsideSrc = $false
if ($dstFull.StartsWith($srcFull, [System.StringComparison]::OrdinalIgnoreCase)){
  $dstInsideSrc = $true
}

$log = [System.Collections.Generic.List[psobject]]::new()
$copied = 0; $skipped = 0; $errors = 0

# Ensure directories structure (including empty dirs) is replicated except the destination folder itself
Get-ChildItem -LiteralPath $Source -Recurse -Directory -Force | ForEach-Object {
  try{
    $dir = $_.FullName
    if ($dstInsideSrc -and $dir.StartsWith($dstFull, [System.StringComparison]::OrdinalIgnoreCase)) { return }
    $rel = $dir.Substring($srcFull.Length).TrimStart('\')
    $targetDir = if ($rel -eq '') { $dstFull } else { Join-Path $dstFull $rel }
    if (-not (Test-Path -LiteralPath $targetDir)){
      New-Item -ItemType Directory -LiteralPath $targetDir -Force | Out-Null
      $log.Add([pscustomobject]@{ action='mkdir'; path=$targetDir })
    }
  }catch{
    $errors++;
    $log.Add([pscustomobject]@{ action='mkdir-error'; dir=$_.FullName; error=$_.Exception.Message })
  }
}

# Copy files according to rules
Get-ChildItem -LiteralPath $Source -Recurse -File -Force | ForEach-Object {
  $file = $_
  try{
    if ($dstInsideSrc -and $file.FullName.StartsWith($dstFull, [System.StringComparison]::OrdinalIgnoreCase)) { $skipped++; $log.Add([pscustomobject]@{ action='skip-dest-inside'; file=$file.FullName }); return }
    $rel = $file.FullName.Substring($srcFull.Length).TrimStart('\')
    $target = Join-Path $dstFull $rel
    $targetDir = Split-Path $target -Parent
    if (-not (Test-Path -LiteralPath $targetDir)){
      New-Item -ItemType Directory -LiteralPath $targetDir -Force | Out-Null
      $log.Add([pscustomobject]@{ action='mkdir'; path=$targetDir })
    }
    $needCopy = $false
    if (-not (Test-Path -LiteralPath $target)) { $needCopy = $true; $reason='missing' }
    else {
      $tinfo = Get-Item -LiteralPath $target
      if ($file.Length -ne $tinfo.Length) { $needCopy = $true; $reason='size-different' }
      elseif ($file.LastWriteTime -gt $tinfo.LastWriteTime) { $needCopy = $true; $reason='source-newer' }
    }
    if ($needCopy) {
      Copy-Item -LiteralPath $file.FullName -Destination $target -Force
      # preserve last write time
      try{ (Get-Item -LiteralPath $target).LastWriteTime = $file.LastWriteTime } catch {}
      $copied++
      $log.Add([pscustomobject]@{ action='copied'; src=$file.FullName; dst=$target; reason=$reason })
    } else {
      $skipped++
      $log.Add([pscustomobject]@{ action='skip-same'; file=$file.FullName })
    }
  }catch{
    $errors++
    $log.Add([pscustomobject]@{ action='error'; file=$file.FullName; error=$_.Exception.Message })
  }
}

# Summary log
$summary = [pscustomobject]@{
  time = (Get-Date).ToString('s')
  source = $srcFull
  destination = $dstFull
  copied = $copied
  skipped = $skipped
  errors = $errors
}

$logDir = Join-Path (Split-Path $MyInvocation.MyCommand.Path -Parent) 'backup_logs'
if (-not (Test-Path -LiteralPath $logDir)) { New-Item -ItemType Directory -LiteralPath $logDir -Force | Out-Null }
$logPath = Join-Path $logDir ("backup_" + (Get-Date).ToString('yyyyMMdd_HHmmss') + '.json')
@{ summary=$summary; details=$log } | ConvertTo-Json -Depth 5 | Out-File -LiteralPath $logPath -Encoding utf8

Write-Output "Backup finished. Copied: $copied, Skipped: $skipped, Errors: $errors"
Write-Output "Log: $logPath"

# Final safety note
Write-Output "Source was not modified. Destination path excluded from traversal if inside source to avoid recursion."
