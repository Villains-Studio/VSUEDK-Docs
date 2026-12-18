---
title: Inputs Handler System
---

import ArchitectureDiagram from "@site/src/components/ArchitectureDiagram";
import DesignerTypes from "@site/src/components/DesignerTypes";
import GuideJumpLinks from "@site/src/components/GuideJumpLinks";
import architectureDiagram from "@site/src/data/uml/inputs-handler-system.json";
import BlueprintNodeCatalog from "@site/src/components/BlueprintNodeCatalog";
import blueprintNodes from "@site/src/data/blueprints/inputs-handler-system.json";

# Inputs Handler System

Manages gameplay and UI Enhanced Input contexts through a local-player subsystem. Common contexts are distinct from mode-specific contexts.

<GuideJumpLinks designerTypes={architectureDiagram.designerTypes} />

<DesignerTypes data={architectureDiagram} blueprint={blueprintNodes} />

## Blueprint node reference

<BlueprintNodeCatalog data={blueprintNodes} architecture={architectureDiagram} guideSlug="inputs-handler-system" />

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

## Classes and settings

**`UInputsHandlerSystemSettings`** is registered at **Project Settings → Villains Studio → Inputs Handler System**. The settings define project defaults, not user preference persistence.

- **Mapping Contexts:** Common, Gameplay and UI are empty until you assign context assets. Use Common for shared actions, Gameplay for world interactions, and UI for menu navigation.
- **Contexts Behaviour** defaults to **Switch**. **Priority** overlays UI while retaining gameplay except for **Excluded Contexts**. Only list contexts that are also in Gameplay, since loading filters invalid entries and exclusions absent from Gameplay.
- **Priorities:** Common **0**, Gameplay **2**, UI **1**. The Priority policy does not then make UI the higher-priority mapping by magic; tune values for any conflicting keys and test them. Use Switch when you want ordinary gameplay contexts fully inactive during menus.
- **`FInputModeGameplay`** configures Game Only mode: **Show Mouse Cursor** off, **Flush Inputs** off, **Consume Capture Mouse Down** off by default. The implementation focuses the viewport on switching to gameplay.
- **`FInputModeUI`** configures Game and UI: cursor on, flush on, hide during capture off, center on viewport on, and **Do Not Lock** by default. This is not UI Only mode. Focus your menu explicitly if it needs keyboard or gamepad navigation.
- **`EContextsBehaviour`** selects the mapping strategy. **`EInputModeType`** tracks none/gameplay/UI. After controller reassignment, query the state and apply initial mode again if needed.

**`UInputsHandlerSubsystem`** is the Local Player Subsystem. Unreal creates it; setup loads contexts and controller binding resolves Enhanced Input and the device subsystem. Do not construct it manually or use it for server-side input. **`UInputsHandlerUtility`** is a Blueprint convenience library for mode switching, gamepad detection and user settings. It holds a single weak subsystem reference, so for multiple local players retrieve the explicit subsystem of the player you are controlling. **`FInputsHandlerSystemModule`** owns registration of the project settings.

## Blueprint usage

- Use **Set Mode Gameplay** and **Set Mode UI** on the active Local Player Subsystem; no inputs or return value. Calls for an already active mode or before valid initialization do not switch. The corresponding context-set events signal a completed switch without any event payload.
- **Add/Remove Common, Gameplay, UI and Excluded Mapping Context** each take a context asset. Invalid pointers are rejected. Adding to a group is different from making it active in every mode. Use registration-only tooling such as [Input Binding System](./input-binding-system.md) for user remapping settings.
- **Get All/Common/Gameplay/UI Mapping Contexts** return arrays. Indexed gameplay/UI getters accept an index (default 0) and return null for an invalid index or unavailable subsystem state. **Is Input Mode Gameplay/UI** returns the tracked state; both may be false when no mode has been set.
- **Get Enhanced Input User Settings** returns the engine user settings or null; enable those settings in Enhanced Input and wait for local initialization. **Is Using Gamepad** returns the current device flag, initially false; verify with actual input rather than only connecting a controller. **Get Normalized Mouse Position** returns a 2D value relative to viewport center; do not treat it as widget-local pixels.

## C++ usage

Add the `InputsHandlerSystem` dependency, acquire the live subsystem from the intended Local Player and use the same methods as Blueprint. Example for a project-owned menu controller:

```cpp
#include "InputsHandlerSubsystem.h"

void ApplyInventoryInput(UInputsHandlerSubsystem* Inputs, bool bInventoryOpen)
{
    if (!IsValid(Inputs)) return;
    if (bInventoryOpen && !Inputs->IsInputModeUI())
    {
        Inputs->SetModeUI();
    }
    else if (!bInventoryOpen && !Inputs->IsInputModeGameplay())
    {
        Inputs->SetModeGameplay();
    }
}
```

Test this from the owning client's menu only. For Priority mode, deliberately share a key between a gameplay action and a menu action, verify the winning binding, then exclude the gameplay context if that action must never occur in the menu.

## UML and architecture

<ArchitectureDiagram data={architectureDiagram} blueprint={blueprintNodes} diagramId="uml-inputs-handler-system" />
