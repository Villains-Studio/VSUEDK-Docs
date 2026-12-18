---
title: Compass System
---

Display direction and world targets on a player's HUD. Use a Compass Component to manage targets and a Compass Widget to present them.

## Configure a HUD compass

1. Enable the plugin. Create a Widget Blueprint based on Compass Widget with a Canvas Panel as the root, so the widget can position target marks.
2. Add a Compass Component to the player setup and initialize it with the compass widget once that widget is available. The shipped component takes its controller from the first player in the world. Start with one local view.
3. Add a Compass Target Component to a world actor. Assign the Target Icon and choose whether its icon should hide when outside the displayed view.
4. Add the target to the initialized compass explicitly with **Add Target**, or enable the target's auto-add option when that suits your initialization flow. Use **Remove Target** when the marker should no longer appear.
5. Adjust target icon size or vertical offset in the widget. Use **Update Cardinal Orientation** in a Widget Blueprint to drive your heading presentation if needed.

## Example: extraction beacon

Mark an extraction beacon using a distinct icon. Stand still and rotate through a full turn, then approach and pass the beacon. Try the out-of-sight setting both ways so you can choose between hiding off-screen markers and retaining guidance.

## Verify and troubleshoot

If markers are absent, check the Canvas Panel root, icon asset and order of initialization/target registration. Confirm that your north convention matches the widget; the cardinal offset lets you align it with the level. The out-of-sight setting is about the displayed compass span, not a visibility trace through walls.

## Runtime behavior and player ownership

Call **Init** when both the compass widget and the first Player Controller exist. The implementation uses that controller's camera for heading and flattens target direction onto the horizontal plane. A marker indicates bearing, not distance, elevation or line of sight. Cardinal directions can use individual icon entries and be rotated as a group via Cardinal Point Offset Degrees. Compare a marker to a known map heading before tuning appearance.

Target auto-add is a one-shot, short delayed attempt from Begin Play. It is not a retry loop that waits for the HUD. Prefer explicit registration if the HUD is created after a transition or replaced on possession. Pair that registration with removal when an actor becomes irrelevant or is destroyed; when testing dynamic markers, verify the icon is gone as well as the actor.

### Blueprint flow for a locally visible objective

After the HUD creates its Compass Widget, call **Init** and then **Add Target** for the extraction marker. Turn the camera 90° without moving, then change elevation and pass behind the marker to verify the intended UI behavior. In a network game, replicate or otherwise supply the mission objective through your own game logic and register it only for clients allowed to see it. Neither the marker nor its visibility is replicated by this UI. The built-in first-controller lookup means multiple independently controlled views need additional integration.

## Widget content

The plugin includes a compass Widget Blueprint. Start from it only if its layout fits your HUD, or make your own Canvas Panel-based widget. When adapting the bundled Blueprint, inspect its art, alignment and angular presentation in the UMG Designer; its graph is not part of this source-only example.
