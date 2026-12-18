---
title: Object Pool
sidebar_position: 2
---

import BlueprintGraph from "@site/src/components/BlueprintGraph";

# Reuse actors with Object Pool

Reuse short-lived actors, such as a recurring visual marker, instead of creating and destroying a new actor each time. This example starts with an existing valid `UActorPool` for the intended actor class.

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

## Blueprint

From a valid pool reference, call **Acquire Actor at Location**, check the returned actor, then call **Release Actor** on that same pool when you no longer need it. Start with a single marker before adding timers and multiple requests.


<BlueprintGraph
  title="Acquire a marker from a valid Object Pool"
  nodes={[
    {name: "Show Marker", kind: "event", outputs: [["Exec", "Custom Event, created by you", "exec"]]},
    {name: "Acquire Actor at Location", link: "Exec", inputs: [["Target", "Existing Actor Pool", "object"], ["Location", "World position"]], outputs: [["Return Value", "Actor reference", "object"]]},
    {name: "Is Valid", link: "Return Value + Exec", inputs: [["Input Object", "Acquired actor", "object"]], outputs: [["Is Valid", "Use the marker", "exec"], ["Is Not Valid", "Skip or log", "exec"]]},
  ]}
  caption="From your separate despawn event, call Release Actor on the same pool with the saved actor reference as In Actor."
/>

## Check the result

Acquire a marker, change its temporary state, release it, then acquire another one. Confirm each activation starts in the intended state. Define reset behavior explicitly on your actor instead of assuming every custom property resets automatically.
