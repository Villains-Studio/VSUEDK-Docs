---
title: Loading Screen System
---

import ArchitectureDiagram from "@site/src/components/ArchitectureDiagram";
import DesignerTypes from "@site/src/components/DesignerTypes";
import GuideJumpLinks from "@site/src/components/GuideJumpLinks";
import architectureDiagram from "@site/src/data/uml/loading-screen-system.json";
import BlueprintNodeCatalog from "@site/src/components/BlueprintNodeCatalog";
import blueprintNodes from "@site/src/data/blueprints/loading-screen-system.json";

Configure the MoviePlayer presentation shown during map loads. A loading screen can use a widget, movies, or both. It is not a map-streaming progress meter.

<GuideJumpLinks designerTypes={architectureDiagram.designerTypes} />

<DesignerTypes data={architectureDiagram} blueprint={blueprintNodes} />

## Blueprint node reference

<BlueprintNodeCatalog data={blueprintNodes} architecture={architectureDiagram} guideSlug="loading-screen-system" />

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

## Class reference: assets, settings, and runtime

- **ULoadingScreenData — Primary Data Asset.** Create one in the Content Browser for your intended presentation. Configure a widget soft class, movie list, or both. Author a minimal screen first: a layout that works even while gameplay objects are unavailable. The engine's MoviePlayer combines the configured assets; the plugin neither precomputes a percentage nor looks up individual player readiness.
- **ULoadingScreenSystemSettings — project settings object.** In **Project Settings → Villains Studio → Loading Screen System**, choose the **Default Loading Screen** data asset (unassigned in native defaults). **Exclude Starting Map** defaults false and **Exclude Starting Map On Startup** true. If checking your first packaged startup, disable only the relevant exclusion for the test. The settings use the project's game default map name, not whichever map you happened to open in the Editor.
- **ULoadingScreenSubsystem — Game Instance subsystem.** Unreal creates it automatically. It subscribes to pre-load and post-load map delegates and removes those callbacks when shut down. Its setup loads a soft widget class synchronously, creates a widget if possible, copies movie information into MoviePlayer attributes and updates MoviePlayer. The pre-load path can reinstall the default, so project overrides must be checked against the real travel order before claiming support for custom screens per level.
- **ULoadingScreenUtility — Blueprint/C++ facade.** Use it when code outside the subsystem must call a screen action. It holds a weak subsystem reference; calls do nothing when there is no valid registered subsystem. Do not construct it or call its internal init from a Level Blueprint. The native subsystem can be accessed via the Game Instance for an explicit integration.
- **FLoadingScreenSystemModule — engine-owned module.** Enable it to make the settings panel and data asset available. Native callers add LoadingScreenSystem to module dependencies. It is not a map observer to spawn and the plugin's default behavior does not require adding a level actor.

## Loading Screen Data: defaults and effects

- **Loading Screen Widget Class** starts unassigned. Select a simple UUserWidget subclass, without runtime gameplay dependencies, for a widget-only screen.
- **Movie Paths** starts empty. Add paths relative to the game's Content/Movies folder; check cook/staging and playback format in the target build. A working editor file path does not prove a movie was distributed.
- **Minimum Loading Screen Display Time** defaults to **-1 seconds** (no explicit minimum override). Set a small positive minimum during verification so the screen remains visible for a quick load.
- **Auto Complete When Loading Completes** defaults on. Completion is MoviePlayer behavior; it can also depend on movie playback. Turning it off is not equivalent to adding a project-specific Continue button. Test what actually ends the screen.
- **Allow In Early Startup** defaults off. Early startup can run on supporting platforms before ordinary Unreal features/objects are available. Keep a UMG-based screen out of that mode unless its actual platform path is verified.
- **Playback Type** defaults to looped. The engine also has normal playback and loop-last modes; the source notes that auto-completion is toggled on when loop-last hits the last movie. Do not assume a looping video and completion flags are independent.

## Blueprint and C++ calls

- **Setup Loading Screen(Data, Auto Reset To Default = true)** installs attributes for a valid data asset. Invalid data is logged and ignored; failed widget creation leaves no widget, which may be acceptable for a movie-only screen. It does not start loading a map. Its optional reset refers to a later callback and is subject to the delegate order described above.
- **Reset To Default Loading Screen** loads and installs the project asset with no further automatic reset. Set a real default before calling it; a missing asset will not produce a widget.
- **Clear Loading Screen(Auto Reset To Default = true)** supplies empty MoviePlayer attributes and optionally requests post-load reset. It is not a command to suppress every future map's default screen or forcibly stop a current movie.
- A native module may include **Utility/LoadingScreenUtility.h** and use the same commands. For complex staging of per-map overrides, look at the explicit subsystem and delegate lifecycle rather than wiring both the utility and a game-wide delegate blindly.

**Standalone test:** assign a widget-only default with a one-second minimum, launch the configured starting map and confirm whether the startup exclusion behaves as set. Use normal map travel to a second map and back. Then add a movie, run a packaged build and confirm stage/cook contents separately from UMG display. If a custom screen is overwritten, test map callback ordering before changing assets or considering it working across all travel paths.

## UML and architecture

<ArchitectureDiagram data={architectureDiagram} blueprint={blueprintNodes} diagramId="uml-loading-screen-system" />
