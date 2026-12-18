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

## Default, general, and current are different

**General** is the class assigned in project settings. **Default** starts as that same class but can be replaced when a caller enables Override Default. **Current** is what is installed now. A contextual scanner should typically leave Override Default off and restore the active default; use Set General Crosshair only when you intentionally want the project-wide general class. An invalid replacement class falls back to the default path rather than acting as an intentional hide.

With a custom transition, the old widget finishes closing before the replacement opens, then the new widget signals that it finished opening. If you override **On Start Opening** or **On Start Closing** without running the default behavior, wire the relevant animation-finished callback to **Complete Opening** or **Complete Closing**. Do not mix that flow with a second unconditional completion call. Hide/show only changes visibility; **Close Crosshair In Viewport** starts the closing lifecycle and can optionally remove the widget when it completes.

As a practical test, select the contextual class from a local player interaction, restore the active default, and try the same path with no animation and then with your animation. Check the payload in **On Init**. A reticle is local viewport UI; keep aim validation and server-side hit or interaction logic separate.

The plugin contains example crosshair widgets. If you reuse one, inspect its animations and completion bindings in UMG. No particular bundled animation or visual is required by the lifecycle above.
