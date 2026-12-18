---
title: Dynamic Camera System
---

# Dynamic Camera System

Provides a player camera manager, tagged modifiers and an optional spring-arm implementation.

## Set up

Enable DynamicCameraSystem. Assign a Blueprint or C++ subclass of AGvPlayerCameraManager as the Player Camera Manager Class for the controller that actually possesses the pawn. Configure its modifier classes and unique gameplay tags. Query with TryGetModifierByTag after initialization and handle a missing modifier. Use UGvSpringArmComponent in a character camera rig where appropriate.

## Example

Build a third-person inspection mode that shortens the boom while an interaction is held. Get ordinary follow working first, then introduce one modifier with a unique tag. Do not let the widget replace the camera manager directly.

### Ownership checklist
- The `AGvPlayerCameraManager` owns the camera modifiers and exposes `TryGetModifierByTag`.
- The character's `UGvSpringArmComponent` owns its arm collision and blending behavior.
- The game owns transitions between modes. Use one explicit mode entry and one exit instead of writing to the camera from several callbacks.

## Startup, lookup, and layer testing

Set the framework camera manager class on the Player Controller. At Begin Play the manager initializes supported camera modifiers already in its list and indexes them by tag. Duplicate tags are skipped, so give each addressable modifier a unique valid tag. Try Get Modifier by Tag can return null; handle that before attempting to enable or tune a layer. Test one modifier in isolation, then combine two (for example a sprint field-of-view layer and a menu camera layer) and check the final view when either is disabled. Drive view changes on the owning player's camera; replicate only the gameplay signals that inform remote views or spectators, not the assumption that modifier calls travel over the network.

## Verify in a test map

Toggle the mode in open space and near a wall. Confirm both the expected manager and boom are active, then check whether the camera returns to its baseline on release.

## Troubleshooting

A missing modifier may indicate the wrong controller or tag. Test the boom's collision separately from modifier blend behavior. Camera behavior is local presentation; verify spectator setups separately.
