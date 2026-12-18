---
title: Better UI
---

Better UI provides menu management and widget switching helpers. Use its menu manager to coordinate top-level screens and its switch operation for pages within a screen.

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
