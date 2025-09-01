$target = 'C:\codes\bahis\.vscode\organizasyon_semasi.md'
if (Get-Command code -ErrorAction SilentlyContinue) { code $target } else { Start-Process -FilePath 'explorer.exe' -ArgumentList "/select,`"$target`"" }
