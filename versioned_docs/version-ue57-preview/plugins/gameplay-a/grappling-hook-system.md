---
title: Grappling Hook System
---

# Grappling Hook System

Pairs virtual grapple target discovery with a movement behaviour. The component can maintain several tagged modes.

## Set up

Enable GrapplingHookSystem and add UGrapplingHookComponent to a character. Add at least one entry in Modes with a valid tag and both search and movement behaviours. Choose how your search originates and implement IGrabPoint on a stationary test anchor. Provide a meaningful location and eligibility. Select the configured mode with ChangeMode if needed before StartHooking, and route cancellation to StopHooking.

## Example

Make a traversal puzzle with one anchor on a ledge. Use a self-toward-target behaviour and one search behaviour. Drive a cable effect from OnHookAttached rather than spawning it when input is pressed regardless of the result.

### First Blueprint pass
1. Set a single mode in the component defaults so you can test the existing mode rather than searching by an arbitrary tag.
2. Connect input start to `StartHooking` and stop/release to `StopHooking`. Observe the return value or event rather than assuming input guarantees attachment.
3. React to `OnHookAttached` for attachment presentation and `OnStopHooking`/`OnInterruptHooking` for cleanup.

## Mode lifecycle and control handoff

The component checks that its owner is a Character at Begin Play, then initializes configured modes. A mode change exits the previous movement and search behaviours before entering the new ones. Give each mode unique tags and valid instanced behaviours of both kinds. A successful movement tick consumes that update before the search behaviour runs, so check whether movement is still active if search looks stalled. In an illustrative traversal demo, use a stationary anchor and Self Toward Target; cancel halfway, switch modes, and ensure the old mode stops moving the character. Verify movement ownership in two-player PIE before using a dynamic target: possession, authority and network correction remain part of the project's integration.

## Verify in a test map

Test a clear anchor, an out-of-range anchor and release during motion. If the hook starts but does not attach, log search results separately from movement.

## Troubleshooting

Check the mode tag and instantiated behaviours first. If the candidate exists but cannot be grabbed, inspect CanBeGrabbed on the interface receiver. Verify your multiplayer movement rules separately.
