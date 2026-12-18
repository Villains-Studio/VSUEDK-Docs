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

## Verify in a test map

Open and close the pause screen repeatedly. Confirm movement cannot leak through the menu and the common action remains callable. Check keyboard, mouse and gamepad independently.

## Troubleshooting

If one action fires twice, inspect active contexts and their priorities. Input context does not guarantee widget focus. For multiple local players use the intended player's subsystem rather than assuming a static wrapper picks it.
