# Telif Hakkı © 2025 Salih Çelebi — Yalnızca kişisel kullanım
# Açıklama: C:\codes\bahis\futbol klasörünü 3 derinliğe kadar gezip
#           çıktıyı sınıflara ayırarak (klasörler, çekirdek JS, pazar modülleri, HTML, JSON, test, doküman, stil/görsel)
#           ikonlu ve girintili biçimde yazdırır. Gerektiğinde hariç tutulacak yollar verilebilir.

[CmdletBinding()]
param(
    [Parameter()] [string]$Root = 'C:\codes\bahis\futbol',
    [Parameter()] [int]$MaxDepth = 3,
    # Kök dışında da olsa güvenli olması için filtre destekliyoruz
    [Parameter()] [string[]]$ExcludePaths = @('C:\codes\bahis\yedek\node_modules'),
    # İsteğe bağlı: ayrıntılı markdown raporu üret
    [switch]$GenerateReport,
    [string]$ReportPath
)

$ErrorActionPreference = 'Stop'

if (-not (Test-Path -LiteralPath $Root)) {
    Write-Error "Kök dizin bulunamadı: $Root"
    exit 1
}

$sep = [IO.Path]::DirectorySeparatorChar
$rootClean = $Root.TrimEnd($sep)
$rootLen = $rootClean.Length

# Hariç tutma denetimi
$exclude = @()
foreach ($p in ($ExcludePaths | Where-Object { $_ -and $_.Trim() -ne '' })) {
    $exclude += ($p.TrimEnd($sep))
}

function Test-Excluded([string]$fullPath) {
    foreach ($ex in $exclude) {
        if ($fullPath.StartsWith($ex, [System.StringComparison]::OrdinalIgnoreCase)) { return $true }
    }
    return $false
}

# Sınıf eşleme verileri
$CoreSet = @(
    'opportunity_engine.js','orchestrator.js','parseMod.js','smart_filter.js',
    'normalizeMod.js','modelMod.js','regex_test.js'
)
$UiSet = @('eFootball.browser.js','eFootball.js','xbutonlar.js','app.js','xtablolala.js')
$ComboSet = @(
    'EvDepGolYemedenKazanir.js','EvSahibiHerİkiYariyidaKazanir.js','HangiTakimKacFarklaKazanir.js',
    'hangiyariencokornerolacak.js','IlkYariMacSonucu.js','ilkYari_Mac_Skoru.js',
    'MacSonucuVeKarsilikliGol.js','OyuncuGolAtar.js','OyuncuIlkGoluAtar.js'
)
$MarketRegex = '^(macsonucu|ciftesans|toplamgol|handikap|evsahibigol|deplasmangol|birinciyarigol|birinciyariciftesans|birinciyarikorneraraligi|encokkorner|ToplamKornerAraligi|Ev_Sahibi_Korner_Alt_us|Deplasman_Korner_Alt_us|encokgololacakyari|ikinciyarisonucu|Macingerikalaninikimkazanir|karsilikligol)\.js$'

# Kategori sıralaması ve başlıkları
$CatOrder = @(
    @{ Id='DIRS';     Title='Klasörler';                    Order=10 },
    @{ Id='ROOT';     Title='Kök Dosyalar';                 Order=20 },
    @{ Id='JS_CORE';  Title='JS — Çekirdek/Motor';          Order=30 },
    @{ Id='JS_UI';    Title='JS — UI/Entry';                Order=40 },
    @{ Id='JS_MARKET';Title='JS — Pazar Modülleri';         Order=50 },
    @{ Id='JS_COMBO'; Title='JS — Kombinasyon/Oyuncu';      Order=60 },
    @{ Id='TEST';     Title='Test/Debug';                   Order=70 },
    @{ Id='HTML';     Title='HTML Şablonları';              Order=80 },
    @{ Id='JSON';     Title='Yapılandırma (JSON)';          Order=90 },
    @{ Id='DOC';      Title='Dokümantasyon (MD/TXT)';       Order=100 },
    @{ Id='ASSET';    Title='Stil/Görsel (CSS/IMG)';        Order=110 }
)
$CatOrderMap = @{}
foreach($c in $CatOrder){ $CatOrderMap[$c.Id] = $c }

function Get-Rel([string]$fullPath) {
    if ($fullPath.Length -le $rootLen) { return '' }
    return $fullPath.Substring($rootLen).TrimStart($sep,'/')
}

function Get-Depth([string]$rel) {
    if ([string]::IsNullOrWhiteSpace($rel)) { return 0 }
    return ($rel -split [regex]::Escape("$sep")).Count
}

