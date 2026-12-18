---
title: Inputs Glyphs System
---

# Inputs Glyphs System

Blueprint and content package for input prompts. It includes keyboard/mouse and gamepad glyph data and example widgets.

## Set up

Enable InputsGlyphsSystem and show plugin content. Inspect DT_KeyboardMouseInputGlyphs, DT_GamepadInputGlyphs and BFL_InputGlyphUtility. Open WBP_InputActionBasedImage for an action-driven prompt, WBP_InputKeyEventBasedImage for a key event example, or WBP_InputGlyphImage when you need a plain glyph. Check widget pins and defaults in your revision before wiring.

## Example

Create one Interact prompt and bind it to the currently mapped input for the local player. If you extend the glyph tables, update the exact row for the relevant key and add a text fallback.

## Verify in a test map

Switch device from keyboard to gamepad and rebind Interact once. Also test a key without a glyph to verify the fallback.

## Troubleshooting

A wrong icon usually comes from device/key resolution or a missing table row. Asset names are verified; inspect the Blueprint for exact pins and runtime behavior.
