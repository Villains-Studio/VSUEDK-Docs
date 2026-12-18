---
title: Battle Pass System
---

import ArchitectureDiagram from "@site/src/components/ArchitectureDiagram";
import DesignerTypes from "@site/src/components/DesignerTypes";
import GuideJumpLinks from "@site/src/components/GuideJumpLinks";
import architectureDiagram from "@site/src/data/uml/battle-pass-system.json";
import BlueprintNodeCatalog from "@site/src/components/BlueprintNodeCatalog";
import blueprintNodes from "@site/src/data/blueprints/battle-pass-system.json";

# Battle Pass System

Define seasonal progression, tiers, and reward metadata independently of the screen that displays them.

<GuideJumpLinks designerTypes={architectureDiagram.designerTypes} />

<DesignerTypes data={architectureDiagram} blueprint={blueprintNodes} />

## Blueprint node reference

<BlueprintNodeCatalog data={blueprintNodes} architecture={architectureDiagram} guideSlug="battle-pass-system" />

## Prerequisites

Enable `BattlePassSystem` and its declared **PlatformCrypto** and **OnlineSubsystem** dependencies. In Battle Pass settings, map each registered gameplay tag in **Battle Passes** to a `UBattlePassData` asset. Enable **All Battle Passes Active**, or explicitly include the desired tags in **Active Battle Passes**. Choose the save mode for your environment and verify its load/save behavior; this is not an entitlement or purchase service.

## Set up and use

1. Create a curve with player level as X and the experience required to reach that level as Y. Assign it to **Progression Curve**, then choose **Starting Level**.
2. Add entries to **Tiers**. Configure their default lock state independently of the rewards in each tier.
3. Create `UBattlePassRewardData` assets with an unlock level, name, optional icon, and project-owned payload. Assign them to the intended tiers.
4. After the subsystem is ready, obtain the pass with `UBattlePassUtility::GetBattlePass(Tag)` and check the returned object and `IsActive()`. Feed validated experience into `AddLevelExperience` and refresh the view from `GetLevel()`, `FindTier()`, and `OnUpdateRewards`.

## Example

For an illustrative two-level event pass, choose a pass tag, a curve with easily reached thresholds, and a cosmetic preview reward at the second level. Award test XP for a project-owned match-completion event. Observe the reward update before wiring any permanent grant logic.

## Understand progression data

The level curve, tier locking, and reward unlock level solve different problems. First verify the curve in an active pass with an unlocked test tier. Then introduce locked tiers and project-specific reward payloads. Treat `OnUpdateRewards` as a view refresh: make the separate code that grants a permanent reward safely repeatable if it is invoked again after loading.

## Verify and troubleshoot

Check experience just below and exactly at a threshold, a tier locked by default, an inactive tag, and a reload under the chosen save mode. If no pass is found, check the tag-to-asset map and startup timing. If a level appears but a reward does not, check both unlock level and tier state. Client save data is not authoritative proof of an entitlement.

## Activation, persistence, and diagnostics

The subsystem creates registered passes on initialization. With **All Battle Passes Active** enabled (the default), registered passes are active; turn it off to use **Active Battle Passes** as an allowlist. Registry entries are tag → soft battle-pass data references, so check both tag identity and asset loading if a pass is missing. Do not reuse a tag for a different season if saved progress must remain distinct.

The default save-mode class is the encrypted binary implementation. That is a persistence option, not evidence of an authoritative entitlement or anti-cheat system. Use `SaveBattlePasses` and `LoadBattlePasses` for explicit control and wait for `OnBattlePassesLoaded`; its result distinguishes a successful load from a failure, and includes an error flag. Saved progression is matched to registered tags; a missing pass in the current catalog is not recreated from saved data.

Test with two seasons: activate one, award experience near a level boundary, save, restart and verify restored progress by tag. Also test a fresh profile and a profile with saved progress for a tag you deliberately removed. If your game grants persistent online rewards, verify eligibility and record the grant on your own authority.

## Project Settings and asset fields

Open **Project Settings → Villains Studio → Battle Pass System**. **All Battle Passes Active** defaults to on. Turn it off to use **Active Battle Passes**, initially empty, as an explicit tag allowlist. **Battle Passes** starts empty: add a gameplay tag and the corresponding `UBattlePassData` soft asset reference for each season. `SaveModeClass` defaults to the encrypted binary implementation. Change it in project settings before launching the game instance; this does not migrate files between save formats. The descriptor enables Platform Crypto and Online Subsystem; verify the default mode on your target platform rather than assuming a development save will transfer.

In a **Battle Pass Data** asset, **Starting Level** is 0 by default. **Progression Curve** has level as X and the XP cost of that level as Y. Supply a float curve; a missing curve or a nonpositive next-level cost stops advancement. Verify the curve's behavior *after* your intended last level: this algorithm does not impose a cap from the number of authored reward levels. **Tiers** is a map keyed by integer tier IDs, not progression numbers. Each entry supplies name, description, a set of reward assets and **Is Locked By Default** (off by default). A reward asset supplies **Unlock Level** (0 by default), name, description, icon, tags and an optional **Payload** (null by default). The payload is project-defined metadata, not an automatic item grant.

## Classes and ownership