function Classify-Item($item) {
    if ($item.PSIsContainer) { return 'DIRS' }
    $name = $item.Name
    $ext  = ($item.Extension ?? '').ToLowerInvariant()
    $rel  = Get-Rel $item.FullName
    $depth = Get-Depth $rel

    if ($depth -eq 1) { # kök dosyalar
        switch ($ext) {
            '.js' { # kökte JS varsa aşağıdaki sınıflara da düşebilir
                if ($CoreSet -contains $name) { return 'JS_CORE' }
                if ($UiSet -contains $name)   { return 'JS_UI' }
                return 'ROOT'
            }
            '.html' { return 'ROOT' }
            '.md' { return 'DOC' }
            '.txt' { return 'DOC' }
            '.json' { return 'JSON' }
            '.css' { return 'ASSET' }
            default { return 'ROOT' }
        }
    }

    # Alt dizinlerde sınıflandırma
    switch ($ext) {
        '.js' {
            if ($CoreSet -contains $name) { return 'JS_CORE' }
            if ($UiSet -contains $name)   { return 'JS_UI' }
            if ($name -match $MarketRegex){ return 'JS_MARKET' }
            if ($ComboSet -contains $name){ return 'JS_COMBO' }
            # test dosyaları
            if ($name -like 'test_*.js' -or $name -in @('test_full_pipeline.js','test_implied_mu.js','test_run.js')) { return 'TEST' }
            return 'JS_MARKET' # JS default: modül kabul et
        }
        '.html' { return 'HTML' }
        '.json' { return 'JSON' }
        '.md'   { return 'DOC' }
        '.txt'  { return 'DOC' }
        '.css'  { return 'ASSET' }
        default {
            # Görseller (image dizini vb.)
            if ($item.FullName -match "\${sep}image(\${sep}|$)" -or $ext -in @('.png','.jpg','.jpeg','.gif','.svg','.webp')) { return 'ASSET' }
            return 'ROOT'
        }
    }
}

function Make-Line($item) {
    $rel = Get-Rel $item.FullName
    $depth = Get-Depth $rel
    if ($depth -eq 0) { return ("📁 " + (Split-Path -Leaf $rootClean)) }
    $indent = '  ' * ($depth - 1)
    $icon = if ($item.PSIsContainer) { '📁' } else { '📄' }
    $name = $item.Name
    return ("$indent$icon $name")
}

# Topla
$items = Get-ChildItem -LiteralPath $rootClean -Recurse -Depth $MaxDepth -Force |
    Where-Object { -not (Test-Excluded $_.FullName) }

# Rapor üretici yardımcıları
function Get-ExtGroup([string]$ext){
    switch ($ext.ToLowerInvariant()){
        '.html' { return 'HTML' }
        '.js'   { return 'JS' }
        '.md'   { return 'MD' }
        default { return 'OTHER' }
    }
}

function Get-ShortDesc([IO.FileInfo]$f){
    $name = $f.Name
    $ext = ($f.Extension ?? '').ToLowerInvariant()
    if($ext -eq '.html'){
        if($name -ieq 'ui.html'){ return 'Ana analiz arayüzü (sekme/çizelge/market workbench).' }
        switch -regex ($name){
            'macsonucu' { return 'Maç Sonucu pazar sayfası.' }
            'ciftesans' { return 'Çifte Şans pazar sayfası.' }
            'toplamgol' { return 'Toplam Gol (Alt/Üst) pazar sayfası.' }
            'handikap'  { return 'Handikap pazar sayfası.' }
            'evsahibigol' { return 'Ev Sahibi Gol pazar sayfası.' }
            'deplasmangol' { return 'Deplasman Gol pazar sayfası.' }
            'birinciyari' { return 'İlk Yarı odaklı pazar sayfası.' }
            'korner' { return 'Korner odaklı pazar sayfası.' }
            default { return 'HTML şablon/ekran.' }
        }
    } elseif($ext -eq '.js'){
        if($CoreSet -contains $name){ return 'Analiz çekirdeği / motor modülü.' }
        if($UiSet -contains $name){ return 'UI giriş/bağlayıcı modül.' }
        if($name -match $MarketRegex){ return 'Pazar eşleştirme/hesap modülü.' }
        if($ComboSet -contains $name){ return 'Kombinasyon/Oyuncu bahis modülü.' }
        if($name -like 'test_*.js' -or $name -in @('test_full_pipeline.js','test_implied_mu.js','test_run.js')){ return 'Test/deney betiği.' }
        return 'Genel amaçlı JS yardımcı/modül.'
    } elseif($ext -eq '.md'){
        return 'Dokümantasyon/Notlar.'
    } else {
        if($ext -eq '.json'){ return 'Yapılandırma verisi (JSON).' }
        if($ext -eq '.css'){ return 'Stil dosyası (CSS).' }
        return 'Diğer varlık/dosya.'
    }
}

