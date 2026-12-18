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

## How weighting actually works

- The box has no gameplay collision. It registers at Begin Play and unregisters at End Play; moving through a trigger event is not necessary.
- Weight rises **inside** the box, from the surface toward full weight at the configured Blend Distance. A wall gap is not a transition area. Give adjacent zones an intentional overlap and make sure the box is deep enough to reach full weight.
- A single active volume's parameters can be normalized to full contribution even in its blend band. For a controllable dry-to-wet crossfade, keep a second baseline volume active over the transition; outside all volumes, apply an explicit fallback in your backend.
- Under **Additive**, positive contributions are combined and normalized, grouped by layer. This is not a raw sum of parameter values. **Override** considers only the highest-priority active group and can jump at boundaries. Check tied priorities rather than assuming a winner.
- The built-in Player Listener tracks the possessed pawn's location; it falls back to the controller viewpoint when no pawn is possessed. For camera-based mixing while possessed, supply your own native listener rather than expecting the stock adapter to follow the camera.

## Evaluation and backend lifecycle

By default **Evaluation Interval** is 0.1 seconds, **Max Volumes Per Listener** is 16 and **Change Notification Threshold** is 0.001. Keep the cap in mind in dense maps. Change callbacks are useful for pushing new parameters, while the listener tick callback lets your backend consume every evaluation. Registering a backend initializes it, and unregistering shuts it down. Keep a strong reference to your backend in the object that owns its lifetime.

Run listener setup on the client where the mix is heard. The subsystem evaluates local world state; it does not distribute those computed values over the network. Test overlap transitions in both directions and test the no-volume state. If active weights look right but the mix jumps, inspect backend smoothing and the handling of missing keys separately.

## C++: read a player's mix

Illustrative fragment. Keep ListenerId in your controller or audio manager, register after the controller exists, and unregister during teardown. Add the AudioEnvironmentSystem module dependency to the module using these headers.

~~~cpp
#include "AudioEnvironmentSubsystem.h"

// In the client's setup, where World and PlayerController are valid:
auto* AudioEnv = World->GetSubsystem<UAudioEnvironmentSubsystem>();
if (AudioEnv)
{
    ListenerId = AudioEnv->RegisterPlayerListener(PlayerController);
}

// In the consumer, while AudioEnv is still valid:
FAudioEnvironmentListenerState Mix;
if (AudioEnv && AudioEnv->GetListenerState(ListenerId, Mix))
{
    const float Wetness =
        Mix.BlendedParameters.Values.FindRef(FName(TEXT("GarageWetness")));
    // Pass Wetness to your project's audio adapter.
}
~~~

The plugin contains sample content, but this recipe requires only the public subsystem, volume and preset. Inspect bundled Blueprint graph behavior in Unreal before using it as production wiring.
