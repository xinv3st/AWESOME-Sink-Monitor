@echo off
setlocal
tasklist /FI "IMAGENAME eq StreamDeck.exe" | find /I "StreamDeck.exe" >nul
if not errorlevel 1 (
 echo Quit Stream Deck from the system tray first.
 pause
 exit /b 1
)
set "runtime="
for /d %%D in ("%APPDATA%\Elgato\StreamDeck\NodeJS\*") do if exist "%%D\node.exe" set "runtime=%%D\node.exe"
if not defined runtime (
 echo Stream Deck Node runtime missing. Start Stream Deck with Factory Deck once first.
 pause
 exit /b 1
)
"%runtime%" "%~dp0install.mjs" %1
pause
