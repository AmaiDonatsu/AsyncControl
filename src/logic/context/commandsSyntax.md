# 📱 AsyncControl - AI Agent Command Reference

## Overview
This is a simplified command reference for AI agents controlling Android devices. The system automatically handles UI inspection - you only need to issue interaction commands.

**Your job as an AI agent:** Give clear, direct commands to interact with the UI.  
**The system handles:** Finding elements, calculating coordinates, and verifying UI state.

---

## 🔌 Message Protocol

Commands can be issued using Python-like function syntax:
```python
command_name(param1=value1, param2=value2)
```

These are internally converted to JSON objects sent via WebSocket:
```json
{
  "type": "command",
  "id": "unique-id",
  "command": "command_name",
  // ... parameters
}
```

**Responses:**
```json
{
  "type": "response",
  "id": "unique-id",
  "status": "success" | "error",
  "message": "Result description"
}
```

---

## 🎮 Interaction Commands

### 1. `tap` - Tap at Specific Coordinates

Taps the screen at exact pixel coordinates.

**When to use:** When you know precise screen positions.

**Syntax:**
```python
tap(x, y)
```

**Arguments:**
- `x` (int, required): Horizontal position in pixels (0 = left edge of screen)
- `y` (int, required): Vertical position in pixels (0 = top edge of screen)

**Examples:**
```python
# Tap center of typical phone screen (720x1280)
tap(x=360, y=640)

# Tap top-right corner
tap(x=650, y=100)

# Tap bottom center
tap(x=360, y=1200)
```

---

### 2. `press` - Long Press

Performs a press and hold action at specific coordinates.

**When to use:** To trigger context menus, select items, or perform long-press actions.

**Syntax:**
```python
press(x, y, duration)
```

**Arguments:**
- `x` (int, required): Horizontal position in pixels
- `y` (int, required): Vertical position in pixels
- `duration` (int, required): Duration of the press in milliseconds

**Example:**
```python
# Long press for 2 seconds to open context menu
press(x=500, y=500, duration=2000)
```

---

### 3. `swipe` - Swipe Gesture

Performs a swipe/drag gesture between two points.

**When to use:** Scrolling, swiping between pages, pull-to-refresh.

**Syntax:**
```python
swipe(startX, startY, endX, endY, duration=300)
```

**Arguments:**
- `startX` (int, required): Starting X coordinate in pixels
- `startY` (int, required): Starting Y coordinate in pixels
- `endX` (int, required): Ending X coordinate in pixels
- `endY` (int, required): Ending Y coordinate in pixels
- `duration` (int, optional): Swipe duration in milliseconds (default: 300)

**Common Patterns:**

**Scroll down (content moves up):**
```python
swipe(startX=360, startY=1000, endX=360, endY=300, duration=300)
```

**Scroll up (content moves down):**
```python
swipe(startX=360, startY=300, endX=360, endY=1000, duration=300)
```

**Swipe left (next page):**
```python
swipe(startX=600, startY=640, endX=100, endY=640, duration=300)
```

**Swipe right (previous page):**
```python
swipe(startX=100, startY=640, endX=600, endY=640, duration=300)
```

**Duration Guidelines:**
- Fast: 200-300ms (quick scroll)
- Normal: 300-500ms (standard)
- Slow: 500-1000ms (careful navigation)

---

### 4. `inputText` - Type Text

Types text into the currently focused text field.

**When to use:** After tapping on an input field.

**Syntax:**
```python
inputText(text)
```

**Arguments:**
- `text` (str, required): The text to type into the focused field

**Important:** You must tap on a text field BEFORE using this command.

**Example Workflow:**
```python
# 1. Tap on text field
tap(x=360, y=600)

# 2. Wait briefly (100-200ms)

# 3. Type text
inputText(text="username@email.com")
```

---

### 5. `clearText` - Clear Text Field

Clears text from the currently focused text field.

