---
title: State Machine System
---

Use State Machine System when an actor should have one active state at a time, or several independent state machines with distinct jobs. It gives each state explicit lifecycle hooks rather than putting every transition in the actor's Tick.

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
