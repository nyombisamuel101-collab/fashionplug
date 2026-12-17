$env:ADMIN_EMAIL = "fashionplug@gmail.com"
$securePassword = Read-Host "Enter the admin password" -AsSecureString
$passwordPointer = [Runtime.InteropServices.Marshal]::SecureStringToBSTR($securePassword)
try {
  $env:ADMIN_PASSWORD = [Runtime.InteropServices.Marshal]::PtrToStringBSTR($passwordPointer)
}
finally {
  [Runtime.InteropServices.Marshal]::ZeroFreeBSTR($passwordPointer)
}

if ([string]::IsNullOrWhiteSpace($env:ADMIN_PASSWORD)) {
  Write-Error "An admin password is required."
  exit 1
}

& "$env:ProgramFiles\nodejs\node.exe" server.js
