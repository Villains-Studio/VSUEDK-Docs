---
title: Quest System
---

# Quest System

Build a quest log from quest and task assets, then notify the manager when the player completes a gameplay event.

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
