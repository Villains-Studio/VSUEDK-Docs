---
title: Weapon System
---

# Weapon System

An Unreal gameplay-only kit for equipping virtual items and routing game animations and contact. This example concerns software behavior in a fictional game.

## Set up

Enable WeaponSystem. Create a virtual training-item Blueprint from AWeaponMelee and inspect its default montage and hitbox configuration. Spawn or obtain the item through your game inventory, initialize it through AWeaponBase::Init with the intended pawn, and route Equip, WeaponAttack, EndWeaponAttack and Unequip through gameplay state transitions. Use the matching montage notify path when bracketing the virtual hitbox.

## Example

A practice baton switches between unequipped and equipped states. A single input attempts an animation against a non-player training marker. Observe attack success/fail or the melee hit event without treating input as success.

## Verify in a test map

Test equip, attempt, cancellation and unequip separately. Interrupt the animation partway through and verify the virtual hitbox does not stay active. Check an unequipped attempt does not advance the intended game state.

## Troubleshooting

Check initialization and montage assignment before changing collision. Keep animation ownership and gameplay authority distinct and validate both before expecting behavior across clients.
