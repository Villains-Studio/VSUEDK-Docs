---
title: Simple Flashlight
---

# Simple Flashlight

The Flashlight Component is a spotlight that turns toward a scene-component target. The target supplies a look-at point; a separate rotation reference defines the space for pitch and yaw limits. The component interpolates toward the resulting rotation and supports replication on a replicated owner.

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
