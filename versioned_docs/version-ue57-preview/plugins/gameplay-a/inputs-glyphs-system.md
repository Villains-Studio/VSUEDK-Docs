---
title: Inputs Glyphs System
---

import ArchitectureDiagram from "@site/src/components/ArchitectureDiagram";
import DesignerTypes from "@site/src/components/DesignerTypes";
import GuideJumpLinks from "@site/src/components/GuideJumpLinks";
import architectureDiagram from "@site/src/data/uml/inputs-glyphs-system.json";
import BlueprintNodeCatalog from "@site/src/components/BlueprintNodeCatalog";
import blueprintNodes from "@site/src/data/blueprints/inputs-glyphs-system.json";

# Inputs Glyphs System

Blueprint and content package for input prompts. It includes keyboard/mouse and gamepad glyph data and example widgets.

<GuideJumpLinks designerTypes={architectureDiagram.designerTypes} />

<DesignerTypes data={architectureDiagram} blueprint={blueprintNodes} />

## Blueprint node reference

<BlueprintNodeCatalog data={blueprintNodes} architecture={architectureDiagram} guideSlug="inputs-glyphs-system" />

## Set up

Enable InputsGlyphsSystem and show plugin content. Inspect DT_KeyboardMouseInputGlyphs, DT_GamepadInputGlyphs and BFL_InputGlyphUtility. Open WBP_InputActionBasedImage for an action-driven prompt, WBP_InputKeyEventBasedImage for a key event example, or WBP_InputGlyphImage when you need a plain glyph. Check widget pins and defaults in your revision before wiring.

## Example

Create one Interact prompt and bind it to the currently mapped input for the local player. If you extend the glyph tables, update the exact row for the relevant key and add a text fallback.

## Validate glyphs when controls change

Treat the bundled Blueprint tables/widgets as presentation, not input ownership. First make sure the active mapping gives the effective key, then select the glyph for that key and the active control scheme. Test an unsupported key and supply text fallback so an input prompt never disappears. Use separate test cases for the same action after a rebind and for a device change without a rebind. Asset availability is verified; graph signatures and refresh behavior must be checked in the Unreal Editor before wiring a production widget.

## Verify in a test map

Switch device from keyboard to gamepad and rebind Interact once. Also test a key without a glyph to verify the fallback.

## Troubleshooting

A wrong icon usually comes from device/key resolution or a missing table row. Asset names are verified; inspect the Blueprint for exact pins and runtime behavior.

## Blueprint asset guide

This is a content-only plugin. The following roles are grounded in the imported classes and names in the serialized assets; verify callable pins, defaults and bindings in the Blueprint editor. There is no native API or project settings object in the descriptor.

### Compose a prompt

- **`WBP_InputActionBasedImage`** is the starting widget when your prompt represents an Enhanced Input Action, such as Interact. Its asset references **Input Action**, **Use Keybind**, **Filter**, a glyph index, and action/keybind resolver functions. In UMG place the widget, inspect the exposed configuration or setter pins, and compare the selected glyph before and after remapping the action.
- **`WBP_InputKeyEventBasedImage`** is useful when your UI deliberately shows a key-event prompt rather than a remappable gameplay action. The asset references separate keyboard and controller images and device-change handlers. Inspect its exact key properties in the Designer; do not assume configuring it also changes the engine mapping.
- **`WBP_InputActionTextName`** is the name/text widget to inspect for a text fallback. Reuse it as appropriate after inspecting its exposed fields; ensure the fallback still communicates the action when an image is unavailable.
- **`WBP_InputGlyphImage`** consumes a glyph record in its rendering path. Use it as the presentation layer after resolving a glyph.
- **`WBP_InputGlyphSpacer`** is a bundled presentation component to inspect when composing multiple glyph images. It does not configure key mappings.
- **`WBP_InputBasedWidgetBase`** is the base widget for device-aware presentation. Its asset contains hardware-device-change and mouse/keyboard/gamepad handler names. Check its bindings and owning player before inheriting or relying on automatic refresh, especially in split-screen.

### Resolve glyphs and extend the asset data

- **`BFL_InputGlyphUtility`** is the Blueprint Function Library. Inspect **Get Input Action Glyphs**, **Get Input Key Glyph**, **Get Keybind Glyphs**, and **Get Keybinds Names** in the graph to choose the action-, raw-key-, or profile-based lookup. Do not mix a raw key-event lookup with a remappable action unless you intend to ignore the profile.
- **`BP_GlyphsArray`** and **`BP_GlyphsNamesArray`** are helper object assets referenced by the library; use the library result rather than creating storage objects first. **`S_Glyph`** carries the presentation data, including its brush reference; **`E_GlyphsFilter`** is the associated filter type. Check the actual enumerators before exposing filtering options to players.
- **`DT_GamepadInputGlyphs`** and **`DT_KeyboardMouseInputGlyphs`** provide the lookups. Inspect the row structure and key convention on a working entry before extending it. Keep custom art and rows in game-owned assets where practical, and include a fallback for uncommon keys.

## C++ usage and verification

No native plugin dependency is exposed. Host the UMG widgets in a game-owned Blueprint or refer to a configured Widget class from the C++ HUD; refresh based on your game's input-profile change signal if the live widget does not refresh on rebind. In a simple interaction prompt, check keyboard, gamepad, rebind, then an unmapped key in that order. Change device without reconfiguring the action to distinguish profile support from device refresh. Check both local players independently before enabling the same widget in split-screen.

## UML and architecture

<ArchitectureDiagram data={architectureDiagram} blueprint={blueprintNodes} diagramId="uml-inputs-glyphs-system" />
