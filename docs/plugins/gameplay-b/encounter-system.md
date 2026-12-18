---
title: Encounter System
---

import ArchitectureDiagram from "@site/src/components/ArchitectureDiagram";
import DesignerTypes from "@site/src/components/DesignerTypes";
import GuideJumpLinks from "@site/src/components/GuideJumpLinks";
import architectureDiagram from "@site/src/data/uml/encounter-system.json";
import BlueprintNodeCatalog from "@site/src/components/BlueprintNodeCatalog";
import blueprintNodes from "@site/src/data/blueprints/encounter-system.json";

# Encounter System

Configure virtual encounters in waves, with independently chosen spawn, execution, and completion behavior.

<GuideJumpLinks designerTypes={architectureDiagram.designerTypes} />

<DesignerTypes data={architectureDiagram} blueprint={blueprintNodes} />

## Blueprint node reference

<BlueprintNodeCatalog data={blueprintNodes} architecture={architectureDiagram} guideSlug="encounter-system" />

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

## Settings and authored definitions

In Encounter System settings, **Default Spawn Operation** defaults to `USpawnOperation`; replace it when your project owns a different spawn policy. In a group, set one or more enemy types and a spawn method. The default **Count Range** is 1–1; **Pivot Offset** is zero; spawn interval and delay ranges default to zero. Set both ends deliberately when you want deterministic timing. Wave, execution, completion and event handler references are not configured by default. Begin with a concrete group and supported execution/completion modes instead of expecting a new wave asset to run as-is.

- **`UWaveData`** is the authored wave/strategy asset, and **`FWaveDefinition`** represents configured wave records. Use **`UEnemyGroupData`** for groups, **`FEnemyGroup`** to configure group spawn settings, and **`FEnemyTypeInfo`** for entries of enemy type/cost where relevant. **`UCostBasedGroupData`** and **`FCostBasedGroup`** are the budget-oriented authored alternatives, used by a cost-based generator rather than broadly for every spawn.
- **`UEncounterSystemSettings`** owns the configured default operation; **`FEncounterSystemModule`** is runtime module plumbing. **`UEncounterSystemUtility`** provides helper access once managers initialize; own references explicitly where worlds can coexist.

## Spawn and enemy tracking types

- **`USpawnManager`** is the world subsystem that coordinates spawns. It initializes its dependency on **`UWaveManager`** and emits successful actor/group spawn notifications. **`USpawnMethodFactory`** creates method instances for requested groups; don't bind a template as if it were the live operation.
- **`USpawnMethod`** is the strategy abstraction, **`UStaticSpawnPoint`** configures a fixed point with navigation options, and **`UStaticSpawnArea`** extends it to a region. Starting defaults for the area dimensions are 100 each; the fixed-point navigation search extent starts at 100 on each axis and minimum spawn distance at 200 Unreal units. Check collision, spawn position, and Nav Mesh before tuning completion.
- **`USpawnOperation`** is the configurable creation operation. **`UAsyncSpawnHandler`** is the internal asynchronous coordinator and **`FSpawnRequest`** is a work record, not a designer-authored progression system. Observe spawn-manager events from outside these helpers, and stop pending requests when your test intentionally cancels a wave.
- **`UEnemyTracker`** is the live tracked-enemy collection. Add or use the integration through **`UTrackerComponent`** and ensure your death path unregisters it; polling visible pawns is not equivalent to the tracker state. **`UKillTargetComponent`** registers/unregisters designated target actors for the kill-target flow. On cancellation and restart, verify no prior wave registration leaks into the next wave.

## Completion, execution, and generation strategies

- **`UWaveManager`** owns lifecycle and events. It uses **`UWaveCompletionModeFactory`** and **`UWaveExecutionModeFactory`** to build the configured runtime strategies; select templates in wave configuration rather than invoking factories for normal gameplay.
- **`UWaveCompletionMode`** answers whether the current wave should finish. **`UKillAllMode`** uses the tracked kills; **`UKillTarget`** uses the designated target setup; test a non-target death before the actual target. **`UTimerMode`** is the timed base; **`UGlobalTimerMode`** tracks an all-wave time boundary, and **`UKillAllByTimerMode`** combines the kill completion flow with timing. Inspect remaining time and state with a short timer before designing encounter balance.
- **`UCustomCompletionMode`** is the custom completion option; use **`UCompletionCondition`** to design the condition, then test both false and true branches. **`UWaveEventsHandler`** is the presentation/game hook extension point; configure a handler when you need wave notifications to coordinate other authored systems.
- **`UWaveExecutionMode`** answers what executes next. Use **`USequentialMode`** to validate authored wave ordering. **`ULoopingMode`**, **`UPingPongMode`**, and **`URandomMode`** are cyclic strategy options; verify expected order with multiple distinct groups rather than a single indistinguishable spawn. **`UConditionalMode`** evaluates **`UNextWaveCondition`** for branching; **`UCustomExecutionMode`** is the project-specific strategy alternative.
- **`UEndlessMode`** uses runtime generation through **`UWaveGenerator`**. **`UCostBasedGroupGenerator`** uses enemy costs against a budget; start with one affordable type and an observable budget. Configure **`UBaseIncrement`** derivatives for scaling: **`ULinearIncrement`** and **`UExponentialIncrement`** are different growth policies, while **`UCustomIncrement`** substitutes a project-specific progression rule. Simulate budgets before attaching real AI/spawn costs.

## Editor extension and runtime entry points

**`FEncounterSystemEditorModule`** registers editor support. **`FEnemyGroupDataCustomization`** customizes group asset editing; **`FStaticSpawnPointEdMode`** is an editor mode for placement; **`SWaveGraph`**, **`SWaveGraphPanel`**, and graph curve records belong to visualization, not a packaged game's runtime. Use PIE and runtime logs to prove that authored content actually runs.

In Blueprint, use **Start Wave** with a valid wave asset and initial index, then bind to **On Wave Started**, **On All Enemies Spawned**, **On Wave Completed**, and **On All Waves Completed** as separate events. Stop or advance via the manager when the project explicitly chooses manual progression. Native code can retrieve the world manager and call `StartWave(WaveAsset, 0)`; this is void, so verify progress through events and manager state. Use `GetCurrentWaveAliveEnemiesCount` versus `GetGlobalAliveEnemiesCount` before diagnosing a blocked condition. Manager signals and spawn actor validity are stronger evidence than timeline length or UI animation.

## UML and architecture

<ArchitectureDiagram data={architectureDiagram} blueprint={blueprintNodes} diagramId="uml-encounter-system" />
