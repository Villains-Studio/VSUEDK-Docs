---
title: Crosshair System
---

import ArchitectureDiagram from "@site/src/components/ArchitectureDiagram";
import DesignerTypes from "@site/src/components/DesignerTypes";
import GuideJumpLinks from "@site/src/components/GuideJumpLinks";
import architectureDiagram from "@site/src/data/uml/crosshair-system.json";
import BlueprintNodeCatalog from "@site/src/components/BlueprintNodeCatalog";
import blueprintNodes from "@site/src/data/blueprints/crosshair-system.json";

Use Crosshair System for a default HUD reticle and contextual replacements. It manages presentation; your gameplay code still owns aiming or interaction rules.

<GuideJumpLinks designerTypes={architectureDiagram.designerTypes} />

<DesignerTypes data={architectureDiagram} blueprint={blueprintNodes} />

## Blueprint node reference

<BlueprintNodeCatalog data={blueprintNodes} architecture={architectureDiagram} guideSlug="crosshair-system" />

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

## Class reference

- **UCrosshairSystemSettings — project settings object.** In **Project Settings → Villains Studio → Crosshair System**, set **General Crosshair Widget** to a Crosshair Widget subclass. The native settings class leaves this soft class unassigned; add your own project value. At subsystem initialization the class is loaded and also seeds the current default. After changing it, restart the test session.
- **UCrosshairComponent — actor-facing Blueprint wrapper.** Add to a local pawn, tool or owner whose context should choose the reticle. Set **Crosshair Widget Class** and leave **Override Default Crosshair** off (default) for temporary tools. **Set Payload(Object)** stores a reference for a later selection; it doesn't refresh a widget on its own. **Set Crosshair**, **Set Default Crosshair** and **Set General Crosshair** pass the component's context to the runtime library. **Show/Hide** affect visibility only. The component's **Close Crosshair In Viewport** requests removal after closing.
- **UCrosshairSubsystem — Unreal-owned Local Player subsystem.** This is the runtime owner of current, default, general and payload state. It orchestrates widget completion callbacks and resets current widget/class references when the local controller changes. Your gameplay HUD should re-apply the normal class when appropriate; controller change does not itself call Set General Crosshair. Use explicit cleanup from your HUD if a viewport widget must be removed before transitioning.
- **UCrosshairsUtility — static Blueprint and C++ facade.** It forwards to the subsystem registered at initialization and returns null/false or no action when unavailable. The facade uses a shared weak reference and the native factory adds to the viewport, so independent split-screen reticles need ownership testing or additional integration. Do not have a dedicated server call these UI nodes to influence clients.
- **UCrosshairsFactory — native creation helper.** Given a world-context object, concrete widget class and optional payload, it creates and adds the widget and calls its initialization hook. Use the subsystem for ordinary crosshair changes. Calling the factory directly does not make the returned widget the subsystem's tracked crosshair. Do not create two widget instances for one transition.
- **UCrosshairWidget — author a widget subclass.** Build your own UMG layout, use **On Init / Get Payload** for typed object context, and wire custom **On Start Opening/Closing** to animation and completion. **Is Open** tracks completion, not whether Slate visibility is Visible. Use **On Complete Opening/Closing** for your own post-transition state and ensure each animation resolves precisely once.
- **FCrosshairSystemModule — engine-owned module.** Enable it to expose the widget, component and settings; native code adds CrosshairSystem to its module dependencies. The plugin config contains redirects for older serialized references. Verify the default class in Project Settings after migrating assets.

## Blueprint API and caveats

- **Set Crosshair In Viewport(Class, Payload, Override Default)** chooses a class, optionally making it the later default. An invalid replacement calls the default path. **Set General** and **Set Default** warn and do nothing if their configured classes are unavailable. For ordinary gameplay, call a class setter once on a context change rather than each frame.
- Selecting the already-current class is an early return. A null payload does not replace a retained valid payload in the setter, and **Set Payload** on a component does not imply live data binding. For a changing progress value, retrieve **Get Current Crosshair Widget**, cast it to your project subclass and update that widget explicitly.
- **Open Crosshair In Viewport** starts opening the existing widget if closed; **Close Crosshair In Viewport(Remove From Viewport = false)** closes it if open and optionally removes after the close callback. **Remove Crosshair From Viewport** discards current widget/class/payload immediately; **Show/Hide Crosshair** do not close or remove. Keeping that distinction avoids confusing a hidden reticle with one that failed to initialize.
- **Get Current Crosshair Widget** returns the widget reference (or no widget), **Is Crosshair Visible** reads Slate visibility, and **Is Switching Crosshairs** is useful for diagnosis but not a guaranteed completion signal in this implementation. The first creation path does not uniformly bind a matching completion callback; the replacement path also binds through the old widget before constructing the replacement. If the reticle visibly opens but the switching flag remains true, check widget events and this known binding limitation before touching the animations. Use an explicit widget event for gameplay-independent UI bookkeeping.
- In C++, use the same component/subsystem/utility APIs via their public headers. A controlled test can log the actual widget's four event stages when switching from a general class to a distinct contextual class, then call close with remove, recreate the default, and verify that the expired widget is no longer in the viewport. Keep the example's reticle visual only; don't couple it to authoritative targeting.

## UML and architecture

<ArchitectureDiagram data={architectureDiagram} blueprint={blueprintNodes} diagramId="uml-crosshair-system" />
