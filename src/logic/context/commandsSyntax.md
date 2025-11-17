# 📱 AsyncControl - Command Reference Documentation

## Overview
This documentation describes the command syntax for controlling an Android device remotely through WebSocket commands. These commands are designed to be used by AI agents for autonomous device interaction.

---

## 🔌 Connection Protocol

**WebSocket Endpoint:** `/view`
**Query Parameters:**
- `token`: Firebase Auth ID token
- `secretKey`: Secret key from Firestore
- `device`: Device identifier (e.g., "android")

**Message Format:** All commands must be sent as JSON text messages.

---

## 📋 Command Structure

All commands follow this base structure:
```json
{
  "type": "command",
  "id": "unique-command-id",
  "command": "command_name",
  // ... additional parameters
}
```

**Required Fields:**
- `type`: Always `"command"`
- `id`: Unique identifier for tracking responses (string)
- `command`: The action to perform (string)

**Response Format:**
```json
{
  "type": "response",
  "id": "unique-command-id",
  "status": "success" | "error",
  "message": "Description of result",
  "error": "Error description (only if status is error)"
}
```

---

## 🎮 Available Commands

### 1. `tap` - Tap at Coordinates

Performs a single tap at the specified screen coordinates.

**Syntax:**
```json
{
  "type": "command",
  "id": "tap-001",
  "command": "tap",
  "x": 500,
  "y": 1000
}
```

**Parameters:**
- `x` (number, required): Horizontal coordinate in pixels (0 = left edge)
- `y` (number, required): Vertical coordinate in pixels (0 = top edge)

**Example:**
```json
{
  "type": "command",
  "id": "tap-center",
  "command": "tap",
  "x": 360,
  "y": 640
}
```

**Use Cases:**
- Clicking buttons when coordinates are known
- Selecting items in a grid
- Interacting with custom UI elements

**Notes:**
- Coordinates are absolute screen positions
- Origin (0,0) is top-left corner
- Typical phone screen: 720x1280 or 1080x1920 pixels

---

### 2. `swipe` - Swipe Gesture

Performs a swipe gesture from one point to another.

**Syntax:**
```json
{
  "type": "command",
  "id": "swipe-001",
  "command": "swipe",
  "startX": 500,
  "startY": 1000,
  "endX": 500,
  "endY": 300,
  "duration": 300
}
```

**Parameters:**
- `startX` (number, required): Starting X coordinate in pixels
- `startY` (number, required): Starting Y coordinate in pixels
- `endX` (number, required): Ending X coordinate in pixels
- `endY` (number, required): Ending Y coordinate in pixels
- `duration` (number, optional): Gesture duration in milliseconds (default: 300)

**Common Swipe Patterns:**

**Swipe Up (scroll down content):**
```json
{
  "command": "swipe",
  "startX": 360,
  "startY": 1000,
  "endX": 360,
  "endY": 300,
  "duration": 300
}
```

**Swipe Down (scroll up content):**
```json
{
  "command": "swipe",
  "startX": 360,
  "startY": 300,
  "endX": 360,
  "endY": 1000,
  "duration": 300
}
```

**Swipe Left (next page/item):**
```json
{
  "command": "swipe",
  "startX": 600,
  "startY": 640,
  "endX": 100,
  "endY": 640,
  "duration": 300
}
```

**Swipe Right (previous page/item):**
```json
{
  "command": "swipe",
  "startX": 100,
  "startY": 640,
  "endX": 600,
  "endY": 640,
  "duration": 300
}
```

**Use Cases:**
- Scrolling through lists or pages
- Navigating between screens
- Dismissing notifications
- Opening quick settings

**Duration Guidelines:**
- Fast swipe: 200-300ms (quick scroll)
- Normal swipe: 300-500ms (standard interaction)
- Slow swipe: 500-1000ms (careful navigation)

---

### 3. `back` - Back Button

Simulates pressing the system back button.

**Syntax:**
```json
{
  "type": "command",
  "id": "back-001",
  "command": "back"
}
```

**Parameters:** None

**Use Cases:**
- Returning to previous screen
- Closing dialogs
- Exiting apps
- Navigating back in browser

**Behavior:**
- Same as hardware/gesture back button
- May close app if at root screen
- May close keyboard if open

**Warning:**
⚠️ Using `back` while in the control app may disconnect the service.

---

### 4. `home` - Home Button

Simulates pressing the system home button.

**Syntax:**
```json
{
  "type": "command",
  "id": "home-001",
  "command": "home"
}
```

**Parameters:** None

**Use Cases:**
- Returning to launcher/home screen
- Minimizing current app
- Resetting navigation state