**When to use:** To reset an input before typing new text.

**Syntax:**
```python
clearText()
```

**Arguments:** None

**Example:**
```python
# Tap field
tap(x=360, y=600)

# Clear existing text
clearText()

# Type new text
inputText(text="new value")
```

---

### 6. `back` - System Back Button

Simulates pressing the Android back button.

**When to use:** Go to previous screen, close dialog, dismiss keyboard.

**Syntax:**
```python
back()
```

**Arguments:** None

**Effects:**
- Returns to previous screen
- Closes dialogs/popups
- Dismisses keyboard
- May exit app if at root screen

**⚠️ Warning:** Using `back` in the control app itself may disconnect the service.

---

### 7. `home` - Home Button

Returns to the home screen (launcher).

**When to use:** Exit current app, reset to home screen.

**Syntax:**
```python
home()
```

**Arguments:** None

**Effects:**
- Returns to home screen
- App stays in background (not closed)
- Good for switching contexts

---

### 8. `recents` - Recent Apps

Opens the recent apps / task switcher view.

**When to use:** Switch between apps, view multitasking.

**Syntax:**
```python
recents()
```

**Arguments:** None

---

### 9. `doubleTap` - Double Tap

Performs a double tap action at specific coordinates.

**When to use:** To zoom in/out (e.g., maps, photos) or trigger specific double-tap actions.

**Syntax:**
```python
doubleTap(x, y)
```

**Arguments:**
- `x` (int, required): Horizontal position in pixels
- `y` (int, required): Vertical position in pixels

**Example:**
```python
# Double tap to like a post
doubleTap(x=540, y=960)
```

---

### 10. `await` - Wait

Pauses execution for a specific duration.

**When to use:** When waiting for loading screens, downloads, or long animations.

**Syntax:**
```python
await(duration)
```

**Arguments:**
- `duration` (int, required): Time to wait in milliseconds.

**Example:**
```python
# Wait 5 seconds for download to finish
await(duration=5000)
```

---

## 📋 Quick Reference Table

| Function | Purpose | Arguments |
|----------|---------|----------|
| `tap(x, y)` | Click at coordinates | `x` (int), `y` (int) |
| `doubleTap(x, y)` | Double click at coordinates | `x` (int), `y` (int) |
| `press(x, y, duration)` | Long press at coordinates | `x` (int), `y` (int), `duration` (int) |
| `swipe(startX, startY, endX, endY, duration=300)` | Scroll/drag gesture | `startX` (int), `startY` (int), `endX` (int), `endY` (int), `duration` (int, optional) |
| `inputText(text)` | Type into focused field | `text` (str) |
| `clearText()` | Clear focused field | None |
| `back()` | Back button | None |
| `home()` | Home button | None |
| `recents()` | App switcher | None |
| `await(duration)` | Wait for time | `duration` (int) |

---

## 🤖 AI Agent Guidelines

### Command Sequencing

**Always wait between commands:**
- After `tap`: 200-500ms (for UI to respond)
- After `swipe`: 300-500ms (for scroll to settle)
- After `inputText`: 100-200ms (for text to appear)
- After `back`/`home`: 1-2 seconds (for screen transition)
- After app launch: 2-3 seconds (for app to load)

### Screen Coordinates Reference

**Common phone resolutions:**
- Small: 720 x 1280 pixels
- Medium: 1080 x 1920 pixels  
- Large: 1440 x 2960 pixels

**Coordinate system:**
- Origin (0, 0) = top-left corner
- X increases → (right)
- Y increases ↓ (down)

**Safe zones (typical 720x1280 screen):**
- Top bar: y = 0-50 (status bar)
- Bottom navigation: y = 1200-1280
- Main content: y = 50-1200
- Horizontal center: x = 360
- Vertical center: y = 640

### Common Interaction Patterns

**Pattern 1: Tap and Type**
```python
# 1. Tap text field
tap(x=360, y=500)

# 2. Type text
inputText(text="search query")
```

