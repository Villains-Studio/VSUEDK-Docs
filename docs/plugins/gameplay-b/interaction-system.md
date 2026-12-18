---
title: Interaction System
---

import ArchitectureDiagram from "@site/src/components/ArchitectureDiagram";
import DesignerTypes from "@site/src/components/DesignerTypes";
import GuideJumpLinks from "@site/src/components/GuideJumpLinks";
import architectureDiagram from "@site/src/data/uml/interaction-system.json";
import BlueprintNodeCatalog from "@site/src/components/BlueprintNodeCatalog";
import blueprintNodes from "@site/src/data/blueprints/interaction-system.json";

# Interaction System

Detect a usable world actor, show context for the local player, and request a gameplay interaction.

<GuideJumpLinks designerTypes={architectureDiagram.designerTypes} />

<DesignerTypes data={architectureDiagram} blueprint={blueprintNodes} />

## Blueprint node reference

<BlueprintNodeCatalog data={blueprintNodes} architecture={architectureDiagram} guideSlug="interaction-system" />

## Prerequisites

Enable `InteractionSystem`. Add `UInteractableDetectorComponent` to your pawn and give it a detector behavior. Put an `IInteractable` implementation on a target actor (or use the provided base actor). Plan collision so the detector's line or sphere can actually reach the actor.

## Set up and use

1. Choose a `ULineDetectionBehaviour` when pointing matters or `USphereDetectionBehaviour` for a nearby-target experience. Configure distance and collision in the instanced behavior.
2. Bind `OnInteractableDetected` and `OnInteractableLost` to show and clear a prompt. Enable **Only Locally Controlled** on a pawn where remote copies should not run the detector.
3. Bind your input to `RequestInteraction`. Do gameplay work in the interactable's `Interact(Caller)`; let `CanBeInteracted` describe whether that target is currently usable.
4. In multiplayer validate game-specific range, state, and permission on the authority. Detection and a client-side prompt are not security checks.

## Example

Use a line detector to focus a museum terminal. The detector shows **Inspect** only while it has a valid target. The target rejects use until a project-owned condition is met, then performs one visible state change.

## Choose and debug the detector behavior

The line detector can use the camera and exposes maximum distance and trace channel. The sphere detector also exposes a sphere radius and an angle setting; tune those alongside distance rather than using overlapping actors as the only criterion. Both expose a debug option. Start with one target on the configured trace channel, then add a second and verify how the prompt switches.

## Verify and troubleshoot

Test aiming at the target, breaking line of sight, leaving range, and trying a locked target. If detection is missing, verify collision channels and configured behavior. If the prompt works but interaction does not, check the actor implements the interface and the authoritative game state allows the operation.

## What a successful request means

At Begin Play the detector initializes its configured behavior. During local detection, changing from target A to target B unhighlights A, highlights B, and emits `OnInteractableDetected` for B; losing the last target unhighlights it and emits `OnInteractableLost`. Do not wait for a Lost event to replace a prompt when the target switches directly. If Only Locally Controlled is selected, the owner must resolve to a locally controlled pawn for its detection tick.

In Blueprint, put the detector on the possessed pawn and wire **Input Action → Request Interaction**. Bind detection events separately for presentation. Check the return value only as a check that a target request was dispatched: it is not acceptance of an authoritative gameplay action. The component is replicated by default and the server request invokes `Interact` on the supplied actor with the component owner as caller; the server implementation does not redo the detector trace. Filter valid characters, ownership, range/line of sight, availability and project-specific permissions at the authoritative target or in your server gameplay wrapper before mutating anything. Never award loot or unlock an object based only on a client prompt or the request's boolean.

On a dedicated server, check with two real client pawns: only the player aiming at a terminal should see its local highlight, an authorized action should affect the shared terminal exactly once, and a request rejected by the target should not mutate replicated state. Test an immediate target switch as well as a target disappearing from range.

## Classes and local settings

**`UInteractableDetectorComponent`** is the pawn-side component; select Detection Behaviour and local-only mode in component defaults. **`UInteractableDetectorBehaviourBase`** defines how a detector produces a candidate interface. **`ULineDetectionBehaviour`** is the forward trace option; configure camera use, max distance and trace channel on the instanced behavior. **`USphereDetectionBehaviour`** is the nearby spatial search option; adjust sphere radius and angular filtering there and test behind/alongside as distinct cases. Turn on their debug options only to diagnose gameplay detection.

**`UInteractable` / `IInteractable`** define interactability, use and highlight/unhighlight on target actors. **`AInteractableBase`** is the provided target implementation to subclass when it suits the project; modify shared state in authoritative `Interact` handling, not in highlight. **`FInteractionSystemModule`** is module plumbing; the baseline also contains **`FActivableSystemModule`** with no designer-facing interaction workflow. Configure these behaviors on the pawn and targets, not a central settings panel.

## Native entry points and test input

`TryGetInteractable(OutInterface)` and `TryGetInteractableActor(OutActor)` return a boolean and populate a matching output when detection succeeds; don't use the output after a false result. `RequestInteraction()` attempts dispatch for the detected target and returns whether the request was made, not the server's acceptance. If your game needs acknowledged UI, replicate the authoritative state or send an explicit project response. Blueprint wiring should bind detection callbacks separately from input: when two interactive actors are within range, press the use action during a focus change and verify the right target and caller are handled server-side.

## UML and architecture

<ArchitectureDiagram data={architectureDiagram} blueprint={blueprintNodes} diagramId="uml-interaction-system" />
