# PowerShell script to remove author attribution comments

$patterns = @(
    ' \* By Kavix28 \(https://Kavix28.dev\)',
    ' \* Modified by Kavix28 \(https://Kavix28.dev\) from auto-generated',
    '# By Kavix28 \(https://Kavix28.dev\)'
)

$files = Get-ChildItem -Path "." -Include *.ts,*.tsx,*.js,*.jsx,*.yml,*.yaml -Recurse | 
    Where-Object { $_.FullName -notmatch "node_modules|\.next|dist|\.git|scripts" }

$modifiedCount = 0

foreach ($file in $files) {
    try {
        $content = [System.IO.File]::ReadAllText($file.FullName)
        $originalContent = $content
        
        foreach ($pattern in $patterns) {
            $content = $content -replace [regex]::Escape($pattern), ""
        }
        
        # Remove empty lines that might be left after comment removal
        $content = $content -replace "(?m)^\s*\r?\n", ""
        
        if ($content -ne $originalContent) {
            [System.IO.File]::WriteAllText($file.FullName, $content)
            Write-Host "Modified: $($file.Name)"
            $modifiedCount++
        }
    }
    catch {
        Write-Host "Error processing: $($file.FullName)"
    }
}

Write-Host "`nTotal files modified: $modifiedCount"
