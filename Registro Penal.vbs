Set fso = CreateObject("Scripting.FileSystemObject")
currentDir = fso.GetParentFolderName(WScript.ScriptFullName)

Set WshShell = CreateObject("WScript.Shell")
' Run the bat file completely hidden (0)
WshShell.Run chr(34) & currentDir & "\iniciar.bat" & Chr(34), 0
Set WshShell = Nothing
