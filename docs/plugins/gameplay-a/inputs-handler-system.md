---
title: Inputs Handler System
---

# Inputs Handler System

Manages gameplay and UI Enhanced Input contexts through a local-player subsystem. Common contexts are distinct from mode-specific contexts.

## Set up

Enable InputsHandlerSystem and Enhanced Input. Configure Common Contexts, Gameplay Contexts, UI Contexts and priorities in its project settings. Review Contexts Behaviour and Excluded Contexts. Use UInputsHandlerSubsystem or its Blueprint utility for SetModeUI and SetModeGameplay. Let one integration own the context changes rather than rebuilding the contexts from several widgets.

## Example

Put Pause in a common context, movement in the gameplay context and menu navigation in the UI context. Switch to UI mode when opening the menu and focus its first interactive widget. Restore gameplay mode on close.

### Separate context from focus
| State | Context owner | Check |
| --- | --- | --- |
| Enter menu | Local player subsystem enables UI mode | Widget owns keyboard focus; movement no longer fires. |
| While open | Common context keeps the permitted global action | The cancel route fires only once. |
| Leave menu | Local player subsystem restores gameplay mode | Widget no longer intercepts input. |

## Mapping contexts, focus, and ownership

The subsystem belongs to a local player. A controller change resets the recorded mode and rebuilds the controller, Enhanced Input and hardware-device bindings. Apply your initial mode only after the local controller exists. Context mode changes also apply Player Controller input mode and cursor/focus settings. They do not create or remove your widgets.

| Context role | Gameplay | UI with Switch | UI with Priority |
| --- | --- | --- | --- |
| Common | Active | Active | Active |
| Gameplay | Active | Removed | Stays active except contexts listed as excluded |
| UI | Removed | Active | Active at the configured priority |

Give Common an action to dismiss the menu; keep movement in Gameplay and menu navigation in UI. With Priority, put any actions that must stop while the menu is open in a gameplay context you can exclude as a group. Priority resolves competing mappings; it does not guarantee unrelated gameplay actions are blocked.

For a Blueprint pause menu, create and add the widget, call Set Mode UI for that local player, then check focus on the intended control. On close remove the widget and call Set Mode Gameplay. Test opening and closing while holding a key, both with and without flush inputs enabled. Verify cursor lock, cursor visibility, focus and optional mouse centering separately from whether the action fired. Avoid mixing a second independent system that switches the same controller input mode or re-adds contexts after this subsystem removed them.

## Verify in a test map

Open and close the pause screen repeatedly. Confirm movement cannot leak through the menu and the common action remains callable. Check keyboard, mouse and gamepad independently.

## Troubleshooting

If one action fires twice, inspect active contexts and their priorities. Input context does not guarantee widget focus. For multiple local players use the intended player's subsystem rather than assuming a static wrapper picks it.
