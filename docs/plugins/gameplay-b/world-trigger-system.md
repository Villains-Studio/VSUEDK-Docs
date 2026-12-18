---
title: World Trigger System
---

import ArchitectureDiagram from "@site/src/components/ArchitectureDiagram";
import DesignerTypes from "@site/src/components/DesignerTypes";
import GuideJumpLinks from "@site/src/components/GuideJumpLinks";
import architectureDiagram from "@site/src/data/uml/world-trigger-system.json";
import BlueprintNodeCatalog from "@site/src/components/BlueprintNodeCatalog";
import blueprintNodes from "@site/src/data/blueprints/world-trigger-system.json";

# World Trigger System

Configure reusable overlap-driven entry and exit behavior without hardwiring level-specific logic into every trigger actor.

<GuideJumpLinks designerTypes={architectureDiagram.designerTypes} />

<DesignerTypes data={architectureDiagram} blueprint={blueprintNodes} />

## Blueprint node reference

<BlueprintNodeCatalog data={blueprintNodes} architecture={architectureDiagram} guideSlug="world-trigger-system" />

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

## Conditions and scheduling

Author enter and exit as independently testable flows. The runtime first evaluates that side's configured conditions and logic mode, then schedules or executes its actions. Delayed actions keep a weak reference to the context actor, so design actions defensively when that actor may have been destroyed before execution. Use short test delays and verify repeated entry and exit during an existing delay; retrigger settings belong to each side, and should not be inferred from collision overlap frequency alone.

Example: for an access zone, evaluate credentials on enter, delay the alert slightly, and use exit for an independent prompt reset. Test valid and invalid context actors, repeat entry before the timer fires, and remove the triggering actor while a delay is pending. For game-wide mutations in co-op, have authoritative project code invoke the trigger effects and replicate the resulting state rather than assuming each overlap callback should apply them.

## Trigger classes and where to author them

- **`AWorldTriggerContainer`** hosts the configured trigger. Place the actor, configure its collision/trigger ownership and test the overlap context for the intended pawn. **`UWorldTrigger`** is the owned runtime/configurable trigger object; configure its enter/exit action sets, conditions, delays and retrigger behavior on the actor's trigger rather than inventing project-global settings.
- **`UTriggerCondition`** is the runtime predicate contract. **`UBlueprintTriggerCondition`** is its Blueprint authoring path: implement the predicate with the actor context and return whether the operation is allowed. Don't put world mutations in predicates.
- **`UTriggerAction`** is the behavior contract and **`UBlueprintTriggerAction`** its Blueprint authoring path. Implement contextual gameplay effects there and validate the passed actor at execution, especially after a delay.
- **`FWorldTriggerSystemModule`** owns runtime module startup. **`FWorldTriggerSystemEditorModule`**, **`UBlueprintTriggerActionFactory`**, **`UBlueprintTriggerConditionFactory`**, **`FAssetTypeActions_BlueprintTriggerAction`**, and **`FAssetTypeActions_BlueprintTriggerCondition`** register authoring/creation support; do not instantiate those types in packaged gameplay.

## Blueprint and native test sequence

Create a Blueprint condition for a project-owned access flag and an action that updates one visible test indicator. Assign them to enter, add a separate exit action and configure delays explicitly. Verify whether conditions should use all/any evaluation in your configuration and test a mixed pass/fail case. Native project code that directly invokes `TryExecuteEnter(Context)` or `TryExecuteExit(Context)` supplies the applicable actor and receives no immediate success value, so observe the side effect and test rejected/expired contexts. Do not invoke the manual path in addition to the overlap path unless repeated actions really are intended.

## UML and architecture

<ArchitectureDiagram data={architectureDiagram} blueprint={blueprintNodes} diagramId="uml-world-trigger-system" />
