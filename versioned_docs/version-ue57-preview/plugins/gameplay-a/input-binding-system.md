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

## Verify in a test map

Test the default binding, change it and reopen the menu. If the project supports key persistence, restart the test session and confirm that the profile retained the change.

## Troubleshooting

Registering a context for remapping is not the same as making it active for input. Inspect local-player initialization and the enabled user settings if they are missing. Verify split-screen separately.
