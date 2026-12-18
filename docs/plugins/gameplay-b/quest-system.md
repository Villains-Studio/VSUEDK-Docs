---
title: Quest System
---

import ArchitectureDiagram from "@site/src/components/ArchitectureDiagram";
import DesignerTypes from "@site/src/components/DesignerTypes";
import GuideJumpLinks from "@site/src/components/GuideJumpLinks";
import architectureDiagram from "@site/src/data/uml/quest-system.json";
import BlueprintNodeCatalog from "@site/src/components/BlueprintNodeCatalog";
import blueprintNodes from "@site/src/data/blueprints/quest-system.json";

# Quest System

Build a quest log from quest and task assets, then notify the manager when the player completes a gameplay event.

<GuideJumpLinks designerTypes={architectureDiagram.designerTypes} />

<DesignerTypes data={architectureDiagram} blueprint={blueprintNodes} />

## Blueprint node reference

<BlueprintNodeCatalog data={blueprintNodes} architecture={architectureDiagram} guideSlug="quest-system" />

## Prerequisites

Enable `QuestSystem` and use the `UQuestManager` actor component from the UE 5.7 preview baseline. This guide describes that component-based version; it does not describe APIs present only on other branches. Prepare a `UQuestLogData` asset and assign it to the manager before Begin Play.

## Set up and use

1. Make one `UQuestData` asset per quest. Fill the name and description and add task assets in **Tasks Data**. Use `UCountTaskData` with **Count To Achieve** for an objective that needs repeated events.
2. Add the quest asset to **Quest Entries** in the quest log. Configure its initial entry and optionally **First Tracked Quest**.
3. Managers initialize on Begin Play. Use the owning manager's `AddToActiveQuests` and `TrackQuest` to start tracking. Report a project event with `AchieveTaskInQuest(Quest, Task)`, or configure `UTaskAchiever` when an event should target active quests through the utility.
4. Use the same asset references throughout. The utility has one current manager reference in this baseline; prefer the explicit manager when multiple managers may coexist.

## Example

Make a **Collect three museum stamps** quest and use a count task with threshold 3. A successful pickup calls `AchieveTaskInQuest` on the player's manager. Update the journal from manager events rather than from the pickup's local counter.

## Quest structure and initial state

Set **Quest Type** and **Initial Quest Status** on the quest log entry. The default type is parallel and the default status active, so change them explicitly when authoring a sequential or later-unlocked quest. The optional `UQuestFilterData` is useful for categorizing a journal without changing task logic. During debugging, test progression from the active state and check the manager's tracked quest separately from completed quest state.

## Verify and troubleshoot

Verify events before activation, at the exact count threshold, and after completion. If a task never progresses, inspect the quest's active state and check the task asset reference, not its title. Validate multiplayer ownership and saving separately; a journal update alone does not demonstrate either.

## Lifecycle, event order, and ownership

The manager builds runtime quest objects from the quest log at Begin Play, places them in the initial status lists, and then tries to track the configured first quest. Tracking broadcasts `OnQuestTracked` but does not activate or complete a quest. Bind the journal before any explicit tracking calls, and initialize the journal by reading current state rather than relying on having caught the first notification.

For a real pickup, test **Active** before calling the quest-specific API: that method looks up the quest and task and ignores missing or already-achieved tasks, but it does not itself enforce the active-list rule. The active-quests method iterates a snapshot of the active list, which lets quests complete while the same gameplay event is offered to other active quests. The manager sends `OnAnyTaskAchieved` after forwarding a recognized, previously unachieved task and checks the quest's completion flag afterward. With count objectives, refresh progress from the runtime task; do not treat the manager's task event as proof the target count was reached. On completion, the manager moves the quest to Completed before broadcasting `OnAnyQuestCompleted`. Manually changing status is not a substitute for normal objective completion when game logic listens for completion events.

Illustrative Blueprint flow: **Confirmed Pickup → Branch (Is In Active Quests List) → Achieve Task In Quest**. Connect the exact quest and task data assets from the log, then read the updated task from the manager when refreshing the journal. If the event should deliberately progress several quests, route it through `AchieveTaskInActiveQuests` instead.

Resetting the quest log discards the manager's current lists and tracked quest, then reinitializes from authored data. Treat that as a reset, not a save/load operation. In co-op, choose explicitly whether each player gets a separate log or the party shares one, and synchronize that chosen state in the project layer. No network or persistence guarantee follows from mounting this component.

