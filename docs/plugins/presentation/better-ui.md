---
title: Better UI
---

import ArchitectureDiagram from "@site/src/components/ArchitectureDiagram";
import DesignerTypes from "@site/src/components/DesignerTypes";
import GuideJumpLinks from "@site/src/components/GuideJumpLinks";
import architectureDiagram from "@site/src/data/uml/better-ui.json";
import BlueprintNodeCatalog from "@site/src/components/BlueprintNodeCatalog";
import blueprintNodes from "@site/src/data/blueprints/better-ui.json";

Better UI provides menu management and widget switching helpers. Use its menu manager to coordinate top-level screens and its switch operation for pages within a screen.

<GuideJumpLinks designerTypes={architectureDiagram.designerTypes} />

<DesignerTypes data={architectureDiagram} blueprint={blueprintNodes} />

## Blueprint node reference

<BlueprintNodeCatalog data={blueprintNodes} architecture={architectureDiagram} guideSlug="better-ui" />

## Manage top-level menus

1. Enable the plugin with Custom Settings System and Inputs Glyphs System available, then define distinct Gameplay Tags for your menus, such as UI.Menu.Inventory and UI.Menu.Settings.
2. Create Widget Blueprints based on Menu Widget. Configure the open and closed visibility and use the open/close events to drive optional animation or focus changes.
3. Add a Menu Manager component to an actor responsible for those local menus. Create the widgets for the intended local player and register each with **Add Menu**, its tag and a suitable Z-order.
4. Wire input to **Toggle Menu** with the matching tag. Call **Close Current Menu** for your explicit back action, and **Set Locked State** if the current game flow must prevent changes.
5. Review the Better UI settings for how to handle a second menu request: block a new opening, switch menus or close the current menu.

## Example: inventory tabs

Inside the Inventory widget, add a Widget Switcher with Equipment and Items pages and a panel containing corresponding selectors. Create a switch operation with the container factory node. Match selector order to page order; wire next and previous inputs to the operation. Use Better Widget focus/selection events to make the active selector visually distinct.

## Verify and troubleshoot

Check keyboard, gamepad and mouse separately and review the Better UI navigation switches. Verify that close really returns you to the expected view; the menu widget's closed visibility and focus are separate concerns. If the wrong page opens, check selector and page indices before changing key bindings.

## Menu and tab lifecycle

Register menu widgets **after** the manager has begun play and before posting input requests. Registration initializes the widget and puts it in the viewport in its closed state; do not also add that same widget from the caller. Reusing the same tag is rejected. **Toggle Menu** closes the current menu when asked to toggle the same tag. When another menu is requested, **Block New Openings** leaves it alone, **Switch Menu** closes it and opens the requested one, and **Close Current Menu** only closes the old menu. A locked toggle can still return a valid widget pointer without opening it. Use open/closed state or **On Menu Opened** and **On Menu Closed** to react, not the returned pointer alone.

For a child page, use **Create Better Switch Operation With Container** after the Widget Switcher and selector panel exist. It reads only direct panel children of type Better Widget, so avoid wrapping each selector in another panel without supplying an explicit selector list. Match order and count to the switcher pages. Next and previous wrap at the ends. A page that implements the switcher interface can react when selected. The operation unbinds its selector events when the owner widget is destroyed.

### Blueprint integration test

**Begin Play → Create the two Menu Widget subclasses → Add Menu (different tags) → bind menu action → Toggle Menu**. Run the same actions under each configured behavior. Use the manager events to set focus and input mode in your game, then verify moving focus between selectors leaves the right page active. These are local widget controls; neither menu state nor tab selection is replicated automatically. The Slate navigation switches change application navigation and are not per-menu input mappings.

## Bundled editor assets

With **Show Plugin Content** enabled in the Content Browser, you can inspect bundled button, selector, slider and settings widgets. Their graph wiring is content, not a guarantee of engine behavior across projects. Duplicate an example into your project before customizing it, and verify its fonts, input glyph configuration, settings bindings and focus order independently. The native menu and tab example above does not require the bundled settings panels.

## Class reference: menus and navigation

- **UMenuManager — Actor Component.** Add to a local UI-owning actor and create each Menu Widget for the correct owning controller. **Add Menu(Tag, Widget, Z Order)** registers and initializes the widget, default Z-order 0; invalid widgets or duplicate tags are rejected and logged. Call **Toggle Menu(Tag)** for the configured multi-menu policy. **Close Current Menu** is an explicit close and does not consult the toggle lock. Bind the manager's open/close delegates if the local HUD must adjust its input mode with transitions.
- **UMenuWidget — top-level widget base.** Make a Widget Blueprint subclass, set its visibility defaults, then instantiate it with its owning player and register it with the manager. **On Open** and **On Close** are custom behavior hooks; native logic handles visibility and focus and broadcasts separate widget-level events. **Close** asks the owning manager to close this widget; **Is Open**, **Get Menu Tag** and **Get Menu Manager** report its current binding. Do not initialize a menu without an owning controller or expect it to change gameplay input routing by itself.
- **UBetterUISettings — Project Settings → Villains Studio → Better UI.** **Menu Behaviour** defaults to Switch Menu. Its enum, **EMenuBehaviour**, also offers Block New Openings and Close Current Menu. **Tab Navigation** and **Analog Navigation** default off, **Key Navigation** defaults on. Adjust the switches for project-level navigation; they are not analog gameplay sensitivity or per-widget focus rules.
- **UBetterUISubsystem — engine-created Game Instance subsystem.** Applies Better UI navigation flags to the Slate configuration during initialization. Do not instantiate it or call it per menu. These flags affect shared Slate navigation rather than creating independent widget input bindings. Test with your Common UI or Enhanced Input configuration if you use either.
- **UBetterUIEventsHandlerSubsystem — engine-created Local Player subsystem.** Use it to route the player's back, confirm, right-select and left-select intent. **Request Back**, **Request Confirm**, **Request Right Select** and **Request Left Select** broadcast corresponding delegates; they neither bind project inputs nor close/switch a widget on their own. Bind in the local UI controller, forward the desired request from input, and remove temporary listeners when the screen goes away.
- **UBetterUIUtility — stateless metadata nodes.** **Get Project Name** returns the application's project name and **Get Project Version** reads the project version from game settings. Connect them to a debug/footer widget. Set a project version explicitly if you want meaningful output, rather than expecting it to infer an engine version or commit.
- **FBetterUIModule — engine-owned registration.** It supplies the settings entry. Enable Better UI and its declared Custom Settings System and Inputs Glyphs System dependencies. It is not a menu manager or widget base. The plugin config contains migration redirects; reopen existing widgets and verify they still bind after an upgrade.

