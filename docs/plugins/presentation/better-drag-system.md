---
title: Better Drag System
---

Better Drag System supplies its own drag operation and drop receivers for UMG. Use a separate drag visual and pass the item or other context as the payload. This operation is not Unreal's native drag-and-drop operation type.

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
