---
title: Hit Detection System
---

# Hit Detection System

Routes virtual game damage and hit details through configurable processors and listeners. It does not replace your health model.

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
