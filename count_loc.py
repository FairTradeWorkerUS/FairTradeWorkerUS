import os
import sys

def count_lines(filepath):
    try:
        with open(filepath, 'r', encoding='utf-8', errors='ignore') as f:
            return len(f.readlines())
    except:
        return 0

def count_directory(directory, extensions, exclude_dirs=None):
    if exclude_dirs is None:
        exclude_dirs = ['node_modules', '.git', 'dist', 'build', '.next']
    
    total_lines = 0
    total_files = 0
    
    try:
        for root, dirs, files in os.walk(directory):
            # Remove excluded directories
            dirs[:] = [d for d in dirs if d not in exclude_dirs]
            
            for file in files:
                if any(file.endswith(ext) for ext in extensions):
                    filepath = os.path.join(root, file)
                    lines = count_lines(filepath)
                    total_lines += lines
                    total_files += 1
    except Exception as e:
        pass
    
    return total_lines, total_files

exclude = ['node_modules', '.git', 'dist', 'build', '.next']

src_lines, src_files = count_directory('./src', ['.ts', '.tsx', '.css'], exclude)
mobile_lines, mobile_files = count_directory('./mobile', ['.ts', '.tsx', '.css'], exclude)
api_lines, api_files = count_directory('./api', ['.ts'], exclude)
supabase_lines, supabase_files = count_directory('./supabase', ['.ts', '.sql'], exclude)
scripts_lines, scripts_files = count_directory('./scripts', ['.ts', '.js', '.py', '.sh', '.ps1'], exclude)
tests_lines, tests_files = count_directory('./tests', ['.ts'], exclude)
json_lines, json_files = count_directory('.', ['.json'], exclude)
md_lines, md_files = count_directory('.', ['.md'], exclude)

production = src_lines + mobile_lines + api_lines + supabase_lines + scripts_lines + tests_lines
total = production + json_lines + md_lines

import sys
sys.stdout.write(f"src:        {src_lines:>10,} lines ({src_files} files)\n")
sys.stdout.write(f"mobile:     {mobile_lines:>10,} lines ({mobile_files} files)\n")
sys.stdout.write(f"api:        {api_lines:>10,} lines ({api_files} files)\n")
sys.stdout.write(f"supabase:   {supabase_lines:>10,} lines ({supabase_files} files)\n")
sys.stdout.write(f"scripts:    {scripts_lines:>10,} lines ({scripts_files} files)\n")
sys.stdout.write(f"tests:      {tests_lines:>10,} lines ({tests_files} files)\n")
sys.stdout.write(f"json:       {json_lines:>10,} lines ({json_files} files)\n")
sys.stdout.write(f"docs:       {md_lines:>10,} lines ({md_files} files)\n")
sys.stdout.write("-" * 50 + "\n")
sys.stdout.write(f"Production: {production:>10,} lines\n")
sys.stdout.write(f"TOTAL:      {total:>10,} lines\n")
sys.stdout.flush()
