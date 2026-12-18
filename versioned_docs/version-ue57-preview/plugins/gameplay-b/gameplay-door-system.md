---
title: Gameplay Door System
---

import ArchitectureDiagram from "@site/src/components/ArchitectureDiagram";
import DesignerTypes from "@site/src/components/DesignerTypes";
import GuideJumpLinks from "@site/src/components/GuideJumpLinks";
import architectureDiagram from "@site/src/data/uml/gameplay-door-system.json";
import BlueprintNodeCatalog from "@site/src/components/BlueprintNodeCatalog";
import blueprintNodes from "@site/src/data/blueprints/gameplay-door-system.json";

# Gameplay Door System

Use an animated or transform-driven virtual door and respond to its state transitions.

<GuideJumpLinks designerTypes={architectureDiagram.designerTypes} />

<DesignerTypes data={architectureDiagram} blueprint={blueprintNodes} />

## Blueprint node reference

<BlueprintNodeCatalog data={blueprintNodes} architecture={architectureDiagram} guideSlug="gameplay-door-system" />

## Prerequisites

Enable `GameplayDoorSystem`. Pick `AAnimatedDoor` if you have compatible skeletal animation assets, or `AInterpolatedDoor` if the intended motion is defined by a relative transform. The gameplay door base provides the state, lock, and transition events.

## Set up and use

1. Place an appropriate door actor and set the door mesh. For an animated door, assign distinct open/close animations and their play rates.
2. For an interpolated door, set **Relative Open Transform** and **Relative Close Transform** relative to the door components, then tune the corresponding speeds. Use the double-door configuration only when pairing a secondary mesh and its transforms.
3. Connect your project's interaction to `ToggleDoor`, or call `OpenDoor` and `CloseDoor` explicitly. Use `SetLocked` independently of the motion; choose whether reversing mid-transition is allowed.
4. Bind opening/closing finish or door state change events to gameplay/UI feedback, not arbitrary delays. Decide separately how your interaction coordinates authoritative gameplay in multiplayer.

## Example

Place an interpolated museum gate with two relative poses and bind **Opening Finished** to switch on an indicator. Test locked mode, then deliberately trigger a reversal while closing with the setting enabled and disabled.

## Motion and state are separate

Use the immediate open/close operations when you want to initialize a test fixture or restore a known state without playing a transition. A door can be locked while already open; decide whether that is valid for your game. When swapping to an animated door, test compatible skeletons and play rates independently from the state machine.

## Verify and troubleshoot

Look at state and geometry independently: a changing state with a static mesh suggests missing animation or transforms. Test closed/open collision using your project's collision channels; optional blocking box collision is a separate setting. In multiplayer compare host and client state and presentation, not just the switch on the invoking client.

## Animation and authoritative state

The base replicates its state and locked flag and exposes start/finish and state-change notifications. Drive an authoritative change from the server, not from an arbitrary client-side interactable; use your game interaction layer to check access. Treat Opening/Closing as in-progress states when feeding audio, collision, or prompts. For setup/recovery, immediate calls place the door directly in its target state rather than playing a normal transition.

For an animated door, check both assets and intended rates: duration is derived from animation length and the absolute play rate. Do not leave a zero rate when you expect motion. For an interpolated door, set the closed and open transforms on the intended mesh, configure the second mesh only if needed, and test the final relative transform in both directions. The normal transition waits for the longer of the active panels. Validate joins during motion and joins after completion separately with a remote client; replicated state and perfect visual synchronization are different checks.

## Classes and where to configure them

- **`AGameplayDoorBase`** defines state, lock, open/close lifecycle and Blueprint hooks. Place a concrete actor subclass, not a base-only actor when you need motion. Set initial door and lock values on that actor and verify the state after Begin Play.
- **`AAnimatedDoor`** provides opening/closing animation assets and play rates on the door actor. Assign the appropriate skeleton/mesh and both animations, then verify open/close timing and immediate poses.
- **`AInterpolatedDoor`** moves meshes between authored relative transforms. Configure the primary panel first, then a secondary panel if used; read the actual final transforms after testing from both initial states. Interpolation depends on its configured speeds; zero cannot produce the regular animated travel.
- **`FGameplayDoorSystemModule`** is module startup/shutdown, not a door configuration object. The controls are per actor; there is no dedicated designer settings panel in the runtime module.

## Blueprint and C++ flow

Use **Set Locked** through your authoritative access logic. Connect an authorized interaction to **Toggle Door** or use explicit **Open Door/Close Door** for scripted sequences. Query **Can Open/Can Close** first if you need input feedback; these are synchronous state predicates, and an action call itself returns no completion promise. Use the appropriate finish event or **On Door State Changed** for the authoritative follow-up rather than guessing duration. **Open Immediately/Close Immediately** is appropriate for initializing a restored world state, not for playing a cosmetic transition.

In C++, call the same `AGameplayDoorBase` API from your authority-controlled actor. For example, after a security flag changes, call `SetLocked(false)`, then `OpenDoor()` only if `CanOpen()`. Keep a local animation or sound observer distinct from the authoritative change. Regression test that a locked second user cannot change state, a first authorized transition reaches the final expected pose, and a late joiner observes the correct state.

## UML and architecture

<ArchitectureDiagram data={architectureDiagram} blueprint={blueprintNodes} diagramId="uml-gameplay-door-system" />
