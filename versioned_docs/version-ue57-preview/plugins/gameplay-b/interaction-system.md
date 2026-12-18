---
title: Interaction System
---

# Interaction System

Detect a usable world actor, show context for the local player, and request a gameplay interaction.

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
