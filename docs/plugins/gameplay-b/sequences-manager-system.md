---
title: Sequences Manager System
---

# Sequences Manager System

Play a Level Sequence through a shared subsystem and configure how local players can skip it.

## Prerequisites

Enable `SequencesManagerSystem` and have a Level Sequence asset with valid bindings. Create `USequencesManagerData` if you need project-specific skip keys, hold time, or a skip indicator, then assign it in the module's settings data property.

## Set up and use

1. For a minimal test, author a sequence that animates one visible actor or camera in a known level.
2. Prepare `FMovieSceneSequencePlaybackSettings` and call `USequencesHandlerUtility::PlaySequence(Sequence, Settings, OutSequenceActor)` at the intended point in the level. Handle a false return and check the returned actor before using it.
3. Configure **Keyboard Skip Key**, **Gamepad Skip Key**, and **Skip Key Hold Time**. Assign a widget if you enable the skip indicator.
4. Keep the sequence's own bindings and your game's post-sequence state explicit. If skipping the clip must advance gameplay, verify your own gameplay handoff for both skip and completion.

## Example

Play a short gallery-opening shot from a level event. Run it fully once; repeat and hold the configured skip key. In both paths, verify your project restores control and ends in the same intended gameplay state.

## Test the presentation and gameplay handoff separately

Start with an in-level sequence that has no dependency on streaming or dynamically created actors. Observe the flag returned by `PlaySequence` and then observe the actual playback, because admitting a request does not verify its bindings. When adding a skip overlay, test both a short tap and a full hold with keyboard and gamepad.

## Verify and troubleshoot

If the sequence does not start, check asset/world availability and the boolean return. If only skipping fails, check player input focus, hold duration and configured keys. For sequence visuals that differ per client, verify replication or local triggering in your project's own flow.
