---
title: Audio Environment System
---

import ArchitectureDiagram from "@site/src/components/ArchitectureDiagram";
import DesignerTypes from "@site/src/components/DesignerTypes";
import GuideJumpLinks from "@site/src/components/GuideJumpLinks";
import architectureDiagram from "@site/src/data/uml/audio-environment-system.json";
import BlueprintNodeCatalog from "@site/src/components/BlueprintNodeCatalog";
import blueprintNodes from "@site/src/data/blueprints/audio-environment-system.json";

Use Audio Environment System to blend named audio parameters as a listener moves through level volumes. It calculates environmental state; your audio backend decides what each parameter changes.

<GuideJumpLinks designerTypes={architectureDiagram.designerTypes} />

<DesignerTypes data={architectureDiagram} blueprint={blueprintNodes} />

## Blueprint node reference

<BlueprintNodeCatalog data={blueprintNodes} architecture={architectureDiagram} guideSlug="audio-environment-system" />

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

## Class reference: how the pieces connect

### Place, author, and configure

- **AAudioEnvironmentVolume — placed actor.** Add to a game map, set its Box Component extent, then assign a preset. Leave Enabled on and choose the mode for this instance. `EvaluateWeightAtLocation(WorldLocation)` returns a weight independent of other volumes: disabled actors and points outside the influence return 0. `GetParameters()` reads the assigned preset; an unassigned volume does not provide named values. `GetBoxComponent()`, `GetPriority()` and `IsEnabled()` are useful for inspector Blueprints. Let Begin Play/End Play handle registration.
- **UAudioEnvironmentPreset — authored data.** Create the asset through the Content Browser; set an optional readable Environment Name, optional Layer Tag and the Parameters map, then assign it to one or more volumes. Its three getter nodes read those values without registering anything. Editor validation warns about a missing readable name or empty map. A volume without its own layer adopts the preset layer; after changing presets in the Details panel, check the volume's resulting layer.
- **UAudioEnvironmentSettings — project defaults.** Find it under the Audio category of Project Settings. These values belong to the game config, not an individual level. Access the settings default object in C++ when you need to inspect configuration.

### Listen and apply

- **UAudioEnvironmentSubsystem — world owner.** Get it from the correct game/PIE world, not an idle editor world. Keep one listener registration per purpose. It owns the standard player listener wrappers, creates the evaluator and holds weak references to custom listeners, backends and volumes. Unregister external objects before dropping your last reference.
- **UAudioEnvironmentPlayerListener — native player adapter.** Do not create it in Blueprint. Call `RegisterPlayerListener(Controller)`; the subsystem constructs and owns the adapter. It asks for the current pawn each evaluation, so possession can change without recreating the wrapper. An invalid controller stops providing a usable listener.
- **UAudioEnvironmentBackend / IAudioEnvironmentBackend — backend contract.** The reflected interface identifies backed objects; native code implements the callback contract. Apply changed values in the change callback and optionally consume every evaluated frame in the tick callback. Initialize/Shutdown are registration hooks, not actor events. The subsystem validates a native interface cast, so a plain Blueprint-only interface implementation is not a substitute for the base below.
- **UAudioEnvironmentBackendObject — Blueprint-compatible adapter.** Make an Object Blueprint derived from this class, construct it with an owning object that supplies a world, keep the reference and register it. Implement Initialize/Shutdown as needed and handle **On Listener Environment Changed** or **On Listener Environment Tick**. Start by printing an ID and one named float, then connect it to your own reverb, submix or middleware parameter. An object constructed without a usable outer has no world for backend work.
- **UAudioEnvironmentListener / IAudioEnvironmentListener — native position input.** For a moving camera or spectator independent from the pawn, implement the interface on a native UObject and return its location and activity state. Register that object, keep it alive, then read/unregister using the GUID returned by the subsystem, not an application name or an assumed listener ID. A Blueprint-only implementation cannot satisfy the native cast in this revision.

### Blend and evaluate

