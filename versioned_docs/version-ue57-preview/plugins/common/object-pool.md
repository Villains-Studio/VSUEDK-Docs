---
title: Object Pool
---

import ArchitectureDiagram from "@site/src/components/ArchitectureDiagram";
import DesignerTypes from "@site/src/components/DesignerTypes";
import GuideJumpLinks from "@site/src/components/GuideJumpLinks";
import architectureDiagram from "@site/src/data/uml/object-pool.json";
import BlueprintNodeCatalog from "@site/src/components/BlueprintNodeCatalog";
import blueprintNodes from "@site/src/data/blueprints/object-pool.json";

import BlueprintGraph from "@site/src/components/BlueprintGraph";

# Object Pool

Object Pool reuses actor instances. Use it for short-lived markers, effects, and other actors whose state you can reset when they return to the pool. Releasing is not the same as destroying: a later request can receive the same instance.

<GuideJumpLinks designerTypes={architectureDiagram.designerTypes} />

<DesignerTypes data={architectureDiagram} blueprint={blueprintNodes} />

## Blueprint node reference

<BlueprintNodeCatalog data={blueprintNodes} architecture={architectureDiagram} guideSlug="object-pool" />

## Configure a pool

1. Enable **ObjectPool** and register a gameplay tag such as `Pool.Marker`.
2. In **Project Settings → Villains Studio → Object Pool**, add one entry under **Pools Managers**. In **Allowed Gamemodes**, select the exact class active in the test map; listing a parent class does not automatically match child classes.
3. Add a row in **Pools Data**. Set **Pool Tag**, **Actor Class**, and **Initial Size**. Start with two actors. Enable **Is Capped** and choose **Max Size** only if callers can handle an exhausted pool.
4. The pool accepts only actor classes that implement the pooled-actor interface. Derive from `APooledActorBase` for the default assignment and self-release behavior, or implement the interface yourself. Use the pooled begin/end events to refresh and clean up lease-specific state instead of relying only on actor BeginPlay.

The world subsystem looks up the authoritative GameMode at world BeginPlay. Use the configured lookup on the server or in standalone, not as a client-local registry. Initialize or retrieve references after the world pool has initialized.

## Example: reuse a location marker

In a Blueprint running on authority, call **Get Pool By Tag** with `Pool.Marker` and validate the output. Call **Acquire Actor at Location** with the clicked position. If the actor is valid, set its display color and start its lifetime timer. When the marker expires, clear timers and delegates and call **Release Actor** on the same pool. In C++, the corresponding entry points are `UPoolsUtility::GetPoolByTag`, `UActorPool::AcquireActorAtLocation`, and `UActorPool::ReleaseActor`.

If tuning a capped pool, choose how to handle a failed acquisition deliberately, such as skipping a decorative marker. Do not assume a cap causes an older active actor to be reclaimed.

## Project Settings reference

Open **Project Settings → Villains Studio → Object Pool**. The settings object is `UObjectPoolSettings`; the world subsystem reads its defaults during initialization. Change the configuration before starting the world; editing settings does not rebuild existing pools.

### Pools Managers

Each `FPoolsManagersData` entry groups **Allowed Gamemodes** (soft references to exact GameMode classes) and **Pools Data** (the list below). The first matching entry wins; listing a parent GameMode does not match subclasses. Without an authoritative GameMode or a matching entry no configured pools are initialized for that world.

### Pools Data

- **Pool Tag** (`FGameplayTag`): registered identifier, no usable default. Use a unique tag within the manager; duplicate valid tags are skipped. Tag lookups require an exact match.
- **Actor Class** (soft Actor class): no default. Pick a concrete actor implementing `UPooledActor`, often a Blueprint subclass of `APooledActorBase`. The class resolves synchronously during initialization.
- **Initial Size** (default **10**): prewarmed actors. The editor field clamps to at least 1; runtime setup rejects negative sizes. Prewarming is limited by **Max Size** even when **Is Capped** is disabled.
- **Is Capped** (default **false**): if enabled, an empty pool will not spawn a new actor and acquire returns null. If disabled, an empty pool tries to spawn one new actor.
- **Max Size** (default **100**): editor shows it for capped pools. For capped pools it must be positive and no smaller than Initial Size. The release-side check counts *available* actors, not all alive actors. If the available stack is full on release, the returned actor is destroyed instead of being stored.

## Lifecycle and capacity

### Initialize

The pool resolves the soft class, validates the configuration, then prewarms. Each spawned instance is assigned to the pool before being deactivated and cleared. Your reset events must handle running before the instance has ever been leased.

### Acquire

The pool takes an available actor (last in, first out), applies its location and rotation, and modifies scale only if requested. It registers components, shows the actor, enables collision and tick, and then calls the pooled begin event. It records the actor as leased after the callback returns. Avoid reacquiring or self-releasing from this callback. An empty capped pool returns null; an empty uncapped pool attempts one spawn, but that is not a guarantee of success. Invalid entries are discarded while looking for an available actor.

