---
title: Battle Pass System
---

# Battle Pass System

Define seasonal progression, tiers, and reward metadata independently of the screen that displays them.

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
