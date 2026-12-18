---
title: Pop Up System
---

Register reusable widgets by Gameplay Tag and request them without passing the widget class and copy from every caller.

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
