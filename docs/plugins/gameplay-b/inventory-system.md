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

## Runtime lifecycle and placement

Register every usable item data asset in **Inventory System Settings → Items Registry**. At startup the registry is used to resolve data by GUID; debug a missing asset or duplicate data identifier before investigating visuals. Item type ID and data ID serve different checks: the Unique policy tests type ID, whereas the registry resolves the authored data identity. Weight is a separate restriction and can reject a request even when grid cells are available.

Use `AddNewItem` for newly awarded quantities. Check both the returned item and the overflow output: the code can add into an existing stack, so a valid result does not imply all requested units fit or that a new stack was allocated. Use `TryAddItem` for an existing item object and confirm success before removing it from its previous owner in your game flow. For Tetris, preview grid placement with `CanOccupySlots`, then use `TryMoveItem` and refresh from real item position when it succeeds. When moving within the same grid, exclude the moving item from the occupancy test so its current cells are not mistaken for another object. Do not rely on `TrySwitchItemsPositions` for drag swapping: it is exposed but its swap implementation is not active in this baseline.

Illustrative scenario: put a 2×1 medkit in a 3×2 test bag, add a second instance near the upper bound, then drag it over its own old cells, over another stack and outside the final column. A permitted rotation should fit a vertical 1×2 opening; a blocked drop must leave the visual and stored positions unchanged. Use inventory and Tetris slot events to refresh the grid and drive preview state separately. The targeting subsystem holds main/target inventory references; setting them does not perform a transfer.

When equipment changes, refresh the bag and equipment display together rather than assuming every item still occupies bag space; `GetItems` supports including equipped items explicitly. The item drop operation class is configurable in Project Settings; verify your project's drop lifecycle with no space remaining. In multiplayer, keep quantity, placement and transfer decisions authoritative and test replicated outcomes with two clients. Inventory widgets and helper references by themselves do not replicate gameplay or establish authoritative ownership.
