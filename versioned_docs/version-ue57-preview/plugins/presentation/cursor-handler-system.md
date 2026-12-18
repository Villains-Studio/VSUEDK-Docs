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

## Device and movement lifecycle

The Local Player Subsystem responds when a Player Controller is available or changes. It creates cursor widgets from the configured widget classes and installs the active visual for the Default cursor type. Supply both classes for a direct visual comparison. Check your menu's cursor type if a changed widget never appears. Keep the cursor art decorative so it does not intercept button hit testing.

The Unreal Input Device Subsystem's hardware-device-change event selects mouse or gamepad based on the most recently used device. Analog motion ticks only while gamepad mode is active. The movement is scaled by sensitivity and frame delta, and the current implementation's vertical-axis adjustment depends on the selected stick. If the vertical direction differs after changing sticks, reproduce with both options before changing your menu bindings.

### Readability and input test

As soon as a menu opens on the intended client, set the controller's mouse cursor visibility and the appropriate input mode. Move the physical mouse, nudge the gamepad, then move the mouse again without reopening the menu. If appearance does not switch, check whether Unreal reports a hardware-device change. If it switches but motion does not work, verify the stick isn't inside the deadzone and test for gamepad navigation or Common UI consuming the same input. Cursor position is per machine and should not be replicated. Test local multiplayer ownership separately if you support multiple local users.

A controller cursor widget and art are included as content. Their graph and presentation can be checked in the Unreal Editor; you can also use basic image-only UMG widgets for both cursor styles.