### Release

The pool disables components, visibility, collision and tick, then calls the pooled end event. It clears velocity on a simulating primitive root, detaches the actor while preserving its world transform, and invokes your clear callback. Only then is the actor returned to the available stack. Clear timers, delegates and your own state; the pool cannot know what belongs to your lease. A stale pointer can still refer to the same instance after another caller has acquired it.

## Classes and data types

### Use or extend these types

- `UActorPool`: runtime handle for one pool. Obtain it via a lookup, acquire from it, and return actors to the same pool. It is a Blueprint reference type, not a Blueprint base class.
- `UPoolsUtility`: Blueprint and native entry points for the configured registry. Prefer a tag if multiple pools use the same actor class. Its lookup uses one weak manager per process, not per calling world; verify which world is active in single-process multiplayer PIE.
- `UObjectPoolFactory`: constructs an independent pool given an explicit world and `FActorPoolData`. It does not register that pool with the settings manager. Retain the result and manage teardown yourself.
- `UPooledActor` / `IPooledActor`: Unreal reflection type and native contract for a poolable actor. Implement the interface on custom actors; native callers should use interface dispatch when they want Blueprint overrides to run.
- `APooledActorBase`: abstract starting point for a poolable actor. Derive a concrete class, then add your own lease initialization and reset. The base stores the pool reference and supplies self-release.
- `UObjectPoolSettings`, `FPoolsManagersData` and `FActorPoolData`: the settings container, one GameMode-to-pools mapping, and one pool definition respectively. Use the settings above for normal installation; use the definition struct directly only for a factory-managed pool.

### Framework-owned types

- `UObjectPoolSubsystem`: automatically created world subsystem. Reads settings, resolves GameMode, and creates the manager at world begin play. Its initialization and deinitialization are Unreal lifecycle hooks, not nodes to call from an actor.
- `UPoolsManager`: owns and searches the configured pools, checks duplicate tags, and destroys its pools on teardown. Normal callers do not instantiate it. Its public native API is documented below.
- `FObjectPoolModule`: registers and unregisters the settings page when Unreal starts or stops the module. No gameplay setup code should invoke it.

## Blueprint API

### Find or create a pool

- **Get Pool By Tag** (`UPoolsUtility`): takes a registered **Pool Tag**, returns a pool or None. Invalid tag, missing manager and no exact match all result in None; no pool is created.
- **Get Pool By Class** (`UPoolsUtility`): takes an **Actor Class**, returns the first exact class match or None. It does not match child classes. Use tag lookup to disambiguate.
- **Create Pool** (`UObjectPoolFactory`): takes a world context and **Pool Data**, returns a new pool reference. The node’s context may be supplied by Blueprint. Validate the settings beforehand: initialization has no success result, so a valid reference does not prove that its pool is usable. The factory does not add it to the tag registry.

### Operate on a pool

- **Get Pool Tag**: target pool → configured tag. It does not query capacity.
- **Get Actor Class**: target pool → the class currently used for new actors. It may return None after destruction. Existing actors need not match if native code changed the class mid-use.
- **Acquire Actor at Location**: takes a world **Location**, uses identity rotation, and returns the acquired Actor or None. Does not apply scale from the request.
- **Acquire Actor at Location and Rotation**: takes world **Location** and **Rotation**, returns Actor or None, and does not apply scale.
- **Acquire Actor**: takes a **Spawn Transform** and **Apply Scale** (default false). Returns Actor or None. With Apply Scale off, it changes only location and rotation; it does not normalize the old scale. All three acquire nodes use the same capacity logic.
- **Release Actor**: takes **In Actor**, no result. Call it with a valid actor from this pool. An actor already on the available stack is ignored; the function does not verify original ownership. On a capped full available stack it destroys the returned actor. Its input reference is not reset for you.
- **Destroy Pool**: target pool, no result. Use to tear down a factory-owned pool after ending its leases. It destroys available actors, clears the class and releases the pool’s root reference. It does not explicitly destroy leased actors or remove a registered entry. Leave settings-owned pools to the manager.

### Implement the Pooled Actor interface

- **Assign Actor Pool** (input: **In Actor Pool**, no result): called once when the pool spawns an instance. Remember the pool so the instance can release itself. The base class handles this.
- **Get Actor Pool** (no arguments, returns the assigned pool or None): exposes that stored owner. Validate the result before using it.
- **On Pooled Actor Begin Play** (event, no arguments): initialize per-lease state after activation. Unreal’s regular Begin Play does not act as a per-lease callback.
- **On Pooled Actor End Play** (event, no arguments): stop per-lease work after deactivation; can fire during prewarm. Do not rely on this event for permanent destruction: the full-stack destroy branch and teardown do not invoke it explicitly.
- **Clear Pooled Actor** (no arguments, no result): after deactivation and generic cleanup, reset custom data without discarding the owning pool. The base class leaves this empty.
- **Release Pooled Actor** (no arguments, no result): ends the current lease using the assigned pool. The base destroys itself if the stored pool is invalid. Do not call this from an old timer after the lease has ended.

