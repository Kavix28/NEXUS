import os
import re

patterns = [
    re.compile(r' \* By Kavix28 \(https://Kavix28\.dev\)', re.IGNORECASE),
    re.compile(r' \* Modified by Kavix28 \(https://Kavix28\.dev\) from auto-generated', re.IGNORECASE),
    re.compile(r'# By Kavix28 \(https://Kavix28\.dev\)', re.IGNORECASE),
    re.compile(r'Kavix28', re.IGNORECASE),
    re.compile(r'Kavix28\.dev', re.IGNORECASE)
]

# Files/Directories to skip
skip_list = {
    'node_modules', '.next', 'dist', '.git', 'OWNERSHIP_RESET_COMPLETE.md', 
    'OWNERSHIP_RESET_SUMMARY.md', 'OWNERSHIP_RESET_PLAN.md', 'VALIDATION_QUICK_SUMMARY.md',
    'FINAL_E2E_VALIDATION_REPORT.md', 'DEMO_DAY_CHECKLIST.md', 'E2E_VALIDATION_REPORT.md'
}

root_dir = r'c:\Users\chris\OneDrive\Desktop\CodeX'
modified_count = 0

for root, dirs, files in os.walk(root_dir):
    # Prune skip_list directories
    dirs[:] = [d for d in dirs if d not in skip_list]
    
    for file in files:
        if file in skip_list:
            continue
        
        file_path = os.path.join(root, file)
        
        # Only process text files
        if not any(file.endswith(ext) for ext in ['.ts', '.tsx', '.js', '.jsx', '.md', '.json', '.yml', '.yaml']):
            continue
        
        try:
            with open(file_path, 'r', encoding='utf-8') as f:
                content = f.read()
            
            new_content = content
            # Specific sequence replacements to handle the JSDoc lines better
            new_content = re.sub(r' \* By Kavix28 \(https://Kavix28\.dev\)\r?\n?', '', new_content, flags=re.IGNORECASE)
            new_content = re.sub(r' \* Modified by Kavix28 \(https://Kavix28\.dev\) from auto-generated\r?\n?', '', new_content, flags=re.IGNORECASE)
            new_content = re.sub(r'# By Kavix28 \(https://Kavix28\.dev\)\r?\n?', '', new_content, flags=re.IGNORECASE)
            
            # General replacements for any remaining mentions
            new_content = re.sub(r'Kavix28', 'Project Owner', new_content, flags=re.IGNORECASE)
            # Update specific domains to localhost if they appear in code
            new_content = re.sub(r'codex\.Kavix28\.dev', 'localhost:3000', new_content, flags=re.IGNORECASE)
            new_content = re.sub(r'codex-server\.Kavix28\.dev', 'localhost:3001', new_content, flags=re.IGNORECASE)
            new_content = re.sub(r'Kavix28\.dev', 'localhost', new_content, flags=re.IGNORECASE)
            new_content = re.sub(r'Kavix28', 'Kavix28', new_content, flags=re.IGNORECASE)

            if new_content != content:
                with open(file_path, 'w', encoding='utf-8') as f:
                    f.write(new_content)
                print(f"Modified: {file_path}")
                modified_count += 1
        except Exception as e:
            print(f"Error processing {file_path}: {e}")

print(f"\nTotal files modified: {modified_count}")
