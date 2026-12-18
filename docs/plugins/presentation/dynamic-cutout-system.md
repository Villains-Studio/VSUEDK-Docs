---
title: Dynamic Cutout System
---

Animate a cutout value on an actor's materials without hard-coding material instance updates in every Blueprint. The material still determines what the value looks like.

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
