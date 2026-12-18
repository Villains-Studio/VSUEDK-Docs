---
title: Object Pool
---

# Object Pool

Object Pool reuses actor instances. Use it for short-lived markers, effects, and other actors whose state you can reset when they return to the pool. Releasing is not the same as destroying: a later request can receive the same instance.

## Configure a pool

1. Enable **ObjectPool** and register a gameplay tag such as `Pool.Marker`.
2. In **Project Settings → Villains Studio → Object Pool**, add one entry under **Pools Managers**. In **Allowed Gamemodes**, select the exact class active in the test map; listing a parent class does not automatically match child classes.
3. Add a row in **Pools Data**. Set **Pool Tag**, **Actor Class**, and **Initial Size**. Start with two actors. Enable **Is Capped** and choose **Max Size** only if callers can handle an exhausted pool.
4. For pooling lifecycle notifications and self-release, use an actor derived from `APooledActorBase` or implement the pooled-actor interface. Use the pooled begin/end events to refresh and clean up lease-specific state instead of relying only on actor BeginPlay.

The world subsystem looks up the authoritative GameMode at world BeginPlay. Use the configured lookup on the server or in standalone, not as a client-local registry. Initialize or retrieve references after the world pool has initialized.

## Example: reuse a location marker

In a Blueprint running on authority, call **Get Pool By Tag** with `Pool.Marker` and validate the output. Call **Acquire Actor at Location** with the clicked position. If the actor is valid, set its display color and start its lifetime timer. When the marker expires, clear timers and delegates and call **Release Actor** on the same pool. In C++, the corresponding entry points are `UPoolsUtility::GetPoolByTag`, `UActorPool::AcquireActorAtLocation`, and `UActorPool::ReleaseActor`. See the [acquire-and-release example](../../guides/object-pool.md) for a minimal snippet.

If tuning a capped pool, choose how to handle a failed acquisition deliberately, such as skipping a decorative marker. Do not assume a cap causes an older active actor to be reclaimed.

## Verify and troubleshoot

- Ask for more instances than the initial size to test the growth path, then test the capped configuration separately.
- Release a marker, reacquire it, and verify that custom state, collision, and active effects behave as intended. Clear timers on release so stale callbacks cannot affect the next lease.
- If lookup returns null, check the exact GameMode class in World Settings, the pool tag or queried actor class, and the order of world initialization.
- If multiple PIE worlds are open, inspect which world or server your caller is running in. Do not carry a pooled actor reference across map loads.

[See the visual Blueprint example and C++ snippet](../../guides/object-pool.md).
