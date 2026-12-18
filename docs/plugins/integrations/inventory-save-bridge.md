# Inventory Save Bridge

Connect an `UInventoryBase` to Save System without making the inventory itself responsible for choosing or writing save slots. The bridge records item data identifiers and per-item save data; the Inventory System's item registry supplies the definitions needed when loading.

## Prerequisites and setup

1. Enable **InventorySaveBridge**, **SaveSystem** and **InventorySystem**. Add `InventorySaveBridge` to the consuming module's dependencies if you extend its classes in C++.
2. Put the intended inventory component and a **Saver** on the same actor. **Inventory Save Behaviour** looks up an inventory component on its owning actor at Begin Play. If an actor has multiple inventories, avoid relying on whichever component the lookup finds first; give each persistence target an unambiguous owner or use an explicit custom integration.
3. In the Saver's **Save Behaviours** collection, add **Inventory Save Behaviour**. Set its **Save Class** to an `UInventoryBaseSaveData` descendant appropriate to your inventory. Use `UTetrisInventorySaveData` for the matching grid inventory. Use the Saver's shared collection only if this state really belongs in the shared slot.
4. Register your item definitions and keep their persistent IDs stable between saves. For custom item fields, define an appropriate `UItemBaseSaveData` subtype and register the mapping through **Register Item Save Data** in the inventory save-data class's **Register Items** event. Without a precise subtype mapping, lookup can fall back to a registered superclass; a successful save of base fields does not prove custom fields were included.

## Example: restore a small inventory

Place a stack of three test items in a bag and equip one item. Save to a disposable slot with Save System. After saving, change the bag and equipment, then load the original slot. Verify item IDs, quantities and equipment separately; for a Tetris inventory, check each item's grid placement. Inspect completion from the Saver before refreshing the UI.

## Verify and troubleshoot

- **Nothing saved:** ensure the behavior is in the correct collection, its class is an inventory save-data subclass, and the same actor actually hosts an inventory component when initialized.
- **One item is missing after load:** confirm its ID still resolves in the item registry and can be created by the target inventory. Verify that the destination still has the expected capacity, placement rules and equipment slots. Do not assume obsolete entries are migrated automatically.
- **Existing items disappear on load:** load repopulates inventory/equipment rather than merging with the current contents. Run migrations against copied slots and do not load into the live inventory until its dependencies are ready.
- For custom items, round-trip a non-default custom value. Repeat with a fresh process to catch reliance on a cached object rather than serialized data.

## Save/load order and multiplayer

The behavior resolves its target when initialized; confirm it is ready before the first save or load. The baseline records the registered item definition ID, per-item state, equipment data and the inventory maximum weight. Loading clears current inventory and equipment, resolves saved definitions through the registry, recreates item instances and restores per-item values. Post-load hooks run after reconstruction so grid placement can be reapplied. Refresh UI after the Saver completes, not while the inventory is transiently empty.

Use the authoritative inventory for networked items and replicate through your ordinary inventory components. The bridge does not move a local save file between machines or grant clients authority to modify inventory. Avoid loading the same inventory independently on all clients.

### Test a grid change

In a disposable slot, record a rotated multi-cell item near the edge. Restart with the same grid and compare its rotation and exact coordinates. Then shrink the grid and repeat against a copy. The Tetris adapter requests the saved placement via `TryMoveItem`; it cannot guarantee recovery if cells no longer fit or overlap. Treat missing definitions and impossible placements as migration cases, not as evidence that the slot has been merged successfully.
