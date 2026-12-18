---
title: Combat Allocation System
---

import ArchitectureDiagram from "@site/src/components/ArchitectureDiagram";
import DesignerTypes from "@site/src/components/DesignerTypes";
import GuideJumpLinks from "@site/src/components/GuideJumpLinks";
import architectureDiagram from "@site/src/data/uml/combat-allocation-system.json";
import BlueprintNodeCatalog from "@site/src/components/BlueprintNodeCatalog";
import blueprintNodes from "@site/src/data/blueprints/combat-allocation-system.json";

# Combat Allocation System

Allocates spots around virtual game actors. It does not pathfind or guarantee the location is reachable.

<GuideJumpLinks designerTypes={architectureDiagram.designerTypes} />

<DesignerTypes data={architectureDiagram} blueprint={blueprintNodes} />

## Blueprint node reference

<BlueprintNodeCatalog data={blueprintNodes} architecture={architectureDiagram} guideSlug="combat-allocation-system" />

## Set up

Enable CombatAllocationSystem and add UCombatAllocator to the formation owner. Register a gameplay tag in Slots Providers and assign an instanced provider. Choose provider geometry and configure any required validator/evaluator. ClaimSlot or ClaimSlotAt reserves a location; use TryGetSlotAt to look up an assigned index. ReleaseSlot or ReleaseSlotFromAllProviders when the requester leaves.

## Example

Let three training drones queue around a stationary puzzle objective. Configure one circular provider. If no slot can be claimed, make the drone wait rather than taking an unowned position.

### Minimal C++ use
Given a valid allocator component, a configured provider tag and a valid requesting game actor:
```cpp
int32 ClaimedIndex = INDEX_NONE;
if (Allocator->ClaimSlot(ProviderTag, Requester, ClaimedIndex))
{
    FCombatSlot Slot;
    if (!Allocator->TryGetSlotAt(ProviderTag, ClaimedIndex, Slot))
    {
        Allocator->ReleaseSlot(ProviderTag, Requester);
    }
    // Otherwise pass the assigned Slot to your movement state.
}
```
Release an assigned slot when the request stops, including movement failure and target change.

## Reservation and teardown in multiplayer

Configured providers are initialized on Begin Play and updated by the active allocator. Claiming is different from querying, so handle the result of the claim even when a prior availability check passed. A moving target may change generated slot transforms; re-read a claimed index when the consumer needs the current slot rather than caching the location for the entire encounter. In a virtual training arena, have two NPCs try the last available slot and check that only a successful claimant commits to movement under your chosen provider/validator setup. Run claims and releases on the authoritative side; if a reservation must be shown on clients, replicate a project-owned state representing the result.

## Verify in a test map

Spawn several simultaneous requesters, verify claimed indices are distinct with the relevant uniqueness rule, then remove one requester and confirm its position can be used again.

## Troubleshooting

Distinguish querying a candidate from claiming it. If the slot is assigned but movement stalls, inspect navigation separately. Release claims on cancellation or despawn.

## Classes and settings

All examples concern virtual NPC positions in Unreal.

- **`UCombatAllocator`** is an auto-activated component that owns a tag-keyed provider map. Add it to the Actor whose position centers the allocation, then configure each provider under the component's defaults. The provider map starts empty. Initialization happens at Begin Play, after which active providers update their slots as the owner moves.
- **`UCombatAllocatorObjectBase`** supplies allocator/context information to owned providers, validators and evaluators. Extend the appropriate subclass, assign it to the provider/allocator, and use its On Init hook; do not construct a separate unbound runtime object.
- **`UCombatSlotsProviderBase`** generates placements, projects when configured, validates, then manages occupants. **Num Slots** defaults to **0**; set it above zero. **Project to Nav Mesh** and **Project Validate** default on. **Nav Mesh Projection Extent** defaults to **(100, 100, 100)**; make sure the navmesh covers your virtual training positions. A custom provider overrides **Compute Slot Location**, taking slot index and world center and writing a world location.
- **`UCombatSlotsProvider_Circle`** produces equally spaced spots around the provider; **Radius** defaults to **100**, **Angle** (offset in degrees) to **0**.
- **`UCombatSlotsProvider_Square`** lays spots out in a flat grid; **Slot Spacing** defaults to **100**. If the count is not a perfect square, inspect the partially filled grid before depending on symmetry.
- **`UCombatSlotsProvider_Cube`** arranges slots across layers; **Half Grid Size** defaults to **1,200** and **Slot Spacing** to **600** (spacing can be reduced to fit). It disables Nav Mesh projection by default, useful for virtual airborne positions. It does not provide three-dimensional movement by itself.

### Validators and evaluators

- **`UCombatSlotValidatorBase`** gates a generated position. A custom **Is Slot Valid** takes provider position, slot position and occupant and returns bool; **Value** defaults to true and sets the result to match. Configure validators inside the provider, not on the requesting actor.
- **`UCombatSlotValidator_Distance`** checks the separation between provider and location; **Max Distance** defaults to **1,000** Unreal units.
- **`UCombatSlotValidator_Trace`** tests whether a line trace hits between slot and provider. **Trace Channel** defaults to **Visibility**, **Trace Direction** to **From Provider to Slot**, and both offsets to zero. This returns the hit result's boolean expectation; when you want unobstructed space, select the validator value corresponding to a trace without a hit and confirm against the test geometry.
- **`UCombatSlotValidator_Unique`** helps restrict an occupant already reserved through another provider. Use it when switching between mutually exclusive position sets, and release the old provider before expecting a new claim.
- **`UCombatSlotEvaluatorBase`** scores otherwise eligible slots; its **Score Multiplier** defaults to **1**. The provider sums scores and selects the highest. A custom evaluation can use the requesting actor and the provider/slot locations. **`UCombatSlotEvaluator_Distance`** contributes distance, not inherently a nearest-slot preference: verify the scoring sign in a controlled geometry or implement a custom evaluator returning a higher score for closer slots.
- **`FCombatSlot`** is a record with location, occupant and validity. A valid slot can be occupied, so inspect the correct condition. **`FCombatAllocationSystemModule`** registers the module and `CombatAllocationSystem.DrawDebugCombatSlots`, which is off by default.

## Blueprint usage

Use a provider tag and requesting Actor. **Try Get Slot** returns whether the query produced a record (with an Out Slot); **Try Get Slot At** addresses a specific index. Neither reserves. **Claim Slot** returns success plus the chosen index; **Claim Slot At** requests a specific index and returns success. On failure, select another behaviour, wait or requery rather than using the output. **Release Slot** takes a provider tag and requester; **Release Slot At** takes a provider tag and index. Use **Release Slot From All Providers** during requester teardown if ownership spans several providers; reserve **Release All Slots** for an intentional reset of that provider. **Has Slot**, **Has Available Slots** and **Find Using Providers** help distinguish no provider, no valid positions and positions occupied.

The native API has the same inputs and outputs. In a networked game keep a single authority for reservations; this component's queries and mutations are not network synchronization. For verification, make a round training room with two virtual NPCs and one valid slot, then make the slot invalid before moving the center. Check reservation, movement failure cleanup, reuse, and that your client indicators follow the authoritative result.

## UML and architecture

<ArchitectureDiagram data={architectureDiagram} blueprint={blueprintNodes} diagramId="uml-combat-allocation-system" />
