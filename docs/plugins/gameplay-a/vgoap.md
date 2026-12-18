---
title: VGOAP
---

import ArchitectureDiagram from "@site/src/components/ArchitectureDiagram";
import DesignerTypes from "@site/src/components/DesignerTypes";
import GuideJumpLinks from "@site/src/components/GuideJumpLinks";
import architectureDiagram from "@site/src/data/uml/vgoap.json";
import BlueprintNodeCatalog from "@site/src/components/BlueprintNodeCatalog";
import blueprintNodes from "@site/src/data/blueprints/vgoap.json";

# VGOAP

Plans virtual gameplay actions from tagged beliefs, preconditions, effects and goals. Sensors update evidence, while game code still executes the planned actions.

<GuideJumpLinks designerTypes={architectureDiagram.designerTypes} />

<DesignerTypes data={architectureDiagram} blueprint={blueprintNodes} />

## Blueprint node reference

<BlueprintNodeCatalog data={blueprintNodes} architecture={architectureDiagram} guideSlug="vgoap" />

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

## VGOAP class guide

### Authoring data and runtime ownership

- **`UGOAPAgent`** is the actor component controlling one agent. Assign **Behaviour Data** and **Blackboard Data** in its defaults. **Can Ever Replan**, **Auto Run Behaviour**, and **Async Plan Computation** default on; **Auto Run Delay** defaults to **0 seconds**. Disable auto-run when possession and test setup must complete before the first plan. Enable a nonzero delay only when a time delay is genuinely desired. Choose the **Blackboard Tag** to associate a shared board; it is not the name of a local key.
- **`UGOAPAgentBehaviourData`** is the Primary Data Asset for four tag-keyed maps of sensor, belief, action and goal templates. Add belief definitions before linking action/goal conditions that name them. Use a single consistent tag per fact. Author `FGOAPActionCreationData` with its template, preconditions and effects; author `FGOAPGoalCreationData` with its template and desired effects. `FGOAPBeliefEntryData` pairs a tag and expected bool (true by default); `FGOAPBeliefCondition` is the runtime reference to the resolved belief, not a second blackboard.
- **`UGOAPBlackboardData`** is a reusable typed property-bag schema with defaults. Define a Name key and type before accessing it at runtime, for example an Object key for a station and a Bool key for its readiness.
- **`UGOAPBlackboard`** is the live property bag. Use matched typed read/write nodes for the same key; it supports bool, numeric values, name/text/string, vectors/rotators/transforms, and object/class/enum/struct data. Prefer the type-checked object and struct reads when the value is optional or must conform to a specific type. Reset restores the board's configured defaults. Reacquire references after a new run or board change.
- **`UAgentContext`** is framework-owned runtime context carrying the owner actor, Pawn, AI controller, local board and selected global board. Do not construct it when authoring a sensor/action; the agent and factory initialize the object. If a cast or built-in belief evaluation fails at startup, verify authoritative Pawn possession and both the AI controller and local board.
- **`UGOAPObjectBase`** supplies context getters and an **On Init** hook. **`UGOAPTagObjectBase`** extends it with a runtime Gameplay Tag assigned by the agent. Extend the concrete sensor, belief, action or goal base instead of creating either shared base directly; pass the intended map key when registering runtime objects.

### Sensors, beliefs, actions and goals

- **`UAgentSensor`** samples world state and writes evidence to the blackboard. Implement **On Update Sensor**, receiving frame delta, elapsed interval, Pawn, controller and blackboard. **Can Ever Update** defaults on; **Update Interval** &lt;= 0 uses every agent processing tick, while a positive interval updates at the elapsed cadence and primes an immediate first sample. Choose a slower interval for noncritical searches; update live actor references before using them in planning.
- **`UAgentBelief`** evaluates a fact from context using **On Evaluate**, returning a bool. Its **Value** defaults to true; set the expected value in each condition separately. Evaluate without doing gameplay work: the planner may reevaluate. The built-in wrapper checks the Pawn, controller and board, so invalid possession or a missing schema can look like missing evidence rather than a planner error.
- **`UAgentAction`** translates plan steps to gameplay. Implement **On Action Start** for initiation, **On Action Perform** for updates if needed, and **On Action Stop** for cleanup. Call **Finish Execute** with true on confirmed success or false on failure; completion is deferred to the next tick, so do not equate return from this call with an already-advanced plan. **Use Timeout** defaults off; when enabled the default is **10 seconds**. **Base Priority** and **Base Cost** default to **1**, each bounded by a configurable **0–1000** range by default. Configure **Allows Replanning** deliberately when interrupting movement or an interaction would be unsafe. Preconditions must remain meaningful while the action is live.
- **`UAgentGoal`** represents desired effects, not a script of actions. Implement **Can Be Satisfied** for project-specific eligibility and **On Goal Achieve** for response. **Base Priority** defaults to **1** and **Priority Range** to **0–1000**. Start with one validated goal; introduce competing goals only once goal completion can be observed consistently.
- **`UDynamicValueOperation`** customizes priority or cost without writing a new agent. Assign a concrete instance to the appropriate Action or Goal slot, implement **Calculate Value** (base value and context in, float out), and keep reads and computation cheap. Do not put movement or world mutations in a calculation event.