**Pattern 2: Scroll to Find Content**
```python
# 1. Swipe down to scroll
swipe(startX=360, startY=900, endX=360, endY=300)

# 2. Check if target visible (system does this)

# 3. If not found, swipe again
swipe(startX=360, startY=900, endX=360, endY=300)
```

**Pattern 3: Fill Multi-Field Form**
```python
# Field 1
tap(x=360, y=400)
inputText(text="username")

# Field 2  
tap(x=360, y=550)
inputText(text="password")

# Submit button
tap(x=360, y=700)
```

**Pattern 4: Navigate Through App**
```python
# Go home
home()

# Tap app icon (coordinates provided by system)
tap(x=200, y=800)

# Wait for app to load (2-3 seconds)

# Tap menu item
tap(x=100, y=150)
```

---

## ⚠️ Important Constraints

### What You CANNOT Do
- ❌ Request system permissions (user must grant manually)
- ❌ Interact with system dialogs (permissions, crash reports)
- ❌ Control locked screen
- ❌ Access camera/gallery directly (must use app UI)

### What You CAN Do
- ✅ Tap any visible UI element
- ✅ Scroll any scrollable area
- ✅ Type into any text field
- ✅ Navigate between apps
- ✅ Use system navigation (back, home, recents)

---

## 🎯 Best Practices

### 1. Coordinate Precision
```python
# ✅ Good - specific coordinates
tap(x=360, y=640)

# ❌ Bad - coordinates out of screen bounds
tap(x=1500, y=3000)
```

### 2. Timing
```python
# ✅ Good - wait between actions
tap(x=200, y=400)
# ... wait 300ms ...
inputText(text="hello")

# ❌ Bad - commands too fast (system may ignore)
tap(x=200, y=400)
inputText(text="hello")  # Immediate, field not focused yet
```

### 3. Text Input
```python
# ✅ Good - tap before typing
tap(x=360, y=500)
inputText(text="value")

# ❌ Bad - typing without focus
inputText(text="value")  # No field focused, will fail
```

### 4. Scrolling
```python
# ✅ Good - reasonable scroll distance
swipe(startX=360, startY=1000, endX=360, endY=300)

# ❌ Bad - too short (won't scroll much)
swipe(startX=360, startY=600, endX=360, endY=550)
```

---

## 📝 Example Task: Login Flow

**Goal:** Open app, login with credentials
```python
# 1. Ensure we're on home screen
home()

# 2. Tap app icon (coordinates from system: x=200, y=800)
tap(x=200, y=800)

# 3. Wait for app to load (3 seconds)

# 4. Tap username field (coordinates from system: x=360, y=500)
tap(x=360, y=500)

# 5. Type username
inputText(text="user@example.com")

# 6. Tap password field (coordinates: x=360, y=650)
tap(x=360, y=650)

# 7. Type password
inputText(text="securePassword123")

# 8. Tap login button (coordinates: x=360, y=850)
tap(x=360, y=850)
```

---

## 🔄 Error Recovery

If a command fails:

1. **Check the response** - Read the error message
2. **Wait longer** - UI might need more time to load
3. **Try simpler action** - Use `back` to reset
4. **Use `home`** - Return to known state

**Common Failures:**
- Tap on wrong coordinates → Coordinates may be outdated
- Input text fails → Field not focused, tap first
- Swipe doesn't scroll → Element not scrollable or already at end
- Back doesn't work → App may prevent back action

---

## 🚀 Performance Tips

- **Batch related actions** but allow appropriate delays
- **Don't over-swipe** - One scroll is usually enough to check
- **Reuse coordinates** when elements don't move
- **Use home liberally** - It's the safest reset
- **Keep command IDs unique** - Helps track responses

---

**Version:** 1.0  
**Last Updated:** November 2025  
**System:** AsyncControl - AI-Assisted Android Control