param(
    [Parameter(Mandatory=$true)] [string]$Code,
    [Parameter(Mandatory=$true)] [string]$RedirectUri,
    [string]$ClientSecretFile = 'C:\codes\bahis\.gemini\client_secret_409524842925-828qhbmujgs84kdmngdqdms8sehjgk7h.apps.googleusercontent.com.json',
    [string]$OutFile = 'C:\codes\bahis\.gemini\oauth_token.json'
)

if (-not (Test-Path $ClientSecretFile)) {
    Write-Error "Client secrets file not found: $ClientSecretFile"
    exit 1
}

$cs = Get-Content $ClientSecretFile -Raw | ConvertFrom-Json
# client_secret.json may contain installed or web top-level key
if ($cs.installed) { $c = $cs.installed } elseif ($cs.web) { $c = $cs.web } else { $c = $cs }
$client_id = $c.client_id
$client_secret = $c.client_secret

if (-not $client_id -or -not $client_secret) {
    Write-Error "client_id or client_secret not found in $ClientSecretFile"
    exit 1
}

$body = @{
    code = $Code
    client_id = $client_id
    client_secret = $client_secret
    redirect_uri = $RedirectUri
    grant_type = 'authorization_code'
}

# Exchange
try {
    $resp = Invoke-RestMethod -Method Post -Uri 'https://oauth2.googleapis.com/token' -Body $body -ContentType 'application/x-www-form-urlencoded'
} catch {
    Write-Error "Token exchange failed: $_"
    exit 1
}

# Save response
$resp | ConvertTo-Json -Depth 5 | Out-File -FilePath $OutFile -Encoding UTF8
Write-Host "Token response saved to: $OutFile"
Write-Host "Returned keys: $(($resp | Get-Member -MemberType NoteProperty).Name -join ', ')"
Write-Host "If you want the full token JSON shown, run: Get-Content $OutFile -Raw | ConvertFrom-Json"
