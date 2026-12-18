---
title: Simple Tracer Handler
---

# Simple Tracer Handler

Provides Blueprint content for sampling animation-driven traces in a virtual game. The game-facing assets, not a dedicated native component API, are the starting point.

## Set up

Enable SimpleTracerHandler and show plugin content. Locate AC_CombatTracerHandler and AC_AttackComponent; inspect their defaults and dependencies before adding them to a character copy. Open AnimNotify_TracerHandler and check its component target and supported placement. Inspect BP_TraceFilterBase before choosing or writing a filter.

## Example

In a rhythm game, animate a training baton through a glowing marker. Use the trace handler to collect contact during the intended portion of the animation. Print the result before connecting it to scoring.

## Verify in a test map

Compare one complete animation, one interrupted before its active trace, and a nearby unrelated marker. Verify the trace ends correctly when the action is cancelled.

## Troubleshooting

If nothing happens, check the notify path and which actor owns the expected components. Unexpected contacts are a reason to inspect the filter and collision configuration. Exact Blueprint pins need editor verification.
