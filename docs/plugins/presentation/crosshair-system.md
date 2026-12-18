---
title: Crosshair System
---

Use Crosshair System for a default HUD reticle and contextual replacements. It manages presentation; your gameplay code still owns aiming or interaction rules.

## Configure a default and a contextual reticle

1. Enable the plugin and make a Widget Blueprint based on Crosshair Widget. Set it in the Crosshair System settings as General Crosshair Widget.
2. Add a Crosshair Component to the gameplay actor controlling reticle changes, if you want to use the component workflow. Configure its Crosshair Widget Class and decide whether switching to it should override the default reticle.
3. Set any widget context with **Set Payload** and activate it with **Set Crosshair**. Use **Set General Crosshair** to explicitly restore the general reticle, or call the utility **Set Crosshair In Viewport** directly from a local UI flow.
4. If you implement custom opening and closing animations, make sure your widget completes those transitions with **Complete Opening** or **Complete Closing**. Read **Get Payload** if the reticle needs contextual data.

## Example: scanning reticle

Create a thin-ring general reticle and a second Widget Blueprint with scanner brackets. Set the scanner on enter and restore the general crosshair on exit. Keep the scanner's override-default option off if the regular reticle should remain the fallback.

## Verify and troubleshoot

Enter and exit scanner mode repeatedly, including during an animation. If the reticle gets stuck during switching, inspect **Is Switching Crosshairs** and check whether both animations complete their lifecycle. If all you need is a temporary overlay, prefer hiding/showing instead of removing the reticle; removal and animated closing are distinct operations.
