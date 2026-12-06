@echo off
rem Runs the garment builder in Blender 4.5. Set BLENDER to your blender.exe, or put Blender on PATH.
rem   tools\garments\blender.cmd --only tee --preview
setlocal
if "%BLENDER%"=="" set "BLENDER=blender"
"%BLENDER%" -b -P "%~dp0build.py" -- %*
