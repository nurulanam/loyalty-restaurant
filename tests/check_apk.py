"""Fail CI if Capacitor sync or Android packaging omitted the wallet assets."""
import sys
from zipfile import ZipFile

with ZipFile(sys.argv[1]) as apk:
    required = {'AndroidManifest.xml', 'classes.dex', 'assets/public/index.html'}
    required.update(f'assets/public/item-{i}.webp' for i in range(3))
    for path in sorted(required):
        if apk.getinfo(path).file_size == 0:
            sys.exit(f'Empty APK entry: {path}')
    if not any(p.startswith('assets/public/assets/') and p.endswith('.js') for p in apk.namelist()):
        sys.exit('Wallet JavaScript not packaged')