### Factories, world settings, planner, and Editor support

- **`UGOAPFactory`** exposes creation nodes for a sensor, belief, action, goal, or blackboard. Creating a runtime object and registering it are separate operations. Create it using the target Agent, then call that Agent's matching **Try Add** with a unique tag. Action creation takes preconditions and effects; goal creation takes desired effects. Register the referenced beliefs first and check the returned object and the boolean from **Try Add**.
- **`UVGOAPSettings`** appears under **Project Settings → Villains Studio → VGOAP**. Its **Global Blackboards** map associates a Gameplay Tag with a soft reference to a Blackboard Data asset. It is empty until configured. A global board is not implicit; name the tag explicitly on the agent or when looking it up.
- **`UGOAPBlackboardsSubsystem`** creates global boards per world from that settings map. **`UVGOAPUtility`** exposes **Get Global Blackboard** by tag; check for null. Native multi-world tests can query the subsystem of the intended world, instead of assuming a convenience lookup resolves the test instance. Shared board changes are not automatically replicated.
- **`FPlanner`** is the agent-owned computation coordinator. With async enabled, it assembles action/belief/goal snapshots, dispatches computation, then applies the result to the owning agent. **`FPlannerWorker`**, **`FActionSnapshot`**, **`FBeliefSnapshot`**, **`FGoalSnapshot`**, **`FNode`** and the node/stack comparators are internal search data and helpers. **`FPlanComputationResult`** is the worker result; **`FPlan`** is the execution container. Observe the component's plan/action API instead of spawning a planner or editing its containers.
- **`FVGOAPModule`** registers settings and **`VGOAP.Debug`** (off by default); the overlay is intended for non-shipping diagnostics. **`FVGOAPEditorModule`** registers Content Browser authoring integrations. **`FAssetTypeActions_GOAPBase`** and its `FAssetTypeActions_Action`, `FAssetTypeActions_Behaviour`, `FAssetTypeActions_Belief`, `FAssetTypeActions_Blackboard`, `FAssetTypeActions_Goal` and `FAssetTypeActions_Sensor` variants provide editor asset integration; the matching **`UGOAPActionFactory`**, **`UGOAPBehaviourFactory`**, **`UGOAPBeliefFactory`**, **`UGOAPBlackboardFactory`**, **`UGOAPGoalFactory`** and **`UGOAPSensorFactory`** create authoring assets via the editor. Do not depend on these Editor types for a packaged game.

## Calling the agent

**Blueprint:** Run starts a fresh authoritative run with the assigned data. Pause/Resume suspend and resume processing; Stop clears the active state and optionally clears assigned Behaviour and Blackboard data. **Change Behaviour** requires a valid asset and can run immediately (default) or defer start. **Is Running** reports current processing state. **Find** nodes return the tagged runtime definition or null; after a new run re-query rather than holding an object from the old context. **Clear Plan** removes the active plan; it is not equivalent to stopping the agent. Use **On Any Action Started/Finished**, belief state changes and goal achievement for observability rather than starting action callbacks yourself.

**C++:** Depend on the runtime `VGOAP` module, use the same component interface, and call after attachment, Begin Play and AI possession. Example from a game-owned component, with an already configured agent:

```cpp
#include "Agent/GOAPAgent.h"

void StartMaintenanceAgent(UGOAPAgent* Agent)
{
    if (!IsValid(Agent) || !IsValid(Agent->GetOwner())
        || !Agent->GetOwner()->HasAuthority() || Agent->IsRunning())
    {
        return;
    }
    Agent->RunBehaviour();
}
```

If **Run Behaviour** leaves the agent stopped, check owner authority and the assigned behaviour asset. If it runs but cannot produce a plan, check the board schema, valid possession, goal eligibility, and each required effect/tag. Compare synchronous and asynchronous mode on a minimal NPC before diagnosing timing in a crowd; an async request is not an immediate completed plan.

## UML and architecture

<ArchitectureDiagram data={architectureDiagram} blueprint={blueprintNodes} diagramId="uml-vgoap" />
