---
title: Squad System
---

# Squad System

Group actors as squad members and consume membership or leadership changes without embedding squad rules in each AI controller.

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
