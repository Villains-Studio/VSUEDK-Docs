---
title: Cursor Handler System
---

Provide separate cursor visuals for mouse and gamepad and drive the cursor with an analog stick. Your menu owns input mode and cursor visibility; this plugin handles cursor behavior once the UI is set up.

## Configure cursor input

1. Enable the plugin and open Cursor Handler System settings.
2. Assign Gamepad Cursor Widget and Mouse Cursor Widget for the visuals you intend to use. Keep the click point visible and consistent between the two cursor designs.
3. Choose Cursor Stick, then tune Analog Sensitivity and Analog Deadzone. Start with a visible, comfortably slow cursor and increase speed as needed.
4. In the test menu, make sure the local Player Controller shows the mouse cursor and uses an input mode that routes input to the UI. Do not assume that enabling the plugin opens the menu or sets focus for you.

## Example: equipment menu

Open a simple equipment menu containing a large button in each corner. Move the physical mouse, then switch to the chosen gamepad stick. Test small adjustments over a button as well as a full traversal across the screen. Keep the button actions on the menu's normal UI input paths.

## Verify and troubleshoot

Try the input-device transition in both directions. If the cursor artwork changes but the stick does not move it, check Cursor Stick, deadzone and input routing. If pointer movement works but clicking does not, check the menu bindings and hit testing separately. Test on a controller at rest: if the cursor drifts, raise the deadzone before adjusting sensitivity.
