//go:build windows && amd64

package main

import (
	"encoding/binary"
	"runtime"
	"syscall"
	"unsafe"
)

var (
	user32     = syscall.NewLazyDLL("user32.dll")
	shellOpen  = syscall.NewLazyDLL("shell32.dll").NewProc("ShellExecuteW")
	taskDialog = syscall.NewLazyDLL("comctl32.dll").NewProc("TaskDialogIndirect")
)

func initUI()                          {}
func resourceDir(exeDir string) string { return exeDir }
func openURL(url string) bool {
	action, _ := syscall.UTF16PtrFromString("open")
	value, _ := syscall.UTF16PtrFromString(url)
	result, _, _ := shellOpen.Call(0, uintptr(unsafe.Pointer(action)), uintptr(unsafe.Pointer(value)), 0, 0, 1)
	return result > 32
}

// commctrl.h packs TASKDIALOGCONFIG and TASKDIALOG_BUTTON at byte alignment.
// Keep every referenced string alive while the modal dialog owns the pointers.
func prompt(title, description string, actions ...string) int {
	var strings []*uint16
	putString := func(dst []byte, s string) {
		p, _ := syscall.UTF16PtrFromString(s)
		strings = append(strings, p)
		binary.LittleEndian.PutUint64(dst, uint64(uintptr(unsafe.Pointer(p))))
	}
	if taskDialog.Find() == nil {
		cfg := make([]byte, 160)
		buttons := make([]byte, 12*len(actions))
		put32 := binary.LittleEndian.PutUint32
		put32(cfg, 160)
		put32(cfg[20:], 0x8|0x10|0x01000000) // allow Cancel, command links, size to content
		putString(cfg[28:], "飞驰巢湖")
		putString(cfg[44:], title)
		putString(cfg[52:], description)
		put32(cfg[60:], uint32(len(actions)))
		binary.LittleEndian.PutUint64(cfg[64:], uint64(uintptr(unsafe.Pointer(&buttons[0]))))
		put32(cfg[72:], 100)
		for i, a := range actions {
			put32(buttons[12*i:], uint32(100+i))
			putString(buttons[12*i+4:], a)
		}
		var selected int32
		result, _, _ := taskDialog.Call(uintptr(unsafe.Pointer(&cfg[0])), uintptr(unsafe.Pointer(&selected)), 0, 0)
		runtime.KeepAlive(strings)
		runtime.KeepAlive(buttons)
		if result == 0 {
			return int(selected) - 100
		}
	}
	// Keep both launch modes usable if the system cannot create a task dialog.
	var flags uintptr
	if len(actions) > 1 {
		flags = 3
		description += "\n\n是  ·  " + actions[0] + "\n否  ·  " + actions[1] + "\n取消  ·  退出"
	}
	body, _ := syscall.UTF16PtrFromString(description)
	heading, _ := syscall.UTF16PtrFromString(title)
	result, _, _ := user32.NewProc("MessageBoxW").Call(0, uintptr(unsafe.Pointer(body)), uintptr(unsafe.Pointer(heading)), flags)
	if result == 6 || result == 1 {
		return 0
	}
	if result == 7 {
		return 1
	}
	return -1
}
