---
title: Quick Time Event System
---

import ArchitectureDiagram from "@site/src/components/ArchitectureDiagram";
import DesignerTypes from "@site/src/components/DesignerTypes";
import GuideJumpLinks from "@site/src/components/GuideJumpLinks";
import architectureDiagram from "@site/src/data/uml/quick-time-event-system.json";
import BlueprintNodeCatalog from "@site/src/components/BlueprintNodeCatalog";
import blueprintNodes from "@site/src/data/blueprints/quick-time-event-system.json";

# Quick Time Event System

Run a short, per-local-player reaction challenge with a timeout, optional UI, and a result.

<GuideJumpLinks designerTypes={architectureDiagram.designerTypes} />

<DesignerTypes data={architectureDiagram} blueprint={blueprintNodes} />

## Blueprint node reference

<BlueprintNodeCatalog data={blueprintNodes} architecture={architectureDiagram} guideSlug="quick-time-event-system" />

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

## Class map and authored inputs

- **`UQTEData`** is the authored definition; choose the corresponding QTE object/widget settings and test timing in the project where the actual input mappings are present.
- **`UQTESubsystem`** is scoped to the local player. It gets that player's controller/input component when asked to spawn an event; never use the wrong local player in split-screen.
- **`UQTEObject`** owns runtime activation, tick, timer, bound input and finish state. Extend it for a new input rule, then select that class in the definition and validate initialization, success, timeout and cleanup. The manager stores the active instance rather than actors owning parallel QTE objects.
- **`UQTEHandler` / `IQTEHandler`** define init/start/process/finish callbacks used by compatible widgets or payloads. Treat callbacks as result/presentation events rather than initiating another event unconditionally inside them. **`UQTERequestUser` / `IQTERequestUser`** provide the request-side extension contract; use it in project code that needs that integration, not as the object that owns input or the timeout.
- **`UQTEFactory`** constructs configured instances and wiring and **`UQTEUtility`** is the helper-facing API. **`FQuickTimeEventSystemModule`** owns module startup. Author the concrete QTE data and game input mapping instead of looking for a single gameplay-wide settings panel.

## Blueprint and native sequence

Spawn one event for the pawn's actual local player with the QTE data and optional payload. To attach external bindings first, spawn with auto-activation off, validate the returned object, bind its started/finished events and explicitly activate. In C++ the subsystem entry is `SpawnQuickTimeEvent(QTEData, Payload, bAutoActivate)`, which can return null when player/creation setup is unavailable. Send the resulting outcome to your project code, then verify no lingering input bindings by starting a second event with a different required key.

## UML and architecture

<ArchitectureDiagram data={architectureDiagram} blueprint={blueprintNodes} diagramId="uml-quick-time-event-system" />
