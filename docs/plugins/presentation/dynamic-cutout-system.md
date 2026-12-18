---
title: Dynamic Cutout System
---

import ArchitectureDiagram from "@site/src/components/ArchitectureDiagram";
import DesignerTypes from "@site/src/components/DesignerTypes";
import GuideJumpLinks from "@site/src/components/GuideJumpLinks";
import architectureDiagram from "@site/src/data/uml/dynamic-cutout-system.json";
import BlueprintNodeCatalog from "@site/src/components/BlueprintNodeCatalog";
import blueprintNodes from "@site/src/data/blueprints/dynamic-cutout-system.json";

Animate a cutout value on an actor's materials without hard-coding material instance updates in every Blueprint. The material still determines what the value looks like.

<GuideJumpLinks designerTypes={architectureDiagram.designerTypes} />

<DesignerTypes data={architectureDiagram} blueprint={blueprintNodes} />

## Blueprint node reference

<BlueprintNodeCatalog data={blueprintNodes} architecture={architectureDiagram} guideSlug="dynamic-cutout-system" />

## Configure the material and actor

1. Enable the plugin. Create a material with a scalar parameter consumed by the material graph. For a dissolve, use it as the threshold of a mask in a masked material.
2. Apply the material to the actor's mesh. Add a Material Cutout Controller component and point its Cutout Parameter Info to the exact scalar. Match its association and index as well if your material uses layers.
3. Leave Auto Set Dynamic Materials enabled to discover the actor's mesh materials, or disable it and supply your own dynamic material instances with **Set Materials** or **Add Material**.
4. Set Default Cutout Amount to the initial value your graph expects. Use **Set Cutout Amount** to test endpoints before adding transitions.
5. Use **Start Transition** with a duration and explicit start/end amounts. Bind to the transition completion event for any follow-up, such as hiding or releasing the actor.

## Example: hologram reveal

In a hologram Blueprint, make 1 fully cut out and 0 fully visible in your material. Start at 1 and call **Start Transition** with 0.6 seconds, from 1 to 0. Trigger it a second time on another actor to check that the instances remain independent.

## Verify and troubleshoot

If the reported amount changes without a visible effect, check the parameter name and confirm the graph actually uses it. Test all mesh slots expected to fade, especially if the mesh and an attached mesh are separate actors. Use **Stop Transition**, **Pause Transition** or **Resume Transition** when gameplay interrupts a reveal; do not assume that hiding the actor also stops the transition.

## Material slots and transition behavior

The constructor expects a parameter named **CutoutAmount** in material **Layer Parameter** association at index **1**. For a plain global scalar named CutoutAmount, explicitly select Global Parameter association rather than just reusing the default name. Auto-setup runs on Begin Play and creates dynamic instances for material slots on mesh components owned by this actor. A later mesh swap, a newly attached actor, or external material replacement can require binding new instances via **Set Materials**. For manual binding, confirm the dynamic instances being updated are actually installed on the intended mesh slots.

**Set Cutout Amount** clamps the value to 0–1. The transition interpolates over component tick time; pause preserves the remaining interval, while stop clears the transition rather than undoing previously applied material values. For a deliberate reverse midway, read **Get Current Cutout Amount** and use that value as the new transition's start. Use a positive duration for animated tests and a direct set for an immediate result.

This is a material effect, not an actor visibility, collision or replication feature. If all clients must see a reveal, replicate the gameplay event or target state yourself and let each rendering client drive its own controller. In Unreal's material preview, manually set the scalar to both endpoints before debugging the Blueprint.

## Bundled material assets

Plugin content includes cutout material functions, layers and a layer blend. They are starting points, not required assets for the simple global-parameter example. Inspect parameter association and layer placement in the Material Editor before adopting them; the component only writes a value and cannot infer how your material is assembled.

## Class reference

### UMaterialCutoutController

Add this Actor Component to the actor whose **own mesh slots** should change. Use that actor's Blueprint defaults for material collection and parameter identity. At Begin Play the component copies Default Cutout Amount into runtime state and, if automatic collection is enabled, creates and installs a dynamic material instance for every eligible slot. It then writes the starting scalar to those instances. It does not recursively configure the materials of separate attached actors or notice every mesh/material replacement.

