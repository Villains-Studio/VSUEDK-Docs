---
title: Pop Up System
---

import ArchitectureDiagram from "@site/src/components/ArchitectureDiagram";
import DesignerTypes from "@site/src/components/DesignerTypes";
import GuideJumpLinks from "@site/src/components/GuideJumpLinks";
import architectureDiagram from "@site/src/data/uml/pop-up-system.json";
import BlueprintNodeCatalog from "@site/src/components/BlueprintNodeCatalog";
import blueprintNodes from "@site/src/data/blueprints/pop-up-system.json";

Register reusable widgets by Gameplay Tag and request them without passing the widget class and copy from every caller.

<GuideJumpLinks designerTypes={architectureDiagram.designerTypes} />

<DesignerTypes data={architectureDiagram} blueprint={blueprintNodes} />

## Blueprint node reference

<BlueprintNodeCatalog data={blueprintNodes} architecture={architectureDiagram} guideSlug="pop-up-system" />

## Create and register a pop-up

1. Enable the plugin. Define a Gameplay Tag such as UI.Popup.Controls and create the Widget Blueprint to display it.
2. Implement the Pop Up interface on the widget (or use an existing compatible base). Implement **Init Pop Up** to read the supplied data and **Remove Pop Up** for any widget-specific cleanup.
3. Create a Pop Up Register data asset and add a Pop Ups entry with the tag, widget class, title and message. Use Parameters for any additional context your widget is designed to read.
4. Assign the register in Pop Up System settings. From your Blueprint, call **Add Pop Up** with the configured tag. Use **Is Pop Up Active** or **Try Get Active Pop Up** when another UI flow needs to inspect it.
5. Use **Hide Pop Up** and **Show Pop Up** to change visibility without discarding it. Use **Remove Pop Up** when the current instance is done.

## Example: controls help

Register a Controls pop-up with a short message and an optional hint parameter. Open it from a pause-menu Help button, hide and show it once, then remove it through Close. Add it again and verify it initializes correctly.

## Verify and troubleshoot

If nothing appears, first check the settings point to the correct register and the requested tag exactly matches its entry. Verify the widget implements the expected interface and actually displays the published title or message. Check active state separately from visibility; a hidden pop-up is not the same as a removed one.

## Creation and removal lifecycle

The subsystem loads the configured register during initialization, builds a tag lookup and then makes its utility available. Set the register before play and restart the session after changing it. The active map allows **one instance per tag**. **Add Pop Up** returns no new widget for an active tag; call **Show Pop Up** if it is only hidden. The implementation assigns new pop-ups to the world's first Player Controller and adds them to the viewport before invoking **Init Pop Up**.

In **Remove Pop Up**, the subsystem invokes your widget's interface event and then forgets the entry. Implement that event to call **Remove From Parent** (or do it at the end of your closing animation). Conversely, do not remove only the widget from its parent without updating the subsystem; it can remain marked active and block reopening. Hide sets collapsed visibility and does not call removal.

### Blueprint check

In your widget, **Init Pop Up → Break Pop Up Data → set title and message**; **Remove Pop Up (interface event) → Remove From Parent**. In the pause menu, call the **utility** Remove Pop Up using the controls tag, not the interface event by itself. Verify duplicate adds, hide and show and a full remove/re-add cycle. For per-player split-screen screens, the built-in first-controller ownership is not enough on its own. For networked play, send each player the relevant event through your game and display the pop-up locally.

## Class reference: authoring and lifecycle

