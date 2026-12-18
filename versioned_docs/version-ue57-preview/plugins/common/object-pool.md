---
title: Object Pool
---

import BlueprintGraph from "@site/src/components/BlueprintGraph";

# Object Pool

Object Pool reuses actor instances. Use it for short-lived markers, effects, and other actors whose state you can reset when they return to the pool. Releasing is not the same as destroying: a later request can receive the same instance.

## Configure a pool

1. Enable **ObjectPool** and register a gameplay tag such as `Pool.Marker`.
2. In **Project Settings → Villains Studio → Object Pool**, add one entry under **Pools Managers**. In **Allowed Gamemodes**, select the exact class active in the test map; listing a parent class does not automatically match child classes.
3. Add a row in **Pools Data**. Set **Pool Tag**, **Actor Class**, and **Initial Size**. Start with two actors. Enable **Is Capped** and choose **Max Size** only if callers can handle an exhausted pool.
4. The pool accepts only actor classes that implement the pooled-actor interface. Derive from `APooledActorBase` for the default assignment and self-release behavior, or implement the interface yourself. Use the pooled begin/end events to refresh and clean up lease-specific state instead of relying only on actor BeginPlay.

The world subsystem looks up the authoritative GameMode at world BeginPlay. Use the configured lookup on the server or in standalone, not as a client-local registry. Initialize or retrieve references after the world pool has initialized.

## Example: reuse a location marker

In a Blueprint running on authority, call **Get Pool By Tag** with `Pool.Marker` and validate the output. Call **Acquire Actor at Location** with the clicked position. If the actor is valid, set its display color and start its lifetime timer. When the marker expires, clear timers and delegates and call **Release Actor** on the same pool. In C++, the corresponding entry points are `UPoolsUtility::GetPoolByTag`, `UActorPool::AcquireActorAtLocation`, and `UActorPool::ReleaseActor`.

If tuning a capped pool, choose how to handle a failed acquisition deliberately, such as skipping a decorative marker. Do not assume a cap causes an older active actor to be reclaimed.

## Lifecycle and capacity

| Stage | What the baseline does | What your actor should do |
| --- | --- | --- |
| Initialize | Resolves the soft actor class, checks the pooled-actor interface, and prewarms the pool during world setup. | Keep startup state safe; a prewarmed actor can be deactivated before its first lease. |
| Acquire | Pops an available instance, moves it into position, then re-enables component registration, collision, and tick. The pooled begin event fires after enabling. | Reinitialize per-use fields, effects and delegates. Use the full **Acquire Actor** transform and opt into scale if the example needs scaling. |
| Release | Disables components, then raises the pooled end event, detaches the actor and clears root primitive velocity if it is simulating physics. The clear callback handles project-specific state. | Stop work tied to this lease, clear timers and delegates, and reset custom values. Do not retain the instance as though it still represents the same marker. |

An empty capped pool returns null. An uncapped pool attempts to spawn when needed, but the initial prewarm count in this baseline is still bounded by the configured **Max Size**. Test warm-up and exhaustion separately. If an actor was already returned, do not call release later from an old timer: it may have been acquired by a different caller.

## Blueprint

<BlueprintGraph
  title="Acquire a marker from a valid Object Pool"
  nodes={[
    {name: "Show Marker", kind: "event", outputs: [["Exec", "Custom Event, created by you", "exec"]]},
    {name: "Acquire Actor at Location", link: "Exec", inputs: [["Target", "Existing Actor Pool", "object"], ["Location", "World position"]], outputs: [["Return Value", "Actor reference", "object"]]},
    {name: "Is Valid", link: "Return Value + Exec", inputs: [["Input Object", "Acquired actor", "object"]], outputs: [["Is Valid", "Use the marker", "exec"], ["Is Not Valid", "Skip or log", "exec"]]},
  ]}
  caption="From your separate despawn event, call Release Actor on the same pool with the saved actor reference as In Actor."
/>

## C++

Add `ObjectPool` as a dependency in the consuming module's `Build.cs`, then use `ActorPool.h`:

```cpp
#include "ActorPool.h"

AActor* AcquireMarker(UActorPool* Pool, const FVector Location)
{
    return IsValid(Pool) ? Pool->AcquireActorAtLocation(Location) : nullptr;
}

void ReturnMarker(UActorPool* Pool, AActor* Marker)
{
    if (IsValid(Pool) && IsValid(Marker))
    {
        Pool->ReleaseActor(Marker);
    }
}
```

Return the actor to the same pool when its job is done. Returning an actor ends your use of that instance; it could be reused by the next request.

## Verify and troubleshoot

- Ask for more instances than the initial size to test the growth path, then test the capped configuration separately.
- Release a marker, reacquire it, and verify that custom state, collision, and active effects behave as intended. Clear timers on release so stale callbacks cannot affect the next lease.
- If lookup returns null, check the exact GameMode class in World Settings, the pool tag or queried actor class, and the order of world initialization.
- If multiple PIE worlds are open, inspect which world or server your caller is running in. Do not carry a pooled actor reference across map loads.
