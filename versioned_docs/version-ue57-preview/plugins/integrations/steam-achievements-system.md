# Steam Achievements System

Send achievement progress from gameplay to the Steam Online Subsystem. The wrapper queues write requests and includes an offline local-save path; it does not define achievements in Steamworks, grant DLC, or prove that a successfully queued request reached Steam.

## Prerequisites and setup

1. Enable **SteamAchievementsSystem**, **OnlineSubsystemSteam**, **OnlineSubsystemUtils** and **OnlineSubsystem**. Configure the proper Steam application and achievement definitions for your test build.
2. Run with the configured provider and a valid authenticated test user. Confirm achievement queries can reach the expected Steam application before integrating gameplay events.
3. Trigger **Unlock Achievement Request** from the appropriate local gameplay path with the achievement API ID, not its localized display name. For a complete unlock, start with the baseline convention of progress `1.0` and verify the provider's actual completed state in your own Steam setup. Do not feed percentage values without validating how your configuration interprets them.
4. Apply **Set Meta Achievement Name** only if you configured a corresponding achievement definition and want the plugin to check completion of the other achievements. Leave it unused for a simple standalone achievement.

## Example: first successful training run

Give your test Steam application an achievement ID such as `TRAINING_COMPLETE`. When the local test account finishes the tutorial, request that achievement once. Treat the boolean return as admission into the request queue. Check Steam's state for the tester after the write; repeat against a test account that has not already earned it. Do not chain an in-game reward to the boolean alone.

## Verify and troubleshoot

- **False returned:** check for an empty name or a request with the same ID already queued; avoid firing the node continuously.
- **True but no Steam unlock:** verify the app, actual ID, authenticated identity and achievement interface, then review the write result. Use a Steam-enabled build to verify rather than assuming PIE is logged into the right account.
- **Offline behavior:** where the subsystem takes its offline-save path, requests are queued locally and can be synchronized after a successful read. Test offline play and reconnection with a scratch profile; local pending progress is not confirmation from Steam.
- **Meta achievement never unlocks:** check the configured ID and the Steam-side completion state of the other achievements. Verify using Steam's result, not a local UI flag.
