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

## Verify in a test map

Spawn several simultaneous requesters, verify claimed indices are distinct with the relevant uniqueness rule, then remove one requester and confirm its position can be used again.

## Troubleshooting

Distinguish querying a candidate from claiming it. If the slot is assigned but movement stalls, inspect navigation separately. Release claims on cancellation or despawn.
