// input click <x> <y> | input type <text>: posts real mouse and key events (screen points).
// Run it through ./ui (Ghostty has the Accessibility permission). The New Spec sheet stills use it.
import CoreGraphics
import Foundation
let a = CommandLine.arguments
let src = CGEventSource(stateID: .hidSystemState)
if a[1] == "click" {
  let p = CGPoint(x: Double(a[2])!, y: Double(a[3])!)
  CGEvent(mouseEventSource: src, mouseType: .mouseMoved, mouseCursorPosition: p, mouseButton: .left)!.post(tap: .cghidEventTap)
  usleep(100_000)
  CGEvent(mouseEventSource: src, mouseType: .leftMouseDown, mouseCursorPosition: p, mouseButton: .left)!.post(tap: .cghidEventTap)
  usleep(60_000)
  CGEvent(mouseEventSource: src, mouseType: .leftMouseUp, mouseCursorPosition: p, mouseButton: .left)!.post(tap: .cghidEventTap)
} else {
  for ch in a[2...].joined(separator: " ").utf16 {
    var c = ch
    for down in [true, false] {
      let e = CGEvent(keyboardEventSource: src, virtualKey: 0, keyDown: down)!
      e.keyboardSetUnicodeString(stringLength: 1, unicodeString: &c)
      e.post(tap: .cghidEventTap)
    }
    usleep(15_000)
  }
}
