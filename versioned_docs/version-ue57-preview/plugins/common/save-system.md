---
title: Save System
---

import ArchitectureDiagram from "@site/src/components/ArchitectureDiagram";
import DesignerTypes from "@site/src/components/DesignerTypes";
import GuideJumpLinks from "@site/src/components/GuideJumpLinks";
import architectureDiagram from "@site/src/data/uml/save-system.json";
import BlueprintNodeCatalog from "@site/src/components/BlueprintNodeCatalog";
import blueprintNodes from "@site/src/data/blueprints/save-system.json";

Save System lets actors contribute structured data to a selected game save, and supports a separate shared save for data you intentionally want available across slots.

<GuideJumpLinks designerTypes={architectureDiagram.designerTypes} />

<DesignerTypes data={architectureDiagram} blueprint={blueprintNodes} />

## Blueprint node reference

<BlueprintNodeCatalog data={blueprintNodes} architecture={architectureDiagram} guideSlug="save-system" />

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


## Project Settings and ownership

**`USaveSystemSettings`** supplies **Save Manager Data**, **Enable Auto Save** (on by default) and **Auto Save Manager Data**. **`FSaveManagerData`** holds four class references: the normal and shared payload classes derive from `UDefaultSaveGame`; the normal and shared slot-summary classes derive from `USlotInfoItem`. The two summary defaults use `USlotInfoItem`, and the shared payload uses `UDefaultSaveGame`. Explicitly assign a valid normal payload class in your project: the source's initializer tries to use `USlotInfoItem` for that constrained field, and the manager rejects invalid class references. Use the plain `UDefaultSaveGame` if no custom slot fields are required.

**`USaveSubsystem`** is owned by the game instance. It builds **`USaveManager`** for the selected/shared slot operations and an **`UAutoSaveManager`** when enabled. Neither belongs on an actor or in a widget. The manager owns the file/metadata workflow; **`FSaveSystemModule`** registers the Editor settings and is not a gameplay API.

**`FAutoSaveManagerData`** starts unpaused, defaults to a 60-second interval and keeps three auto slots. The Editor clamps the interval field to at least 30 seconds and the count to at least one. The autosave manager uses a world timer, writes into an auto slot and reuses an oldest auto slot when the configured capacity is reached. Use **Pause Auto Save**, **Unpause Auto Save** and the manager's **Is Auto Save Paused** for game phases that cannot safely persist. Test the rotation with a backup or fresh user folder, not a live playthrough you need to keep.

## Classes for actors and payloads

- **`USaver`** attaches to the actor. Enable **Use Actor Guid as Save ID** (default on) only for actors whose GUID is valid and stable. Otherwise turn it off and set **Unique Save ID**. **Begin With Load Delay** defaults to zero, which defers to the next tick rather than running inline.
- **`USaveBehaviour`** is the instanced extension point. Configure the **Save Class** and add the behaviour under the saver's slot-specific or shared array. Its default Save/Load serializes save-game properties on the behaviour object. **Preserve Save Data Instance** defaults off; if you enable it, clear or reinitialize temporary fields rather than assuming a pristine payload each time.
- **`USaveable` / `ISaveable`** are the Unreal reflected interface and C++ counterpart. A behaviour implements the prepare, save and load hooks and can provide a payload instance. Implement the Boolean operations to signal success, but do not assume the stock saver loop aborts on a false return.
- **`USaveComponentBehaviour`** searches for the configured **Component Class** on the owning actor at BeginPlay, caches that component, and serializes its save-game fields. Use it when the state already lives on one component. If two components share that class, don't assume it chooses the one you had in mind; use a distinct class or your own behaviour. Do not rely on it discovering a component added after the initial lookup.
- **`UActorStateSaveBehaviour`** pairs with **`UActorStateSaveData`**. Use it for actors whose transform or root-body state should persist. Position, rotation and scale are on by default; linear velocity, angular velocity and mass are off. **Mark On Destroy** defaults on and only marks destruction on the matching EndPlay reason; disable for actors whose gameplay reuse should not be remembered as permanent destruction. The explicit mark/unmark calls work on the current normal save. Test restoration after moving and actually destroying a disposable actor.
- **`USaveDataBase`** is the payload base. A native payload class can add project fields but must preserve a stable schema for old saves. Its **Save Object Data** and **Load Object Data** operations take an object and return success. Use `SaveGame` marked properties when relying on the serializer rather than expecting all properties to be copied.
- **`UDefaultSaveGame`** is the slot data container; the serializer owns **`FSerializedObject`** records. Treat those bytes as opaque and update them through the supported serializer, not by poking the archive manually.
- **`USlotInfoItem`** is the customizable slot-preview payload. Use it for menu metadata, not the actor's actual restoration state. **`USlotInfos`** is the internally maintained slot-summary collection keyed by name. The UI consumes **`FSlotInfoData`**: name, last saved time, played time and optional preview object. **`ESaveTypeFilter`** selects manual, auto or all slots when querying summaries.

## Blueprint: build a save and load menu

- **`USSUtility`** is the Blueprint facade. **Start New Save Game** creates new normal state and initiates a synchronous normal save when idle; don't wire it to a Cancel or Preview button. **Manual Save** takes a caller object, an overwrite flag (default false) and an async flag (default true). For overwrite, verify an intended current slot first. **Select and Save On Slot** and **Select and Load From Slot** accept the slot name, caller and async flag. **Shared Save** and **Load Shared Slot** operate independently; the combined calls sequence normal and shared operations.
- **`USSSlotsUtility`** supports listing and selecting slots. Call **Try Get Slot Infos Of Type** with the filter and whether to exclude shared, then read the output list only on success. Use **Try Select Save Game Slot** to choose a slot without loading it; use **Does Slot File Exist** and listen for completion before presenting a success banner. On continue, **Try Select Most Recent Save Game** lets you choose the newest record, then call **Load Selected Slot**. Validate the output of the most-recent/oldest lookups before reading the metadata. File existence alone does not ensure the stored class can be loaded.
- **`USSSerializationUtility`** is the advanced helper for reading/writing serialized data or objects by key in the selected normal/shared in-memory save. Use high-level behaviours first. For direct use pass a valid object, stable key and the intended shared flag; false may indicate invalid data, missing save instance, or absent record. This does not open a disk slot or replace the manager completion event.

## C++: save from gameplay without blocking the menu

In a consumer module that depends on `SaveSystem`, call the same facade. Bind the manager's completion event before dispatching if the caller needs to present success. The following illustrates a normal async save that deliberately does not overwrite the selected slot:

```cpp
#include "Utility/SSUtility.h"

// Inside a widget or actor method:
if (USSUtility::GetSaveManager())
{
    USSUtility::ManualSave(this, false, true);
}
```

Check the save completion success flag and correlate the caller or selected slot before updating UI; for load, inspect the returned save instance. Treat helpers reporting previous success as process-level history, not confirmation of the request you just started. Test metadata dates, slot isolation, missing slot handling and loading after a fresh process. For destructive deletion through the manager, validate the slot and provide a separate user confirmation. The settings and lifecycle above were audited in source; the Blueprint menu and filesystem behavior were not run in Unreal.

## UML and architecture

<ArchitectureDiagram data={architectureDiagram} blueprint={blueprintNodes} diagramId="uml-save-system" />
