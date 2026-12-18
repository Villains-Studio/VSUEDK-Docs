---
title: Sequences Manager System
---

import ArchitectureDiagram from "@site/src/components/ArchitectureDiagram";
import DesignerTypes from "@site/src/components/DesignerTypes";
import GuideJumpLinks from "@site/src/components/GuideJumpLinks";
import architectureDiagram from "@site/src/data/uml/sequences-manager-system.json";
import BlueprintNodeCatalog from "@site/src/components/BlueprintNodeCatalog";
import blueprintNodes from "@site/src/data/blueprints/sequences-manager-system.json";

# Sequences Manager System

Play a Level Sequence through a shared subsystem and configure how local players can skip it.

<GuideJumpLinks designerTypes={architectureDiagram.designerTypes} />

<DesignerTypes data={architectureDiagram} blueprint={blueprintNodes} />

## Blueprint node reference

<BlueprintNodeCatalog data={blueprintNodes} architecture={architectureDiagram} guideSlug="sequences-manager-system" />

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

## Playback and skipping

The handler creates an Unreal sequence player/actor through `PlaySequence`. Check the boolean and returned actor before adding project logic that depends on successful playback. Skip uses timed key presses, with separate keyboard and gamepad keys and a configurable hold time (clamped to a positive minimum). Treat a tap and a full hold as separate inputs. UI can represent the hold without becoming the authority on whether playback actually ended.

Test normal completion, a short hold released early, and a full hold. Verify any shared project transition occurs exactly once across completion and skip paths, and that your HUD and input are restored. In multiplayer, local playback/skip feedback alone does not establish a party voting or server skip rule; implement such coordination in the game layer.

## Configuration and classes

**`USequencesManagerSettings`** points the plugin at **`USequencesManagerData`**, the authored settings asset. Configure keyboard and gamepad skip keys, hold time and the prompt/widget there rather than individually modifying sequence assets for a global skip behavior. Hold time is clamped to at least 0.01 seconds. **`USequencesHandlerSubsystem`** is a game-instance subsystem and tickable object; it owns the current player reference and polls supported input while playback is active. **`USequencesHandlerUtility`** is the forwarding helper; **`FSequencesManagerSystemModule`** registers integration, not a sequence cue.

## Blueprint and native playback

Provide a valid Level Sequence and explicit Movie Scene playback settings to the plugin's sequence handler. Verify successful return before reading or storing the output Level Sequence Actor. In C++, `PlaySequence(Sequence, PlaybackSettings, OutSequenceActor)` returns a boolean. Keep any gameplay transition that consumes the sequence state idempotent and distinguish a successful hold-based **On Sequence Skipped** from a normal stop. Example: after a briefing sequence, restore movement the same way after normal finish or full skip, while releasing the skip key early leaves playback active. If the skip widget is missing, verify your configured data and controller context before altering key timing.

## UML and architecture

<ArchitectureDiagram data={architectureDiagram} blueprint={blueprintNodes} diagramId="uml-sequences-manager-system" />
