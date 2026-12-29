// Desktop launcher. Both modes use the same game and the system browser.
package main

import (
	"fmt"
	"os"
	"path/filepath"
	"runtime"
	"strings"
)

func main() {
	runtime.LockOSThread()
	initUI()
	exe, err := os.Executable()
	root := resourceDir(filepath.Dir(exe))
	if err != nil || !assetsPresent(root) {
		prompt("游戏文件不完整", "请重新安装飞驰巢湖，或下载完整的电脑试玩包。", "退出")
		return
	}
	for {
		mode := prompt("飞驰巢湖", "本机游戏支持键盘和手柄。要用手机扫码，请让设备连上同一可信 Wi-Fi，选择手机联机。", "本机游戏", "手机联机", "退出")
		if mode != 0 && mode != 1 {
			return
		}
		ip := "127.0.0.1"
		if mode == 1 {
			ip = ""
		}
		room, err := startRoom(root, ip, -1)
		if err != nil {
			text := "本机端口不可用。请关闭其他游戏启动窗口后重试。"
			if mode == 1 {
				text = "无法开启手机房间。请连接可信的局域网，检查系统的本地网络权限，也可以返回选择本机游戏。"
			}
			if prompt("启动未完成", text, "返回", "退出") != 0 {
				return
			}
			continue
		}
		address := room.URL()
		title := "本机游戏已启动"
		text := "键盘和手柄可以直接玩。要扫码，请返回并选择手机联机。"
		if mode == 0 {
			address = strings.TrimSuffix(address, "#phone-host")
		} else {
			title = "手机房间已开启"
			text = "请用手机扫描电脑浏览器里的二维码。退出或返回会断开所有手机手柄。"
		}
		choice := 0
		for choice == 0 {
			top := title
			if !openURL(address) {
				top = "请在浏览器中打开下方地址"
			}
			info := fmt.Sprintf("%s\n\n%s\n\n游戏期间请保留此窗口。", text, address)
			choice = prompt(top, info, "重新打开网页", "返回", "退出")
		}
		room.Close()
		if choice != 1 {
			return
		}
	}
}

func assetsPresent(root string) bool {
	for _, name := range []string{"drive.html", "pad.html", "HELP.txt"} {
		file, err := os.Lstat(filepath.Join(root, name))
		if err != nil || !file.Mode().IsRegular() || file.Size() == 0 {
			return false
		}
	}
	return true
}
