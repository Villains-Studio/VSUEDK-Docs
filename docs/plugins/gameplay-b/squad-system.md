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
