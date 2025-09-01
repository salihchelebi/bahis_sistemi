# Read token and call Google userinfo
$tokJson = Get-Content 'C:\codes\bahis\.gemini\oauth_token.json' -Raw | ConvertFrom-Json
$tok = $tokJson.access_token
if (-not $tok) { Write-Error 'access_token not found'; exit 1 }
try {
    $resp = Invoke-RestMethod -Headers @{ Authorization = "Bearer $tok" } -Uri 'https://www.googleapis.com/oauth2/v3/userinfo'
    $outPath = 'C:\codes\bahis\.gemini\userinfo.json'
    $resp | ConvertTo-Json -Depth 4 | Out-File -FilePath $outPath -Encoding utf8
    Write-Host "Saved userinfo to: $outPath"
    Write-Host "Email: $($resp.email)"
} catch {
    Write-Error "Request failed: $_"
    exit 1
}
