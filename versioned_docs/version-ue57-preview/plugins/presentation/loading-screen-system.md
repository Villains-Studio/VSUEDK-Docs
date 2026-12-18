---
title: Loading Screen System
---

Configure the MoviePlayer presentation shown during map loads. A loading screen can use a widget, movies, or both. It is not a map-streaming progress meter.

## Set up a default screen

1. Enable the plugin and create a Loading Screen Data asset.
2. Assign Loading Screen Widget Class for a widget-based screen. For movie playback, put the movies under Content/Movies and configure the asset's movie paths and playback type.
3. Configure Minimum Loading Screen Display Time and whether the screen automatically completes when loading completes. Leave early-startup playback off for screens that depend on UMG objects or gameplay data.
4. Set the asset as Default Loading Screen in the plugin settings. Review the starting-map exclusion options if you want the first map to appear without the same screen.
5. For a map-specific screen, call **Setup Loading Screen** with a different data asset before opening the map. Enable auto-reset if later travel should return to the default; otherwise restore it explicitly with **Reset To Default Loading Screen**.

## Example: mission briefing card

Give normal map travel a simple animated throbber. For a mission level, use a temporary asset with a briefing card, a short minimum display time, and auto-reset. Return to the hub and confirm the generic screen is restored.

## Verify and troubleshoot

Test real map travel in standalone or a packaged build, not only in PIE. If the movie is missing in a packaged build, verify the relative movie path and that the file was staged. If the screen appears too briefly, configure a small minimum time. If it stays indefinitely, check auto-completion and any explicit end condition you configured.
