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
