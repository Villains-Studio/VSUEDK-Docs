---
title: Game Effects Cue System
---

import ArchitectureDiagram from "@site/src/components/ArchitectureDiagram";
import DesignerTypes from "@site/src/components/DesignerTypes";
import GuideJumpLinks from "@site/src/components/GuideJumpLinks";
import architectureDiagram from "@site/src/data/uml/game-effects-cue-system.json";
import BlueprintNodeCatalog from "@site/src/components/BlueprintNodeCatalog";
import blueprintNodes from "@site/src/data/blueprints/game-effects-cue-system.json";

Bundle reusable presentation effects, such as a sound and an animation, into a cue that Blueprint gameplay or an animation notify can trigger. It does not replace the game logic that decides when to trigger a cue.

<GuideJumpLinks designerTypes={architectureDiagram.designerTypes} />

<DesignerTypes data={architectureDiagram} blueprint={blueprintNodes} />

## Blueprint node reference

<BlueprintNodeCatalog data={blueprintNodes} architecture={architectureDiagram} guideSlug="game-effects-cue-system" />

## Build and invoke a cue

1. Enable the plugin and create a Game Effects Cue Data asset. Configure its instanced cue and add the effect entries in the order you want them to run. The available effect types include sound, montage, camera shake and hit stop.
2. Begin with a single sound. Add the other entries once you have confirmed the cue resolves in your test scene. Provide each entry with the assets and playback context it needs.
3. Use **Start Game Effects Cue** for a one-off cue. If you need to observe or control the instance, use **Create Game Effects Cue**, supply the instigator and any payload your effects expect, bind **On Cue Finished**, then call **Start Cue**.
4. To trigger from an animation, add the Game Effects Cue notify and assign the cue data. Choose either this trigger or the gameplay trigger for the same event, unless two plays are intentional.

## Example: checkpoint confirmation

Trigger a short chime when a player enters a practice checkpoint. Add a mild camera shake once the audio plays and use a temporary debug message on cue completion. Test explicitly which player sees the camera shake in a multiplayer project.

## Verify and troubleshoot

If the first effect plays but the next never starts, try each effect alone and investigate how the first signals completion. Check the effect list and start index if a step gets skipped. If the full cue plays twice, look for a gameplay call and an animation notify that both trigger it.

## Sequence, delays, and effect requirements

The cue starts at its configured effect index; each effect must advance the sequence. A custom effect can call **Finish Execute** to signal completion. Check the effect's input and output delays when placing a cue on an animation timeline. Built-in sound and montage effects normally signal after initiating playback, not after the underlying sound or montage finishes. To align a later cue step to playback completion, explicitly arrange a delay or use a custom effect whose completion follows the underlying callback.

| Effect | Before testing |
| --- | --- |
| Sound | Assign a sound. Choose 2D for a local interface cue, or check attachment/world playback and attenuation for a scene cue. |
| Play Montage | Pass the target Skeletal Mesh Component as the cue payload, and give it a running Anim Instance with the correct montage and slot. Without a usable mesh or Anim Instance, this step may not advance. |
| Camera Shake | Check the shake class and confirm the intended player sees the result, rather than assuming a dedicated server call reaches every camera. |
| Hit Stop | This changes **world** time dilation, not one character's animation speed. Test restoration, avoid overlapping effects that try to own that setting, and do not treat it as a purely local HUD animation. |

## Blueprint sequence check

For a two-step cue, bind **On Cue Finished** before **Start Cue** and add a distinct debug marker to each step during development. Verify start, normal completion and cancellation separately; stopping a cue can also trigger its finished notification. An animation notify can run wherever that animation evaluates, so choose where the presentation should play and avoid double-triggering it across a notify and replicated gameplay event. This plugin does not turn a cue call into a multicast.

## C++: create a cue with a montage context

Illustrative fragment. Here Checkpoint, CueAsset and CharacterMesh come from the calling gameplay code. The mesh payload goes to all effects in this cue, so any custom effect must agree on how to interpret it.

~~~cpp
#include "Factories/GameEffectsCueFactory.h"
#include "GameEffectsCue.h"

if (UGameEffectsCue* Cue = UGameEffectsCueFactory::CreateGameEffectsCue(
        Checkpoint, CueAsset, CharacterMesh))
{
    // Attach any completion listeners before starting.
    Cue->StartCue(/*bSkipIfPlaying=*/true);
}
~~~

This flag is about the specific cue instance, not a global duplicate-trigger filter. Repeated factory calls create separate instances; guard an event at its source if it must play only once.

## Class reference: assets and orchestration

