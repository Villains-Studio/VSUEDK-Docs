import ArchitectureDiagram from "@site/src/components/ArchitectureDiagram";
import DesignerTypes from "@site/src/components/DesignerTypes";
import GuideJumpLinks from "@site/src/components/GuideJumpLinks";
import architectureDiagram from "@site/src/data/uml/quest-save-bridge.json";
import BlueprintNodeCatalog from "@site/src/components/BlueprintNodeCatalog";
import blueprintNodes from "@site/src/data/blueprints/quest-save-bridge.json";

# Quest Save Bridge

Quest Save Bridge exposes save-data adapters for the baseline Quest System. It records quest states, task data and the tracked quest; it does not supply a ready-made save behavior or select when to write a slot.

:::caution Baseline limitation

Treat the runtime quest adapter as a preview. This baseline does not provide a reliable round-trip for sequential progress, and the save path for other quest types has not been validated. Use a disposable slot when evaluating the bridge, or supply a verified project adapter for production persistence.

:::

<GuideJumpLinks designerTypes={architectureDiagram.designerTypes} />

<DesignerTypes data={architectureDiagram} blueprint={blueprintNodes} />

## Blueprint node reference

<BlueprintNodeCatalog data={blueprintNodes} architecture={architectureDiagram} guideSlug="quest-save-bridge" />

## Prerequisites and setup

1. Enable **QuestSaveBridge**, **SaveSystem** and **QuestSystem**. Identify the initialized `UQuestManager` whose log you want to persist.
2. Put a **Saver** on the relevant owner and create a project save behavior targeting `UQuestLogSaveData`. In its save operation, pass your quest manager to `SaveObjectData`; in its load operation, resolve the initialized manager and pass it to `LoadObjectData`. Handle invalid targets and failures explicitly.
3. Give this behavior a stable identity within its Saver. Place it in the regular or shared collection intentionally. Initialize quests and tasks from matching definitions before reading saved data.
4. Rebuild any view of the quest log after load completes. Loading resets and rebuilds the log, rather than appending the saved entries to the current log.

## Example: round-trip a workshop quest

Set up a quest with an objective such as “Collect three workshop passes.” Make the quest active, collect one pass, and track it. Save to a scratch slot, change the active quest or progress, then load in a fresh session. Check the original quest's active state, progress and tracked status in the manager and in the UI. Repeat with an inactive and a completed quest.

## Compatibility and troubleshooting

- The saved entries are matched by the quest and task definitions' object names on this baseline. Renaming or removing an asset can cause it to be skipped on load. Preserve identifiers or build an explicit migration when reorganizing content.
- **Sequential quests:** the baseline adapter does not provide a reliable round-trip for the active task index. Do not rely on it for sequential progress without a separate, verified project adapter or a newer matching implementation. Run a focused round-trip at a nonzero task index before shipping.
- **The quest log loads empty:** check that you resolved the right manager, initialized its definitions before load, and selected the expected slot and Saver identity. Test progress and tracking separately; restoring the top-level quest status alone does not prove every task loaded.

## What the log adapter restores

The adapter resolves saved entries by definition name, restores task data on the resolved quest, then rebuilds the quest manager's status collections and attempts to re-track the saved quest. A matching displayed quest title is not sufficient if its definition was renamed. An overall successful load does not verify each child entry or each saved task. The sequential task index is captured on the save side but is not reapplied by the baseline quest loader.

In a networked project, save and load the quest manager that owns canonical progress. Decide whether this is an individually owned log or one shared by a party before choosing the Saver slot. Replicate restored state through your gameplay layer; this adapter is not a replication mechanism. Avoid enabling new quest events or objective tracking while an incompatible or partial load is still being inspected.

### Validate a real save migration

Build a scratch profile with one quest in progress and one completed. Track the first, complete a task at a nonzero sequential position, and record the expected state, count and tracked quest. Load in a fresh session and compare each value independently. Next, exercise a renamed definition using a copy; either migrate its identifier in your project adapter or handle its omission intentionally. Do not rely on the baseline adapter for production sequential progress.

## Configuration and Blueprint boundary

There is no standalone settings panel or preset Save Behaviour. Set slot scope, behavior identity and trigger timing on your project's Saver. Quest definition names determine save keys; use a stable naming or migration plan. An absent tracked objective is represented by None. Generic task records capture achieved/not achieved; count tasks additionally capture their current integer count. A non-count task has no additional count to restore.

Use Blueprint for quest setup and for inspecting exposed fields such as Saved Status, Saved Quests or Saved Achieve Count. Do not expect dedicated **Save Quest Log** or **Load Quest Log** nodes from this bridge. The derived adapter headers add no BlueprintCallable methods; connect the Saver via a project-owned C++ behavior or a Blueprint integration explicitly provided by your own project.

## C++ classes and call sequence

- **UQuestLogSaveData** is the root save data. Construct it through your save integration and pass the initialized `UQuestManager` to **SaveObjectData** or **LoadObjectData**; wrong or invalid object types return false. Keep the saved quest map and tracked key in this root. Child errors are not an atomic rollback of the log; check specific restored values.
- **UQuestSaveData** is created by the log adapter for each quest. **SaveObjectData** accepts a quest instance, extracts status and makes child task records. **LoadObjectData** accepts an existing quest, resolves each saved task by its definition name and restores it. It does not create quest definitions or restore the saved sequential index. In the baseline, the save path also reports failure for non-sequential quest types after collecting common fields; the parent adapter does not treat the child return as confirmation that a whole quest round-tripped.
- **UTaskSaveData** is owned conceptually by the quest record. Its save/load methods accept a valid `UTaskBase`; use a count task to exercise the extra count field. Load can invoke task completion handling for an achieved task. Make project rewards and notifications idempotent and test that replaying a save does not grant another reward.
- **FQuestSaveBridgeModule** is opened by Unreal. It provides no gameplay configuration or call sequence.

A practical partial-success test is to remove a single task definition in a scratch build, load a copied slot, and compare the expected missing task with the restored quest status. This catches integrations that only verify the return from loading the log.

## UML and architecture

<ArchitectureDiagram data={architectureDiagram} blueprint={blueprintNodes} diagramId="uml-quest-save-bridge" />
