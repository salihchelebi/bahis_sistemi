$target = 'C:\codes\bahis\.vscode\TASKS\workflow\tasarim\tasarim.json'
if (Get-Command code -ErrorAction SilentlyContinue) { code $target } else { Start-Process -FilePath 'explorer.exe' -ArgumentList "/select,`"$target`"" }
