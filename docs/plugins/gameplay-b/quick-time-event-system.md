---
title: Quick Time Event System
---

# Quick Time Event System

Run a short, per-local-player reaction challenge with a timeout, optional UI, and a result.

## Prerequisites

Enable `QuickTimeEventSystem`. Use a valid local player, its active controller, and an initialized input component. Create a `UQTEData` asset and choose your `UQTEObject` subclass. Assign a compatible widget class only when you need UI, and decide whether the QTE adds/removes it automatically.

## Set up and use

1. Put your challenge input and completion logic on the QTE object. The object can report started/finished events and finish through `FinishExecute(bSuccess)` when the challenge has resolved.
2. Request it from the correct `UQTESubsystem` using `SpawnQuickTimeEvent(Data, Payload, bAutoActivate)`. Validate the return before you assume the challenge exists.
3. If connecting result callbacks in the caller, start with auto-activation off and bind before calling `Activate`. The timer is configured during initialization in this baseline, so activate promptly rather than assuming deferred activation waits indefinitely.
4. Use payload only as project-owned context, and have multiplayer gameplay validate consequences independently of a local UI result.

## Example

Spawn a two-second **hold the hatch** challenge for a local player. Give the object sample input bindings, report success on the intended input, and handle timeout as its own path. Hide the prompt after either result.

## Connect a widget or payload to the lifecycle

A widget or payload that implements `IQTEHandler` can receive `OnQTEInit`, `OnQTEStart`, `OnQTEProcess`, and `OnQTEFinish`. Use that for the view rather than polling every frame from unrelated widgets. Starting another QTE through this subsystem deactivates the currently tracked object, so design callers either to wait or to intentionally interrupt the previous challenge.

## Verify and troubleshoot

Check success, timeout and deactivation, then repeat to detect leftover input or widgets. For missing input, verify player/controller selection, input component readiness, and your QTE's binding. Test local player ownership explicitly with multiple PIE clients.

## Input and object lifecycle

The subsystem is local-player scoped. Spawn after the relevant controller and input component are ready, and handle a null return rather than immediately accessing the QTE. Spawning a new event first deactivates the currently stored one; coordinate overlapping requests, particularly when replacing a running prompt would discard a player's attempt. With auto-activation off, bind UI or gameplay callbacks before calling `Activate`. The QTE object can notify a widget or payload that implements the QTE handler interface, in addition to exposing the start and finish delegates.

Test input success, timeout and replacement by a second request. Once the first prompt ends, verify that pressing its key no longer resolves it and that its widget is removed. In split-screen, use the actual interacting local player's subsystem and verify that ownership and prompts do not cross. A local QTE result is an input outcome, not authority to change shared gameplay; validate and apply shared consequences through your project's networking.
