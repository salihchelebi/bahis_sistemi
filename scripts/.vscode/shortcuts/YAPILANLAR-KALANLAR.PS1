$target = 'C:\codes\bahis\.vscode\mds\yapılanlar-kalanlar.md'
if (Get-Command code -ErrorAction SilentlyContinue) { code $target } else { Start-Process -FilePath 'explorer.exe' -ArgumentList "/select,`"$target`"" }
