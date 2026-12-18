---
title: Squad System
---

import ArchitectureDiagram from "@site/src/components/ArchitectureDiagram";
import DesignerTypes from "@site/src/components/DesignerTypes";
import GuideJumpLinks from "@site/src/components/GuideJumpLinks";
import architectureDiagram from "@site/src/data/uml/squad-system.json";
import BlueprintNodeCatalog from "@site/src/components/BlueprintNodeCatalog";
import blueprintNodes from "@site/src/data/blueprints/squad-system.json";

# Squad System

Group actors as squad members and consume membership or leadership changes without embedding squad rules in each AI controller.

<GuideJumpLinks designerTypes={architectureDiagram.designerTypes} />

<DesignerTypes data={architectureDiagram} blueprint={blueprintNodes} />

## Blueprint node reference

<BlueprintNodeCatalog data={blueprintNodes} architecture={architectureDiagram} guideSlug="squad-system" />

## Prerequisites

Enable `SquadSystem` and add `USquadMember` to participating actors. Use **Squad System** settings to configure maximum size, default join resolution, and whether new squads are locked. Select custom evaluator or handler classes only when the default rules do not fit.

## Set up and use

1. Mark eligible leaders deliberately through `bCanBeLeader`. Keep your AI behavior and squad membership code separate.
2. To form a squad through an interaction or AI decision, invoke `JoinSquad(Target, Resolution)` on a member and check the result, or use `USquadUtility::SimpleCreateSquad` on the authoritative side for a fixed membership list and ID.
3. Bind `OnJoinedSquad`, `OnLeftSquad`, and `OnLeadershipChanged` to refresh project behavior or display. Use `GetOwnerSquadID` or `GetOwnerSquadLeader` for queries, handling absent values.
4. Use `LeaveSquad` when departing. In multiplayer keep join/leave decisions authoritative and verify the replicated member-facing state on remote clients.

## Example

Give two virtual helpers a squad member component, allow one to lead, then join them using an explicit resolution. Change your project's behavior when the leader departs and confirm the remaining member does not retain a stale leader reference.

## Keep the squad and individual decision-making separate

Use the member's joined, left, and leadership events to coordinate your behavior layer. If configuring member objects, test a member with no optional handler before adding a membership handler, evaluator or leader controller. One component can expose a replicated squad ID and leader status while the project still owns what the AI should do with it.

## Verify and troubleshoot

Test a full or locked squad, leader departure, and member destruction. If the join returns false, check capacity, lock state, membership and resolution. Verify the squad itself on the authority and downstream IDs/UI on clients instead of assuming every private squad object replicates.

## Resolve membership deliberately

`Direct` tries an immediate membership change. A direct join between two unaffiliated members can create a squad; a member can also join an existing squad, or two squads can be considered for merging. Full, locked or already-shared squads are not equivalent to a successful join. `Rebuild` hands the relevant members back to formation logic rather than promising to append to the target squad. `DirectPreferred` tries direct first and then follows the configured default; `DefaultPreferred` uses that default without giving direct a separate first attempt. In this baseline, the default is rebuild. On rebuild, inspect resulting member IDs and leader instead of assuming the receiving squad object survives.

In **Squad System Settings**, cap squad size (default 5), pick the evaluator and initial lock state, and configure handlers if your project needs squad-wide behavior. The subsystem ticks only while it has squads; `SquadTickInterval` controls the update cadence. Member setup has its own lifecycle: verify configured member objects were created at Begin Play before trying more advanced leader behavior. For designed encounters, call `SimpleCreateSquad` with the intended components and an explicit ID; for dynamic AI, call `JoinSquad` on the requesting member and read its resulting ID and leader.

## Multiplayer and edge cases

Make membership decisions on the server in a networked game. The component replicates **OwnerSquadID** and **bIsLeader**. The squad object itself is managed by a world subsystem: a replicated ID is not a guarantee that a client can dereference a server-created squad object or read its entire roster. Use replicated member presentation for markers and provide project-owned replicated summaries if an interface needs a full roster. Membership callbacks can also be emitted from replication, so do not award an authoritative gameplay effect from a UI callback.

Build a four-pawn test with a maximum size of two. Form two pairs, try to merge them, lock one pair and try to join it, then have the leader leave and observe the resulting membership and leadership. Verify directly and again with rebuild selected; they intentionally need not preserve the same squad identity.

## Runtime class map

- **`USquadSubsystem`** is the world owner of squads and formation policy. **`USquad`** is a subsystem-created object for members, leader, lock, ID and squad handlers. Get the logical object from the subsystem where it exists; don't hand-create an unregistered member list.
- **`USquadMember`** belongs on the actor/controller participating in squads. It initializes its member objects and is the public entry for join/leave and local membership queries. **`UMemberObjectBase`** is the owned extension-object base. **`UMembershipHandler`** responds to membership lifecycle, **`UMemberEvaluator`** supplies member-specific suitability logic, and **`ULeaderController`** owns leader-related member behavior. Configure compatible classes on the component; verify init logs before debugging the hooks.
- **`USquadEvaluator`** is the world formation/leader strategy configured in settings. **`USquadHandler`** handles squad-wide lifecycle/behavior and is configured in the subsystem's handler class list. Keep per-member effects in member helpers and group effects in squad handlers. **`FSquadInfo`** is a getter result; proposed arrangements use **`FHypotheticalSquad`** and **`FHypotheticalFormation`**, which do not by themselves change membership.
- **`USquadFactory`** creates runtime objects for the subsystem and components, **`USquadUtility`** offers helper operations, **`USquadSystemSettings`** stores the strategy/defaults, and **`FSquadSystemModule`** is module startup and debug plumbing.

## Blueprint and C++ joining sequence

Mount both member components on the intended actors, then in Blueprint call **Join Squad** on the requester with the target member and a resolution policy. Use its result and read the membership ID and leader; these are what your UI or AI should observe. On leave, use **Leave Squad** with the intentional resolution setting. In C++ use `JoinSquad(Target, Resolution)` and `LeaveSquad(Resolution)` on authoritative members, or explicitly create a group through `SimpleCreateSquad(Members, SquadId)` and handle a null result. Do not equate taking a rebuild path with preserving old identities. Test locked and full cases with a third member and check resulting IDs on both server and remote presentation.

## UML and architecture

<ArchitectureDiagram data={architectureDiagram} blueprint={blueprintNodes} diagramId="uml-squad-system" />
