---
title: Input Binding System
---

import ArchitectureDiagram from "@site/src/components/ArchitectureDiagram";
import DesignerTypes from "@site/src/components/DesignerTypes";
import GuideJumpLinks from "@site/src/components/GuideJumpLinks";
import architectureDiagram from "@site/src/data/uml/input-binding-system.json";
import BlueprintNodeCatalog from "@site/src/components/BlueprintNodeCatalog";
import blueprintNodes from "@site/src/data/blueprints/input-binding-system.json";

# Input Binding System

Connects project Blueprint code to Enhanced Input user settings and registration for remappable contexts, not a finished rebinding menu.

<GuideJumpLinks designerTypes={architectureDiagram.designerTypes} />

<DesignerTypes data={architectureDiagram} blueprint={blueprintNodes} />

## Blueprint node reference

<BlueprintNodeCatalog data={blueprintNodes} architecture={architectureDiagram} guideSlug="input-binding-system" />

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

## Classes and settings

**`UInputBindingComponent`** is an abstract Blueprintable Actor Component, not a finished rebinding widget. Enable Enhanced Input user settings, then create a Blueprint derived from Input Binding Component. Set **Input Mapping Contexts** in that Blueprint's **Input** defaults (empty until configured). The component exposes **Input User Settings** read-only; it acquires that object during Begin Play from the first Player Controller's Local Player. The initialization path expects that controller, Local Player and Enhanced Input subsystem to exist and is not safe to treat as dedicated-server functionality.

**`FInputBindingSystemModule`** is registration only. Mapping contexts, the key profile and the user settings are Unreal Enhanced Input classes, not extra native types to create in this plugin.

## Required Blueprint overrides

- **Is Mapping Context Registered** takes the context and returns true when the current user settings already know it. Initialization calls this first for each configured context.
- **Register Input Mapping Context** takes the same context and returns the registration result from your Enhanced Input user-settings adapter. The component calls it only when the preceding check returns false. Initialization does not inspect that result; use your Blueprint to log a failure and keep UI state consistent.
- **Get Current Key Profile** returns the player's active Enhanced Input mappable key profile, or no profile if user settings are unavailable. This is a Blueprint extension hook. The native initializer does not use it to create or activate a profile.

Check the mapping asset uses a stable, player-mappable name distinct from its displayed label. Register once, then let an Enhanced Input context manager activate the right bindings, and let your project controls menu perform the actual map/reset/save workflow. Registration by itself does not change the active key or save the settings.

## C++ usage and verification

You can depend on `InputBindingSystem` to reference the component from C++, but the plugin's three main hooks are Blueprint-implementable events, not native virtual policy callbacks. For an all-native rebinding flow, use Unreal's Enhanced Input user-settings API directly and resolve it from the intended Local Player. Validate a simple example before using this for the whole menu: bind a single inspection action, deliberately attempt an invalid rebind, then bind a valid key and restart to verify persistence. Test the active context and rebound key separately; a successful registration with an inactive context should not trigger the inspection action.

## UML and architecture

<ArchitectureDiagram data={architectureDiagram} blueprint={blueprintNodes} diagramId="uml-input-binding-system" />
