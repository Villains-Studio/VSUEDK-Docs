---
title: Compass System
---

Display direction and world targets on a player's HUD. Use a Compass Component to manage targets and a Compass Widget to present them.

## Configure a HUD compass

1. Enable the plugin. Create a Widget Blueprint based on Compass Widget with a Canvas Panel as the root, so the widget can position target marks.
2. Add a Compass Component to the player setup and initialize it with the compass widget once that widget is available. Keep references local to the player whose heading the HUD represents.
3. Add a Compass Target Component to a world actor. Assign the Target Icon and choose whether its icon should hide when outside the displayed view.
4. Add the target to the initialized compass explicitly with **Add Target**, or enable the target's auto-add option when that suits your initialization flow. Use **Remove Target** when the marker should no longer appear.
5. Adjust target icon size or vertical offset in the widget. Use **Update Cardinal Orientation** in a Widget Blueprint to drive your heading presentation if needed.

## Example: extraction beacon

Mark an extraction beacon using a distinct icon. Stand still and rotate through a full turn, then approach and pass the beacon. Try the out-of-sight setting both ways so you can choose between hiding off-screen markers and retaining guidance.

## Verify and troubleshoot

If markers are absent, check the Canvas Panel root, icon asset and order of initialization/target registration. Confirm that your north convention matches the widget; the cardinal offset lets you align it with the level. The out-of-sight setting is about the displayed compass span, not a visibility trace through walls.
