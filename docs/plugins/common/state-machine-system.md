---
title: State Machine System
---

import ArchitectureDiagram from "@site/src/components/ArchitectureDiagram";
import DesignerTypes from "@site/src/components/DesignerTypes";
import GuideJumpLinks from "@site/src/components/GuideJumpLinks";
import architectureDiagram from "@site/src/data/uml/state-machine-system.json";
import BlueprintNodeCatalog from "@site/src/components/BlueprintNodeCatalog";
import blueprintNodes from "@site/src/data/blueprints/state-machine-system.json";

Use State Machine System when an actor should have one active state at a time, or several independent state machines with distinct jobs. It gives each state explicit lifecycle hooks rather than putting every transition in the actor's Tick.

<GuideJumpLinks designerTypes={architectureDiagram.designerTypes} />

<DesignerTypes data={architectureDiagram} blueprint={blueprintNodes} />

## Blueprint node reference

<BlueprintNodeCatalog data={blueprintNodes} architecture={architectureDiagram} guideSlug="state-machine-system" />

## Set up one state machine

1. Enable **State Machine System** and register the Gameplay Tags you want to use.
2. Make a `UStateBase` subclass for each state. In each class, set a unique **State Tag**. Add behaviour in `OnEnter`, `OnUpdate` and `OnExit` as needed; use `OnInitialize` to receive the owning actor context.
3. Add a `UStateMachineComponent` to the actor. Assign **Entry State** and populate **States** with the states you want to transition to. The component initializes on BeginPlay.
4. Drive transitions with `ChangeState` and pass the destination tag. Verify the return value or read `GetCurrentStateTag` rather than assuming a change succeeded. The exit event receives the destination tag.

## Example: A loading terminal

Create `Terminal.State.Idle` and `Terminal.State.Loading`. Make Idle the entry state. On interaction request Loading; start the operation in Loading's `OnEnter` and request Idle on completion. Clear timers or delegates when exiting Loading so a delayed result cannot affect a later run. For this illustrative case, neither state needs per-frame work.

## Run independent machines together

Add a `UMultiStateMachineComponent` instead when an actor needs separate flows, such as terminal operation and its status display. Create a `UStateMachineConfig` asset for each flow, giving it a unique **State Machine Tag**, an entry class and the relevant state classes; assign the configurations to **State Machines** on the component. Call its `Initialize` explicitly before routing input or changing state, for example from BeginPlay on the owning actor. Use the relative machine tag when requesting a state change or routing input. Enable **Replicate Data** on the individual config only when required, and test which machine should drive a transition across the network.

## Verify and troubleshoot

- On BeginPlay, confirm the expected entry tag. Trigger both transitions and check the event sequence: exit the previous state, then enter the destination.
- If a change fails, check that the destination tag matches a registered state, the requested machine is correct, the machine is not paused, and the destination is not already active.
- For a multi-machine actor, change each machine separately and verify the other machine's tag does not change. If using replication, run a separate host/client PIE session rather than treating a one-player test as proof.

## Route input and handle transitions

A state can declare transitions by input tag. Route your Enhanced Input action to `HandleInput` with its registered tag and Unreal's input value. For example, on Idle, map `Input.Terminal.Interact` to Loading; on the loading state's completion delegate, call `GetRelativeStateMachine()` and request Idle. If you supply a `UTransitionEvents` object, put the admission rule in **Transition Condition** and use **On Transition** for lightweight reactions only. The transition callback runs before the requested state change. Use the actual state machine's change notification, not that callback, to drive UI that must reflect the final active state. If the condition fails, the state can still receive its regular input hook.

For a successful change, the previous state exits with the destination tag, the new state enters, and the machine broadcasts its state change. Keep resource acquisition in Enter and release in Exit; don't duplicate them in both C++ and Blueprint callbacks. When pausing, explicitly decide whether to retain the current state or reset to the entry state. Test a blocked request, an unknown tag, a same-state request and a pause/resume sequence, not just the happy path. Verify the return of a state lookup before dereferencing it.

In multiplayer, replication settings on the machine and state affect which data and lifecycle are observed on other instances. A state change is not a substitute for server validation of rewards or other game rules. Confirm that a client's transition request can only change game state where your owning actor and gameplay authority permit it.


## Class map and configuration

