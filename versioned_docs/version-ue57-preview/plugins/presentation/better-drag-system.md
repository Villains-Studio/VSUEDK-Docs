---
title: Better Drag System
---

import ArchitectureDiagram from "@site/src/components/ArchitectureDiagram";
import DesignerTypes from "@site/src/components/DesignerTypes";
import GuideJumpLinks from "@site/src/components/GuideJumpLinks";
import architectureDiagram from "@site/src/data/uml/better-drag-system.json";
import BlueprintNodeCatalog from "@site/src/components/BlueprintNodeCatalog";
import blueprintNodes from "@site/src/data/blueprints/better-drag-system.json";

Better Drag System supplies its own drag operation and drop receivers for UMG. Use a separate drag visual and pass the item or other context as the payload. This operation is not Unreal's native drag-and-drop operation type.

<GuideJumpLinks designerTypes={architectureDiagram.designerTypes} />

<DesignerTypes data={architectureDiagram} blueprint={blueprintNodes} />

## Blueprint node reference

<BlueprintNodeCatalog data={blueprintNodes} architecture={architectureDiagram} guideSlug="better-drag-system" />

## Set up a drag source and receiver

1. Enable the plugin. Create a draggable Widget Blueprint and a second Widget Blueprint for the temporary drag visual.
2. In the source widget's **On Drag Detected** handler, call **Create Better Drag Drop Operation** with a valid Better Drag Drop Operation class, the source widget, the drag visual instance and the payload. The factory initializes and starts the operation. For custom drop keys, use **Create Better Drag Drop Operation With Keys**.
3. For keyboard or gamepad pickup, call **Detect Better Drag If Pressed** from the appropriate key handler using the intended drag keys. For a custom UI trigger, **Detect Better Drag** calls the widget's drag-detected handler directly.
4. Create each target as a Better Drop Receiver Widget. Override **Can Receive Drop** for slot-specific checks and handle **On Better Drop** to apply the actual change. The receiver can also react to drag enter and leave. For a custom receiver, wire those transitions through the Better Drag Drop Utility.
5. For an explicit confirmation input, call **Try End Drag**. Keep the source in its parent at first: turning on Remove on Drag changes whether the original widget remains mounted.

## Example: move a loadout item

Pass a loadout item object as the payload and display its icon in the drag visual. Allow drops only on compatible slots. On drop, update the underlying loadout and then refresh both slot widgets; hovering over an incompatible slot should not modify the loadout.

## Verify and troubleshoot

Test a valid target, an invalid target and cancelling outside a receiver. If the drag starts but no target registers, check target hit testing and **Can Receive Drop**. If the source disappears unexpectedly, check its configured drag visibility and Remove on Drag before changing drop logic.

## What the UI operation owns

The factory starts a single tracked operation for this UI workflow; do not place a native drag-drop operation on the same input path. It keeps a reference to the source widget, places the drag visual in the viewport, follows the viewport pointer and makes the visual hit-test invisible. Receivers therefore still need a hit-testable surface underneath the visual. The supplied receiver recognizes entry on mouse movement, so stationary-pointer or gamepad-only menu flows may need to wire **Enter Receiver** and **Leave Receiver** explicitly.

On finish, an accepted recipient receives the current operation, source, visual and payload. Cancelling leaves the model unchanged. The drag visual is temporary: do not use it as the item database or as the surviving widget after a move. With Remove on Drag enabled, design explicitly for restoring or rebuilding the source widget; restoring its visibility is not the same as reparenting it.

### Networked inventory boundary

For an inventory backed by the server, have **On Better Drop** request a move using item and slot IDs. The server validates ownership and slot compatibility and replicates the updated inventory; a local hover result is only UI feedback. Check delayed rejection and refresh both slots from the real inventory when the response arrives. This implementation addresses the first controller's viewport; verify split-screen and independent pointers separately instead of assuming built-in support.

## Class reference: drag source, operation, and receiver

