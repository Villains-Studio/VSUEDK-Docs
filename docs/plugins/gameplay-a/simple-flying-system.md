---
title: Simple Flying System
---

# Simple Flying System

Blueprint assets for a flying actor prototype and repulse volume. This descriptor does not expose a native gameplay API.

## Set up

Enable the plugin, then show Plugin Content. Locate AC_SimpleFlyingComponent, BPI_FlyingRepulse and BP_SimpleFlyingRepulseVolume. Place a copy of the intended Blueprint actor in an empty map, add the flying component and inspect its graph and defaults before wiring movement input. Put the repulse volume in the map separately and check the collision settings and interface calls in its graph.

## Example

Prototype a hovering survey drone with no volume first. Then add one repulse volume and implement or route the interface on the instance that the volume expects. Keep a second copy with overlaps disabled for comparison.

## Verify in a test map

Observe the actor inside and outside the volume. Confirm that the Blueprint overlap reaches the intended target before tuning the movement.

## Troubleshooting

Check collision and the interface receiver separately. Avoid letting another component steer the same actor during this test. Asset names are verified; inspect graph pins in your revision before reusing this example.
