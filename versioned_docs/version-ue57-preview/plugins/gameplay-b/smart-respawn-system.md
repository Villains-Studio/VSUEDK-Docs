---
title: Smart Respawn System
---

import ArchitectureDiagram from "@site/src/components/ArchitectureDiagram";
import DesignerTypes from "@site/src/components/DesignerTypes";
import GuideJumpLinks from "@site/src/components/GuideJumpLinks";
import architectureDiagram from "@site/src/data/uml/smart-respawn-system.json";
import BlueprintNodeCatalog from "@site/src/components/BlueprintNodeCatalog";
import blueprintNodes from "@site/src/data/blueprints/smart-respawn-system.json";

# Smart Respawn System

Register per-player checkpoint snapshots and select an appropriate one when respawning.

<GuideJumpLinks designerTypes={architectureDiagram.designerTypes} />

<DesignerTypes data={architectureDiagram} blueprint={blueprintNodes} />

## Blueprint node reference

<BlueprintNodeCatalog data={blueprintNodes} architecture={architectureDiagram} guideSlug="smart-respawn-system" />

## Prerequisites

Enable `SmartRespawnSystem`. Prepare your player's `APlayerState` and controller at the correct point in your authoritative game flow. Add a `USmartRespawn` scene component to a checkpoint actor. Give each checkpoint a defined gameplay tag and position its component at a safe spawn transform.

## Set up and use

1. Adjust **Priority** if your chosen selector uses it. Smart Respawn settings select the default selector and behavior; the baseline default selector is most recent.
2. When a player activates the checkpoint, pass that player's state to `RegisterRespawn`. Use the override flag deliberately when revisiting a tag should replace the stored snapshot.
3. On death or restart, request `USmartRespawnUtility::RespawnPlayer(Controller)` for the selection policy, or `RespawnPlayerAt` with a specific tag. Handle the boolean result and observe the respawn finish event before assuming the behavior succeeded.
4. Configure register persistence separately if you need it across sessions, and test register save/load with the identity strategy in your game.

## Example

Place two checkpoints on opposite sides of a gallery. Activate both for one player, then compare the default most-recent result with an explicit request for the first checkpoint tag. Use a second player to confirm the register isn't shared accidentally.

## Choose a routing policy

Prefer the most-recent selector for a linear checkpoint flow. Use the priority selector when a newer optional checkpoint must not replace a higher priority one. A snapshot stores the requested transform and optional owner or behavior references; test how your game should respond if those references no longer resolve after travel.

## Verify and troubleshoot

Test no checkpoint, duplicate tags, blocked transforms and, if relevant, a streamed-out area. If the wrong checkpoint is selected, compare tag, priority and selector. If data disappears after restart, test save/load and player identity independently of teleportation.

## Selection, persistence, and login

The subsystem stores snapshots by player and current level and stamps newly registered snapshots with a timestamp. **Override Existing** matters when repeatedly registering the same tag. The default most-recent selector and explicit tagged request solve different problems: use selection for ordinary checkpoints, and a tagged request when game rules pick a particular checkpoint. A successful request means the respawn flow was accepted, not that streaming and translation finished: wait for `OnRespawnFinished` and read its success result. Distinguish the requested, started and finished events when enabling project effects.

Review settings for selector and behavior class, register saver, autosave of new/deleted entries, post-login restoration, and eligible post-login build contexts. The default translation behavior should not be mistaken for project-specific inventory, health, or checkpoint logic. The subsystem listens to game-mode post-login; test with an actual possessed pawn rather than assuming a PIE-only test covers packaged initial spawn. Test Editor and Development separately when modifying the context mask. Register a checkpoint, reload the correct level, restore, then request the tagged respawn; test a missing tag and another player's entry too.

## Settings and types

- **`USmartRespawnSystemSettings`** configures selector (defaults to most recent), behavior (translation), saver (slot saver), respawn input disabling (on), save on new/deleted entry (on), restore on post-login (on) and the post-login build-context mask. Select and verify each target configuration rather than interpreting the Editor result as proof of the Shipping setting.
- **`USmartRespawn`** is the marker scene component. Place it at the intended transform, author or pass a tag, and associate registration with the player's actual PlayerState. **`FSmartRespawnSnapshot`** is the value captured for that point; **`FSmartRespawnRegister`**, **`FRespawnRegisterValue`**, and **`FRespawnLevelValue`** store nested registration state rather than live actor references.
- **`USmartRespawnSubsystem`** is the game-instance owner of register and request flow. **`USmartRespawnUtility`** forwards helper calls once the subsystem exists; **`USmartRespawnFactory`** creates runtime strategy and streaming helpers. Don't construct these objects in checkpoint widgets. **`FSmartRespawnSystemModule`** supplies module startup.
- **`USmartRespawnObjectBase`** is the shared context base. **`USmartRespawnSelectorBase`** is the selection extension point; **`USmartRespawnSelectorMostRecent`** chooses by time and **`USmartRespawnSelectorPriority`** is the priority alternative. Explicit tag requests bypass ordinary selection; use them if the game chooses the point.
- **`USmartRespawnBehaviour`** defines the effect lifecycle, and **`USmartRespawnTranslationBehaviour`** is the supplied position-oriented behavior. **`ARespawnStreamingSource`** is the subsystem-created streaming helper; don't hand-place it as a checkpoint.
- **`USmartRespawnRegisterSaverBase`** is the persistence extension point. **`USmartRespawnRegisterSlotSaver`** implements slot-based storage with **`URegisterSaveGame`** as its save-game object, separate from a full project save.

## Blueprint and C++ checkpoint flow

At a confirmed checkpoint, register an actual PlayerState, tag, snapshot and explicit overwrite policy. The success value means the entry was stored, not that a future world can find it. Look it up again by PlayerState/tag in the intended level, then request by tag and wait for finish. In C++ use `RegisterPlayerRespawn(PlayerState, Tag, Snapshot, bOverrideExisting)` and `RequestRespawnPlayerAt(PlayerController, Tag)`; both return a boolean to handle, but no request acceptance guarantees completion. Test an incorrect level or missing tag and verify regular movement is not left disabled after a failed request.

## UML and architecture

<ArchitectureDiagram data={architectureDiagram} blueprint={blueprintNodes} diagramId="uml-smart-respawn-system" />
