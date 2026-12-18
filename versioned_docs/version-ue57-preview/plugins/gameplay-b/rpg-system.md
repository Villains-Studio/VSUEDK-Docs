---
title: RPG System
---

import ArchitectureDiagram from "@site/src/components/ArchitectureDiagram";
import DesignerTypes from "@site/src/components/DesignerTypes";
import GuideJumpLinks from "@site/src/components/GuideJumpLinks";
import architectureDiagram from "@site/src/data/uml/rpg-system.json";
import BlueprintNodeCatalog from "@site/src/components/BlueprintNodeCatalog";
import blueprintNodes from "@site/src/data/blueprints/rpg-system.json";

# RPG System

Build RPG items and gear from assets, then use character stats and equipment as part of your own gameplay loop.

<GuideJumpLinks designerTypes={architectureDiagram.designerTypes} />

<DesignerTypes data={architectureDiagram} blueprint={blueprintNodes} />

## Blueprint node reference

<BlueprintNodeCatalog data={blueprintNodes} architecture={architectureDiagram} guideSlug="rpg-system" />

## Prerequisites

Enable `RPGSystem`, `InventorySystem`, and `BetterDragSystem`. Set up an RPG inventory and item data; use RPG gear item data for equipment. Supply the generation data appropriate to the factory method you choose.

## Set up and use

1. For a deterministic item, prepare `URPGGearItemFixedStatsGenerationData` with the stat entries you want and call `URPGFactory::CreateRPGGearItemWithFixedStats` with a valid world context and gear data.
2. Use `CreateRPGGearItemWithGenerationSet` for a configured generation set, and `CreateRPGGenericItem` for a generic RPG item. Check returned objects and overflow where the function provides it.
3. Treat generation and placement as different operations: after creation, try adding or equipping the result using the inventory/equipment flow, then verify the character stat change.
4. Use your own UI to distinguish base character values, gear modifiers, and generated item data. Don't assume that creating an item inserts it into inventory or equips it.

## Example

Create a test backpack with one fixed capacity-related stat modifier for your own character model. Record the baseline, equip the backpack, compare the applied modifier, then unequip and verify the original value comes back.

## Choose a factory path

Use fixed stats for reproducible rewards and test cases. The generation-set path gives configured item generation more room to vary, so run repeated draws only after a deterministic item works. Use cloned prototype data in a test map first; modifying the original shared data asset to adjust one instance can affect every item made from it.

## Verify and troubleshoot

Start with fixed stats before testing rarity or randomized generation. If a modifier is absent, confirm it was generated on the item, the item is equipped in a supported slot, and your character stat setup recognizes that stat data. Verify UI reflects the actual value, and test persistence with your save integration.

## Registry boundaries and integration

In **RPG System Settings** configure the **Stats** registry, **Rarity Levels**, and a **Default Rarity Level**. The RPG registry resolves stat and rarity definitions by their GUIDs, separate from the Inventory System item registration. It also initializes the item generator. A definition present in the Content Browser is not by itself proof it was registered, especially after renaming, duplicating, or changing project settings.

Start with two items and one stat, inspect the generated item data first, then inspect the equipment/character result. This separates failure to resolve rarity/stat data from an equipment effect that was never applied. If the result has randomized values, assert the configured range or permitted stat set rather than one point value. In a networked game, generate the item on the authority and synchronize the actual outcome; do not independently roll stats on every client. Keep game saves/versioning separate from the successful editor preview of a randomized item.

## Types, setup, and runtime ownership

### Items and generation

