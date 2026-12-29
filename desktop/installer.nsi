; Build with Unicode NSIS 3. Requires -DVERSION, -DPAYLOAD, -DOUTFILE and -DICON.
Unicode true
RequestExecutionLevel user
ManifestDPIAware true
ManifestSupportedOS all
SetCompressor /SOLID zlib
CRCCheck force

!include "MUI2.nsh"
!include "WinVer.nsh"
!include "x64.nsh"

!define APP "飞驰巢湖"
!define HOME "$LOCALAPPDATA\Programs\ChaohuParty"
!define ARP "Software\Microsoft\Windows\CurrentVersion\Uninstall\ChaohuParty"
Name "${APP} ${VERSION}"
OutFile "${OUTFILE}"
InstallDir "${HOME}"
BrandingText "Chaohu Party  ·  ${VERSION}  ·  Windows x64"
VIProductVersion "${VERSION}.0"
VIAddVersionKey /LANG=2052 "ProductName" "${APP}"
VIAddVersionKey /LANG=2052 "FileDescription" "${APP} 安装程序"
VIAddVersionKey /LANG=2052 "FileVersion" "${VERSION}"
VIAddVersionKey /LANG=2052 "ProductVersion" "${VERSION}"
VIAddVersionKey /LANG=2052 "CompanyName" "BEIYOO AI"
VIAddVersionKey /LANG=2052 "LegalCopyright" "© BEIYOO AI"

!define MUI_ICON "${ICON}"
!define MUI_UNICON "${ICON}"
!define MUI_ABORTWARNING
!define MUI_COMPONENTSPAGE_NODESC
!define MUI_PAGE_HEADER_TEXT "安装${APP}"
!define MUI_PAGE_HEADER_SUBTEXT "仅为当前用户安装。更新前请先退出游戏并关闭手机房间。"
!define MUI_COMPONENTSPAGE_TEXT_TOP "选择在哪里创建快捷方式。"
!insertmacro MUI_PAGE_COMPONENTS
!insertmacro MUI_PAGE_INSTFILES
!define MUI_FINISHPAGE_RUN "$INSTDIR\ChaohuParty.exe"
!define MUI_FINISHPAGE_RUN_TEXT "启动${APP}"
!define MUI_FINISHPAGE_SHOWREADME "$INSTDIR\说明.txt"
!define MUI_FINISHPAGE_SHOWREADME_TEXT "查看游戏说明"
!define MUI_FINISHPAGE_SHOWREADME_NOTCHECKED
!insertmacro MUI_PAGE_FINISH
!insertmacro MUI_UNPAGE_CONFIRM
!insertmacro MUI_UNPAGE_INSTFILES
!insertmacro MUI_LANGUAGE "SimpChinese"

Function .onInit
  ${IfNot} ${AtLeastWin10}
  ${OrIfNot} ${RunningX64}
    MessageBox MB_ICONSTOP|MB_OK "请使用 Windows 10 或更高版本的 64 位电脑。" /SD IDOK
    Abort
  ${EndIf}
  SetShellVarContext current
  SetRegView 64
  ; A fixed, per-user application directory. Do not take over an unrelated folder.
  StrCpy $INSTDIR "${HOME}"
  ReadRegStr $0 HKCU "${ARP}" "InstallLocation"
  ${If} $0 != $INSTDIR
  ${AndIf} ${FileExists} "$INSTDIR\*.*"
    MessageBox MB_ICONSTOP|MB_OK "目录 $INSTDIR 已被占用。请先检查并移走原有文件。" /SD IDOK
    Abort
  ${EndIf}
FunctionEnd

; Keep a single allowlist for game data. The executable is checked separately
; so uninstall can stop before touching any data if a room is still open.
!macro GameData operation
  !insertmacro ${operation} "drive.html"
  !insertmacro ${operation} "pad.html"
  !insertmacro ${operation} "HELP.txt"
  !insertmacro ${operation} "THIRD_PARTY.md"
  !insertmacro ${operation} "说明.txt"
  !insertmacro ${operation} "licenses\THREE.txt"
  !insertmacro ${operation} "licenses\LOBE-ICONS.txt"
  !insertmacro ${operation} "licenses\QR.txt"
  !insertmacro ${operation} "licenses\MAPS.txt"
  !insertmacro ${operation} "licenses\PHOTOS.md"
  !insertmacro ${operation} "licenses\GO.txt"
