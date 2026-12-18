---
title: Weapon System
---

# Weapon System

An Unreal gameplay-only kit for equipping virtual items and routing game animations and contact. This example concerns software behavior in a fictional game.

## Set up

Enable WeaponSystem. Create a virtual training-item Blueprint from AWeaponMelee and inspect its default montage and hitbox configuration. Spawn or obtain the item through your game inventory, initialize it through AWeaponBase::Init with the intended pawn, and route Equip, WeaponAttack, EndWeaponAttack and Unequip through gameplay state transitions. Use the matching montage notify path when bracketing the virtual hitbox.

## Example

A practice baton switches between unequipped and equipped states. A single input attempts an animation against a non-player training marker. Observe attack success/fail or the melee hit event without treating input as success.

## Initialize the virtual equipment before accepting input

An auto-initialized Shooter finds child Shoot Barrels and assigns them by child index. If the Blueprint hierarchy is more complex or has multiple behaviours configured, prefer explicit initialization and indexed barrel setup. Configure stable behaviour and magazine indices and use the same behaviour index across input start, release, feedback and reload. Shooter ticks behaviours and bridges their events; trace and physical-projectile behaviours are different implementations, not interchangeable assumptions about timing. Watch the success/failure/sequence-ended signals before adding montage and crosshair logic.

### Illustrative Blueprint verification: training-range toy

1. Set one behaviour, one barrel and one magazine; make exactly one simulated target respond to the configured collision. Check the first action and the no-ammo case before switching on continuous input.
2. Connect action release and cancellation to End Shoot Sequence. Hold, release, and close the menu during input; no sequence should keep running after cancellation.
3. Add a reload montage only after the magazine logic works. Verify the insert-ammo notify and the end/cancel behavior separately; your UI should not invent ammo when a montage did not complete.
4. Verify authority over damage, ammo and equipment in a listen-server test before adding client-side feedback. A local success event or montage is not a guarantee that a replicated gameplay result happened.

## Verify in a test map

Test equip, attempt, cancellation and unequip separately. Interrupt the animation partway through and verify the virtual hitbox does not stay active. Check an unequipped attempt does not advance the intended game state.

## Troubleshooting

Check initialization and montage assignment before changing collision. Keep animation ownership and gameplay authority distinct and validate both before expecting behavior across clients.
