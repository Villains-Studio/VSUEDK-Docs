---
title: Save System
---

Save System lets actors contribute structured data to a selected game save, and supports a separate shared save for data you intentionally want available across slots.

## Set it up

1. Enable **Save System**. Open **Project Settings → Villains Studio → Save System Settings** and configure **Save Manager Data**. Add the optional autosave manager only if the project needs one.
2. Add a `USaver` component to an actor. Give each persistent actor a stable, unique save ID. The component can use a valid actor GUID, but **Unique Save ID** is an Unreal `FGuid`, not a free-form name. For recreated actors, keep the same GUID across sessions. A randomly generated GUID from the next spawn will not match the previous save.
3. Add an instance of a save behaviour to **Save Behaviours**. Use **Shared Save Behaviours** only for data meant to cross slot boundaries. Prefer one aggregate payload per saver per save type: the stock push/pull functions overwrite the payload ID with the saver GUID, so changing only the data object's ID does not isolate multiple behaviours in the same list.
4. In your save behaviour, capture just the state you need and restore it from the stored data. The component also exposes `PushDataToSaveGame` and `PullDataFromSaveGame` for direct use; check their Boolean results.
5. From a menu or game flow, create a save with `StartNewSaveGame`, save the selected slot with `ManualSave`, or use `SelectAndSaveOnSlot` when you supply the slot name explicitly. Use `SelectAndLoadFromSlot` to load a named slot and wait for the outcome before reporting success.

## Example: A powered terminal

For an illustrative terminal, assign the terminal a stable GUID and add one slot-specific save behaviour. Store a single Boolean rather than the whole actor. On load, restore that Boolean and update the terminal's visuals. To test isolation, save it on in slot A and off in slot B, then load both slots in turn.

## Verify and troubleshoot

- Test with a fresh slot, exit the game, and reload in a new process. Verify that a different actor never receives the same payload.
- If no data is restored, check the configured manager, active slot, actor ID and payload ID, and whether the actor exists when restore runs.
- Handle async success and failure in the menu rather than assuming a save exists as soon as the button is clicked. Keep game progression out of the shared save unless it should cross slots.
- Introduce changes to the saved schema deliberately. Test loading existing slots after a change; local save APIs do not in themselves provide cloud sync or multiplayer replication.

## Lifecycle and one-payload pattern

At BeginPlay the saver looks up the manager, initializes its behaviours, subscribes to normal and shared save/load events, and may begin its initial load on a deferred tick or after **Begin With Load Delay**. Do not rely on loaded state being available in the actor's first BeginPlay instruction. Have the terminal display its safe default, then refresh it after the load completes.

For the terminal Blueprint example, keep `bPowered` on your custom save behaviour, store it as a save-game property, and copy it from the terminal during **Prepare for Serialization**. After **Load**, copy it back and refresh the actor. If overriding **Save** or **Load**, call the parent when relying on the default property serialization. The hooks run as prepare → save → push, and prepare → pull → load. The stock loop does not stop invoking the load hook on a failed pull; don't interpret that hook firing as proof that a record existed. Use an explicit default or, for custom direct reads, check the Boolean result before restoring.

**Push** writes to the current in-memory save object; it is not confirmation of a disk write. For an async save, update the menu from the completion callback and its success flag. Exercise slot A, slot B, and the shared save independently, including a new empty slot and a missing record. If two behaviours overwrite one another, split independent state into intentionally distinct records or consolidate it into a single payload.
