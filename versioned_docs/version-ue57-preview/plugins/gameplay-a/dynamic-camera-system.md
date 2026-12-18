---
title: Dynamic Camera System
---

import ArchitectureDiagram from "@site/src/components/ArchitectureDiagram";
import DesignerTypes from "@site/src/components/DesignerTypes";
import GuideJumpLinks from "@site/src/components/GuideJumpLinks";
import architectureDiagram from "@site/src/data/uml/dynamic-camera-system.json";
import BlueprintNodeCatalog from "@site/src/components/BlueprintNodeCatalog";
import blueprintNodes from "@site/src/data/blueprints/dynamic-camera-system.json";

# Dynamic Camera System

Provides a player camera manager, tagged modifiers and an optional spring-arm implementation.

<GuideJumpLinks designerTypes={architectureDiagram.designerTypes} />

<DesignerTypes data={architectureDiagram} blueprint={blueprintNodes} />

## Blueprint node reference

<BlueprintNodeCatalog data={blueprintNodes} architecture={architectureDiagram} guideSlug="dynamic-camera-system" />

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

## Classes and authoring defaults

- **`AGvPlayerCameraManager`** is the camera manager to set on your Player Controller. Add your modifier classes to the engine's default modifier list. At Begin Play the manager initializes framework modifiers and stores each by its **Modifier Tag**. The first matching entry wins; duplicates log a warning.
- **`UGvCameraModifier`** is the common native modifier type. Set a unique tag on derived classes. For a native modifier, implement the camera update and use the transition helper with an `FCameraInfo` offset, transition seconds, mutable view and frame delta time; its bool reports whether the transition is complete. Initialize through the camera manager's lifecycle, not by manually allocating a modifier.
- **`UBlueprintCameraModifier`** runs Blueprint rules for applying/releasing a preset. Assign **Custom POV** in Class Defaults. **Has Priority** defaults off; when true the active modifier can stop later modifiers from applying. **Transition Time In/Out** each default to **0.01 seconds**. The implementation uses the first Player Controller's Character during initialization, so confirm possession and avoid assuming split-screen support. The **On Enable** hook is called when added to a camera; do not assume it also fires on every game-driven re-enable.
- **`UCameraPOV`** is the reusable Data Asset storing one **POV** struct. Author a separate asset per effect when different changes or ownership are needed.
- **`FCameraInfo`** carries additive field of view, spring-arm length, depth-of-field focal distance, camera-relative position and rotation offsets. All start at zero. Use zero as a neutral baseline and change only one field until the layer works.
- **`UGvSpringArmComponent`** is the optional custom arm for a Character. Attach the Camera to the arm and set **Base Target Arm Length** explicitly (native default **0**). It enables Pawn control rotation, **Apply Custom Blend Location** is on and **Show Blend Location Debug** is off. Disable custom blending to compare against the engine's normal collision behavior. The temporary per-frame length modifier is cleared after the arm update; change the base property for permanent length changes.
- **`FDynamicCameraSystemModule`** is Unreal module registration; no manually created gameplay object.

## Blueprint usage

Use a Blueprint derived from Blueprint Camera Modifier and implement **Apply Modifier In** (Character context in, bool out) for the desired active condition, such as running. If it returns false, **Apply Modifier Out** decides whether to perform a return transition; false disables the modifier without that transition. The default implementations return true, so implement your condition explicitly. **Begin Play** receives the Character during framework initialization. Use **Try Get Modifier by Tag** (tag in, modifier or null out) from the framework manager before invoking ordinary Unreal modifier controls.

## C++ usage and verification

Copy the same architecture from native game code with a `DynamicCameraSystem` dependency. Retrieve the modifier from the correct player's `AGvPlayerCameraManager` by tag, null-check it and use inherited camera modifier controls. Test a tiny virtual demo with a +5-degree FOV offset first, then an arm-length change. If only arm length is ignored, confirm the view target contains a GV spring arm and configure its base length; a stock Spring Arm is not the custom-offset receiver. Finally test moving behind a wall and recovering from obstruction before enabling compound modifiers.

## UML and architecture

<ArchitectureDiagram data={architectureDiagram} blueprint={blueprintNodes} diagramId="uml-dynamic-camera-system" />
