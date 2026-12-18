---
title: Simple Perception System
---

# Simple Perception System

An actor component for configurable senses and short-term memory. A lost observation and a forgotten target are distinct events.

## Set up

Enable SimplePerceptionSystem and add USimplePerceiver to the observing actor. Create and assign a UPerceptionConfigData Primary Data Asset, add the instanced sense configuration, and set Memory Duration. For sight, configure a sensor such as USensor_SphereTrace, verify its trace channel/class filter, and add distance, dot, or line-of-sight validators one at a time. Use Sight Location Offset when the actor pivot is not the observation origin.

## Example

A guard notices a practice marker. Bind OnPerceivedNewActor to show its name, OnPerceivedActorLost to clear the live visibility indicator and OnPerceivedActorForgotten to remove the last-known marker. Inspect GetPerceivedActorInfo rather than treating every memory entry as current.

### Signals to wire
| Signal | Example reaction |
| --- | --- |
| `OnPerceivedNewActor` | Add a marker to the debug view. |
| `OnPerceivedActorLost` | Change the marker to its last-known style. |
| `OnPerceivedActorForgotten` | Remove the marker and clear dependent references. |
| `OnClearPerception` | Clear the entire debug view. |

When feeding an agent decision, check whether you need current evidence or merely a remembered position.

## Diagnose the perception pipeline

Senses are set up when the component begins play; activation controls processing, and deactivation clears perception. Separate the raw sensor result from validators and the final perceived actor state. In an illustrative sight test, add distance validation first, then facing, then line of sight. Keep a test actor stationary and change one variable at a time. For damage awareness, use the damage sensor/sense path and verify that the actor actually receives and attributes the expected Unreal damage event. In multiplayer, process gameplay-driving perception on the authoritative copy and replicate the resulting gameplay state if clients need it. Treat perception callbacks as notifications in the instance that ran the sense, not RPCs.

## Verify in a test map

Introduce one blocker that responds to the selected trace channel and observe the sequence of new, lost and forgotten events. Compare forgetting time with the asset's configured duration.

## Troubleshooting

Check channel, class filtering and vantage position before increasing range. Call ClearPerception to reset the entire observer, not whenever a single target leaves sight.