function Read-FileText([string]$path){
    try { return Get-Content -LiteralPath $path -Raw -ErrorAction Stop }
    catch { return '' }
}

function Count-Regex($text,[string]$pattern,[switch]$IgnoreCase){
    if([string]::IsNullOrEmpty($text)){ return 0 }
    $opt = if($IgnoreCase){ 'IgnoreCase' } else { 'None' }
    return ([regex]::Matches($text, $pattern, [System.Text.RegularExpressions.RegexOptions]::$opt)).Count
}

function Make-Bullets([IO.FileInfo]$f){
    $ext = ($f.Extension ?? '').ToLowerInvariant()
    $text = Read-FileText $f.FullName
    $lines = if([string]::IsNullOrEmpty($text)){ 0 } else { ($text -split "`n").Count }
    $words = if([string]::IsNullOrEmpty($text)){ 0 } else { ($text -split "\s+").Count }
    $depth = (Get-Depth (Get-Rel $f.FullName))
    $group = Get-ExtGroup $ext

    $imports = if($ext -eq '.js'){ Count-Regex $text '(?m)^\s*(import\s|const\s+\w+\s*=\s*require\()' -IgnoreCase } else { 0 }
    $exports = if($ext -eq '.js'){ Count-Regex $text '(?m)^\s*export\s' -IgnoreCase } else { 0 }
    $funcs   = if($ext -eq '.js'){ (Count-Regex $text '(?m)\bfunction\b') + (Count-Regex $text '=>') } else { 0 }
    $fetches = if($ext -eq '.js' -or $ext -eq '.html'){ Count-Regex $text '\bfetch\(' } else { 0 }
    $docRefs = if($ext -eq '.js' -or $ext -eq '.html'){ Count-Regex $text '\bdocument\b' } else { 0 }
    $winRefs = if($ext -eq '.js' -or $ext -eq '.html'){ Count-Regex $text '\bwindow\b' } else { 0 }
    $todos   = Count-Regex $text '(?i)\bTODO\b'
    $fixmes  = Count-Regex $text '(?i)\bFIXME\b'
    $tagsDiv = if($ext -eq '.html'){ Count-Regex $text '(?i)<div\b' } else { 0 }
    $tagsBtn = if($ext -eq '.html'){ Count-Regex $text '(?i)<button\b' } else { 0 }
    $headings= if($ext -eq '.md'){ Count-Regex $text '^(#+)\s' } else { 0 }

    $common = @(
        "Boyut: $([Math]::Round([double]$f.Length/1KB,2)) KB ($($f.Length) bayt)",
        "Satır sayısı: $lines, Kelime sayısı: $words",
        "Grup: $group, Uzantı: $ext, Derinlik: $depth",
        "Klasör: $(Split-Path -Parent (Get-Rel $f.FullName))",
        "Son değişiklik: $($f.LastWriteTime.ToString('yyyy-MM-dd HH:mm:ss'))",
        "Oluşturulma: $($f.CreationTime.ToString('yyyy-MM-dd HH:mm:ss'))",
        "Salt okunur: $([bool]($f.Attributes -band [IO.FileAttributes]::ReadOnly))"
    )

    $extra = @()
    if($ext -eq '.js'){
        $extra += "import/require: $imports, export: $exports, fonksiyon işaretleri: $funcs"
        $extra += "Tarayıcı API kullanım sayıları — document: $docRefs, window: $winRefs, fetch: $fetches"
        $extra += "TODO: $todos, FIXME: $fixmes"
    } elseif($ext -eq '.html'){
        $extra += "DOM etiketleri — <div>: $tagsDiv, <button>: $tagsBtn"
        $extra += "Tarayıcı API kullanım sayıları — document: $docRefs, window: $winRefs, fetch: $fetches"
        $extra += "TODO: $todos, FIXME: $fixmes"
    } elseif($ext -eq '.md'){
        $extra += "Başlık (heading) sayısı: $headings"
        $extra += "TODO: $todos, FIXME: $fixmes"
    } else {
        $extra += "TODO: $todos, FIXME: $fixmes"
    }

    # Madde sayısı hedefi
    $minBullet = if($group -in @('HTML','JS')){ 15 } else { 10 }
    $bullets = @($common + $extra)
    # Gerekirse dolgu maddeleri ekle
    while($bullets.Count -lt $minBullet){
        $bullets += "Ek bilgi yok — yer tutucu madde $($bullets.Count+1)."
    }
    # Üst sınır 25
    if($bullets.Count -gt 25){ $bullets = $bullets[0..24] }
    return $bullets
}

