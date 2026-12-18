import ArchitectureDiagram from "@site/src/components/ArchitectureDiagram";
import DesignerTypes from "@site/src/components/DesignerTypes";
import GuideJumpLinks from "@site/src/components/GuideJumpLinks";
import architectureDiagram from "@site/src/data/uml/rpg-save-bridge.json";
import BlueprintNodeCatalog from "@site/src/components/BlueprintNodeCatalog";
import blueprintNodes from "@site/src/data/blueprints/rpg-save-bridge.json";

# RPG Save Bridge

RPG Save Bridge adds RPG-aware persistence to Inventory Save Bridge and supplies a separate adapter for the RPG stats layer. It is not a replacement for Save System or the runtime equipment and stat APIs.

<GuideJumpLinks designerTypes={architectureDiagram.designerTypes} />

<DesignerTypes data={architectureDiagram} blueprint={blueprintNodes} />

## Blueprint node reference

<BlueprintNodeCatalog data={blueprintNodes} architecture={architectureDiagram} guideSlug="rpg-save-bridge" />

## Prerequisites and setup

1. Enable **RPGSaveBridge**, **RPGSystem**, **SaveSystem**, **InventorySystem** and **InventorySaveBridge**. Add the module dependency if you use its C++ headers.
2. For an RPG grid inventory, follow the Inventory Save Bridge setup and select `URPGInventorySaveData` as the inventory save behavior's save class. It extends the grid adapter and registers built-in RPG item and gear save-data classes; custom item classes with extra instance fields still need their own mapping and round-trip tests.
3. For non-item stats, use a separate project save behavior. Create `UStatsSaveData`, passing the correct initialized `UStatsBridgeBase` to its save/load hooks. Ensure the core and special stat definitions and containers are ready before either operation.
4. Keep each inventory and stats save identity distinct. Use project-owned ordering for dependent restoration: if equipment is meant to contribute derived stats, check that loading a persisted base value and reapplying equipment modifiers do not double-count the same bonus.

## Example: verify base stats and gear independently

In a temporary profile, give a test actor a non-default base stat and a gear item with a known stat modifier. Save, start a new session, and load. Inspect the base stat, item placement and its modifier separately, then check the gameplay-facing total. Unequip and re-equip the item to confirm the modifier follows the item and was not baked into the base value twice.

## Verify and troubleshoot

- **Gear returns without a modifier:** confirm the item has a stats container and that the saved stat ID resolves to an item stat definition at load time. Do not substitute display names for persistent IDs.
- **Stats do not restore:** confirm the custom behavior targets a `UStatsBridgeBase`, not the containing actor, and that its stat definitions are registered before the load runs.
- **Repeated loads alter totals:** run the same slot twice onto an already initialized actor and review container reset/restore order. The bridge restores stored values using your stat containers; it does not decide which project-specific computed values should be persisted.
- Keep a before/after record when changing stat IDs, inventory grids or item classes. Verify the migration on a copy of the slot before using it with an existing profile.

## Understand the separate data sources

The RPG item adapter captures a rarity ID when the item definition enables rarity. The gear adapter also records its own modifier stat IDs and values, then resolves them using the item stat definitions at load. The separate stats adapter looks up core and special stat definitions on the actor's stats bridge and adds stored values to the corresponding containers. Missing definitions are not reconstructed from saved IDs, and restoring one category does not validate the others.

Run persistence on the authority that owns the inventory and stats. Initialize the registries and containers before loading, avoid a second client-side restore, and observe replication through the ordinary gameplay components. If project defaults or equipment callbacks also add modifiers during initialization, test both a new actor and a previously initialized one; do not assume that the stats adapter resets those containers.

### Verify with a small matrix

| Fixture | Check |
| --- | --- |
| Rarity-enabled item | The same persistent rarity ID resolves after restart. |
| Equipped gear | Its modifier returns and follows unequip/re-equip without duplicating. |
| Independent core and special values | Each value restores to the corresponding stat container. |
| Removed stat or rarity definition | The missing entry is detected; a project migration handles it rather than silently assuming the old data survived. |

## Configuration and Blueprint boundary

There is no RPG Save Bridge Project Settings panel. Select the inventory save-data class in the Inventory Save Behaviour, then use an independent behavior for stats if you need to save both. Load with the same item, rarity and stat definitions as the save. Persistent IDs come from your definitions and should not be inferred from localized names. The bridge does not define alternate defaults for missing definitions.

Use the inherited Inventory Save Bridge Blueprint registration and lifecycle events for item extensions. These RPG subclasses do not introduce dedicated Blueprint callable nodes to save all stats or write a slot. The usual Saver triggers your project behavior; implement the stats adapter in C++ when it is not already wired by your project.

## C++ adapter classes

- **URPGInventorySaveData** extends the Tetris inventory adapter. Choose it on **Inventory Save Behaviour** to register the RPG item and gear subclasses as well as inherited grid handling. When extending it, retain parent registration to avoid losing the base mappings.
- **URPGItemSaveData** is created per matching RPG item. The inherited save/load entry points receive an item object. This record layers rarity on top of the Tetris fields; supply a stable, valid rarity ID when the definition uses rarity. Test a nondefault rarity.
- **URPGGearItemSaveData** extends that record with gear stat modifiers. Its save/load requires a valid gear item and its gear stats container. It resolves saved modifier IDs against item stat definitions. Missing IDs cannot be applied, so compare the effect of equip/unequip before and after a save.
- **UStatsSaveData** is separate from the per-item records. Construct through your chosen Saver behavior and pass `UStatsBridgeBase` to **SaveObjectData** or **LoadObjectData**, not the actor. Ensure both core and special containers exist. Matching IDs are added through the respective containers; if a lookup fails the entry is skipped rather than creating a definition.
- **FRPGSaveBridgeModule** is the engine-owned module entry point. User code selects adapters rather than instantiating or calling it.

Example: persist base Stamina 100 and boots with +15. Reload and verify 100 before equipment contribution, 115 with boots, and 100 after unequip. Repeat with a copied save and a renamed modifier definition; check the resulting warning or missing bonus instead of assuming unchanged totals.

## UML and architecture

<ArchitectureDiagram data={architectureDiagram} blueprint={blueprintNodes} diagramId="uml-rpg-save-bridge" />
