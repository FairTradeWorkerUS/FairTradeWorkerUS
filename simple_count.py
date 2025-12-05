import os

def count_lines(filepath):
    try:
        with open(filepath, 'r', encoding='utf-8', errors='ignore') as f:
            return len(f.readlines())
    except:
        return 0

def count_dir(d, exts, exclude):
    lines = 0
    files = 0
    for r, dirs, fs in os.walk(d):
        dirs[:] = [x for x in dirs if x not in exclude]
        for f in fs:
            if any(f.endswith(e) for e in exts):
                fp = os.path.join(r, f)
                lines += count_lines(fp)
                files += 1
    return lines, files

ex = ['node_modules', '.git', 'dist', 'build']
s_l, s_f = count_dir('src', ['.ts', '.tsx', '.css'], ex)
m_l, m_f = count_dir('mobile', ['.ts', '.tsx', '.css'], ex)
a_l, a_f = count_dir('api', ['.ts'], ex)
su_l, su_f = count_dir('supabase', ['.ts', '.sql'], ex)
sc_l, sc_f = count_dir('scripts', ['.ts', '.js', '.py', '.sh', '.ps1'], ex)
t_l, t_f = count_dir('tests', ['.ts'], ex)
j_l, j_f = count_dir('.', ['.json'], ex)
md_l, md_f = count_dir('.', ['.md'], ex)

prod = s_l + m_l + a_l + su_l + sc_l + t_l
tot = prod + j_l + md_l

with open('LOC_COUNT.txt', 'w') as f:
    f.write(f'src: {s_l}\n')
    f.write(f'mobile: {m_l}\n')
    f.write(f'api: {a_l}\n')
    f.write(f'supabase: {su_l}\n')
    f.write(f'scripts: {sc_l}\n')
    f.write(f'tests: {t_l}\n')
    f.write(f'json: {j_l}\n')
    f.write(f'docs: {md_l}\n')
    f.write(f'Production: {prod}\n')
    f.write(f'TOTAL: {tot}\n')

print(f'src: {s_l}')
print(f'mobile: {m_l}')
print(f'api: {a_l}')
print(f'supabase: {su_l}')
print(f'scripts: {sc_l}')
print(f'tests: {t_l}')
print(f'json: {j_l}')
print(f'docs: {md_l}')
print(f'Production: {prod}')
print(f'TOTAL: {tot}')
