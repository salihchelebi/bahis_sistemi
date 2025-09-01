# tasks.json dosyasının yolu
$path = "C:\codes\bahis\.vscode\tasks.json"

# Orijinal içeriği al
$content = Get-Content $path -Raw

# 1️⃣ JSON sözdizimi hatalarını temizleme (30+ farklı olasılık için regex seti)
$fixes = @(
    @{Pattern = ',\s*([\]}])'; Replacement = '$1'},             # Fazla virgül
    @{Pattern = '(\{)\s*,+'; Replacement = '$1'},                # Objelerin başında virgül
    @{Pattern = ',\s*,+'; Replacement = ','},                    # Çift virgüller
    @{Pattern = '\[\s*,+'; Replacement = '['},                   # Array başında fazla virgül
    @{Pattern = '([}\]])\s*([}\]])'; Replacement = '$1,$2'},     # Eksik virgül ekle
    @{Pattern = '([a-zA-Z0-9_])\s*:\s*([}\]])'; Replacement = '$1: null$2'}, # Değer eksik
    @{Pattern = '([{,]\s*)([a-zA-Z0-9_]+)(\s*:)'; Replacement = '$1"$2"$3'}, # Key tırnak ekle
    @{Pattern = '([0-9])\s*([}\]])'; Replacement = '$1$2'},      # Fazladan boşluk
    @{Pattern = '"\s*\n'; Replacement = '"'},                    # Açık string kapanmamış
    @{Pattern = '\}\s*\{'; Replacement = '},{'},                 # Arada virgül eksik
    @{Pattern = '\]\s*\['; Replacement = '],['},                 # Arada virgül eksik
    @{Pattern = '""\s*:\s*'; Replacement = '"fixme": '},         # Boş key
    @{Pattern = ': \s*([}\]])'; Replacement = ': null$1'},       # Null ekle
    @{Pattern = '"todo"\s*:\s*\['; Replacement = '"todo": ['},   # todo alanını sabitle
    @{Pattern = '\n\s*\n'; Replacement = "`n"}                   # Çift boş satır temizle
)

foreach ($fix in $fixes) {
    $content = [regex]::Replace($content, $fix.Pattern, $fix.Replacement)
}

# 2️⃣ JSON'u parse et (hata varsa çık)
try {
    $data = $content | ConvertFrom-Json -ErrorAction Stop
} catch {
    Write-Host "❌ JSON hala hatalı, elle bakman gerek"
    exit 1
}

# 3️⃣ Görevleri dön → QA kaldır + dependsOn ekle
for ($i = 0; $i -lt $data.tasks.Count; $i++) {
    $task = $data.tasks[$i]

    if ($task.PSObject.Properties.Name -contains "QA") {
        $task.PSObject.Properties.Remove("QA")
    }

    if (-not $task.PSObject.Properties.Name -contains "dependsOn") {
        if ($i -gt 0) {
            $prevId = $data.tasks[$i-1].id
            $task | Add-Member -NotePropertyName "dependsOn" -NotePropertyValue @($prevId)
        }
    }
}

# 4️⃣ Eski Hepsi varsa sil, yeni Hepsi ekle
$data.tasks = @($data.tasks | Where-Object { $_.id -ne 999 })
$allIds = $data.tasks | ForEach-Object { $_.id }

$hepsi = [PSCustomObject]@{
    id            = 999
    label         = "Hepsi"
    detail        = "Tüm görevleri sırayla çalıştırır"
    dependsOn     = $allIds
    dependsOrder  = "sequence"
    runOptions    = @{ runOn = "folderOpen" }
}
$data.tasks += $hepsi

# 5️⃣ JSON'u tekrar kaydet (üstüne yaz)
$data | ConvertTo-Json -Depth 20 | Set-Content $path -Encoding UTF8

Write-Host "✅ QA kaldırıldı, dependsOn eklendi, Hepsi eklendi, sözdizimi hataları düzeltildi → $path güncellendi"