- **`UBattlePassSubsystem`** is owned by the game instance. It initializes the save implementation, creates the passes from the registry, and loads their saved progress. Don't create your own instance. A missing or unloadable asset is skipped; a bad save mode does not stop pass creation, but disables saving/loading and is logged.
- **`UBattlePassSystemSettings`** owns the configuration above; **`FBattlePassSystemModule`** registers its Project Settings panel. Neither belongs on a gameplay actor.
- **`UBattlePassData`**, **`FBattlePassTierData`**, and **`UBattlePassRewardData`** are their authored pass, tier entry and reward definitions. The tier struct lives inside the pass asset; it isn't a standalone asset. Use runtime objects, not mutable edits to these definitions, to reflect a player's state.
- **`UBattlePass`** wraps one registered season. Get it by tag, check validity and `IsActive()`, then award XP or look up a tier. **`UBattlePassProgression`** is the owned XP/level tracker rather than a Data Asset: level changes recalculate reward availability. Prefer the pass wrapper for gameplay writes so disabled seasons remain disabled.
- **`UBattlePassTier`** owns rewards for its tier ID. Get it with `FindTier`, then use either the exact reward asset or a tag to find the runtime reward. **`UBattlePassReward`** exposes the authored definition and its parent tier; it is effectively locked when either its own level gate or parent gate is closed.
- **`UBattlePassUnlockable` / `IBattlePassUnlockable`** define the lock/unlock contract used by **`UUnlockableBase`**. The base maintains lock state and sends its notification. Listen for presentation changes on the runtime tier/reward, and evaluate its current effective state before issuing a grant.
- **`UBattlePassFactory`** supplies construction/initialization to the lifecycle. Normally don't instantiate the pass, progression, tier or reward yourself: you would bypass registry, parent references, and event wiring. **`UBattlePassUtility`** is the Blueprint-facing lookup helper initialized by the subsystem.
- **`UBattlePassSaveModeBase`** is the persistence extension point. Configure your subclass in settings; implement load/save there and report an outcome with `CompleteLoad` or `FailLoad`. **`UBattlePassCryptedBinarySaveMode`** handles encrypted local binary saves; it is not a trusted online entitlement service. **`UBattlePassLocalJsonSaveMode`** uses local JSON suitable for inspecting test data; its current missing-file path returns without signaling completion, so don't assume every load broadcasts. `FBattlePassSaveData` holds one pass's saved progression/tier state and `FBattlePassesSaveData` groups those records by tag; don't assume save files carry your project's granted items.

## Blueprint usage

1. After game-instance initialization, call **Get Battle Pass** with an exact registered tag. Gate subsequent calls with **Is Valid** and **Is Active**. A missing tag returns no pass.
2. On confirmed objective completion call **Add Level Experience** with a positive float. Use **Get Level** and **Get Level Experience** for the current level and residual XP, **Get Experience for Next Level** for the cost, and **Get Total Experience** for the progression's aggregate. Display the aggregate only if the product intends that definition. **Remove Level Experience** removes residual XP, clamped to zero; it does not demote levels.
3. For each tier ID, use **Find Tier** (null on absent ID). **Find Reward** receives an asset reference; **Find Rewards by Tag** receives one tag and returns zero or more matches. Handle null/empty as ordinary filter results. **Unlock Tier** and **Lock Tier** take the integer tier ID and don't return a success flag; read the effective lock state afterward. Add or remove a premium entitlement in your own system, then reflect it in the tier lock.
4. Bind the progression's experience/level delegate for UI updates, or bind an unlockable's state-change event for a particular reward display. Initial loading can occur during subsystem initialization; initialize the UI from existing objects as well as future callbacks. The subsystem saves on progression changes and when rewards update; a UI notification is not a storage success receipt.

## C++ usage and custom saving

Illustrative server-authorized objective handler body, assuming the game instance exists and the caller has already checked this objective hasn't paid out:

```cpp
auto* Passes = GameInstance->GetSubsystem<UBattlePassSubsystem>();
if (UBattlePass* Pass = Passes ? Passes->GetBattlePass(SeasonTag) : nullptr)
{
    if (Pass->IsActive())
    {
        Pass->AddLevelExperience(35.0f);
    }
}
```

Include the subsystem and pass headers from the `BattlePassSystem` module in your integration. `GetAllBattlePasses()` reads the registered map; `SaveBattlePasses()` and `LoadBattlePasses()` are native subsystem calls with no return. Observe `OnBattlePassesLoaded` for success and error flags; the binary mode reports missing data separately from a load error. Unknown saved tags are skipped and logged without creating new seasons. For a custom persistence adapter, construct the payload with `CreateSaveData()`, apply valid data through `CompleteLoad(Data)`, and call `FailLoad(bIsError)` for a failed result. Keep project entitlement grants idempotent and outside the adapter.

## Walkthrough: level gate and premium gate

Author a curve with level 1 costing 100 and level 2 costing 150. Put a level-1 free reward and a level-1 premium reward in different tier IDs, with only the premium tier initially locked. Starting at level 0, award 120 XP: expect level 1 and 20 residual XP. The free reward is available but the other remains gated by its tier. Unlock that tier only after a confirmed entitlement and verify the reward becomes available; unlock state is not itself proof you granted a cosmetic. Restart and check that the correct season restores without repeating the cosmetic grant. Finally, deselect the season in the allowlist and confirm an XP grant through the pass wrapper no longer progresses it.

## UML and architecture

<ArchitectureDiagram data={architectureDiagram} blueprint={blueprintNodes} diagramId="uml-battle-pass-system" />