function Write-MdReport([IO.FileInfo[]]$files){
    $rp = if([string]::IsNullOrWhiteSpace($ReportPath)){
        Join-Path -Path (Split-Path -Parent $PSCommandPath) -ChildPath 'futbol-dosya-raporu.md'
    } else { $ReportPath }

    $groupsOrder = @('HTML','JS','MD','OTHER')
    $lines = New-Object System.Collections.Generic.List[string]
    $lines.Add("# Futbol Klasörü Dosya Raporu (Boyuta göre)\n") | Out-Null
    $lines.Add("Kök: `$Root — Tarih: $(Get-Date -Format 'yyyy-MM-dd HH:mm:ss')\n") | Out-Null

    $byGroup = $files | Group-Object { Get-ExtGroup ($_.Extension ?? '') }
    foreach($grp in $groupsOrder){
        $bucket = $byGroup | Where-Object { $_.Name -eq $grp }
        if(-not $bucket){ continue }
        $items = $bucket.Group | Sort-Object Length -Descending
        if(-not $items -or $items.Count -eq 0){ continue }
        $lines.Add("## $grp\n") | Out-Null
        foreach($f in $items){
            $desc = Get-ShortDesc $f
            $rel  = Get-Rel $f.FullName
            $lines.Add("### $($f.Name)") | Out-Null
            $lines.Add("- Dosya: $($f.Name)") | Out-Null
            $lines.Add("- Konum: $rel") | Out-Null
            $lines.Add("- Ne işe yarar: $desc") | Out-Null
            $lines.Add("- Boyut: $([Math]::Round([double]$f.Length/1KB,2)) KB") | Out-Null
            $lines.Add("") | Out-Null
            $bul = Make-Bullets $f
            foreach($b in $bul){ $lines.Add("  - $b") | Out-Null }
            $lines.Add("") | Out-Null
        }
        $lines.Add("") | Out-Null
    }

    $dirOut = Split-Path -Parent $rp
    if(-not (Test-Path -LiteralPath $dirOut)) { New-Item -ItemType Directory -Force -Path $dirOut | Out-Null }
    # Var olan içerik varsa sona eklemeden önce yeni içeriği en üste koy (prepend)
    if(Test-Path -LiteralPath $rp){
        $existing = Get-Content -LiteralPath $rp -Raw -ErrorAction SilentlyContinue
        $combined = @()
        $combined += ($lines -join "`r`n")
        $combined += "`r`n`r`n"
        $combined += $existing
        Set-Content -LiteralPath $rp -Value $combined -Encoding UTF8
    } else {
        Set-Content -LiteralPath $rp -Value $lines -Encoding UTF8
    }
    return $rp
}

# Eğer -GenerateReport istendiyse: rapor üret ve çık
if($GenerateReport){
    $filesOnly = $items | Where-Object { -not $_.PSIsContainer }
    $outPath = Write-MdReport -files $filesOnly
    Write-Host ("Rapor yazıldı: " + $outPath) -ForegroundColor Green
    return
}

# Grupla ve yazdır
Write-Host $rootClean

# 1) Klasörler (yalnızca kök altı ilk seviye + en fazla 3 derinliğe kadar)
$dirs = $items | Where-Object { $_.PSIsContainer } |
    Sort-Object FullName
if ($dirs) {
    Write-Host "`n== Klasörler ==" -ForegroundColor Cyan
    $dirs | ForEach-Object { Write-Host (Make-Line $_) }
}

# 2) Diğer kategoriler — sıralı başlıklarla
$files = $items | Where-Object { -not $_.PSIsContainer }

$classified = $files | ForEach-Object {
    $cat = Classify-Item $_
    $rel = Get-Rel $_.FullName
    $depth = Get-Depth $rel
    [PSCustomObject]@{
        Cat   = $cat
        Order = ($CatOrderMap[$cat].Order)
        Line  = (Make-Line $_)
        Name  = $_.Name
        Depth = $depth
        Rel   = $rel
    }
}

foreach ($cat in ($CatOrder | Where-Object { $_.Id -ne 'DIRS' } | Sort-Object Order)) {
    $rows = $classified | Where-Object { $_.Cat -eq $cat.Id }
    if (-not $rows) { continue }
    Write-Host "`n== $($cat.Title) ==" -ForegroundColor Yellow
    $rows | Sort-Object Depth, Name | ForEach-Object { $_.Line }
}

