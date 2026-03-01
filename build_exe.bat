@echo off
setlocal

py -m pip install --upgrade pip
py -m pip install pyinstaller

py -m PyInstaller --noconfirm --clean --onefile --windowed --name VGXConsole ^
  --add-data "index.html;." ^
  --add-data "style.css;." ^
  --add-data "script.js;." ^
  launcher.py

echo Done. EXE: dist\VGXConsole.exe
endlocal
