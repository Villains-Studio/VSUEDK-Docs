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