- **`URPGItemData`** extends Tetris item data; use it for RPG items that occupy grid cells. **`URPGGearItemData`** is the equipment-oriented definition; use it for items whose stats should affect the equipped character. Register both with Inventory System before adding them to a real bag.
- **`URPGItem`** is the mutable runtime RPG item; read generated visuals/rarity from that instance. **`URPGGearItem`** is the equipable stats-bearing runtime specialization; it owns a **`URPGGearItemStatsContainer`**. Read generated stats from the gear instance, not the shared data asset.
- **`URPGInventory`** extends the Tetris inventory. Set grid and item data through the usual inventory setup; use a compatible equipment component when the result should be worn.
- **`URPGItemBaseGenerationData`** supplies generation policy for a generic RPG item. **`URPGGearItemGenerationData`** is for generated gear stats, whereas **`URPGGearItemFixedStatsGenerationData`** is for a known set of modifiers. Use the fixed version for a deterministic tutorial or regression test and the rolled version for loot.
- **`URPGGearItemGenerationSet`** represents a set the gear factory can consume via its dedicated entry point. **`UItemsStatsData`** is the authored pool of item stat definitions/operations; **`FFixedStat`** and **`FStatOperationWithProbability`** are authoring records instead of objects to add to an actor. A chance is not a guaranteed stat.
- **`URPGRarityLevelData`** identifies one rarity and belongs in the rarity registry. **`URPGItemVisualSetData`** supplies visual options used by the generator; **`FRPGItemVisualDetails`** is a generated result, not a settings asset. Keep identification and placement independent from cosmetics when testing.
- **`URPGItemsGenerator`** uses the initialized registry to populate existing compatible item objects. **`URPGFactory`** creates and optionally builds them; use the matching generic, random gear, fixed gear, or generation-set entry point. Do not expect creation alone to put an instance into the player's inventory.

### Character stats, equipment, and presentation

- **`UStatDataBase`** defines shared metadata. **`UCoreStatData`** is the registered core stat definition, and **`USpecialStatData`** is the special-stat input used by the stats bridge. Use the right authored reference when querying; similarly named definitions are not interchangeable.
- **`UStatsContainer`** is the runtime storage base; **`UCoreStatsContainer`** stores core values and **`USpecialStatsContainer`** stores special values. Let the bridge create its own containers in its lifecycle rather than creating duplicate UI copies.
- **`UStatOperation`** is the operation abstraction. **`URPGItemStatOperation`** is the item-linked specialization; **`UBridgeStatOperation`** is created with a bridge plus core and special stat definitions for a derived-stat rule. Create operations with their intended owner through the factory so the rule sees the correct runtime inputs.
- **`UStatsBridgeBase`** is the actor component behind calculated core/full stat views. Its recalculation hooks separate core calculation from final values. **`UCharacterStats`** adds equipment contributions; initialize it with the real **`UEquipment`**, then watch actual equip/unequip/swap events and read final values rather than manually duplicating the gear modifier on the character.
- **`UStatsUtility`** locates pawn/controller stats using a player index; guard missing results and avoid treating the first local player as every player. **`URPGInventoryCompareHandlerSubsystem`** is the local-player comparison state; set comparison equipment and slot key before requesting comparison, and clear the state when closing the inspector. **`URPGWidgetsUtility`** draws polygon stat displays from a paint context; drawing does not apply or calculate stats.
- **`URPGRegistrySubsystem`** owns loaded definition lookups. **`URPGInventoriesUtility`** uses the registry for inventory-facing helpers. **`URPGSystemSettings`** lists core stats, rarities and default rarity; configure the registries before generating. **`FRPGSystemModule`** brings the module up, not individual inventories.

## Blueprint: compare and equip a deterministic helmet

Register an RPG gear definition and your core Armor stat. Author fixed-stat generation data for a known modifier. Create the helmet with the gear factory's fixed-stats entry, then check the result, add it to the RPG inventory and attempt to equip it in the configured equipment slot. Configure the character stats component with that equipment. Read the gear preview before equip, then check the bridge's **Get Full Stat Value As Float** for Armor after equip and after unequip. A comparison panel may show a candidate item's stats without changing the character. Verify both operations if equipping succeeds but the panel still shows the old value.

## C++ access and error handling

The factory's generic entry accepts world context, item definition, generation data, overflow output, build flag and quantity. Gear entries accept world context, gear definition and the relevant generation asset; verify the returned runtime object before use. The generator's `TryGenerateRPGGearItemWithFixedStats` accepts an existing gear object plus fixed generation data and returns success; call it only when you own the instance and intend to generate it. `CalculateAllStatsValues` recalculates through the bridge, and `GetFullStatValueAsFloat(Stat)` reads the result. A visual hint and a valid item object do not prove the equipment modification ran: compare the full value before/after and confirm missing or unregistered definitions in logs and asset settings first.

## UML and architecture

<ArchitectureDiagram data={architectureDiagram} blueprint={blueprintNodes} diagramId="uml-rpg-system" />
