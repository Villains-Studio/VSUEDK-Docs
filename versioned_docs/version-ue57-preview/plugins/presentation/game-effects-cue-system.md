---
title: Game Effects Cue System
---

Bundle reusable presentation effects, such as a sound and an animation, into a cue that Blueprint gameplay or an animation notify can trigger. It does not replace the game logic that decides when to trigger a cue.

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