## Class reference: selection, tabs, and settings interfaces

- **UBetterWidget — reusable selector base.** Make a Widget Blueprint subclass for each tab selector, a list row or a focusable control. It exposes **Set Focus Desired Widget**, **Unfocus**, and selected/deselected events; implement **On Select Widget** and **On Deselect Widget** to set visuals and **Can Focus/Unfocus** to control allowed transitions. By default the target is itself and unfocus falls back to the viewport if no alternate target is supplied. When using a Button, verify actual focus routing, especially if the Button is wrapped in another root panel.
- **UBetterUIOperationsFactory — switcher construction.** Use **Create Better Switch Operation With Container(Owner, Switcher, Container)** to take direct Better Widget children in panel order. Use the explicit selector list variant for nested layouts; its native symbol is **CreateBetterSwichOperation**. Either returns null for an invalid owner, absent switcher, or empty selector collection. Build the operation after the widget hierarchy is present and retain its reference in the owner.
- **UBetterSwitchOperation — runtime selection/page binding.** Each index links a selector to the corresponding Widget Switcher page. **Set Active Widget Index(Index)** selects by zero-based position; invalid indices warn and don't change the active page. **Activate Next/Previous Widget** wraps through the page count. Use **Get Active Widget Index**, **Get Selectable Active Widget**, **Get Switcher Active Widget** and **On Widget Switched** for other UI. Keep counts and order aligned: the switcher can change page while the corresponding selector/highlight is missing. Set the initial index explicitly after creating the operation. The owner teardown unbinds the selectors.
- **UBetterFocusableWidget / IBetterFocusableWidget** is the reflected/native focus contract. Override **Get Widget Focus Target** to point to a compatible child widget, and **Get Widget Unfocus Target** when moving away should focus another control. Returning null does not create focus; test the widget's focusable flag and owning player as well.
- **UBetterSelectableWidget / IBetterSelectableWidget** describes select/deselect operations. **Select Widget** and **Deselect Widget** work as Blueprint interface calls. Native implementations provide selection methods with explicit event-dispatch flags. Start from Better Widget if you need its native focus-to-selection integration without reimplementing it.
- **UBetterSwitcherObject / IBetterSwitcherObject** is optional on a Widget Switcher page. Implement **Switcher Activated Widget** for a page-specific refresh whenever the operation activates it. Use the owner to manage deactivation if needed; this interface supplies an activation hook, not a paired shutdown hook.
- **UBetterSettingsCustomOption / IBetterSettingsCustomOption** lets a settings-option widget identify itself through **Get Tag**. Add this interface to your project widget and return a configured settings tag; the interface does not persist values or pick a storage backend.
- **UBetterSettingsPanel / IBetterSettingsPanel** gives a panel a **Reset Settings To Defaults** hook. Implement the desired reset explicitly against your settings source, then refresh visible controls. The interface itself does not know which platform values, presets or user settings to change. Bundled settings Widget Blueprints are content; inspect and verify their graph before basing your storage or input assumptions on them.

## Defaults and validation workflow

**Menu Widget defaults**: Open Visibility is Visible; Close Visibility is Collapsed; Z-order is 0, and a manager registration's Z-order replaces it. **Better Widget defaults**: Mouse Enter Focuses on, Mouse Leave Unfocuses off, Select On Add Focus on, Deselect On Remove Focus on. Disable hover-driven focus for a control if mouse movement should not affect keyboard/gamepad selection, then test both input paths explicitly.

**Blueprint wiring:** create the inventory menu and register it; build a two-page switch operation; call **Set Active Widget Index(0)**; connect request-left/right from the Local Player events subsystem to previous/next only while inventory is active. Connect request-back to the manager's explicit close while the menu is open. Toggle inventory closed, then back open and verify focus, the current selector and page contents. Use **Get Current Open Menu**, **Get Menu By Tag**, **Is Locked**, **Is Menu Open** and **Is Any Menu Open** to diagnose the manager separately from Slate input focus.

**Native API:** use the BetterUI module dependency and the manager/widget/factory headers for the equivalent calls. Prefer the policy-aware **ToggleMenu** for normal input. Native **OpenMenu** and **CloseMenu** are lower-level methods and not a substitute for policy or owning-player checks. Route inputs and UI context on the owning client; widget visibility, focus and tab index are not network state.

## UML and architecture

<ArchitectureDiagram data={architectureDiagram} blueprint={blueprintNodes} diagramId="uml-better-ui" />
