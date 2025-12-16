!macro customInstall
  ; 🔹 Path to the driver installer inside the installed app
  ; Change CH341SER.EXE if your EXE has a different name (e.g. setup.exe)
  StrCpy $0 "$INSTDIR\resources\CH341SER\SETUP.EXE"

  DetailPrint "Checking for CH34x driver installer at: $0"

  IfFileExists "$0" 0 +4
    DetailPrint "Installing CH34x USB-Serial driver..."
    ; Try /S or /silent depending on your installer
    ExecWait '"$0" /S' $1
    DetailPrint "Driver installer finished with exit code: $1"
    Goto done

  DetailPrint "CH34x driver installer not found. Skipping."

done:
!macroend
