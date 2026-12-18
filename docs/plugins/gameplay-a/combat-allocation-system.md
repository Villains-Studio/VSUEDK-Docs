---
title: Combat Allocation System
---

# Combat Allocation System

Allocates spots around virtual game actors. It does not pathfind or guarantee the location is reachable.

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
