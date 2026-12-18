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
