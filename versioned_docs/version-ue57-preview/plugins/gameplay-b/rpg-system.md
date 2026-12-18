---
title: RPG System
---

# RPG System

Build RPG items and gear from assets, then use character stats and equipment as part of your own gameplay loop.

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
