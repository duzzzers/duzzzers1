# duzzzers1

VGX Console (fictional simulator UI) with a Windows EXE launcher option.

## Run locally
```bash
python3 -m http.server 4173 --directory .
```
Then open: `http://127.0.0.1:4173/index.html`

## Build EXE on Windows
1. Open `cmd` in this project folder.
2. Run:
   ```bat
   build_exe.bat
   ```
3. Built file will be at: `dist\\VGXConsole.exe`.

## Build EXE via GitHub Actions
Use workflow: `.github/workflows/build-windows-exe.yml`.
It uploads `VGXConsole.exe` as an artifact.
