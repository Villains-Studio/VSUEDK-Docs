---
title: Environmental Scanner System
---

import ArchitectureDiagram from "@site/src/components/ArchitectureDiagram";
import DesignerTypes from "@site/src/components/DesignerTypes";
import GuideJumpLinks from "@site/src/components/GuideJumpLinks";
import architectureDiagram from "@site/src/data/uml/environmental-scanner-system.json";
import BlueprintNodeCatalog from "@site/src/components/BlueprintNodeCatalog";
import blueprintNodes from "@site/src/data/blueprints/environmental-scanner-system.json";

# Environmental Scanner System

Integrate the bundled Blueprint scanner effect and its material parameters in a map.

<GuideJumpLinks designerTypes={architectureDiagram.designerTypes} />

<DesignerTypes data={architectureDiagram} blueprint={blueprintNodes} />

## Blueprint node reference

<BlueprintNodeCatalog data={blueprintNodes} architecture={architectureDiagram} guideSlug="environmental-scanner-system" />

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

## Validate the look without touching shared assets

Work on a copy or child asset and first confirm the original component, material instance and parameter collection are accessible. Use a simple map with two readable surfaces at different depths and compare a steady camera to a moving camera. Then isolate the audio cue from the visual trigger so you can distinguish missing geometry feedback from a sound setup issue. A material parameter collection is shared by materials using it within the world; test two scanner instances before assuming they can show different simultaneous scans without project changes.

The native module does not expose a documented gameplay scanner API in this baseline. The effect is bundled as Blueprint and material content, so inspect the actual graph for exact pins and do not assume actor discovery, server replication, or interaction targeting from the presence of the effect.

## Asset reference and configuration

**`FEnvironmentalScannerSystemModule`** is the sole native module class; its startup/shutdown do not expose a scanner gameplay service or Project Settings panel. No C++ scanner API is declared. Configure behavior through the actual component Blueprint and effects assets rather than through an INI setting.

- **`BP_EnvironmentalScannerComponent`** is the component Blueprint you attach to the player or to the actor from which you want to test the visual effect. Inspect its actual activation graph and tracked references before connecting a project action.
- **`M_Scanner`** is the parent scanner material; begin by changing appearance through a project copy of **`MI_Scanner`** (its instance). **`MPC_Scanner`** is the material parameter collection; check all consumers of a parameter before editing values at runtime, since the collection is shared by consumers in the world.
- **`ScanEnvSound`** is the bundled sound; test it separately from effect activation. **`T_EnvScanner`**, **`T_GridScanner`**, **`T_ModernGrid_M`**, and **`Texturelabs_Details_176M`** are content assets, not callable components. Use the actual reference viewer to see which surfaces consume them before replacing resources.

## Blueprint: compare two test actors

Place two separate Blueprint actors with the component in a neutral test map. Trigger only one via the component's verified graph entry and check which surfaces react; then trigger both to see how shared material parameters affect simultaneity. Compare in-editor and packaged behavior when assets are referenced only through your project copy. This guide verifies the bundle inventory, not Blueprint event or material parameter names; no authored defaults or behaviors are assumed where the binary assets were not inspected in Unreal.

## UML and architecture

<ArchitectureDiagram data={architectureDiagram} blueprint={blueprintNodes} diagramId="uml-environmental-scanner-system" />
