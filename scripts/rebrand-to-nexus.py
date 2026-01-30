import os
import re

# Naming configuration
OLD_NAME = "CodeX"
NEW_NAME = "Nexus"

# Directories to process
ROOT_DIR = r'c:\Users\chris\OneDrive\Desktop\CodeX'
SKIP_DIRS = {'.git', 'node_modules', '.next', 'dist', '.husky'}

def rename_content(content):
    # Handle Case-Sensitive occurrences
    content = content.replace("CodeX", "Nexus")
    content = content.replace("codex", "nexus")
    content = content.replace("CODEX", "NEXUS")
    return content

print(f"--- Starting Rebranding Migration: {OLD_NAME} -> {NEW_NAME} ---")

modified_files = []

for root, dirs, files in os.walk(ROOT_DIR):
    dirs[:] = [d for d in dirs if d not in SKIP_DIRS]
    
    for file in files:
        # Process text-based files
        if not any(file.endswith(ext) for ext in ['.ts', '.tsx', '.js', '.jsx', '.md', '.json', '.html', '.css', '.yml', '.yaml']):
            continue
            
        file_path = os.path.join(root, file)
        
        try:
            with open(file_path, 'r', encoding='utf-8') as f:
                content = f.read()
            
            new_content = rename_content(content)
            
            if new_content != content:
                with open(file_path, 'w', encoding='utf-8') as f:
                    f.write(new_content)
                modified_files.append(file_path)
                print(f"Renamed: {file_path}")
        except Exception as e:
            print(f"Skip (binary/error): {file_path}")

print(f"\n--- Migration Complete ---")
print(f"Total files updated: {len(modified_files)}")