### Blueprint example



<BlueprintGraph
  title="Acquire a marker from a valid Object Pool"
  connections={[[0, "Exec", 1, "Execute"], [1, "Then", 2, "Execute"], [1, "Return Value", 2, "Input Object"]]}
  nodes={[
    {name: "Show Marker", kind: "event", outputs: [["Exec", "Custom Event, created by you", "exec"]]},
    {name: "Acquire Actor at Location", link: "Exec", inputs: [["Execute", "Execution", "exec"], ["Target", "Existing Actor Pool", "object"], ["Location", "World position"]], outputs: [["Then", "Execution", "exec"], ["Return Value", "Actor reference", "object"]]},
    {name: "Is Valid", kind: "standard", link: "Check the actor before using it", inputs: [["Execute", "Execution", "exec"], ["Input Object", "Acquired actor", "object"]], outputs: [["Is Valid", "Use the marker", "exec"], ["Is Not Valid", "Skip or log", "exec"]]},
  ]}
  caption="From your separate despawn event, call Release Actor on the same pool with the saved actor reference as In Actor."
/>

## C++ API

### Runtime calls and overrides

Native callers can use `UPoolsUtility::GetPoolByTag` / `GetPoolByClass`, `UObjectPoolFactory::CreatePool` and the `UActorPool` getters, location overloads, `ReleaseActor` and `DestroyPool` with the contracts above. The Blueprint node **Acquire Actor** maps to `ReceiveAcquireActor`, which forwards to the native `AcquireActor`; call `AcquireActor` directly in C++.

- `UActorPool::AcquireActor(SpawnTransform, bApplyScale)`: native transform request; defaults to identity and no requested scale update. Returns a leased `AActor*` or `nullptr`. An uncapped call does not bypass class/spawn validity.
- `UActorPool::GetWorld()`: returns the world captured by pool initialization; use it for context, not as proof that the pool has an available actor.
- `UActorPool::Init(World, PoolData)`: initializes a newly created pool, validates the world/class and prewarms. Returns no status. Do not use this as a reset or call it twice for a live pool.
- `UActorPool::SetActorClass(InActorClass)`: accepts a valid class implementing the interface, otherwise logs and leaves the prior class. Updates the class used for new spawns but does not migrate or replace existing actors. Set the intended class in the definition instead for normal use.
- `APooledActorBase::NativeGetActorPool()` and `NativeReleasePooledActor()`: protected helpers for native subclasses to invoke the interface, including Blueprint overrides. The first returns the assigned pool, the second ends the lease without a return value.
- `IPooledActor::Execute_*`: Unreal-generated dispatch for assignment, getter, self-release, clear and both lifecycle hooks. Check that the Actor implements the interface. In native actors override the appropriate `_Implementation` method; retain base behavior when you still want its ownership and self-release contract.
- `UPoolsManager::Init(World, PoolsData)`: seeds pools and binds the lookup utility. Requires a valid world. The subsystem normally invokes it once per initialized manager.
- `UPoolsManager::GetPoolByTag` and `GetPoolByClass`: same exact-match lookups as the utility, scoped to this manager. Both return `nullptr` on no match.
- `UPoolsUtility::Init(Manager)`: replaces the utility’s weak manager reference. Called by manager setup; manually calling it can redirect other lookups within the process.

### Internal operations

`UActorPool` uses `SpawnInstances` for bounded prewarm and `SpawnInstance` to spawn, assign and deactivate one actor. `PopActor` skips invalid entries and positions and activates the chosen actor; `PushActor` performs deactivation and reset before making it available again. `IsEmpty` checks the idle stack, while `IsFull` checks capped idle capacity. `SetActorEnabled` controls component registration, visibility, collision, tick and the lease hooks. `ClearActor` resets supported root physics, detaches the actor, and dispatches the project-specific clear event. These helpers are private, not extension points.

`UPoolsManager::InitPools` creates the accepted definitions, `IsValidPool` screens null classes and duplicate valid tags, and `DestroyPools` runs pool teardown from `BeginDestroy`. `UObjectPoolSubsystem::FindPoolsManagersDataForGamemode` finds the first matching settings row. The private checks on the subsystem, manager, lookup utility and base actor validate the references each needs; none is a public readiness query.

### C++ example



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

## UML and architecture

<ArchitectureDiagram data={architectureDiagram} blueprint={blueprintNodes} diagramId="uml-object-pool" />
