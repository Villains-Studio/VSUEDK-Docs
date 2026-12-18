---
title: Hit Detection System
---

import ArchitectureDiagram from "@site/src/components/ArchitectureDiagram";
import DesignerTypes from "@site/src/components/DesignerTypes";
import GuideJumpLinks from "@site/src/components/GuideJumpLinks";
import architectureDiagram from "@site/src/data/uml/hit-detection-system.json";
import BlueprintNodeCatalog from "@site/src/components/BlueprintNodeCatalog";
import blueprintNodes from "@site/src/data/blueprints/hit-detection-system.json";

# Hit Detection System

Routes virtual game damage and hit details through configurable processors and listeners. It does not replace your health model.

<GuideJumpLinks designerTypes={architectureDiagram.designerTypes} />

<DesignerTypes data={architectureDiagram} blueprint={blueprintNodes} />

## Blueprint node reference

<BlueprintNodeCatalog data={blueprintNodes} architecture={architectureDiagram} guideSlug="hit-detection-system" />

## Set up

Enable HitDetectionSystem, add UHitBoxManager to the receiving game actor and bind the damage event appropriate to the test. Start without bone-specific routing; enable it and assign UHitBoxBonesData only when the mesh needs it. UHitDetectionUtility exposes ApplyDamage, ApplyPointDamage and radial helpers; pass valid context and keep authority behavior explicit.

## Example

Use a practice target that prints base and processed values. Run one generic damage event before introducing a virtual point-hit marker. Add one damage processor at a time and inspect the state before adding feedback or UI.

### Minimal generic damage call
With a validated target, instigator, and cause from your virtual game action:
```cpp
UHitDetectionUtility::ApplyDamage(
    PracticeTarget, ScoreDamage, DamageType, InstigatorController,
    SourceActor, /*bServerOnly=*/true);
```
Bind `OnHitBoxAnyDamage` for a generic test or `OnHitBoxPointDamage` / `OnHitBoxRadialDamage` when exercising that specific route. Keep one observer responsible for applying any resulting health change.

## Separate applying damage from interpreting it

The helper applies Unreal's damage events. Receiver configuration determines how those events map to hit zones and gameplay outcomes; a trace alone does not grant damage. For point damage, keep the full Hit Result to carry bone and surface information; for radial effects, provide a valid damage-causing actor for world context and test inside, outside and behind the prevention collision channel. Validate the damaged actor before calling a helper. The framework server-only option skips client net mode and allows standalone/listen/dedicated authority; it is not an RPC. On a networked test target check that the authoritative health changes once and that client feedback is driven exactly once by the project's replication/presentation path.

## Verify in a test map

Check that one authoritative event results in one state update. For point hits inspect the hit component and bone; for an area effect verify collision and the ignore list separately.

## Troubleshooting

Trace and damage application are different steps. Check both before altering game values. Do not apply a second copy of the damage from a cosmetic client listener.

## Classes and settings

- **`UHitBoxManager`** is the receiver component on your virtual target. It connects to Unreal damage delegates and registers matching hit-zone handlers at Begin Play. **Use Hit Box per Bones** and **Notify Perform Hit** default on. The bone-processing path also needs a valid **Hit Box Bones Data** asset. **Receive Damage Cooldown** defaults to **0 seconds**, so first test without cooldown. Add project-specific **Damage Processors** in its instanced list. The component produces events; put health/state mutation in one authoritative consumer, not in every overlapping listener.
- **`UHitBoxBonesData`** is a Primary Data Asset for skeletal receivers. Assign a **Physics Asset** in its editor section to populate **Damage Processors per Bone**, then configure individual bone entries. Changing the Physics Asset rebuilds the bone map, so avoid doing so casually after tuning. Each **`FBoneDamageProcessorData`** entry starts with multiplier **1** and can carry that bone's processors.
- **`UDamageProcessor`** is the extension type. Override **Process Any Damage**, **Process Point Damage** or **Process Radial Damage** to return the numeric transformed damage. Base implementations return input unchanged. The point form receives the component, bone, hit direction and location; the radial form receives origin and Hit Result. Override only what you use, and keep processing deterministic so you can test it in isolation.
- **`UHitZoneBox`**, **`UHitZoneCapsule`** and **`UHitZoneSphere`** are collision component shapes for specific target areas. Add the shape that matches the game art, set its collision response, and attach it to the relevant mesh/socket if needed. The manager discovers them through **`UHitZone` / `IHitZone`**; custom shapes must return their valid handler through **Get Hit Zone Handler**.
- **`UHitZoneHandler`** owns a shape's options and point/radial events. Set **Receive Radial Damage** deliberately for area tests. **Multiplier** defaults to **1** and applies after the handler's processors. **Bone Redirector Mode** can emit no redirected name, a custom name, or the attached socket/bone name; the custom name defaults to **None**. The framework initializes handlers automatically; do not bind them as unrelated global managers.
- **`UHitDetectionSubsystem`** is the Local Player Subsystem for player-performed-hit feedback, not the authority or health receiver. Its **On Player Performed Hit** payload **`FHitDetectionEventData`** includes the target, causer, hit location, normal/direction, bone, multiplier, base damage and total damage. **`FDamageEventData`** is the receiver's native staging record for generic, point or radial notifications; use the manager's events rather than modifying that storage. **`FHitDetectionSystemModule`** is registration only.

## Blueprint usage

Use **Apply Damage** (target, amount, damage type, instigator and causer) for a generic prototype; it returns Unreal's applied amount. **Apply Point Damage** takes the same attribution plus the Hit Result and directional input, returning an amount. For a virtual area pulse use **Apply Radial Damage** with origin, radius, ignore list and a valid causer, or the falloff variant with inner/outer limits and minimum damage. Radial variants return bool. Radial full damage defaults off and prevention channel defaults **Visibility** on the simple variant. These methods default to **Server Only**, meaning they skip client mode rather than forwarding requests to an authority. In the receiver use **On Hit Box Any/Point/Radial Damage** only as appropriate for your gameplay; for example, apply state mutation in point processing and log generic events without applying a second health change.

## C++ usage and verification

**`UHitDetectionUtility`** is the Blueprint/static C++ library for applying these Unreal damage forms. Depend on the runtime `HitDetectionSystem` module, check the target pointer before any/point calls, and preserve the original Hit Result for skeletal processing. Use the existing native trial example above for a baseline, then hit two virtual target zones with known differences in their multipliers. Confirm base and total damage separately, compare collision responses, and repeat with a nonzero cooldown to verify the second nearby event is blocked as intended. A client feedback event should not mutate the target's authoritative health or be required to confirm a dedicated-server hit.

## UML and architecture

<ArchitectureDiagram data={architectureDiagram} blueprint={blueprintNodes} diagramId="uml-hit-detection-system" />
