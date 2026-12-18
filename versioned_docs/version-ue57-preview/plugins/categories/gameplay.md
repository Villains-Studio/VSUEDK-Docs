---
title: Gameplay
description: Overview of the Gameplay plugin category.
---

Rules and systems that drive what happens in the game. Choose AI for decision-making, Character for movement and camera, Combat for virtual gameplay, Input for player controls, Progression for state that moves forward, or World for level interactions.

[Back to the plugin directory](../index.md)

## AI

- [Simple Flying](../gameplay-a/simple-flying-system.md): Blueprint assets for flying movement and repulse volumes.
- [Simple Perception](../gameplay-a/simple-perception-system.md): Collect and validate perception signals such as sight and damage.
- [VGOAP](../gameplay-a/vgoap.md): Turn goals, beliefs and actions into a plan for an AI actor.

## Character

- [Aim Assist](../gameplay-a/aim-assist-system.md): Apply configurable view assistance to a local player.
- [Custom Movement](../gameplay-a/custom-movement-system.md): Extend character movement with custom modes such as rail movement.
- [Dynamic Camera](../gameplay-a/dynamic-camera-system.md): Choose a camera behavior from runtime conditions and priorities.
- [Grappling Hook](../gameplay-a/grappling-hook-system.md): Configure virtual grappling targets, modes and movement.

## Combat

- [Combat Allocation](../gameplay-a/combat-allocation-system.md): Generate and assign positions around a virtual target.
- [Combat Event](../gameplay-a/combat-event-system.md): Publish and observe combat notifications within a game world.
- [Hit Detection](../gameplay-a/hit-detection-system.md): Configure hit zones and route damage events through processors.
- [Simple Tracer](../gameplay-a/simple-tracer-handler.md): Drive Blueprint trace windows from animation and report virtual hits.
- [Weapon System](../gameplay-a/weapon-system.md): Compose fictional game equipment from shared gameplay components.

## Input

- [Input Binding](../gameplay-a/input-binding-system.md): Implement how a player’s input actions and profiles are bound.
- [Inputs Glyphs](../gameplay-a/inputs-glyphs-system.md): Display keyboard and controller glyphs in the interface.
- [Inputs Handler](../gameplay-a/inputs-handler-system.md): Coordinate input modes and priorities across gameplay and menus.

## Progression

- [Battle Pass](../gameplay-b/battle-pass-system.md): Track XP, progression tiers and unlocks.
- [Dialogue](../gameplay-b/dialogue-system.md): Author conversations and wire up the included Blueprint dialogue assets.
- [Inventory](../gameplay-b/inventory-system.md): Manage item placement, selection and equipment.
- [Quest](../gameplay-b/quest-system.md): Author objectives and track quest progress.
- [RPG](../gameplay-b/rpg-system.md): Combine stats, equipment, rarity and generated RPG data.

## World

- [Encounter](../gameplay-b/encounter-system.md): Author and run groups of spawned actors and encounter rules.
- [Environmental Scanner](../gameplay-b/environmental-scanner-system.md): Configure a Blueprint scan effect with activation and cleanup behavior.
- [Events Dispatcher](../gameplay-b/events-dispatcher-system.md): Route reusable events between gameplay objects.
- [Gameplay Door](../gameplay-b/gameplay-door-system.md): Connect interactable doors to configurable state and movement.
- [Interaction](../gameplay-b/interaction-system.md): Find nearby interactables and coordinate attempts to use them.
- [Quick Time Event](../gameplay-b/quick-time-event-system.md): Run timed local input challenges and report the outcome.
- [Sequences Manager](../gameplay-b/sequences-manager-system.md): Run and coordinate authored sequences.
- [Smart Respawn](../gameplay-b/smart-respawn-system.md): Determine when and where to respawn using configurable rules.
- [Squad](../gameplay-b/squad-system.md): Group actors, manage membership and select squad leaders.
- [World Trigger](../gameplay-b/world-trigger-system.md): Evaluate world conditions and run configured actions.
