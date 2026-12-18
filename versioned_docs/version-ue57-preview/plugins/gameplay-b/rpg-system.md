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
