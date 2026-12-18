---
title: Inventory System
---

# Inventory System

Model item data, runtime item instances, inventory storage, and equipment as separate pieces.

## Prerequisites

Enable `InventorySystem` and **BetterDragSystem**. Add the classic or Tetris inventory component appropriate for your layout. Create item-data assets of the corresponding type, then list any assets needed for ID-based restoration in **Registered Items** under Inventory System Settings. Add `Equipment` only if the feature needs equipment slots.

## Set up and use

1. Configure inventory capacity and choose whether weight is enforced. Only mark an intended inventory as the main one.
2. For equipment, create `UEquipSlotKey` assets, assign keys and counts to the equipment component, and use `LinkEquipment` to associate it with the inventory. Ensure the item is compatible with the target key.
3. Use `AddNewItem(ItemData, Overflow, Quantity)` for pickups. Check the returned item and overflow; don't assume that a request for a stack adds every unit. Use `TryEquipItem` or `TryEquipItemToAvailableSlot` to check equipment placement.
4. Read the resulting model through `Find`, `GetItems`, or equipment queries; refresh UI from the inventory and equipment notifications. In multiplayer, route gameplay mutations through your authoritative flow rather than treating a UI result as authoritative.

## Example

Try adding three batteries into a nearly full inventory. Show the accepted quantity in inventory and leave the overflow in the world. Equip a flashlight item into a configured utility slot, then unequip it and check the visible model.

## Separate equipment from visual attachment

Equipping an item changes slot state. If it also needs a visible held actor, use an `UEquipmentSlotHandler` configured for the same slot key. Give its attachment target a suitable scene component and socket, or initialize it explicitly with the equipment and attachment component. Test holding/withdrawing separately from equipping/unequipping. A missing socket or visible actor doesn't necessarily mean the item failed to equip.

## Verify and troubleshoot

Test a full grid or slot list, a weight rejection, a wrong slot key, and a failed swap without item loss. In a networked test, compare the authority and owning client's equipment after replication. If restored items are missing, check registry IDs and assets; asset names alone aren't an ID lookup.
