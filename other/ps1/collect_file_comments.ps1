param(
  [string]$PlanPath = 'C:\codes\bahis\XX-PLAN2.MD',
  [string]$OutPath  = 'C:\codes\bahis\XXX-DOSYALAR.md'
)

$ErrorActionPreference = 'Stop'

# Arama yapılacak kök klasörler
$Roots = @(
  'C:\codes\bahis\futbol\js',
  'C:\codes\bahis\futbol\htmls',
  'C:\codes\bahis\test',
  'C:\codes\bahis\tests',
  'C:\codes\bahis\ps1',
  'C:\codes\bahis\scripts',
  'C:\codes\bahis\basket',
  'C:\codes\bahis'
)

function Resolve-File([string]$name) {
  foreach ($r in $Roots) {
    $p = Join-Path $r $name
    if (Test-Path -LiteralPath $p) { return $p }
  }
  return $null
}

function Get-CommentLinesFromFile([string]$filePath) {
  $ext = [System.IO.Path]::GetExtension($filePath).ToLowerInvariant()
  $lines = Get-Content -LiteralPath $filePath -TotalCount 80
  $out = New-Object System.Collections.Generic.List[string]
  $inJs = $false; $inHtml = $false; $inPs = $false

  foreach ($line in $lines) {
    switch ($ext) {
      '.js' {
        if ($inJs) { $out.Add($line); if ($line -match '\*/') { $inJs = $false } break }
        if ($line -match '^\s*//') { $out.Add($line); break }
        if ($line -match '/\*') { $inJs = $true; $out.Add($line); if ($line -match '\*/') { $inJs = $false }; break }
      }
      '.cjs' {
        if ($inJs) { $out.Add($line); if ($line -match '\*/') { $inJs = $false } break }
        if ($line -match '^\s*//') { $out.Add($line); break }
        if ($line -match '/\*') { $inJs = $true; $out.Add($line); if ($line -match '\*/') { $inJs = $false }; break }
      }
      '.mjs' {
        if ($inJs) { $out.Add($line); if ($line -match '\*/') { $inJs = $false } break }
        if ($line -match '^\s*//') { $out.Add($line); break }
        if ($line -match '/\*') { $inJs = $true; $out.Add($line); if ($line -match '\*/') { $inJs = $false }; break }
      }
      '.ts'  {
        if ($inJs) { $out.Add($line); if ($line -match '\*/') { $inJs = $false } break }
        if ($line -match '^\s*//') { $out.Add($line); break }
        if ($line -match '/\*') { $inJs = $true; $out.Add($line); if ($line -match '\*/') { $inJs = $false }; break }
      }
      '.ps1' {
        if ($inPs) { $out.Add($line); if ($line -match '#>') { $inPs = $false } break }
        if ($line -match '^\s*#') { $out.Add($line); break }
        if ($line -match '<#') { $inPs = $true; $out.Add($line); if ($line -match '#>') { $inPs = $false }; break }
      }
      '.html' {
        if ($inHtml) { $out.Add($line); if ($line -match '-->') { $inHtml = $false } break }
        if ($line -match '<!--') { $inHtml = $true; $out.Add($line); if ($line -match '-->') { $inHtml = $false }; break }
      }
      '.htm'  {
        if ($inHtml) { $out.Add($line); if ($line -match '-->') { $inHtml = $false } break }
        if ($line -match '<!--') { $inHtml = $true; $out.Add($line); if ($line -match '-->') { $inHtml = $false }; break }
      }
      default {
        if ($line -match '^\s*//') { $out.Add($line); break }
        if ($line -match '^\s*#')  { $out.Add($line); break }
        if ($inHtml) { $out.Add($line); if ($line -match '-->') { $inHtml = $false } break }
        if ($line -match '<!--') { $inHtml = $true; $out.Add($line); if ($line -match '-->') { $inHtml = $false }; break }
      }
    }
  }
  if ($out.Count -eq 0) { $out.Add('(yorum bulunamadı)') }
  return $out
}

if (-not (Test-Path -LiteralPath $PlanPath)) {
  Write-Error "Plan bulunamadı: $PlanPath"
  exit 2
}

# Planı oku ve [X] satırlarından dosya adlarını al
$planLines = Get-Content -LiteralPath $PlanPath -Encoding UTF8
$names = @()
foreach ($ln in $planLines) {
  if ($ln -match '^\s*-\s*\[\s*[xX]\s*\]\s*(.+)$') {
    $names += $Matches[1].Trim()
  }
}
$names = $names | Select-Object -Unique

# Çıktı
$sb = New-Object System.Text.StringBuilder
foreach ($name in $names) {
  $full = Resolve-File $name
  [void]$sb.AppendLine('#####################')
  [void]$sb.AppendLine("DOSYA ADI : $name")
  [void]$sb.AppendLine("+ DOSYA KONUMU : " + ($full ?? 'BULUNAMADI'))
  [void]$sb.AppendLine("+ DOSYA AÇIKLAMALARI:")
  if ($full) {
    $comments = Get-CommentLinesFromFile -filePath $full
    foreach ($c in $comments) { [void]$sb.AppendLine($c) }
  } else {
    [void]$sb.AppendLine('(yorum bulunamadı)')
  }
}

$outDir = Split-Path -Path $OutPath -Parent
if (-not (Test-Path -LiteralPath $outDir)) { New-Item -ItemType Directory -Path $outDir | Out-Null }
$sb.ToString() | Set-Content -LiteralPath $OutPath -Encoding UTF8

Write-Host "Tamamlandı: $OutPath" -ForegroundColor Green