- **UAudioEnvironmentBlender — stateless tools.** **Blend** takes weighted volumes and a priority mode; **Additive Blend** and **Override Blend** select the behavior directly. Empty effective input produces empty parameters. **Smoothstep** and **Apply Blend Mode** remap supplied depth. The generic Curve mode has no curve asset input and falls back to smoothstep; to preview a volume-specific custom curve, use the volume's **Evaluate Weight At Location** node.
- **UAudioEnvironmentEvaluator — native evaluation helper.** Owned by the subsystem during normal use. It gathers candidates for a supplied listener location, caps the candidates, evaluates positive weights and returns a state. State comparison is threshold-based. An isolated native test can provide a listener ID, world location, test volumes, volume cap, priority mode and timestamp; do not make a second evaluator your live game's independent listener registry.
- **IAudioEnvironmentShape — native geometry contract.** It supplies containment, normalized depth, nearest surface and bounds. If subclassing the volume for a custom shape in C++, keep those four answers consistent and test the bounds-based evaluator against it. An unrelated actor implementing the interface is not automatically discoverable: the registration API takes an Audio Environment Volume.
- **FAudioEnvironmentSystemModule — engine-owned module.** Enable the plugin (and add the module dependency if you include its headers). It is not a listener or backend and should never be spawned.
- **Implementation types:** `FListenerEntry` keeps a registered ID, the latest state and a weak lifetime sentinel; `FCandidate` is temporary evaluator data; `FWeightedParamEntry` and `FLayerAccumulator` are blender bookkeeping. They are not objects to construct in gameplay.

## Settings and defaults

**Volume Details:** Enabled starts on, Priority is 0, Blend Distance is 300 Unreal units, Blend Mode is Smoothstep, Preset and optional Blend Curve are unassigned, and Layer Tag starts empty unless inherited. A curve uses normalized depth and the resulting weight is constrained to 0–1. Missing curve means smoothstep. Use Linear for directly proportional depth and Smoothstep for a gentler entry/exit.

**Project Settings → Audio → Audio Environment System:** Evaluation Interval 0.1 seconds, Max Volumes Per Listener 16, Change Notification Threshold 0.001, Default Priority Mode Additive. **Default Blend Mode** is declared as Smoothstep, but this revision's volume weight calculation reads the volume's own setting; change Blend Mode per volume if you need a visible result. Debug Visualization is off, Debug Draw Duration is 0, active color is green, inactive color orange and listener color yellow. `AudioEnv.DebugDraw 1` draws without changing saved settings; `AudioEnv.Verbose 1` logs evaluations and is noisy. Set both back to 0 after diagnosis.

## Blueprint API: start, inspect, clean up

1. **Register Player Listener** takes the local controller and returns a GUID. A null controller returns an invalid GUID. Keep that value; do not register again on Tick.
2. **Force Evaluate** refreshes eligible listeners now. **Get Listener State** takes a known GUID and returns a success flag plus a state; confirm an evaluation happened before consuming a fresh registration. **Get Primary Listener State** reads the first entry and is not a split-screen player selector. **Get Active Volumes For Listener** returns weighted entries for inspecting overlaps.
3. **On Environment State Changed** provides old/new state and **On Environment Tick** provides the current state. Bind to changes for parameter updates, and ticks for debug sampling. **Set Debug Visualization Enabled** changes the runtime setting for that subsystem.
4. **Register Backend** takes a native-compatible backend object and returns false for invalid or incompatible objects. **Unregister Backend** runs the shutdown callback. **Unregister Listener** takes the stored GUID. Use volume registration nodes only when intentionally managing an exceptional lifetime; the placed actor handles its own.
5. For a test with no audio, print **Get Registered Volume Count**, **Get Registered Listener Count**, then the Wetness key and active-volume order while crossing two overlapping boxes. A registered volume count is not the count of volumes influencing this listener.

## C++ data contract

- `FAudioEnvironmentParameters` holds the named float map. `GetParameter(Name, Fallback)` makes missing-key behavior deliberate; the struct also provides setters, checks, merging and interpolation helpers for native consumers.
- `FAudioEnvironmentVolumeWeight` carries a volume reference, weight, priority and layer. Treat it as a diagnostic snapshot. `FAudioEnvironmentListenerState` carries the registered ID, location, blended map, active weights and evaluation timestamp; an unevaluated timestamp starts at -1.
- `EAudioEnvironmentBlendMode` controls depth-to-weight shape. `EAudioEnvironmentPriorityMode` controls how already active weights are combined. Changing one does not change the other.

## UML and architecture

<ArchitectureDiagram data={architectureDiagram} blueprint={blueprintNodes} diagramId="uml-audio-environment-system" />
