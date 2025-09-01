$target = 'C:\codes\bahis\XXX111.ps1'
if (Get-Command code -ErrorAction SilentlyContinue) { code $target } else { Start-Process -FilePath 'explorer.exe' -ArgumentList "/select,`"$target`"" }
