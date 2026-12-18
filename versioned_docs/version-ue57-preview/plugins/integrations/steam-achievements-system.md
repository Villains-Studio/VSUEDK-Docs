import ArchitectureDiagram from "@site/src/components/ArchitectureDiagram";
import DesignerTypes from "@site/src/components/DesignerTypes";
import GuideJumpLinks from "@site/src/components/GuideJumpLinks";
import architectureDiagram from "@site/src/data/uml/steam-achievements-system.json";
import BlueprintNodeCatalog from "@site/src/components/BlueprintNodeCatalog";
import blueprintNodes from "@site/src/data/blueprints/steam-achievements-system.json";

# Steam Achievements System

Send achievement progress from gameplay to the Steam Online Subsystem. The wrapper queues write requests and includes an offline local-save path; it does not define achievements in Steamworks, grant DLC, or prove that a successfully queued request reached Steam.

<GuideJumpLinks designerTypes={architectureDiagram.designerTypes} />

<DesignerTypes data={architectureDiagram} blueprint={blueprintNodes} />

## Blueprint node reference

<BlueprintNodeCatalog data={blueprintNodes} architecture={architectureDiagram} guideSlug="steam-achievements-system" />

## Prerequisites and setup

1. Enable **SteamAchievementsSystem**, **OnlineSubsystemSteam**, **OnlineSubsystemUtils** and **OnlineSubsystem**. Configure the proper Steam application and achievement definitions for your test build.
2. Run with the configured provider and a valid authenticated test user. Confirm achievement queries can reach the expected Steam application before integrating gameplay events.
3. Trigger **Unlock Achievement Request** from the appropriate local gameplay path with the achievement API ID, not its localized display name. For a complete unlock, start with the baseline convention of progress `1.0` and verify the provider's actual completed state in your own Steam setup. Do not feed percentage values without validating how your configuration interprets them.
4. Apply **Set Meta Achievement Name** only if you configured a corresponding achievement definition and want the plugin to check completion of the other achievements. Leave it unused for a simple standalone achievement.

## Example: first successful training run

Give your test Steam application an achievement ID such as `TRAINING_COMPLETE`. When the local test account finishes the tutorial, request that achievement once. Treat the boolean return as admission into the request queue. Check Steam's state for the tester after the write; repeat against a test account that has not already earned it. Do not chain an in-game reward to the boolean alone.

## Verify and troubleshoot

- **False returned:** check for an empty name or an identical request with the same ID and progress already queued; avoid firing the node continuously.
- **True but no Steam unlock:** verify the app, actual ID, authenticated identity and achievement interface, then review the write result. Use a Steam-enabled build to verify rather than assuming PIE is logged into the right account.
- **Offline behavior:** where the subsystem takes its offline-save path, requests are queued locally and can be synchronized after a successful read. Test offline play and reconnection with a scratch profile; local pending progress is not confirmation from Steam.
- **Meta achievement never unlocks:** check the configured ID and the Steam-side completion state of the other achievements. Verify using Steam's result, not a local UI flag.

## Request lifecycle and offline caveats

Requests are queued and processed serially. The baseline looks up local Steam user index 0. Query achievements on the correct first local identity before relying on cached progress, and map authoritative gameplay achievements to that identity in your own game layer. Do not report a server-wide event as an unlock for every local client automatically.

When the offline path is used, pending writes are saved under the project's Saved directory. This is not a Steam account record or a user-selection mechanism. The file keeps the first queued value for an ID rather than merging subsequent progress; do not rely on it to accumulate incremental offline updates. On resynchronization the baseline queues stored requests and clears the local file; test retries explicitly if a write fails after reconnection. Make sure per-user test profiles cannot unintentionally share the same local pending data.

### Smoke test against Steam rather than the queue

1. Use a tester whose achievement is locked in the correct Steam app, then run one known unlock action online.
2. Repeat the action and ensure your game still shows only one reward. The eventual Steam state, not the method's return, is the evidence.
3. On a disposable test profile, run offline, trigger progress twice for the same achievement, reconnect and inspect the resulting Steam state. Check which progress was replayed before treating offline accumulation as supported.
4. Test the meta achievement only after verifying ordinary achievement query results. Leave one ordinary achievement locked and confirm that the meta achievement does not unlock early.

## Settings and defaults

The plugin adds no Steam configuration panel. Configure the application, online provider, local player and achievement definitions as part of your project and Steamworks setup. The helper uses local user index 0 and initializes the subsystem's read path on game-instance initialization. The default meta achievement ID is `ACH_META`; configure a real Steam definition or set the appropriate ID where your game uses that feature. Without a real definition, do not expect a meta unlock. Progress defaults to 1.0 at the subsystem entry point; supply the value deliberately on the utility call.

## Blueprint API

- **Unlock Achievement Request** takes an API name and floating-point progress and returns whether the request was accepted into the wrapper. An empty name or identical queued name/progress pair can be rejected. Check Steam separately; there is no Blueprint completion event exposed by this library.
- **Set Meta Achievement Name** sets the ID which the subsystem checks when the rest of the achievements are earned. Call it during your setup before the achievement sequence under test. The node does not create or unlock an achievement.

## C++ classes and internal records

- **USteamAchievementsUtility** is the supported static C++ facade as well as the Blueprint library. Do not call its initialization in gameplay; the subsystem installs the association. Call its request and meta-name methods as described above.
- **USteamAchievementsSubsystem** is game-instance owned. It queries achievements, serializes writes, handles provider results and local replay. Its request, sync and file methods are private in this baseline; use the facade rather than calling them or constructing another queue.
- **FAchievementRequest** is the internal queued item with achievement name and progress (defaults to 1.0); equality checks both values. Therefore two progress values for the same ID are not identical requests. The offline-file path separately deduplicates by ID.
- **FLocalAchievementData** is a declared representation of a local entry, with ID and progress (defaults empty/0.0). The offline baseline works through request records and serialized fields; this type is not an API for manually importing or stamping Steam achievements.
- **FSteamAchievementsSystemModule** is the engine-owned module bootstrap and has no gameplay methods.

When diagnosing partial progress, queue two different progress values on a disposable account, then compare Steam's reported value after each online write. Repeat using the offline path separately: success admitting both online requests does not imply both will survive the local deduplication policy.

## UML and architecture

<ArchitectureDiagram data={architectureDiagram} blueprint={blueprintNodes} diagramId="uml-steam-achievements-system" />