**Behavior:**
- Returns to home screen
- App remains in background
- Does not close the app

---

### 5. `recents` - Recent Apps / Multitasking

Opens the recent apps/multitasking view.

**Syntax:**
```json
{
  "type": "command",
  "id": "recents-001",
  "command": "recents"
}
```

**Parameters:** None

**Use Cases:**
- Switching between apps
- Viewing app history
- Closing apps from overview

**Behavior:**
- Same as recent apps button/gesture
- Shows list of open applications

---

### 6. `getUI` - Get UI Hierarchy

Retrieves the complete UI hierarchy of the current screen in JSON format.

**Syntax:**
```json
{
  "type": "command",
  "id": "getui-001",
  "command": "getUI"
}
```

**Parameters:** None

**Response Format:**
```json
{
  "type": "ui_data",
  "id": "getui-001",
  "hierarchy": {
    "class": "android.widget.FrameLayout",
    "text": "",
    "contentDescription": "",
    "viewIdResourceName": "",
    "clickable": false,
    "enabled": true,
    "focusable": false,
    "scrollable": false,
    "bounds": {
      "left": 0,
      "top": 0,
      "right": 720,
      "bottom": 1280
    },
    "children": [
      {
        "class": "android.widget.TextView",
        "text": "Settings",
        "clickable": true,
        "bounds": {
          "left": 100,
          "top": 200,
          "right": 300,
          "bottom": 250
        },
        "children": []
      }
    ]
  }
}
```

**UI Element Properties:**
- `class`: Android widget class name
- `text`: Visible text content
- `contentDescription`: Accessibility description
- `viewIdResourceName`: Resource ID (e.g., "com.app:id/button")
- `clickable`: Whether element can be clicked
- `enabled`: Whether element is interactive
- `focusable`: Whether element can receive focus
- `scrollable`: Whether element can be scrolled
- `bounds`: Screen coordinates {left, top, right, bottom}
- `children`: Array of child elements (recursive)

**Use Cases:**
- Understanding current screen layout
- Finding elements by text or ID
- Calculating tap coordinates
- Verifying UI state

**Best Practices for AI Agents:**
1. Call `getUI` before interacting with unknown screens
2. Parse the hierarchy to find target elements
3. Use `bounds` to calculate center coordinates for taps
4. Check `clickable` property before attempting taps
5. Look for `scrollable` elements for navigation

**Example Workflow:**
```json
// 1. Get UI hierarchy
{"type": "command", "id": "1", "command": "getUI"}

// 2. Parse response to find "Settings" button at bounds {100, 200, 300, 250}

// 3. Calculate center: x = (100+300)/2 = 200, y = (200+250)/2 = 225

// 4. Tap the button
{"type": "command", "id": "2", "command": "tap", "x": 200, "y": 225}
```

---

### 7. `getElements` - Get Interactable Elements

Retrieves a simplified list of only interactable elements (lighter than `getUI`).

**Syntax:**
```json
{
  "type": "command",
  "id": "elements-001",
  "command": "getElements"
}
```

**Parameters:** None

**Response Format:**
```json
{
  "type": "elements_data",
  "id": "elements-001",
  "elements": [
    {
      "class": "android.widget.Button",
      "text": "Accept",
      "description": "",
      "id": "com.app:id/accept_button",
      "clickable": true,
      "x": 360,
      "y": 1000,
      "width": 200,
      "height": 80
    },
    {
      "class": "android.widget.EditText",
      "text": "",
      "description": "Username",
      "id": "com.app:id/username",
      "clickable": true,
      "x": 360,
      "y": 600,
      "width": 400,
      "height": 60
    }
  ]
}
```

**Element Properties:**
- `class`: Widget type
- `text`: Button/label text
- `description`: Content description
- `id`: Resource ID
- `clickable`: Always true (filtered)
- `x`, `y`: Center coordinates (ready to tap)
- `width`, `height`: Element dimensions

**Use Cases:**
- Quick element discovery
- Finding buttons and inputs
- Faster than full `getUI` hierarchy

**When to Use:**
- Use `getElements` for quick scans
- Use `getUI` for complete structure analysis

---

## 🤖 AI Agent Guidelines

### Decision Tree for Screen Interaction
```
1. Unknown screen?
   └─> Call getElements or getUI
       └─> Parse results
           └─> Find target element
               └─> Use tap or swipe

2. Known screen layout?
   └─> Use direct tap/swipe with coordinates

3. Need to scroll?
   └─> Use swipe (vertical or horizontal)
       └─> Call getElements again to check new content

4. Need to go back?
   └─> Use back command

5. Need to switch apps?
   └─> Use home or recents
```

