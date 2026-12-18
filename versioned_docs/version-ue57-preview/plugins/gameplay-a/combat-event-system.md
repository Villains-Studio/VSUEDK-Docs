---
title: Combat Event System
---

# Combat Event System

Broadcasts a game-specific defeat event within the world. The plugin does not compute damage or decide when the actor is defeated.

## Set up

Enable CombatEventSystem. Bind OnDeathEvent on the UCombatEventSubsystem for the intended world. When the game makes its authoritative defeat decision, construct a FCombatDeathEvent with the available gameplay context and call UCombatEventUtility::NotifyCombatDeathEvent. Bind once per listener lifecycle.

## Example

In an arcade prototype, a practice drone powers down at zero energy. The gameplay owner records that one transition and publishes the event; a scoring listener consumes it once to update the practice tally.

## Subscribe once per world, and publish once per transition

The convenience utility broadcasts through a subsystem reference set at subsystem initialization. It does not send an RPC, persist a log, or deduplicate identical events. With multiple PIE worlds, prefer binding to the subsystem for the intended world and verify the convenience route before using it as a cross-world abstraction. A virtual defeat should be published only when authoritative state changes from active to defeated, not on every later hit. Use a project-owned replication path for a client scoreboard and detach widget subscriptions on teardown.

## Verify in a test map

Reset and defeat one drone repeatedly. The listener should see one event per defeat and none for ordinary damage. Test world changes or multiple PIE instances separately.

## Troubleshooting

Bind in the same world where the event is published. Do not publish the same defeat from both a gameplay state and a cosmetic callback. A world subsystem broadcast is not inherently replicated.