- **UBetterDragAndDropFactory** creates and starts a Better Drag operation; it does not return a passive settings object. In a source widget's **On Drag Detected** handler, create one temporary visual instance and pass it along with the source, operation class, optional payload, source visibility during drag, and Remove on Drag flag. Factory variants return null if the operation class, owner or visual is invalid. The With Keys variant also connects supplied release keys through the first Player Controller's input component; use an explicit utility end call if input is routed entirely by the UI.
- **UBetterDragDropOperation** owns one in-progress drag. It caches the source bounds and visibility; while dragging, it updates the hit-test-invisible viewport visual. Derive when you need custom visual movement, an explicit operation-level acceptance check, or cleanup. Override **Update Drag** or **Set Drag Visual Position** only if changing pointer placement; otherwise keep the stock visual aligned. **On Begin Drag**, **On End Drag**, **On Drag Enter**, **On Drag Leave**, **On Drag Drop** and **On Drag Cancelled** let a subclass react. **On Drag Drop** returns true by default and can veto dispatch to a current receiver. No receiver invokes the cancel hook. Allow the operation to finish to release temporary bindings and visuals.
- **UBetterDropReceiverWidget** is the ready-made UMG receiver. Create a Widget Blueprint derived from it, keep a hit-testable region and override **Can Receive Drop** (default true) to gate entry. The stock widget consults that gate on pointer movement and resets its internal hover tracking after the operation ends. Revalidate the currently proposed item/slot when applying the actual change; entry acceptance is not authoritative.
- **UBetterDragDropReceiver / IBetterDragDropReceiver** are the interface pair for a custom receiver Blueprint or native widget. Implement **On Better Drag Enter**, **Leave** and **Drop** as appropriate. They receive the operation, source widget, drag visual and payload. The interface does not automatically make a widget a hover target: wire **Enter Receiver** and **Leave Receiver** from your UI logic. Call Enter only for a valid widget implementing the interface.
- **UBetterDragDropSubsystem** is the Game Instance owner of the current operation and its started/ended delegates. For Blueprint, get it from the utility or by subsystem lookup; bind delegates for UI highlighting or debug telemetry. It stores one current operation, not a separate drag per source or per local player. Do not start a second operation over the first while it still owns release bindings or a visual.
- **UBetterDragDropUtility** is the static Blueprint/C++ facade over the subsystem. Use it for widget-local input handlers and consistency with packaged helper widgets. The facade uses a weak reference; avoid treating it as a guaranteed per-world routing mechanism for multiple PIE clients.
- **FBetterDragSystemModule** is loaded by the engine. Enable the plugin and reference its module only if you include native headers. Migration redirects cover some older factory/widget names; check existing Blueprint nodes on upgrade rather than treating an old node name as current API.

## Inputs, outputs, and defaults

- **Detect Better Drag If Pressed(Key Event, Drag Keys)** checks whether the key is allowed and whether there is already an operation. It dispatches the widget's drag-detected event and returns an event reply; return that reply from your **On Key Down** Blueprint. It does not create an operation unless the widget's handler does so.
- **Detect Better Drag** dispatches to the specified widget directly, with no custom key filter. Never invoke it and a second independent pickup handler for the same input.
- **Enter Receiver(Widget)** sets the candidate and forwards enter notifications. **Leave Receiver** removes it. These calls don't move items.
- **Try End Drag** returns false if no operation can be ended. A true result means the operation ended, not that a compatible drop occurred. The actual change belongs in your receiver's drop event.
- **Check End Drag If Released(Key)** only accepts one of the configured Drop Keys; **Check End Drag** explicitly ends an active drag regardless of release key. **Is Better Drag Dropping** lets the UI guard opening, and **Get Better Drag Drop Operation** returns the live object while it exists.
- If creating with no release keys, provide an explicit end path. Set owner visibility and Remove on Drag at each factory call. The default drag visual uses viewport Z-order 100 unless the source has a Canvas Panel slot, in which case it uses that slot's Z-order plus one. No project settings panel controls these defaults.

## Blueprint versus C++ integration

The same factory and utility calls are available in C++ via the BetterDragSystem module, but input, focus and receiver semantics are still UMG behavior. In native code initialize the UMG owner and visual before calling the factory; let the source widget's drag event own creation rather than creating once from a key binding and again from the widget. Add a project reference to the operation only for the lifetime where you need it.

**Illustrative test:** select a term in the loadout with a gamepad key, use **Detect Better Drag If Pressed**, highlight a valid target from selection navigation with **Enter Receiver**, then end with **Try End Drag** and confirm the receiver recorded the item ID. Next clear the receiver and repeat to check cancellation. Finally test a configured release key while the first controller uses the expected input component. If the drag ends without changing the model, distinguish a vetoed **On Drag Drop**, a non-interface candidate, and a rejected inventory move instead of assuming the utility failed.

## UML and architecture

<ArchitectureDiagram data={architectureDiagram} blueprint={blueprintNodes} diagramId="uml-better-drag-system" />
