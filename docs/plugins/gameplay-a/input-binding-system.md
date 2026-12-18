---
title: Input Binding System
---

# Input Binding System

Connects project Blueprint code to Enhanced Input user settings and registration for remappable contexts, not a finished rebinding menu.

## Set up

Enable EnhancedInput and InputBindingSystem and turn on Enhanced Input user settings. Create a concrete Blueprint subclass of the abstract UInputBindingComponent. Use it where the first player controller has an initialized local player; the baseline is not suitable for a server-only actor. List the remappable Mapping Context assets and implement IsMappingContextRegistered, RegisterInputMappingContext and GetCurrentKeyProfile against the correct Enhanced Input settings.

## Example

Register a Toggle Map action context. Use a minimal widget to show its current key, rebind it once via Enhanced Input settings, and refresh the label and gameplay mapping as needed.

### Keep these operations distinct
- **Register** the mapping context with user settings before you expect it in a mappable profile.
- **Activate** the context through your player's input stack before expecting input callbacks.
- **Query** the current profile when displaying a binding; do not hard-code the first key in a widget.
- **Save** or reload user settings through the project's Enhanced Input path if persistence is a requirement.

## Registering is not activating

On Begin Play, the component obtains the first Player Controller's local Enhanced Input User Settings and registers configured mapping contexts that are not already registered. Registration populates settings for remapping; it does not activate gameplay input. Keep activation separate, for example in the [Inputs Handler System](./inputs-handler-system.md). The component is not an authoritative inventory or replication mechanism.

For a Blueprint settings menu, declare one player-mappable action with a stable mapping name, open the settings after the local controller exists, read the current key profile, then map a different key and handle a mapping failure before updating the display. Save through the Enhanced Input user-settings API if the change should survive restart. Test the new key in an active context, then restart and verify persistence. Do not put this first-local-controller setup on a dedicated server, every remote character, or a split-screen pawn whose settings should belong to another local player.

## Verify in a test map

Test the default binding, change it and reopen the menu. If the project supports key persistence, restart the test session and confirm that the profile retained the change.

## Troubleshooting

Registering a context for remapping is not the same as making it active for input. Inspect local-player initialization and the enabled user settings if they are missing. Verify split-screen separately.
