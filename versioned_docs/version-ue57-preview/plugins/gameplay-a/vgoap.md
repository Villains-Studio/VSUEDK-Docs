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

## Lifecycle and failure signals

Call Run Behaviour on the authoritative owner after it has a valid behaviour asset. The call checks authority and asset, resets the previous run, rebuilds blackboard, sensors, beliefs, actions and goals in that order, then signals On Run Behaviour. An automatic run uses the same path. Prefer explicit startup after possession when an action needs the AI controller; an auto-run delay is not a guarantee of possession. In a running tick, sensors update before the plan is evaluated and the current action is advanced. Stop and rerun when reusing an NPC from a pool; do not assume an old context or cached blackboard survives a new run.

Do not use the action's replanning checkbox as a substitute for valid preconditions. If there is no current action or its preconditions fail, the agent requests a plan; the agent-wide and action-level replanning switches govern opportunistic replanning while the current action is still feasible. An attempted replan is not necessarily an action restart. Observe the actual start/finish and goal events rather than assuming a request changed execution.

### Illustrative Blueprint walkthrough: restore a maintenance station

| Step | Author in the Behaviour Data | Verify |
| --- | --- | --- |
| 1 | Give a sensor a blackboard entry for the current station reference and update the belief StationAvailable from the actual interaction state. | Disable the station and see the expected belief change. |
| 2 | Give MoveToStation the availability precondition and AtStation effect. Mark successful completion only after movement arrives. | Block the route and check that failure does not count as arrival. |
| 3 | Give RestoreStation the AtStation precondition and StationReady effect. Give the goal the StationReady requirement. | Re-enable the station and observe the approach and restore actions in order. |
| 4 | Add a second NPC and run a listen-server/client session. | Both NPCs have their own working memory and run the planner on the server. Replicate observable game state through the game, not planner objects. |

Check the tag keys used by sensors and consumers, then inspect current goal, current action and plan stack with the VGOAP debug overlay. A plan-failed signal with a valid station is a reason to compare action effects with missing goal requirements; a plan that starts but stalls is a reason to inspect movement callbacks and action completion.

## Verify in a test map

Watch plan creation, action start and finish; remove the parcel before a new run to test the missing-plan case. Check the belief state, not just the action name.

## Troubleshooting

A mismatched tag or boolean produces an unreachable plan. If an action never ends, inspect completion and timeout before adjusting cost. Start behavior only on the intended authoritative instance in multiplayer.
