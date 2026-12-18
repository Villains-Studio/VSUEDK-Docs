---
title: Simple Flying System
---

import ArchitectureDiagram from "@site/src/components/ArchitectureDiagram";
import DesignerTypes from "@site/src/components/DesignerTypes";
import GuideJumpLinks from "@site/src/components/GuideJumpLinks";
import architectureDiagram from "@site/src/data/uml/simple-flying-system.json";
import BlueprintNodeCatalog from "@site/src/components/BlueprintNodeCatalog";
import blueprintNodes from "@site/src/data/blueprints/simple-flying-system.json";

# Simple Flying System

Use this content-only plugin to prototype pawn-driven flight and repulse volumes. The plugin does not include a pawn, controller, native runtime module, or demonstrated navigation/replication layer. The flight component assumes its host can consume movement input.

<GuideJumpLinks designerTypes={architectureDiagram.designerTypes} />

<DesignerTypes data={architectureDiagram} blueprint={blueprintNodes} />

## Blueprint node reference

<BlueprintNodeCatalog data={blueprintNodes} architecture={architectureDiagram} guideSlug="simple-flying-system" />

## Set up a minimal flying pawn

1. Enable the plugin, then enable **Show Plugin Content** in the Content Browser. Open `AC_SimpleFlyingComponent` and inspect its Class Defaults and its Move To and Stop Movement graphs in your engine version.
2. Create a test Pawn with a collision root and a movement component that supports movement input in three dimensions. Set it up for possession by the appropriate controller. Prove that ordinary movement input changes altitude before adding the flight component.
3. Attach `AC_SimpleFlyingComponent`. Start in an empty level with a marker above the pawn. Use the exposed Blueprint operation confirmed in your editor and wire the corresponding outcome to a short on-screen message.
4. Only after basic movement works, add blocking geometry to exercise avoidance. Put it on the response channel selected by the component. Add the repulse volume last so you can test it independently.

## Blueprint classes

### AC_SimpleFlyingComponent

The Actor Component asset contains the Blueprint logic for movement and avoidance. The asset includes references to Pawn movement input, sphere tracing, and movement-component stop logic. Attach it to the pawn that should move; do not attach it to the target marker or to a controller.

Start by inspecting `MoveTo`, `DirectMove` and `StopMovement` in the Blueprint editor. The asset also contains `SuccessMoveTo` and `FailMoveTo`; inspect whether the names appear as assignable signals or as internal dispatch before wiring your caller. Symbols alone do not establish which functions are externally callable, their pin signatures, or the exact conditions under which completion is delivered.

### BPI_FlyingRepulse

A Blueprint Interface for the repulse contract. The asset contains `AirRepulse` and `GetRepulseDir`. Inspect the interface definitions for the input/output types and the volume's graph for which actor receives the call. Creating an overlap event without implementing the expected interface on that actor is not sufficient. Test the receiver with a temporary log before combining it with movement and avoidance.

### BP_SimpleFlyingRepulseVolume

An Actor Blueprint placed in the level. It references the repulse interface and overlap generation. Use a single volume first, inspect its collision component's extent and responses, and verify that the test Pawn's collision root generates the expected overlap. If the overlap happens but movement is unchanged, inspect interface routing and the direction returned before changing the pawn's movement settings.

## Settings and first-use checks

The following names are present in the flight component asset. Open its Class Defaults and placed instance to see what your build actually exposes; serialized symbol inspection does not establish literal defaults, units or pin types.

- **MoveToAcceptanceRadius**: inspect how close the pawn needs to be before a move is considered complete. For the first test use a reachable point, then test inside and outside the configured tolerance.
- **AvoidanceTraceChannel**: match the obstacle's collision response to the selected trace channel.
- **AvoidanceRadiusMultiplier**: change only after verifying the collision geometry and trace channel; compare a narrow corridor with an open route.
- **AvoidanceAlpha** and **bNormalAvoidance**: inspect the avoidance graph before tuning. Test one variable at a time with the same pawn, obstacle and destination.
- **DrawDebugType**: inspect the debug drawing option when diagnosing trace results, then turn off continuous visual debugging in the real level.

## C++ integration

There is no native plugin module to add to a C++ dependency list. If the Pawn itself is C++, give it a suitable movement component, then attach and configure the flight asset in a derived Blueprint. Use a game-owned interface or component wrapper if native callers need a stable contract; avoid binding a native API to names discovered only in asset metadata.

## Illustrative example: survey-drone bay

Start at one marker and fly to a second marker at a different height. Check that the component reaches the correct altitude and reports its outcome once. Put a wall between the markers to test avoidance on the configured trace channel; then repeat with the wall ignoring that channel. Finally add one repulse volume and compare its overlap and motion in two otherwise identical runs.

If the pawn does not move, check possession and native pawn movement first. If movement works but no result appears, inspect active destination, actual distance and completion graph. If only repulse fails, log overlap and interface dispatch separately. The presence of avoidance logic does not establish full 3D pathfinding. Verify actual motion and ownership separately in multiplayer PIE before relying on it in a replicated game.

## UML and architecture

<ArchitectureDiagram data={architectureDiagram} blueprint={blueprintNodes} diagramId="uml-simple-flying-system" />
