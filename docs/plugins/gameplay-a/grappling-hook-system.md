---
title: Grappling Hook System
---

import ArchitectureDiagram from "@site/src/components/ArchitectureDiagram";
import DesignerTypes from "@site/src/components/DesignerTypes";
import GuideJumpLinks from "@site/src/components/GuideJumpLinks";
import architectureDiagram from "@site/src/data/uml/grappling-hook-system.json";
import BlueprintNodeCatalog from "@site/src/components/BlueprintNodeCatalog";
import blueprintNodes from "@site/src/data/blueprints/grappling-hook-system.json";

# Grappling Hook System

Pairs virtual grapple target discovery with a movement behaviour. The component can maintain several tagged modes.

<GuideJumpLinks designerTypes={architectureDiagram.designerTypes} />

<DesignerTypes data={architectureDiagram} blueprint={blueprintNodes} />

## Blueprint node reference

<BlueprintNodeCatalog data={blueprintNodes} architecture={architectureDiagram} guideSlug="grappling-hook-system" />

## Set up

Enable GrapplingHookSystem and add UGrapplingHookComponent to a character. Add at least one entry in Modes with a valid tag and both search and movement behaviours. Choose how your search originates and implement IGrabPoint on a stationary test anchor. Provide a meaningful location and eligibility. Select the configured mode with ChangeMode if needed before StartHooking, and route cancellation to StopHooking.

## Example

Make a traversal puzzle with one anchor on a ledge. Use Move To with Sphere Trace on Owner. Drive a cable effect from OnHookAttached rather than spawning it when input is pressed regardless of the result.

### First Blueprint pass
1. Set a single mode in the component defaults so you can test the existing mode rather than searching by an arbitrary tag.
2. Connect input start to `StartHooking` and stop/release to `StopHooking`. Observe the return value or event rather than assuming input guarantees attachment.
3. React to `OnHookAttached` for attachment presentation and `OnStopHooking`/`OnInterruptHooking` for cleanup.

## Mode lifecycle and control handoff

The component checks that its owner is a Character at Begin Play, then initializes configured modes. A mode change exits the previous movement and search behaviours before entering the new ones. Give each mode unique tags and valid instanced behaviours of both kinds. A successful movement tick consumes that update before the search behaviour runs, so check whether movement is still active if search looks stalled. In an illustrative traversal demo, use a stationary anchor and Move To; cancel halfway, switch modes, and ensure the old mode stops moving the character. Verify movement ownership in two-player PIE before using a dynamic target: possession, authority and network correction remain part of the project's integration.

## Verify in a test map

Test a clear anchor, an out-of-range anchor and release during motion. If the hook starts but does not attach, log search results separately from movement.

## Troubleshooting

Check the mode tag and instantiated behaviours first. If the candidate exists but cannot be grabbed, inspect CanBeGrabbed on the interface receiver. Verify your multiplayer movement rules separately.

## Types and mode setup

**`UGrapplingHookComponent`** owns the active mode, grab point and simulated hook position. Add it to a Character and configure at least one valid **Modes** entry. **`FGrapplingHookMode`** pairs a unique tag with instanced movement and search behaviours. The component skips duplicate tags and entries missing either behaviour. It selects a valid entry on startup; choose the required tag explicitly after initialization rather than relying on map iteration order. Calls through the current movement behaviour assume successful setup.

**`UGrapplingHookBehaviourBase`** supplies the component/owner context and native Initialize, Enter Mode and Exit Mode hooks. Do not initialize a behaviour manually during ordinary gameplay: put a concrete instance in the mode, and let the component initialize it. The current mode's declared behaviour slots use **`UGrapplingHookMovementBehaviour`** and **`UGrapplingHookTargetSeekingBehavior`**. The separately declared **`UGHMovementBehaviourBase`** and **`UGHSearchBehaviourBase`** hierarchies are not compatible replacements for those typed slots. Keep older serialized references intact and check your asset's actual base before migrating.

### Movement behaviours