## Authoring settings and class reference

The baseline module has no dedicated Project Settings panel. Select the owner Blueprint's component defaults and assign **Quest Log Data** there. On the log asset, **Quest Entries** is a map keyed by the exact quest assets and **First Tracked Quest** is optional. Its **`FQuestEntryData`** values choose **Quest Type** (Parallel by default) and **Initial Quest Status** (Active by default). For an unlock-gated quest choose Inactive before testing. The sound, UI, and saving policy are project responsibilities.

- **`UQuestLogData`** is the authored catalog and initial state; create one asset and assign it to **`UQuestManager`**, the component that owns the live quest instances and status lists. Reuse an authored log across owners only when your architecture deliberately creates separate runtime managers.
- **`UQuestData`** carries name, description, optional filter and ordered task references. **`UQuestFilterData`** is the category asset; reuse the same reference on quests that should be returned by one filter query, rather than matching display labels.
- **`UTaskData`** is the ordinary one-shot task definition with a title and description. **`UCountTaskData`** chooses a repeated-event task; set **Count To Achieve** explicitly to the intended positive value. A single event should be signaled only once per confirmed gameplay occurrence.
- **`UQuestBase`** is a manager-created runtime quest; read its tasks and state for the journal. **`UQuestParallel`** accepts objectives without a prescribed sequence. **`UQuestSequencial`** (native spelling) uses the task order in the data asset; the current index advances after the current objective is achieved. Query `GetCurrentTaskIndex` for current-step UI rather than incrementing the widget's index when a notification arrives.
- **`UTaskBase`** is the runtime task common to both flavors. **`USingleTask`** marks completion from one valid achievement; **`UCountTask`** exposes the current count and progress event. Query or bind the runtime task when building a counter; the Data Asset expresses the target, not the current value.
- **`UTaskAchiever`** is the optional emitter component; assign **Task To Achieve** and call its achievement method only from the successful gameplay event. It delegates to **`UQSUtility`**, which uses the most recently initialized manager reference; prefer an explicit manager for multiple players, worlds or quest owners.
- **`UQSFactory`** selects and initializes quest/task classes from definitions. Do not construct them in a widget; doing so creates an object outside the manager's status and completion flow. **`FQuestSystemModule`** is module plumbing, not a component or quest entry.

## Blueprint: staged objective and UI refresh

Author **Restore the Archive** with a normal task **Insert fuse** and a count task **Scan two shelves**. Put them in that order, select Sequential for the entry and start it Inactive. On entering the archive, **Add To Active Quests** and **Track Quest** using the same quest asset. On an authorized gameplay event, use the manager's **Achieve Task In Quest** with the corresponding task asset. Try scanning before inserting the fuse; the sequential quest should stay on its first step. After inserting the fuse, verify that two valid scans are needed. Repaint from `GetQuest` and the task's state/count instead of assuming each manager callback implies a changed step. At the final scan, verify the quest moves to Completed and check whether your UI chooses to clear or retain tracking.

Use **Get Quests By Filter** with an exact filter asset reference. The result is a collection of matching runtime quests, not only active quests. A missing quest lookup returns null; a task that does not exist or is already achieved does not advance through the manager. For manual completion, **Add To Completed Quests** takes the quest asset with optional **Achieve All Tasks** (defaults false). That path changes status directly and should not be used to fake the usual gameplay notification sequence.

## C++: explicit owner, ordinary progression

Illustrative handler body; `QuestManager` is the authoritative/bound component of the correct player or party, and both asset references are the authored ones:

```cpp
if (QuestManager && QuestManager->IsInActiveQuestsList(ArchiveQuest))
{
    QuestManager->AchieveTaskInQuest(ArchiveQuest, ScanShelfTask);
}
```

Include the quest manager header from the `QuestSystem` module. The method is void, so verify outcome with runtime task/count queries and delegates. In native code, `GetQuestByFName` looks up the authored object's name rather than the translated label; asset-reference lookup is more robust when renaming assets. If testing a new quest catalog, `ResetQuestLog` restores authored initial state; do not call it to hide a stale journal widget, because it discards current progress.

## UML and architecture

<ArchitectureDiagram data={architectureDiagram} blueprint={blueprintNodes} diagramId="uml-quest-system" />
