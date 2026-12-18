---
title: Encounter System
---

# Encounter System

Configure virtual encounters in waves, with independently chosen spawn, execution, and completion behavior.

## Prerequisites

Enable `EncounterSystem`; its editor module is for authoring. Have a test level, an actor class to spawn, and a spawn method. Choose a world in which the wave should execute and use its `UWaveManager` world subsystem.

## Set up and use

1. Create `UEnemyGroupData` and add a group. Assign an enemy actor class, a count range, and a spawn method such as a static spawn point or area. A group needs both entries and a spawn method.
2. Add a definition to `UWaveData::Waves`. Assign the enemy group, execution mode, and completion mode. For the first pass, use a predictable single-wave configuration.
3. Start it with `StartWave(WaveData, 0)`. Observe `OnAllEnemiesSpawned` separately from `OnWaveCompleted`: scheduled spawns being done is not the wave's completion condition.
4. If your completion mode relies on tracked enemies, wire the supported tracker path and confirm it is notified from the game's enemy lifecycle. Use `StopCurrentWave` in the same world to end or reset the test.

## Example

Set one static spawn method, a count range of 2 to 2, and one wave using a timer-based completion mode to isolate the spawn pipeline. Once that works, try a tracking-driven completion mode and verify the game reports the final enemy's removal.

## Placement, timing, and completion

A static spawn area has dimensions; a static point has a specific location and rotation. Author the spawn position before fine-tuning interval and delay ranges in the group. Timer completion is useful as a first isolated test; after that, check how the chosen completion rule interacts with asynchronous spawning and with any trackers used by the game. If using a fixed point, don't assume navigation projection or overlap adjustment takes place automatically.

## Verify and troubleshoot

Use non-random ranges while debugging. If nothing spawns, check the group is valid and the spawn method can resolve a location. If the wave stalls after spawning, check the chosen mode and enemy tracking. Confirm cancellation does not leave delayed requests or stale UI after restart.

## Spawning is not completion

The spawn subsystem constructs the group's selected spawn method and signals when all spawn groups finish. The wave manager has distinct events for wave started, enemies spawned, enemy deaths, wave completed, wave canceled and all waves completed. Listen to the stage that actually advances your gameplay. A death-based wave depends on enemies being reported through the tracker path, so manually destroying an actor and seeing fewer pawns in the scene is not proof the encounter advanced.

Validate a two-wave encounter with one spawn group per wave. Check that the first wave does not complete merely because spawning ends; then signal an enemy death, observe the tracker count, and verify exactly one transition. Repeat with cancellation during a delayed spawn and with unrelated tracked enemies still alive. Use current-wave and global live counts to isolate which pool a completion rule is observing. Run gameplay spawning on the authority in co-op and replicate the resulting actors/state as appropriate.
