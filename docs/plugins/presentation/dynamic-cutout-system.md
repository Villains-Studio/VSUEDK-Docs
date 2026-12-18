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
