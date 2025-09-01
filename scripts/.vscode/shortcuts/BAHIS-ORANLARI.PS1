$target = 'C:\codes\bahis\.vscode\xx-bahis-oranlari.txt'
if (Get-Command code -ErrorAction SilentlyContinue) { code $target } else { Start-Process -FilePath 'explorer.exe' -ArgumentList "/select,`"$target`"" }
