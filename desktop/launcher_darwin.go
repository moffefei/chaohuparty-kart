//go:build darwin

package main

/*
#cgo CFLAGS: -x objective-c
#cgo LDFLAGS: -framework AppKit
#import <AppKit/AppKit.h>
#include <stdlib.h>

static void setupApp(void) {
 @autoreleasepool {
  [NSApplication sharedApplication];
  [NSApp setActivationPolicy:NSApplicationActivationPolicyRegular];
  [NSApp finishLaunching];
  [NSApp activateIgnoringOtherApps:YES];
 }
}

static int showChoice(char *title, char *text, char *one, char *two, char *three) {
 @autoreleasepool {
  NSAlert *dialog = [[NSAlert alloc] init];
  dialog.messageText = [NSString stringWithUTF8String:title];
  dialog.informativeText = [NSString stringWithUTF8String:text];
  [dialog addButtonWithTitle:[NSString stringWithUTF8String:one]];
  if(two) [dialog addButtonWithTitle:[NSString stringWithUTF8String:two]];
  if(three) [dialog addButtonWithTitle:[NSString stringWithUTF8String:three]];
  dialog.buttons.lastObject.keyEquivalent = @"\e";
  for (NSView *sub in dialog.window.contentView.subviews) {
   if ([sub isKindOfClass:[NSTextField class]]) [(NSTextField *)sub setSelectable:YES];
  }
  NSInteger result = [dialog runModal];
  [dialog release];
  return (int)(result - NSAlertFirstButtonReturn);
 }
}

static int openWebPage(char *value) {
 @autoreleasepool {
  NSURL *url = [NSURL URLWithString:[NSString stringWithUTF8String:value]];
  return [[NSWorkspace sharedWorkspace] openURL:url] ? 1 : 0;
 }
}
*/
import "C"
import (
	"path/filepath"
	"unsafe"
)

func initUI()                          { C.setupApp() }
func resourceDir(exeDir string) string { return filepath.Join(exeDir, "..", "Resources") }
func openURL(url string) bool {
	p := C.CString(url)
	defer C.free(unsafe.Pointer(p))
	return C.openWebPage(p) != 0
}
func prompt(title, description string, actions ...string) int {
	var p [5]*C.char
	for i, s := range append([]string{title, description}, actions...) {
		p[i] = C.CString(s)
		defer C.free(unsafe.Pointer(p[i]))
	}
	return int(C.showChoice(p[0], p[1], p[2], p[3], p[4]))
}
