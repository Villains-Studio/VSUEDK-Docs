import ArchitectureDiagram from "@site/src/components/ArchitectureDiagram";
import DesignerTypes from "@site/src/components/DesignerTypes";
import GuideJumpLinks from "@site/src/components/GuideJumpLinks";
import architectureDiagram from "@site/src/data/uml/inventory-save-bridge.json";
import BlueprintNodeCatalog from "@site/src/components/BlueprintNodeCatalog";
import blueprintNodes from "@site/src/data/blueprints/inventory-save-bridge.json";

# Inventory Save Bridge

Connect an `UInventoryBase` to Save System without making the inventory itself responsible for choosing or writing save slots. The bridge records item data identifiers and per-item save data; the Inventory System's item registry supplies the definitions needed when loading.

<GuideJumpLinks designerTypes={architectureDiagram.designerTypes} />

<DesignerTypes data={architectureDiagram} blueprint={blueprintNodes} />

## Blueprint node reference

<BlueprintNodeCatalog data={blueprintNodes} architecture={architectureDiagram} guideSlug="inventory-save-bridge" />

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

## Settings and compatibility

The bridge has no independent Project Settings page. Configure **Save Class** and regular/shared behavior placement on the owning **Saver**. **Item to Save Data Map** is an editable default on the inventory save-data class; register additional mappings in the documented hooks. The base adapter registers a generic item mapping, while the Tetris adapter adds its grid-item mapping. Use the most specific mapping when persisting custom runtime fields.

The plugin ships compatibility redirects for the renamed inventory save behavior, saved quantity and equipment-slot properties, and post-load event. Leave these rules enabled when opening older content. They do not migrate item-definition IDs, grid layouts or arbitrary project schemas.

## Blueprint usage

- In a custom inventory save-data Blueprint, implement **Register Items**. Feed **Register Item Save Data** a concrete inventory item subclass and a matching item save-data subclass. The node has no result pin; check that each subtype actually uses the matching saved class in a round-trip test.
- Override the **SaveItem**, **PostSaveItem**, **LoadItem** and **PostLoadItem** events only when custom behavior needs their timing. Each receives the runtime item and its save-data object. In a load event, write to the newly created item; never keep a reference to the original instance after the inventory is rebuilt.
- In an item save-data subclass, **Post Load Object Data** is a native event for work that needs the remade item to be ready. Implement it only if necessary, with the loaded object as input. Do not treat the return as a transaction-wide rollback signal: later hooks still matter, and each placement must be verified.

## C++ classes and extension points

- **UInventorySaveBehaviour** is the Saver-facing adapter. Add it to the relevant Saver and select the save-data class. It resolves the inventory on the owner and hands the framework's save/load calls to that class. It is not a component you attach separately or construct per item.
- **UInventoryBaseSaveData** owns the inventory snapshot and mapping. A custom C++ integration initializes it with **Init** and a valid behavior before saving or loading an inventory. Prefer the standard behavior, which performs this setup. Extend **RegisterItemsNative** and call the parent registration if you want to retain its fallback. **CreateItemSaveData** chooses a matching class, returning no object if the item is invalid or unmapped. Save/load operate on an inventory object and return false for an invalid target; success can still leave individual entries missing.
- **UItemBaseSaveData** stores item-definition GUID, quantity and equipment-slot index. The bridge creates one record per item. Override the object-data hooks for additional SaveGame fields and a post-load hook only when the item must already be inserted or equipped.
- **UTetrisInventorySaveData** registers the Tetris mapping and applies rotation and saved grid coordinates in its post-load handling. Select it for a Tetris inventory; a generic class is not a substitute if exact placement matters.
- **UTetrisItemSaveData** adds rotation and slot position to the base item record. Use a descendant if a custom Tetris item has more state, so the grid adapter can still read its placement fields.
- **FInventorySaveBridgeModule** registers the Unreal module and logging; it is engine-owned and is not a gameplay entry point.

As a custom-item check, give a flashlight a runtime charge value different from the asset default. Save via the custom mapped item class, restart, and verify both charge and grid rotation. Then repeat with a missing mapping to confirm your test actually detects lost subtype data.

## UML and architecture

<ArchitectureDiagram data={architectureDiagram} blueprint={blueprintNodes} diagramId="uml-inventory-save-bridge" />
