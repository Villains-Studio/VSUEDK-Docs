---
title: VGOAP
---

# VGOAP

Plans virtual gameplay actions from tagged beliefs, preconditions, effects and goals. Sensors update evidence, while game code still executes the planned actions.

## Set up

Enable VGOAP and add UGOAPAgent to your test agent. Create a UGOAPAgentBehaviourData asset and populate its Sensors, Beliefs, Actions and Goals maps with gameplay tags. Add one belief, one reachable goal and one action with the matching desired effect. Assign compatible blackboard data and begin with RunBehaviour after the pawn/controller is ready, or configure auto-start with a suitable lifecycle.

## Example

A courier bot wants Courier.ParcelDelivered to be true. One action collects a parcel and produces Courier.HasParcel; the delivery action requires that exact tag/value and produces the goal effect. Have game code report failure if a world object disappears, rather than leaving an action running forever.

### Blueprint flow
1. Bind the plan and action events before calling `RunBehaviour`.
2. On action start, attempt the actual gameplay operation. Keep the action on the agent that owns its context.
3. Change the world state when the operation really succeeds; keep the corresponding belief evaluation consistent with it.
4. Inspect `GetActionsStackInPlan` as a diagnostic view, not as the authoritative history of what completed.

Use `GetAgentBlackboard` for per-agent data. A global blackboard is useful only for deliberately shared state; keep a courier's held parcel local.

## Verify in a test map

Watch plan creation, action start and finish; remove the parcel before a new run to test the missing-plan case. Check the belief state, not just the action name.

## Troubleshooting

A mismatched tag or boolean produces an unreachable plan. If an action never ends, inspect completion and timeout before adjusting cost. Start behavior only on the intended authoritative instance in multiplayer.