In manual mode the component keeps its initial scalar but does not touch the mesh until you add material instances explicitly. Bind them after the meshes exist: create and install your dynamic material instances, then use **Set Materials** or **Add Material**. Match the controlling material parameter and verify the result independently on each slot.

### FDynamicCutoutSystemModule

Unreal owns the module lifecycle. Enable the plugin to expose the component and the bundled material assets. There is no subsystem or separate configuration object to instantiate. The shipped plugin config contains redirects for older automatic-material property names. If a migrated Blueprint appears to ignore auto-setup, check **Auto Set Dynamic Materials** in its defaults and verify the material instance list after loading the actor.

## Component settings

- **Auto Set Dynamic Materials:** on by default. Switch it off if several rendering features share an existing dynamic material instance, or if you only want a subset of slots controlled.
- **Default Cutout Amount:** 0 by default. The usable range is 0–1, but which endpoint means fully visible is defined by your material graph.
- **Cutout Parameter Info:** scalar name `CutoutAmount`, association **Layer Parameter**, index **1** by default. A global scalar uses **Global Parameter** instead. A layer blend or a different index needs the corresponding association/index in Details. There is no global Project Settings panel for this plugin.
- **Bundled assets:** inspect the plugin material functions/layers in the Material Editor for their actual parameter identities. A custom unlit test material that maps a global scalar to opacity or emissive color is enough to confirm the component's behavior without relying on the bundled graphs.

## Blueprint API

### Material binding and amounts

- **Set Materials(Array of Dynamic Material Instances)** replaces the list and applies the current amount to each valid entry. It does not install those instances on the mesh for you.
- **Add Material(Dynamic Material Instance)** applies the current amount and adds the instance once. **Remove Material(Dynamic Material Instance)** writes amount 1 to that instance, then removes it. Pass a valid object to each node; the implementation directly uses the input.
- **Clear Materials** writes 1 to the valid tracked instances and empties the list. If 1 means fully hidden in your graph, the old instances remain visually hidden after removal. Restore or replace a material separately if that is not the intended behavior.
- **Set Cutout Amount(Value)** sets an absolute clamped amount; **Modify Cutout Amount(Delta)** adds a signed delta to current state and uses the same clamp. Neither returns a result. **Get Current Cutout Amount** returns the tracked scalar even when no material is bound; **Get Materials** returns the current list so you can distinguish that case.

### Transition control and completion

- **Start Transition(Duration Seconds, From, To)** starts/replaces the scheduled transition and emits **On Transition Started**. It does not synchronously write the start endpoint. For a known visible start on the same frame, set the amount explicitly before starting.
- **Pause Transition** preserves remaining time and emits **Paused** only if a transition is active. **Resume Transition** requires positive remaining time and emits **Resumed**; it does not restart at the original amount.
- **Stop Transition** clears the remaining interval and broadcasts **Stopped**, leaving the current material value. Natural completion also calls the stop path before emitting **Completed**. Use **Completed** for actions specific to a finished reveal, and don't count **Stopped** and **Completed** as two separate end-of-reveal events.
- For an instant change use **Set Cutout Amount** instead of passing zero duration. The controller applies scheduled endpoint updates on component tick and device/game conditions can shift that visual update by a frame.

## C++ scope and Blueprint example

The event delegates and configurable properties are available to native callers via `MaterialCutoutController.h`. The amount, binding and transition methods are **protected C++ methods** even though they are Blueprint nodes. Call from a native subclass with a public project-specific wrapper if you need to trigger them in C++; do not call those methods directly from arbitrary external actors. For the common Blueprint path:

1. Select the hologram actor's component. On activation read **Get Current Cutout Amount**, then pass it to **Start Transition** as From, To = 0, Duration = 0.6.
2. On deactivation, start again with From = current amount and To = 1. This avoids jumping back to the original endpoint on direction changes.
3. For a pooled preview actor, call **Stop Transition** during reset and set the intended baseline explicitly. Remove or clear tracked materials only if you mean to set them to 1 as described above.

Test no mesh, wrong scalar association, manual and automatic bindings, mid-transition reversal, and a material swap after Begin Play. Replicate your authoritative event or state separately if multiple clients should see the same fade.

## UML and architecture

<ArchitectureDiagram data={architectureDiagram} blueprint={blueprintNodes} diagramId="uml-dynamic-cutout-system" />
