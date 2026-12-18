---
title: World Trigger System
---

# World Trigger System

Configure reusable overlap-driven entry and exit behavior without hardwiring level-specific logic into every trigger actor.

## Prerequisites

Enable `WorldTriggerSystem`. Place an `AWorldTriggerContainer`, size its box, and verify overlap events with the intended collision channel. Add instanced `UWorldTrigger` items with project-specific actions and conditions. The editor module supports the trigger authoring workflow.

## Set up and use

1. Give each trigger a useful label and choose entry conditions/actions independently of the exit conditions/actions.
2. Set **Condition Logic** to AND for conditions that must all hold, or OR when any condition is sufficient. Choose retriggering and delay separately for enter and exit. Leave one-shot options off until both paths have been tested.
3. Implement an action or condition via the provided Blueprint-specific base or a C++ subclass. Use the passed actor context to filter for the intended player or object.
4. Let the volume handle normal overlaps, or use `TryExecuteEnterAll` / `TryExecuteExitAll` for deliberate scripted triggering. The container runs the trigger path on the server in multiplayer; replicate resulting state if clients need it.

## Example

Use the volume to turn on a gallery indicator when a player enters, and turn it off on exit. Add one explicit player filter to exclude a dropped prop. If multiple players may overlap, track occupancy in your gameplay action before turning the indicator off.

## Blueprint extension points

Use `UBlueprintTriggerCondition` to implement `BlueprintEvaluate` as a side-effect-free check. The condition also exposes `BlueprintOnTriggered` for behavior that belongs after an accepted trigger, such as starting an internal cooldown. Use `UBlueprintTriggerAction::BlueprintExecute` for the actual gameplay change. Test each condition individually before combining conditions with AND or OR, and keep enter and exit actions independently safe to repeat.

## Verify and troubleshoot

Test enter, exit, rapid re-entry, a non-player actor and two simultaneous players. If nothing runs, check box collision, container enabled state and condition results. Enable the trigger's debug logging during diagnosis. Compare server execution and client-visible state independently.
