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
