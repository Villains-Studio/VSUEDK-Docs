---
title: Audio Environment System
---

Use Audio Environment System to blend named audio parameters as a listener moves through level volumes. It calculates environmental state; your audio backend decides what each parameter changes.

## Set up an environment

1. Enable the plugin and create an Audio Environment Preset data asset.
2. Give the preset an Environment Name and add the parameter names and float values your audio backend expects. Use the same names across presets that should transition into each other.
3. Place an Audio Environment Volume in the map. Resize its box, assign the preset and set its Blend Distance and blend mode. Use Priority when volumes overlap, and only introduce layers once a single room transition works.
4. From your world or player setup, call **Register Player Listener** on the Audio Environment Subsystem with the local Player Controller. Keep the returned ID for **Get Listener State** and **Unregister Listener**.
5. Read the resulting Blended Parameters or register a backend object to receive listener state changes. Map only the keys your own audio implementation understands.

## Example: garage reverb

Create a Garage preset with GarageWetness set to 1 and a neighboring Dry preset with it set to 0. Put the volumes side by side and connect GarageWetness to your project's reverb control. Walk across the boundary slowly, then stand where the volumes overlap.

## Verify and troubleshoot

Read the blended value and active volumes as you cross the boundary. Enable the subsystem's debug visualization or call **Force Evaluate** when testing. If state changes but the sound does not, check the backend mapping first. If state does not change, check the registered controller, volume bounds and assigned preset. A high-priority volume or an override layer can mask an expected transition.
