---
title: Save System
---

Save System lets actors contribute structured data to a selected game save, and supports a separate shared save for data you intentionally want available across slots.

## Set it up

1. Enable **Save System**. Open **Project Settings → Villains Studio → Save System Settings** and configure **Save Manager Data**. Add the optional autosave manager only if the project needs one.
2. Add a `USaver` component to an actor. Give each persistent actor a stable, unique save ID. The component can use a valid actor GUID, but assign a manual **Unique Save ID** when that GUID is unavailable or when your game recreates the actor at runtime. Derive procedural IDs from persistent entity identity, not from spawn order.
3. Add an instance of a save behaviour to **Save Behaviours**. Give each separate payload on the same actor its own **Save Data ID**, rather than giving two behaviours the default ID. Use **Shared Save Behaviours** only for data meant to cross slot boundaries.
4. In your save behaviour, capture just the state you need and restore it from the stored data. The component also exposes `PushDataToSaveGame` and `PullDataFromSaveGame` for direct use; check their Boolean results.
5. From a menu or game flow, create a save with `StartNewSaveGame`, save the selected slot with `ManualSave`, or use `SelectAndSaveOnSlot` when you supply the slot name explicitly. Use `SelectAndLoadFromSlot` to load a named slot and wait for the outcome before reporting success.

## Example: A powered terminal

For an illustrative terminal, assign the actor a stable ID such as `Lab.Terminal01` and a payload ID such as `PowerState`. Store a single Boolean rather than the whole actor. On load, restore that Boolean and update the terminal's visuals. To test isolation, save it on in slot A and off in slot B, then load both slots in turn.

## Verify and troubleshoot

- Test with a fresh slot, exit the game, and reload in a new process. Verify that a different actor never receives the same payload.
- If no data is restored, check the configured manager, active slot, actor ID and payload ID, and whether the actor exists when restore runs.
- Handle async success and failure in the menu rather than assuming a save exists as soon as the button is clicked. Keep game progression out of the shared save unless it should cross slots.
- Introduce changes to the saved schema deliberately. Test loading existing slots after a change; local save APIs do not in themselves provide cloud sync or multiplayer replication.
