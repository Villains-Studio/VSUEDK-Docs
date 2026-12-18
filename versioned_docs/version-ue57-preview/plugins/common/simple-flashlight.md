---
title: Simple Flashlight
---

import ArchitectureDiagram from "@site/src/components/ArchitectureDiagram";
import DesignerTypes from "@site/src/components/DesignerTypes";
import GuideJumpLinks from "@site/src/components/GuideJumpLinks";
import architectureDiagram from "@site/src/data/uml/simple-flashlight.json";
import BlueprintNodeCatalog from "@site/src/components/BlueprintNodeCatalog";
import blueprintNodes from "@site/src/data/blueprints/simple-flashlight.json";

# Simple Flashlight

The Flashlight Component is a spotlight that turns toward a scene-component target. The target supplies a look-at point; a separate rotation reference defines the space for pitch and yaw limits. The component interpolates toward the resulting rotation and supports replication on a replicated owner.

<GuideJumpLinks designerTypes={architectureDiagram.designerTypes} />

<DesignerTypes data={architectureDiagram} blueprint={blueprintNodes} />

## Blueprint node reference

<BlueprintNodeCatalog data={blueprintNodes} architecture={architectureDiagram} guideSlug="simple-flashlight" />

## Set up

1. Enable **SimpleFlashlight** and add a **Flashlight Component** to a Pawn Blueprint. Attach it at the origin of the beam, for example beside the camera or under a socket.
2. Add or select a **Scene Component** to be the look-at target. Position it in front of the desired direction, not at the light's location.
3. Select a rotation reference, such as a stable orientation component on the Pawn. During initialization, call **Init** on the flashlight and pass both the target and the reference.
4. Set pitch/yaw limits and rotation interpolation speed in the component defaults. In a networked project, replicate the owning Pawn and use the owning player's input to request a server change.

## Example: toggle a shoulder light

In the owning Pawn's Blueprint, map your input to **Server Toggle Active**. Use **Server Set Active** when your gameplay state already knows the desired on/off value; an explicit value is preferable to a toggle when reapplying state after an update. Bind **On Flashlight State Changed** to refresh a UI icon or indicator. Treat the indicator as a result of state, not the source of truth.

In C++, the component lives in `FlashlightComponent.h`, in the `SimpleFlashlight` module.

## Verify and troubleshoot

- Move the target around the reference and test that the beam stops at the configured clamps instead of rotating without limit. Compare a static target with a moving camera target.
- If the beam does not follow anything, check both **Init** parameters and ensure the target is distinct from the spotlight origin.
- If the beam rotates around an unexpected axis, choose a reference aligned to the intended local forward direction, then test with narrow symmetric limits.
- In a two-client test, toggle and rotate the light on the owning player's Pawn. Check the owning view and the other player's view separately. If only one sees it, verify actor replication and which machine owns the RPC sender.

## Multiplayer verification

Call **Init** on the instance that calculates aim: the locally controlled pawn instance, or the authority when attached to a non-pawn. Remote pawns do not calculate aim from their own target; they interpolate toward the replicated rotation. The target and reference passed to Init are component references, not synchronized aim points, so set them up explicitly on the correct instance after possession or when replacing either component. To verify the pitch/yaw limits, place the aim target beyond both angles; expected behavior is a clamped angle relative to the reference, not a clamp in world axes. Use a distinct aim target positioned ahead of the light, since a coincident target has no valid aim direction.


## Classes and component settings

**`UFlashlightComponent`** extends Unreal's **Spot Light Component** with aim smoothing, reference-relative pitch/yaw limits and replicated activation/aim. Add it to the player Blueprint like a spot light. Initial intensity is `1000` and absolute rotation is enabled; spot-light properties such as color and cone shape are still inherited. **Rotation Interp Speed** defaults to `8`; both **Pitch Min/Max** and **Yaw Min/Max** default to `-90°/+90°`. These properties are on the component in the Details panel, not project-wide settings. The target and reference begin unset and are supplied at runtime.

**`FSimpleFlashlightModule`** is the Unreal module's loading entry point, not an actor or a separate flashlight service. You do not need to look up or instantiate it from Blueprint or C++.

## Blueprint: aim and toggle from a character

1. Attach the component where light should come from. Add or locate a scene component ahead of the camera to serve as the aim point and select a component whose coordinate frame defines the yaw/pitch limits, such as a weapon mount or body pivot.
2. On the locally controlled pawn after ownership and components are ready, call **Init** with those two scene components. It assigns references and returns no status. Check them before the call; you will not get a Blueprint error pin if they are missing.
3. On the owning player input event, call **Server Toggle Active** (no arguments) or **Server Set Active** with the desired Boolean. These reliable calls request activation on the server; for UI, bind **On Flashlight State Changed** and use its new-active Boolean instead of assuming the input succeeded. For a subclass you can implement the **OnLightStateChanged** Blueprint event, while other objects can subscribe to the delegate.
4. Test with a client owning a replicated pawn and a second observer. Turn the light on/off on the owner and confirm visibility on both sides. Aim just inside and outside each limit and check that the observer sees a smoothed rotation. If rotation works but the light doesn't appear, inspect inherited intensity, cone and visibility as well as actor ownership.

## C++ usage

Add `SimpleFlashlight` as a consumer module dependency. Native code calls the same initialization and activation API. A project-specific derived component can override the native `OnLightStateChanged(bool)` hook. The internal aim-replication RPC is unreliable and managed by the component; do not make a separate reliable network call each frame.

```cpp
#include "FlashlightComponent.h"

// Illustrative: on the local pawn, once both references are ready.
if (Flashlight && AimTarget && BodyReference)
{
    Flashlight->Init(AimTarget, BodyReference);
    Flashlight->Server_SetActive(true);
}
```

Component behavior was read in source. The example Blueprint and observer test were not run in Unreal.

## UML and architecture

<ArchitectureDiagram data={architectureDiagram} blueprint={blueprintNodes} diagramId="uml-simple-flashlight" />
