---
title: Environmental Scanner System
---

# Environmental Scanner System

Integrate the bundled Blueprint scanner effect and its material parameters in a map.

## Prerequisites

Enable `EnvironmentalScannerSystem`, then enable **Show Plugin Content** in the Content Browser. This baseline exposes Blueprint and material assets, not a native scanner API. Inspect `BP_EnvironmentalScannerComponent`, `MPC_Scanner`, `M_Scanner`, and `MI_Scanner` in the installed plugin.

## Set up and use

1. Open a clean map and locate the scanner Blueprint in Plugin Content. Inspect its class defaults and graph to identify its initiating event and how it updates its material state.
2. Add the component to an appropriate test actor. Wire your project's input to the scanner's exposed Blueprint event, as seen in the asset; do not assume there is a stock input action.
3. Confirm the test view uses the relevant scanner material setup. If you create a variant, duplicate the relevant content into your project before editing.
4. Keep any gameplay decisions separate from the visual pulse until your own scanner detection or networking is implemented and tested.

## Example

On a flat gray test room, trigger a single pulse from a player-controlled actor. Verify the origin and pulse travel visually before integrating custom textures, audio, or an overlay.

## Keep presentation and detection separate

Begin with an obvious high-contrast effect and keep the sample material instance unchanged until the first pulse is visible. Tune pulse presentation and audio independently. Check the effect in the same rendering mode as the game: a pulse that appears in one editor view may still be missing from the player's final camera setup.

## Verify and troubleshoot

If nothing appears, isolate input, graph execution, material parameter updates, and rendering in that order. Test two scanner instances for interference if they share `MPC_Scanner`; material parameter collections are shared within a world. Exact Blueprint pins were not verified in the editor for this guide.
