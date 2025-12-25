# fix-encoding-fixed.ps1
[Console]::OutputEncoding = [System.Text.Encoding]::UTF8

$files = @(
    "src\server\config\database.js",
    "src\server\index.js"
)

foreach ($file in $files) {
    if (Test-Path $file) {
        $content = [System.IO.File]::ReadAllText($file, [System.Text.Encoding]::UTF8)
        # Удаляем BOM если есть
        $utf8 = New-Object System.Text.UTF8Encoding $false
        [System.IO.File]::WriteAllText((Resolve-Path $file), $content, $utf8)
        Write-Host "Fixed: $file"
    }
}

Write-Host "All files fixed!"