$ErrorActionPreference = 'Stop'

$envPath = Join-Path $PSScriptRoot '.env'
if (-not (Test-Path -LiteralPath $envPath)) {
    throw "Missing environment file: $envPath"
}

Write-Host ''
Write-Host 'Matthew Portfolio Gmail Setup' -ForegroundColor Cyan
Write-Host 'Use the 16-character Google App Password, not the normal Gmail password.'
Write-Host ''

$securePassword = Read-Host 'Google App Password' -AsSecureString
$pointer = [Runtime.InteropServices.Marshal]::SecureStringToBSTR($securePassword)

try {
    $plainPassword = [Runtime.InteropServices.Marshal]::PtrToStringBSTR($pointer)
    $plainPassword = $plainPassword -replace '\s', ''

    if ($plainPassword.Length -ne 16) {
        throw 'Google App Passwords are 16 characters after spaces are removed.'
    }

    $content = Get-Content -LiteralPath $envPath -Raw
    $content = [regex]::Replace(
        $content,
        '(?m)^EMAIL_HOST_USER=.*$',
        'EMAIL_HOST_USER=matthewstacey1578@gmail.com'
    )
    $content = [regex]::Replace(
        $content,
        '(?m)^EMAIL_HOST_PASSWORD=.*$',
        "EMAIL_HOST_PASSWORD=$plainPassword"
    )
    $content = [regex]::Replace(
        $content,
        '(?m)^CONTACT_EMAIL=.*$',
        'CONTACT_EMAIL=matthewstacey1578@gmail.com'
    )

    Set-Content -LiteralPath $envPath -Value $content -NoNewline
    Write-Host ''
    Write-Host 'Email credentials saved locally in backend/.env.' -ForegroundColor Green
    Write-Host 'Return to Codex so the backend can be restarted and tested.'
}
finally {
    if ($pointer -ne [IntPtr]::Zero) {
        [Runtime.InteropServices.Marshal]::ZeroFreeBSTR($pointer)
    }
    $plainPassword = $null
}

Write-Host ''
Read-Host 'Press Enter to close'
