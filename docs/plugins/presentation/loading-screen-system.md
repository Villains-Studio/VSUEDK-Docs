---
title: Loading Screen System
---

Configure the MoviePlayer presentation shown during map loads. A loading screen can use a widget, movies, or both. It is not a map-streaming progress meter.

## Set up a default screen

1. Enable the plugin and create a Loading Screen Data asset.
2. Assign Loading Screen Widget Class for a widget-based screen. For movie playback, put the movies under Content/Movies and configure the asset's movie paths and playback type.
3. Configure Minimum Loading Screen Display Time and whether the screen automatically completes when loading completes. Leave early-startup playback off for screens that depend on UMG objects or gameplay data.
4. Set the asset as Default Loading Screen in the plugin settings. Review the starting-map exclusion options if you want the first map to appear without the same screen.
5. Use **Reset To Default Loading Screen** when deliberately restoring the configured asset. Read the load-order limitation below before trying to override the screen for one map.

## Example: mission briefing card

Start by making a briefing card with the mission title, one line of instructions and a simple throbber. Set it as the default screen in a test project, travel into a mission map, then return to the hub. Confirm the card is visible for the configured minimum time in both directions.

## Verify and troubleshoot

Test real map travel in standalone or a packaged build, not only in PIE. If the movie is missing in a packaged build, verify the relative movie path and that the file was staged. If the screen appears too briefly, configure a small minimum time. If it stays indefinitely, check auto-completion and any explicit end condition you configured.

## Map load order and limitations

The Game Instance Subsystem listens to Unreal's pre- and post-load-map delegates. Its pre-load callback installs the default screen for non-excluded loads. Consequently **a per-travel Setup Loading Screen call before Open Level can be overwritten by the default in this implementation**. Treat the default-screen path as the reliable starting point. Before relying on custom overrides, verify the order of your own hook and these delegates in a packaged build. **Clear Loading Screen** clears the current MoviePlayer attributes, but a later pre-load callback can still reinstall the default. The post-load reset runs only if a pending reset survives until that callback.

**Exclude Starting Map** skips the default setup when the map name matches the project's game default map. **Exclude Starting Map On Startup** checks that map while the subsystem has not yet handled a non-excluded load. These options bypass the plugin's default setup for the matching callback; they are not a general command to clear a MoviePlayer screen registered elsewhere.

### Packaged-build test matrix

- Travel from the starting map to a second map and back. Check the minimum display time and auto-completion with the project's normal settings.
- Verify a widget-only screen first, then verify a movie after checking that the packaged build can find it. Keep early startup configured for a compatible screen: the widget setup synchronously loads and creates a UMG widget, so do not design an early boot screen around runtime UObjects.
- Inspect local, server-travel client and dedicated-server contexts separately where applicable. This is MoviePlayer presentation for local map loads, not a replicated session event or an indicator of any other player's loading progress.
