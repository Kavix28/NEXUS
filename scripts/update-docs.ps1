# PowerShell script to remove ownership references from documentation files

$replacements = @{
    'https://codex.Kavix28.dev'                      = 'http://localhost:3000'
    'https://codex-server.Kavix28.dev'               = 'http://localhost:3001'
    'https://dev-codex.Kavix28.dev'                  = 'http://localhost:3000'
    'https://codex-status.Kavix28.dev'               = 'http://localhost:3000/status'
    'https://status.Kavix28.dev'                     = 'http://localhost:3000/status'
    'https://Kavix28.dev'                            = 'http://localhost:3000'
    'https://github.com/Kavix28/CodeX'               = 'https://github.com/Kavix28/CodeX'
    'https://github.com/Kavix28'                     = 'https://github.com/Kavix28'
    'git clone https://github.com/Kavix28/CodeX.git' = 'git clone https://github.com/Kavix28/CodeX.git'
    'Kavix28'                              = 'Project Owner'
    'Kavix28'                                        = 'Kavix28'
}

$files = @(
    'manual.md',
    'CODEBASE_EXPLANATION.md',
    'PROJECT_GUIDE.md',
    'UPDATE_GUIDE.md'
)

$modifiedCount = 0

foreach ($file in $files) {
    if (Test-Path $file) {
        try {
            $content = [System.IO.File]::ReadAllText($file)
            $originalContent = $content
            
            foreach ($key in $replacements.Keys) {
                $content = $content -replace [regex]::Escape($key), $replacements[$key]
            }
            
            if ($content -ne $originalContent) {
                [System.IO.File]::WriteAllText($file, $content)
                Write-Host "Modified: $file"
                $modifiedCount++
            }
        }
        catch {
            Write-Host "Error processing: $file - $_"
        }
    }
}

Write-Host "`nTotal documentation files modified: $modifiedCount"
