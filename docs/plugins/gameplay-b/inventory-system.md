---
title: Inventory System
---

import ArchitectureDiagram from "@site/src/components/ArchitectureDiagram";
import DesignerTypes from "@site/src/components/DesignerTypes";
import GuideJumpLinks from "@site/src/components/GuideJumpLinks";
import architectureDiagram from "@site/src/data/uml/inventory-system.json";
import BlueprintNodeCatalog from "@site/src/components/BlueprintNodeCatalog";
import blueprintNodes from "@site/src/data/blueprints/inventory-system.json";

# Inventory System

Model item data, runtime item instances, inventory storage, and equipment as separate pieces.

<GuideJumpLinks designerTypes={architectureDiagram.designerTypes} />

<DesignerTypes data={architectureDiagram} blueprint={blueprintNodes} />

## Blueprint node reference

<BlueprintNodeCatalog data={blueprintNodes} architecture={architectureDiagram} guideSlug="inventory-system" />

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

## Settings and class reference

Under **Inventory System Settings**, **Registered Items** is empty until you add soft references to item assets. **Items Drop Operation Class** defaults to `UDropItemOperation` and determines how the UI/game flow drops an item when it invokes the drop utility. Test the drop with the intended world actor and controller; registering a definition does not configure its world representation.

### Inventory models and authored items

- **`UItemDataBase`** is the shared Data Asset definition; use the concrete item data class appropriate to the inventory. Keep its saved data identifier stable and set item type, eligibility and stacking consistently across item variants. **`UItemBase`** is the live item object; read quantity and owning inventory from it, not from the source definition, after adding or moving it.
- **`UInventoryBase`** is the actor-component base implementing shared add, consume, weight and equipment integration. Put a concrete inventory component on the intended owner. For optional weight limits, verify weight rejection separately from slot or cell rejection. **`UClassicInventory`** implements slot-based capacity; pair it with **`UClassicItemData`**, authored with required slots, and obtain **`UClassicItem`** at runtime to inspect the effective required slots. **`FClassicItemSlotData`** describes the requirements, not a component to attach.
- **`UTetrisInventory`** operates on a grid; set a grid size and use **`UTetrisItemData`** with a footprint. **`UTetrisItem`** is the live item with current placement/rotation. **`UTetrisSlot`** is created as part of grid construction; query it by cell through the inventory and do not spawn slots manually.
- **`UISFactory`** creates runtime items from definitions for established inventory paths. Prefer inventory operations to constructing a standalone item: the factory step alone does not occupy space. **`UInventoryRegistrySubsystem`** initializes the game-instance registry; retrieve items by data GUID and handle an unresolved lookup before creating or showing an item. **`UInventorySystemSettings`** stores those registrations and drop class, and **`FInventorySystemModule`** owns module startup/registration rather than runtime state.

### Equipment, world actors, and replication

- **`UEquipment`** owns logical equipment slots. Configure slot counts using **`UEquipSlotKey`** Data Assets and **`FEquipmentSlotConfiguration`** entries. Start by linking equipment and inventory, then equip one existing item and verify it is found at the expected key/index. **`UEquipPrecondition`** is the eligibility test hook: implement the predicate with the item and owning equipment, and reject inappropriate instances before applying a change.
- **`UEquipmentSlotHandler`** handles world/held-actor presentation for a configured slot key. Give it a compatible equipment component and attachment scene component, then select an occupied index or call next/previous. Treat drawing/withdrawing as visual selection, not as removing the item from the logical equipment system. Inspect the held-actor and index queries after equip/unequip.
- **`AEquipableActor`** is the provided actor base for held objects. **`UEquipableActorProvider` / `IEquipableActorProvider`** expose the companion component for compatible actors; **`UEquipableItemComponent`** links the actor back to its logical item and slot handler and notifies when that state becomes ready. Base readiness/attachment code should wait for these initialized references, especially on remote clients.
- **`AWorldItem`** is the world's item representation; use it for pickups and drops that carry an item definition/state rather than using a widget as the pickup. **`UDropItemOperation`** is the configurable drop operation; keep ownership transfer tied to successful world drop, not merely clicking Discard.
- **`FReplicatedItem`**, **`FReplicatedEquipment`** and **`FEquipableItemState`** are transport/state records; **`UISNetUtility`** resolves an equipment item record to an item object. The equipment implementation uses a fast array and replication callbacks. This is separate from making every bag mutation or UI action replicate: verify the actual owning actor, authority and item-identity setup in networked tests.

### Blueprint UI and utilities

- **`UInventoryTargetingSubsystem`** is scoped to the local player. Set Main Inventory and Target Inventory when opening the UI and clear stale references when leaving the container. **`UTetrisInventoryEventsHandlerSubsystem`** is the local-player input/state handler for Tetris drag and related requests, not a server transaction manager.
- **`UItemWidget`** is the Better Drop Receiver–based view for a runtime item. Initialize it with a valid item object after the inventory has created the item, and refresh after real operations. **`UTetrisInventoriesUtility`** routes drag/drop/rotate/split/equip requests through the configured handler and also exposes transfer helpers. **`UISInventoriesUtility`** is the shared helper for registry and drop integration. Do not equate requesting a UI action with completing a transfer.

## Blueprint: pickup, equip, and discard

On confirmed interaction get the target inventory component and supply a registered item definition and positive quantity to **Add New Item**. Read the resulting item *and* Overflow; leave or represent unaccepted units according to your game rules. To equip it in a specific slot, call **Try Equip Item** with the item, key and zero-based index supported by that key's configured slots. Use its boolean result before updating your UI; verify the slot query matches. When no slot is specified, **Try Equip Item To Available Slot** uses the item and swap-priority settings. When testing discard, verify both the new world representation and the resulting inventory state. Widget disappearance alone is not success.

## C++: explicit placement and result handling

Illustrative move within one inventory, assuming the references are valid and the gameplay path has already verified that the requester owns the item:

```cpp
const FIntPoint Destination(1, 0);
if (TetrisInventory->TryMoveItem(Item, Destination, true, Item))
{
    // Refresh from the actual item's position and rotation.
}
else
{
    // Keep the original display state; the requested cells did not accept the move.
}
```

Include the runtime inventory and item headers from the `InventorySystem` module. For a registered definition and explicit destination cell, the Tetris inventory's `TryAddNewItemAtSlots` takes the Tetris data asset and cell and returns success; `TryAddItemAtSlots` takes an existing Tetris item. For a transfer across inventories use the dedicated transfer helper or an authoritative game transaction, not `TryMoveItem` on the wrong grid. Verify that success removes the source instance exactly once, rejection leaves both sides unchanged, and an equipment swap does not lose a displaced item when the bag is full.

## UML and architecture

<ArchitectureDiagram data={architectureDiagram} blueprint={blueprintNodes} diagramId="uml-inventory-system" />