- **`UGrapplingHookMovementBehaviour`** is the active movement extension point. Configure start delay, near-point notification distance, and whether momentum is retained during the initial throw. Subclasses implement start/stop and per-tick movement; the mode calls these once initialized.
- **`UMoveToBehaviour`** moves the owning Character toward the chosen grab point's landing position. Start with **Linear Speed** at the native default **2,500**, **Start Delay** at **0**, and no **Speed Curve**. **Orient Rotation to Movement** defaults on; **Apply Momentum During Hook Throw** defaults off. Pair it with an owner-based search to test a stationary anchor. If visually attached but not moving, confirm the landing point, target validity, and obstacle check before increasing speed.
- **`UGrabTargetBehaviour`** extends and retracts the hook to bring a compatible movable object back. Default extension and linear speed are **2,000**, start delay **0**, aim and stopping channels **Visibility**, obstacle radius **5**, delayed stop-grab notification **0.01 seconds**, and stop-grab distance **0**. Grab on return is off and target orientation to movement is on by default. Configure start/end sockets and the return wait in the behaviour details; verify that socket names resolve on the Character mesh. The optional Vector Curve evaluates normalized extension with X for outbound speed, Y for inbound with target and Z for inbound without target. Pair it with hook-based search in a simple room before testing obstacles or moving targets.
- **`UGHSelfTowardTarget`** and **`UGHTargetTowardSelf`** are alternate movement implementations under **`UGHMovementBehaviourBase`**. Their declarations address owner-motion and return-motion respectively, but the current component's movement property is typed to the other hierarchy. Inspect these only when maintaining old references; for new modes use Move To or Grab Target.

### Search behaviours

- **`UGrapplingHookTargetSeekingBehavior`** is the active search extension point. The component ticks it when the current movement behaviour did not consume the update. Configure the per-class debug option to confirm candidate selection before adding effects.
- **`USphereTraceOnOwner`** finds grab points around the owner. **Relevancy Distance** defaults to **4,000**, maximum grab distance **3,000**, minimum **0**, and grab-point trace channel to **Game Trace Channel 1**. Confirm that the channel corresponds to the intent of your project's Collision settings. The nearest eligible target must also satisfy the grab checks; an actor can be relevant yet not grabbable.
- **`USphereTraceOnHook`** searches along the simulated hook position. **Grabbable Trace Channel** and **Hook Collision Trace Channel** default to **Visibility**; fallback grab tolerance **50** and obstacle tolerance **10**. Set a valid **Grabbing Tolerance Curve** if constant tolerance is not appropriate. Tuning target radius will not repair an obstacle channel that blocks the hook early.
- **`UGHSphereTraceOnHook`** and **`UGHSphereTraceOnOwner`** are the alternate search implementations under **`UGHSearchBehaviourBase`**. They are separate types, not alternate dropdown labels for the current sphere-trace classes.

### Grab Point interface

**`UGrabPoint` / `IGrabPoint`** define the actor-side Blueprint/native interface. Implement **Get Actor**, **Get Location** and **Get Landing Point** consistently for a static anchor. **Can Be Grabbed** receives the Character and returns permission. If the actor is movable, implement **Set Location** (world position), **Get Mass** and the start, moving, stop and grabbed-state hooks. Use highlight and relevance hooks for local presentation only. Route collision to the actual interface implementer or the search will have candidates but never acquire a grab point. **`FGrapplingHookSystemModule`** is only module registration.

## Blueprint and C++ integration

**Blueprint:** After Begin Play, **Change Mode** takes a known Gameplay Tag and switches to that pair (invalid tags log and do not switch). Check **Is Target Acquired** before using target location/mass; the absent-state results are zero vector and -1 respectively. **Start Hooking** returns the movement behaviour's acceptance result; **Stop Hooking** forwards to the active behaviour. Connect motion and attach events to a rope visual; visual attachment is not gameplay authority. Test start/release first, then cancellation and mode changes.

**C++:** Depend on the runtime `GrapplingHookSystem` module, use the same component API, and implement native Grab Point events on your actor. Invoke Blueprint-compatible interface events via their generated Execute entry points in project code. Verify that only your intended authority owns the gameplay move and that the client sees the rope/animation via your replication path; mode and motion calls are not RPCs.

## UML and architecture

<ArchitectureDiagram data={architectureDiagram} blueprint={blueprintNodes} diagramId="uml-grappling-hook-system" />
