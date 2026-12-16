@echo off
rem Plays the game in its own Chrome window with sound always on (no click needed, so a controller is enough).
rem It opens Part Three's title screen, like starting the game fresh. It uses its own Chrome profile, so its saved progress is separate from a normal Chrome tab.
cd /d "%~dp0"
powershell -NoProfile -Command "try { (New-Object Net.Sockets.TcpClient('localhost', 8768)).Close(); exit 0 } catch { exit 1 }"
if errorlevel 1 start "David 3 server" /min python tools\serve.py 8768
timeout /t 1 /nobreak >nul
start "" "C:\Program Files\Google\Chrome\Application\chrome.exe" --user-data-dir="%LOCALAPPDATA%\DavidSling3Chrome" --autoplay-policy=no-user-gesture-required --start-fullscreen --app=http://localhost:8768/game/index.html
