---
title: Cursor Handler System
---

import ArchitectureDiagram from "@site/src/components/ArchitectureDiagram";
import DesignerTypes from "@site/src/components/DesignerTypes";
import GuideJumpLinks from "@site/src/components/GuideJumpLinks";
import architectureDiagram from "@site/src/data/uml/cursor-handler-system.json";
import BlueprintNodeCatalog from "@site/src/components/BlueprintNodeCatalog";
import blueprintNodes from "@site/src/data/blueprints/cursor-handler-system.json";

Provide separate cursor visuals for mouse and gamepad and drive the cursor with an analog stick. Your menu owns input mode and cursor visibility; this plugin handles cursor behavior once the UI is set up.

<GuideJumpLinks designerTypes={architectureDiagram.designerTypes} />

<DesignerTypes data={architectureDiagram} blueprint={blueprintNodes} />

## Blueprint node reference

<BlueprintNodeCatalog data={blueprintNodes} architecture={architectureDiagram} guideSlug="cursor-handler-system" />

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

## Class reference

### UCursorHandlerSystemSettings — project configuration

Open **Project Settings → Villains Studio → Cursor Handler System**. The settings class loads the configured soft widget classes when asked by the subsystem.

- **Gamepad Cursor Widget** and **Mouse Cursor Widget** default unassigned. Both take UUserWidget subclasses; no plugin-specific widget base is required. Assign both if you want distinct visuals for a single test. Keep them decorative and visually aligned at their click point.
- **Cursor Stick** defaults to **Left Stick**. Pick Right Stick when the left stick instead controls UMG navigation or character movement. The built-in Y-axis adjustment differs between the two selections, so verify all four directions after changing the stick.
- **Analog Sensitivity** defaults to 10 and scales movement as a multiplier, not a cursor speed cap. **Analog Deadzone** defaults to 0.2; movement below that vector magnitude is ignored. Prefer correcting a drifting neutral first with deadzone and then tuning speed. Test with your intended controller and viewport size.
- There is no separate per-menu configuration asset. The setting controls the player's cursor position, while your menu still decides when to show it and what events a click or confirm should execute.

### UCursorHandlerSubsystem — engine-created Local Player behavior

Unreal creates the subsystem. The plugin reads the game's settings and finds Unreal's Input Device Subsystem. When a valid Player Controller is reported, it binds hardware-device changes, creates configured cursor widgets if needed and installs the active visual for the **Default** cursor type. Mouse/gamepad classification uses Unreal's most recently used device for the user passed by the hardware notification. Validate multi-user device isolation before treating the callback as a platform-user filter.

It ticks only while enabled, currently using a gamepad and dependencies are valid. Movement reads the chosen stick on the Player Controller, ignores values below deadzone and updates the actual viewport mouse position. Do not separately simulate a second pointer from the same stick without choosing which behavior should own the cursor. On teardown the subsystem unbinds the hardware event. It does not expose a Blueprint button that manually runs device detection or applies movement.

### FCursorHandlerSystemModule — engine integration

Enable the plugin to load its subsystem and expose the settings panel. This class is managed by Unreal; do not instantiate an Actor, Component or subsystem for each screen. Native modules depending on the cursor settings header can declare a dependency on CursorHandlerSystem.

## Blueprint usage and C++ boundary

1. Set the project options above, open a menu for the intended local Player Controller and enable **Show Mouse Cursor** plus an appropriate UI input mode. These are your project's normal Unreal steps, not special Cursor Handler nodes.
2. Keep the widget under test using the Default cursor type. Move the physical mouse, touch the configured gamepad stick, and move the physical mouse again. The icon should reflect the last device; the pointer should follow the selected stick only in gamepad mode.
3. For select/confirm on gamepad, bind your game's existing actions to the menu. The plugin moves a pointer but does not map a controller face button onto a mouse click.
4. In C++ you may read the project settings through `CursorHandlerSystemSettings.h` and use stock Player Controller cursor and input-mode APIs. The movement/device helpers are lifecycle internals, not a public command interface to call every frame.

### Test distinct failure modes

- **Default cursor never changes:** confirm the cursor is visible, the widget class loads, the current caret type is Default, and Unreal reports a change of hardware-device class.
- **Gamepad art appears without motion:** verify the chosen stick and deadzone. Test the same menu while noting whether another input system consumes or duplicates the stick movement.
- **Pointer moves but cannot click:** retest against a plainly hit-testable button. Device detection and mouse position do not verify your gamepad confirm binding or menu focus.
- **Everything works until changing controller/device:** test a second controller login or menu after respawn, compare which player receives input, and keep this distinct from a network replication problem. The plugin works on local cursor state, not replicated UI.

## UML and architecture

<ArchitectureDiagram data={architectureDiagram} blueprint={blueprintNodes} diagramId="uml-cursor-handler-system" />