### Best Practices

**1. Always Verify Before Acting:**
```json
// ✅ Good
{"command": "getElements"}
// ... parse results ...
{"command": "tap", "x": 200, "y": 300}

// ❌ Bad (blind tapping)
{"command": "tap", "x": 200, "y": 300}
```

**2. Handle Common Screen Sizes:**
- Small phones: ~720x1280
- Medium phones: ~1080x1920
- Large phones: ~1440x2960

**3. Calculate Centers from Bounds:**
```javascript
centerX = (bounds.left + bounds.right) / 2
centerY = (bounds.top + bounds.bottom) / 2
```

**4. Scroll Strategy:**
```json
// Check if scrollable element exists
{"command": "getElements"}

// If found scrollable, swipe within its bounds
{"command": "swipe", "startX": 360, "startY": 800, "endX": 360, "endY": 300}

// Check for new elements
{"command": "getElements"}
```

**5. Error Recovery:**
- If command fails, call `getUI` to reassess
- Use `back` to return to known state
- Use `home` as last resort reset

### Common Patterns

**Pattern: Find and Click Button by Text**
```javascript
// 1. Get elements
{"command": "getElements"}

// 2. Response parsing (pseudocode)
element = find(response.elements, e => e.text === "Accept")

// 3. Tap at center
{"command": "tap", "x": element.x, "y": element.y}
```

**Pattern: Scroll Until Element Found**
```javascript
maxScrolls = 5
found = false

for (i = 0; i < maxScrolls && !found; i++) {
  // Check current screen
  {"command": "getElements"}
  
  // Parse response
  if (targetElement exists) {
    found = true
    {"command": "tap", "x": element.x, "y": element.y}
  } else {
    // Scroll down
    {"command": "swipe", "startX": 360, "startY": 1000, "endX": 360, "endY": 300}
  }
}
```

**Pattern: Navigate to App**
```javascript
// 1. Go home
{"command": "home"}

// 2. Wait a moment for UI to stabilize

// 3. Get app icons
{"command": "getElements"}

// 4. Find and tap target app
element = find(response.elements, e => e.text === "Chrome")
{"command": "tap", "x": element.x, "y": element.y}
```

---

## ⚠️ Important Notes

### Screen Coordinates
- Origin (0, 0) is at **top-left**
- X increases → (right)
- Y increases ↓ (down)
- Bounds are absolute pixel positions

### Timing Considerations
- Allow 500-1000ms between commands for UI to update
- After `home` or `back`, wait 1-2 seconds
- After app launches, wait 2-3 seconds

### Limitations
- Cannot interact with system dialogs (permissions, etc.)
- Some apps may block accessibility features
- Screen must be unlocked
- Service must remain active

### Error Handling
If a command fails:
1. Check response `status` field
2. Read `error` message
3. Call `getUI` to understand current state
4. Retry or adjust strategy

---

## 📝 Example AI Agent Session
```json
// Goal: Open Settings and enable WiFi

// Step 1: Go to home screen
{
  "type": "command",
  "id": "cmd-1",
  "command": "home"
}

// Wait for response...

// Step 2: Check available apps
{
  "type": "command",
  "id": "cmd-2",
  "command": "getElements"
}

// Response: Found "Settings" at (100, 500)

// Step 3: Tap Settings
{
  "type": "command",
  "id": "cmd-3",
  "command": "tap",
  "x": 100,
  "y": 500
}

// Wait for app to open...

// Step 4: Check Settings menu
{
  "type": "command",
  "id": "cmd-4",
  "command": "getElements"
}

// Response: Found "Network & internet" at (200, 300)

// Step 5: Tap Network & internet
{
  "type": "command",
  "id": "cmd-5",
  "command": "tap",
  "x": 200,
  "y": 300
}

// Continue until WiFi is enabled...
```

---

## 🔗 Quick Reference

| Command | Purpose | Key Parameters |
|---------|---------|----------------|
| `tap` | Click at coordinates | `x`, `y` |
| `swipe` | Drag gesture | `startX`, `startY`, `endX`, `endY` |
| `back` | System back button | None |
| `home` | Return to home | None |
| `recents` | Open app switcher | None |
| `getUI` | Full UI hierarchy | None |
| `getElements` | Clickable elements only | None |

---

## 📚 Additional Resources

- Screen coordinates are in pixels
- Typical phone resolution: 720x1280 or 1080x1920
- All commands are asynchronous
- Always wait for response before next command
- Use unique IDs to track command responses

---

**Version:** 1.0  
**Last Updated:** November 2025  
**Compatible with:** AsyncControl Mobile App