- **UPopUpRegister — Data Asset.** Create the register, then add one **FPopUpData** row per unique Gameplay Tag and assign the asset in project settings. During initialization, the register produces a native tag-to-row map. Duplicate tags after a valid first occurrence are skipped with a warning. Rows that refer to an invalid class or a class missing the interface are also skipped. Use the log after a fresh session to catch these failures.
- **FPopUpData — row definition.** Supply the exact Gameplay Tag and a UUserWidget subclass implementing the Pop Up interface. Title, Message and the style fields are data passed to that widget, not automatically applied by the subsystem. The optional **Parameters** field maps string keys to object references; agree on key/type conventions with your widget and check a returned object before casting. Keep the primary text readable if no parameter exists.
- **UPopUpSystemSettings — project settings object.** In **Project Settings → Villains Studio → Pop Up System**, set **Pop Up Register**. It is an unassigned soft reference until configured by the project. Restart the test session after changing the asset or rows: the subsystem loads and maps them during startup, not every Add call. There are no separate widget behavior flags here.
- **UPopUp / IPopUp — widget interface.** In Blueprint, open the Widget Blueprint's Class Settings and add the Pop Up interface. Implement **Init Pop Up** to read the row and display its data. Implement **Remove Pop Up** to clean up and call **Remove From Parent**. The reflected interface allows the subsystem to dispatch those events to a valid Blueprint class. In native code implement the interface on your UUserWidget subclass and provide the matching event implementations.
- **UPopUpManagerSubsystem — engine-owned World subsystem.** It synchronously loads the register, owns the active widget map and uses the world's first Player Controller to create a widget. A new widget is added to the viewport and marked active before the Init Pop Up callback, so it can already be queried by tag from within initialization. It sends removal through the interface and immediately forgets the active entry. A closing animation can temporarily still render an old widget after that tag has become available again; guard reopening in your project if overlap is unacceptable.
- **UPopUpSystemUtility — Blueprint/C++ facade.** Carries the registration of the manager for convenience; use its nodes from local UI handlers or use direct subsystem lookup in a known world from C++ instead of assuming static routing points to the right world in a multiple-PIE setup. If there is no manager, the facade has no active widget to return.
- **FPopUpSystemModule — engine-owned registration.** It registers the project settings entry, not each pop-up row. Enable the plugin before creating your register and add PopUpSystem as a C++ module dependency if you use native headers.

## Data settings and presentation defaults

**Widget Class** and **Tag** must be supplied for intentional routing; **Title** and **Message** start blank. **Customize Title Style** and **Customize Message Style** default off. When you implement those flags in the widget, honor the chosen Title Font and Message Font, Title Justification (Center), Message Justification (Left), and optional Message Padding. None of the native code updates a Text Block automatically. If localization and text formatting matter, decide in your UI layer how to map the string fields to localized text, or pass project-authored data via a parameter rather than treating plain strings as complete localization setup.

## Blueprint operation reference

- **Add Pop Up(Tag)** returns the created Widget or null. Common failure cases are an unloaded/empty register, unlisted tag, duplicate active tag, a class excluded by validation, or inability to construct the widget in that local context. After creating a pop-up, rely on its Init interface event instead of manually calling the same event a second time.
- **Try Get Active Pop Up(Tag, Out Pop Up Widget)** returns a boolean and output widget so the caller can update or cast a current instance. **Is Pop Up Active(Tag)** means the tag is tracked; hidden instances still count.
- **Hide Pop Up(Tag)** sets Collapsed and **Show Pop Up(Tag)** sets Visible. Both act on an existing entry and do not replay initialization. The all-variants iterate current tracked widgets, so they do not create an empty screen's register entries.
- **Remove Pop Up(Tag)** sends the interface message and removes tracking. **Remove All Pop Ups** processes the active tags. For consistent animation behavior, avoid directly removing the widget from its parent without updating subsystem state, or calling the same utility removal recursively from the interface callback.

### Original project example: local accessibility hints

Define a unique tag for the controls hint and register the row with the Hint Widget class and a short message. On a pause-menu Help button, **Try Get Active Pop Up**; if a widget exists, call **Show Pop Up**, otherwise call **Add Pop Up**. In the Hint Widget's **Init Pop Up**, set title, message and optional style overrides on the bound text. On Close, call the library **Remove Pop Up** using the controls tag; let the widget's removal interface request take it out of the viewport. Test repeated clicks, restarting after changing a row, and removing while hidden. Test one client and one more local viewport separately if you support split-screen; this class does not choose player-specific owners.

## C++ usage and boundaries

Native logic can include **Utility/PopUpSystemUtility.h** for the same tag-based calls or fetch **UPopUpManagerSubsystem** from an explicitly known local world. Always check the returned widget before casting or binding. Do not equate adding a local hint with sending a message to another client. When a gameplay event should open a hint for multiple players, distribute that game event through your own authoritative game logic and invoke presentation on each intended recipient.

## UML and architecture

<ArchitectureDiagram data={architectureDiagram} blueprint={blueprintNodes} diagramId="uml-pop-up-system" />