- **`UStateMachineComponent`** is a single machine. On standalone BeginPlay, it constructs the entry-state object, initializes it with the owning actor, registers other state objects and enters the entry state. **State Machine Tag** identifies the machine, **Entry State** starts unset and is required, **States** starts empty, and **Replicate Data** is opt-in. Assign distinct state tags; don't repeat the entry class in the other states.
- **`UMultiStateMachineComponent`** owns dynamically created machine components, routes updates and forwards their events. Its **State Machines** array of config assets starts empty. Call **Initialize** once after assigning the configs. **Add State Machine** accepts a config, rejects invalid data or a duplicate machine tag and configures one internal machine; it is not a substitute for initializing the owning multi-machine component.
- **`UStateMachineConfig`** is the Primary Data Asset for a multi-machine entry. Supply **State Machine Tag**, **Entry State Class**, **State Classes**, and opt in to **Replicate Data** for that individual machine. A newly created asset does not provide any complete state setup.
- **`UStateBase`** is a state object instantiated by its machine. Configure **State Tag** plus optional **Transitions**, **Interrupters**, **Negators**, and **Replicate State** (off by default). Do not spawn it as an actor. Use **Get Relative State Machine**, **Get State Tag** and **Get Is Running** to read context from the state.
- **`UTransitionEvents`** is the optional inline event object in a transition entry. Its condition accepts actor context, input tag/value, current state and destination and defaults to true. Use **Transition Condition** to check admission and **On Transition** for a reaction; neither replaces the machine's final change notification. In C++ this class is marked final; don't derive a native subclass.
- **`FTransitionData`** is the value in the input-tag transition map; give it a destination tag and optionally an event object. **`FReplicatedData`** is the machine/current/previous-tag snapshot, not serialized state-object variables.
- **`FStateMachineSystemModule`** is Unreal's module lifecycle, not gameplay state. There is no project-wide settings asset in the plugin config; configure each component or config asset.

## Blueprint: coordinate two machines

Use one operation machine (Idle and Loading) and one connectivity machine (Online and Offline). Put Offline in Loading's **Negators** so Loading cannot be entered while the connection machine is already Offline. Put Offline in Loading's **Interrupters** so switching connectivity to Offline also stops a Loading state already running. Negation is evaluated before entry; interruption happens after another machine has changed. An interrupted non-entry state receives **On Interrupt** with the interrupter tag and returns to its entry state. Do not list the entry state as a state you intend to interrupt.

Route your input tag and `FInputActionValue` to **Handle Input**. A single machine takes the tag and value; the multi-machine wrapper also takes the target machine tag. Use **Change State** with the destination tag on a single machine and inspect the returned state (null for failure). The multi-machine wrapper also takes the target machine tag but returns no result; bind its **On State Changed** event for the machine tag, previous tag and current tag. **Try Get State** returns success plus the found state; **Get State** can return null. Read current/previous tags or objects to observe the machine, and **Get Is Running** to query activity.

Use **Pause**/**UnPause** on one machine or **Pause All**/**UnPause All** on the multi-machine coordinator. Pause takes an optional reset flag (false by default); retain the active state for temporary input suppression, or explicitly reset when cancellation should return the actor to its entry state. Use **Get Replicated Data** with the machine tag on a multi-machine actor to query the relevant snapshot.

## C++ usage and verification

Add `StateMachineSystem` to your consumer module dependencies. For a native state override `NativeOnInitialize`, `NativeOnEnter`, `NativeOnUpdate`, `NativeOnExit`, `NativeOnHandleInput` or `NativeOnInterrupt`; their Blueprint counterparts are called by the same state lifecycle. For a caller with a configured component and registered tag, an illustrative native transition is:

```cpp
#include "Components/StateMachineComponent.h"

if (Machine && Machine->ChangeState(LoadingTag))
{
    // Loading was entered. Keep state-specific work in its OnEnter.
}
```

Replicate the owning actor and opt in where necessary on the machine and destination state; in the replication callback, a known destination is applied as a transition only when its **Replicate State** flag is enabled. The data-changed event still reports the snapshot. Test a late join and verify what should be local-only on the host and client. Do not put authoritative grants or one-time effects inside an event that can replay due to network state.

In non-Shipping builds use `sms.Debug 1` (defaults off), `sms.DebugMode 1` for screen output (default), `2` for logs or `3` for both. `sms.DebugFilter` is an optional owner-name substring and starts empty. The private **`EDebugStateMachine`** selects display mode; do not make a gameplay dependency on it. Use a short test session when logging all machines. The sequence and defaults above were verified statically; the Blueprint workflow and network replication were not run in Unreal.

## UML and architecture

<ArchitectureDiagram data={architectureDiagram} blueprint={blueprintNodes} diagramId="uml-state-machine-system" />