!macroend
!macro InstallOne path
  File "/oname=${path}" "${PAYLOAD}/${path}"
!macroend
!macro RemoveOne path
  Delete "$INSTDIR\${path}"
!macroend

Section "${APP} 游戏文件" Game
  SectionIn RO
  SetOutPath "$INSTDIR"
  WriteRegStr HKCU "${ARP}" "InstallLocation" "$INSTDIR"
  !insertmacro InstallOne "ChaohuParty.exe"
  CreateDirectory "$INSTDIR\licenses"
  !insertmacro GameData InstallOne
  WriteUninstaller "$INSTDIR\Uninstall.exe"
  WriteRegStr HKCU "${ARP}" "DisplayName" "${APP}"
  WriteRegStr HKCU "${ARP}" "DisplayVersion" "${VERSION}"
  WriteRegStr HKCU "${ARP}" "Publisher" "BEIYOO AI"
  WriteRegStr HKCU "${ARP}" "DisplayIcon" "$INSTDIR\ChaohuParty.exe,0"
  WriteRegStr HKCU "${ARP}" "UninstallString" '"$INSTDIR\Uninstall.exe"'
  WriteRegStr HKCU "${ARP}" "URLInfoAbout" "https://gitee.com/moffe/chaohuparty"
  WriteRegDWORD HKCU "${ARP}" "NoModify" 1
  WriteRegDWORD HKCU "${ARP}" "NoRepair" 1
  SectionGetSize ${Game} $0
  WriteRegDWORD HKCU "${ARP}" "EstimatedSize" $0
SectionEnd

!macro Shortcut directory entry
  ${IfNot} ${FileExists} "${directory}\${APP}.lnk"
    ClearErrors
    CreateShortcut "${directory}\${APP}.lnk" "$INSTDIR\ChaohuParty.exe"
    ${IfNot} ${Errors}
      WriteRegDWORD HKCU "${ARP}" "${entry}" 1
    ${EndIf}
  ${EndIf}
!macroend

Section "在开始菜单创建快捷方式"
  !insertmacro Shortcut "$SMPROGRAMS" "StartMenu"
SectionEnd

Section "在桌面创建快捷方式"
  !insertmacro Shortcut "$DESKTOP" "Desktop"
SectionEnd

Section "Uninstall"
  SetShellVarContext current
  SetRegView 64
  ReadRegStr $0 HKCU "${ARP}" "InstallLocation"
  ${If} $0 != $INSTDIR
  ${OrIf} $INSTDIR != "${HOME}"
    MessageBox MB_ICONSTOP|MB_OK "找不到当前用户的安装记录，已停止卸载。" /SD IDOK
    Abort
  ${EndIf}
  ClearErrors
  Delete "$INSTDIR\ChaohuParty.exe"
  ${If} ${Errors}
  ${AndIf} ${FileExists} "$INSTDIR\ChaohuParty.exe"
    MessageBox MB_ICONSTOP|MB_OK "请先退出${APP}并关闭手机房间，再重新卸载。" /SD IDOK
    Abort
  ${EndIf}
  ReadRegDWORD $0 HKCU "${ARP}" "StartMenu"
  ${If} $0 == 1
    Delete "$SMPROGRAMS\${APP}.lnk"
  ${EndIf}
  ReadRegDWORD $0 HKCU "${ARP}" "Desktop"
  ${If} $0 == 1
    Delete "$DESKTOP\${APP}.lnk"
  ${EndIf}
  !insertmacro GameData RemoveOne
  Delete "$INSTDIR\Uninstall.exe"
  RMDir "$INSTDIR\licenses"
  RMDir "$INSTDIR"
  DeleteRegKey HKCU "${ARP}"
SectionEnd