- **UGameEffectsCueData** is the Primary Data Asset you reference from a game event or animation notify. Create it in the Content Browser, select its inline Game Effects Cue object, and author that object's **Effects** array. Keep an artist-authored cue asset reusable; don't put a runtime actor pointer or per-player state in it.
- **UGameEffectsCueFactory** is the Blueprint/C++ entry point. **Create Game Effects Cue(Instigator, Data, Payload)** returns a new initialized cue or null on invalid creation input. Use it when you must bind listeners before anything runs, then start the returned cue. **Start Game Effects Cue** creates and starts in one call. It can finish synchronously, so it is too late to bind a completion event after calling the convenience node when the steps have zero delay. The instigator supplies world context and owns the created object. Use a valid game-world actor, and ensure the data asset contains a useful instanced cue rather than leaving its object field empty.
- **UGameEffectsCue** controls the runtime sequence. Pass the desired zero-based effect position to **Start Cue At Index**, or use **Start Cue** for the selected start index (0 by default). Invalid positions enter the finish path. **Skip If Playing** defaults false and only applies to this instance. Avoid manually reusing a finished cue: the world subsystem no longer tracks it after completion. For repeated independent reactions, create a fresh runtime instance.
- **UGameEffectsSubsystem** is the engine-owned world subsystem. Cue initialization registers each live cue and binds its completion; the subsystem removes it when finished. Do not manually spawn the subsystem or replace its tracking delegate with unrelated code. The underlying world and actor must still be valid for delayed actions.
- **UGameEffectsCueNotify** is an animation notify, not a component. Place on the animation timeline and assign **Cue Data**. It passes the mesh's **owner** as instigator, but does **not** pass the mesh as payload. Use it for simple effects such as sound; use a different trigger that supplies a mesh for Play Montage. Avoid a cue that restarts the same notify-producing montage unless the game deliberately prevents recursion.
- **FGameEffectsCueSystemModule** loads the plugin for Unreal and owns its logging/module hookup. Enable it and declare the module dependency for native integration. It is not a game object to create.

## Class reference: effect types and settings

### UGameEffectBase

Derive from this base for custom cue steps, assign your effect subclass as an instanced entry, and implement **On Init** or **On Play** rather than constructing one manually in a Level Blueprint. The factory gives every step the same instigator, optional payload and owning cue. **Get Instigator**, **Get Payload** and **Get Related Cue** read that context. **In Delay** and **Out Delay** default to 0 seconds. A step with an input delay schedules play; **Finish Execute** uses the output delay before the finish hook and next step. For asynchronous Blueprint work, call **Finish Execute** from the completion callback and ensure failure paths call it or deliberately stop the cue.

Implement **On Pause**, **On Stop** and the cue-wide events only when a custom step must react to them. **On Tick** is available for active effects; do not make a per-frame effect solely to detect a timer callback. If you override **Next Effect**, take responsibility for continuing or ending the sequence; forgetting to advance is a common reason for a stalled cue.

### USoundFeedback

Assign **Sound** (not set by default). **Is 2D** and **Is UI Sound** default on. Set Volume Multiplier and Pitch Multiplier (1 each) and Start Time (0) as needed. Non-2D lets you choose to attach to the instigator's root or play at its location. Attenuation and Concurrency settings default unassigned; configure the authored sound or these overrides for expected spatial behavior. The step signals completion after scheduling sound playback. An invalid sound returns without signaling completion, so configure it before testing a multi-step cue.

### UCameraShakeFeedback

Assign a Camera Shake Class, choose Scale (default 1) and Play Space (default Camera Local), and set User Play Space Rot when using a custom play space. The native implementation addresses the first player's camera manager. Run a shake cue only where an appropriate local camera exists; do not depend on a null camera manager or assume every player's camera is selected. The cue proceeds after starting the shake, not after it has visually finished.

### UHitStopFeedback

Set **Time Dilation** explicitly in the effect entry. The effect saves the current world's dilation when played and restores it when this step finishes or is stopped. Set a meaningful **Out Delay** if you expect a held change; the default no-delay finish may revert it immediately. Since this touches world time dilation, avoid concurrent cues or other world systems racing to restore their own previous dilation. For an isolated pause, implement a more local effect rather than using this world-wide setting.

### UPlayMontage

Assign Montage To Play, give the target mesh a compatible Anim Instance and montage slot, and pass that mesh itself as the common cue payload. Play Rate defaults 1, Start Time 0, and Stop All Montages defaults true; turn that off when existing slots should remain untouched. This class requests montage playback and then signals completion. It does not await the animation's end, and an incompatible payload or missing Anim Instance can stall the sequence.

## Blueprint cue control and troubleshooting

- **Pause Cue** marks the cue non-playing and pauses the current effect. The implementation of **Resume Cue** goes to the **next effect**, not back into interrupted playback. Use your own project control if you require exact resume on a sound or montage.
- **Stop Cue** stops the current effect, notifies the other steps and finishes the cue, which also fires **On Cue Finished**. **On Cue Stopped** and **On Cue Finished** are not the same reason for cleanup. If rewards or other gameplay should occur only after a normal outcome, track that explicitly outside presentation delegates.
- **Next Effect** or **Previous Effect** moves the index of a playing cue and can finish when it runs out of entries. Do not use manual navigation while another active step still has its own pending callback unless you coordinate the cancellation path.
- There is no separate project settings panel: settings live on the cue asset, its entries, or the notify. Test a zero-delay cue, one with an output delay, one with invalid input and one cancelled in flight, then test actual audio and camera behavior on the intended local client.

## UML and architecture

<ArchitectureDiagram data={architectureDiagram} blueprint={blueprintNodes} diagramId="uml-game-effects-cue-system" />
