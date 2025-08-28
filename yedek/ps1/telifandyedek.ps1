# Telif Hakkı © 2025 Salih Çelebi
# Ticari kullanım yasaktır.
# Dosya: telifandyedek.ps1
# Konum: C:\codes\bahis\yedek\ps1\telifandyedek.ps1
# NOT: Bu betik önce yedekleme, sonra telif bloğu ekleme işlemini yapar.

# 1️⃣ Yedekleme
$source = "C:\codes\bahis"
$destination = "C:\codes\bahis\yedek"
if (!(Test-Path -Path $destination)) {
    New-Item -Path $destination -ItemType Directory | Out-Null
}

Get-ChildItem -Path $source -Recurse -File | Where-Object {
    $_.FullName -notlike "$destination*"
} | ForEach-Object {
    $relativePath = $_.FullName.Substring($source.Length)
    $targetFile = Join-Path $destination $relativePath
    $targetDir = Split-Path $targetFile
    if (!(Test-Path -Path $targetDir)) {
        New-Item -ItemType Directory -Path $targetDir -Force | Out-Null
    }
    Copy-Item -Path $_.FullName -Destination $targetFile -Force
    Write-Host "🗂️ Yedeklendi: $relativePath"
}

# 2️⃣ Telif işlemi (NOT: Artık Start-Job kullanılmıyor çünkü $using: hata veriyor)
Get-ChildItem -Path $source -Recurse -File | ForEach-Object {
    $ext = $_.Extension.ToLower()
    $commentMap = @{
        ".py" = "#"
        ".js" = "//"
        ".ts" = "//"
        ".html" = "<!-- -->"
        ".css" = "/* */"
        ".scss" = "/* */"
        ".c" = "/* */"
        ".cpp" = "//"
        ".java" = "//"
        ".cs" = "//"
        ".sh" = "#"
        ".bat" = "::"
        ".ps1" = "#"
        ".rb" = "#"
        ".go" = "//"
        ".php" = "//"
        ".xml" = "<!-- -->"
        ".json" = "//"
        ".yaml" = "#"
        ".yml" = "#"
        ".md" = "<!-- -->"
        ".txt" = "#"
        ".rs" = "//"
        ".swift" = "//"
        ".kt" = "//"
        ".dart" = "//"
        ".pl" = "#"
        ".r" = "#"
        ".lua" = "--"
        ".scala" = "//"
    }

    if ($commentMap.ContainsKey($ext)) {
        $comment = $commentMap[$ext]
        $path = $_.FullName
        $filename = $_.Name

        if ($comment -like "*<!--*") {
            $telifBlock = "<!--`nTelif Hakkı © 2025 Salih Çelebi`nTicari kullanım yasaktır.`nDosya: $filename`nKonum: $path`n-->"
        }
        elseif ($comment -like "/* */") {
            $telifBlock = "/*`nTelif Hakkı © 2025 Salih Çelebi`nTicari kullanım yasaktır.`nDosya: $filename`nKonum: $path`n*/"
        }
        else {
            $telifBlock = "$comment Telif Hakkı © 2025 Salih Çelebi`n$comment Ticari kullanım yasaktır.`n$comment Dosya: $filename`n$comment Konum: $path"
        }

        $firstLine = Get-Content -Path $path -TotalCount 1
        if ($firstLine -notmatch "Telif Hakkı") {
            $original = Get-Content -Path $path
            $newContent = $telifBlock + "`n" + ($original -join "`n")
            Set-Content -Path $path -Value $newContent
            Write-Host "✅ Eklendi: $path"
        } else {
            Write-Host "⏩ Zaten mevcut: $path"
        }
    } else {
        Write-Host "⛔ Atlama: $_ (desteklenmeyen uzantı)"
    }
}

Write-Host "📦 Önce yedek alındı, ardından telif bloğu eklendi."
