---
title: Custom Movement System
---

# Custom Movement System

Extends character movement for wall running, rail grinding and coyote jumping. A regular character does not automatically use these modes.

## Set up

Enable CustomMovementSystem. Use AGvCharacter or integrate UGvCharacterMovementComponent as the character's movement component in the intended C++ base. Start with one mode and its collision setup. For rail grinding, place AGrindableRail, edit its spline and check its overlap-driven option. For explicit control call TryRailGrind with the actual spline.

## Example

Build a traversal room with a single wall, a short spline and a fall-safe floor. Use IsWallRunning and IsRailGrinding as debug state; bind start/end delegates for animation and effects. Enable coyote jumping separately on one platform.

### Event mapping
| Feature | Start | End | Query |
| --- | --- | --- | --- |
| Wall running | `OnWallRunStarted` | `OnWallRunEnded` | `IsWallRunning` |
| Rail grinding | `OnRailGrindStarted` | `OnRailGrindEnded` | `IsRailGrinding` |

Update animation or sound from these signals, but keep the movement component as the source of truth for the active mode.

## Diagnose entry and exit separately

| Feature | Entry checks to test | Exit checks to test |
| --- | --- | --- |
| Wall run | Enable wall run, start falling, and approach a blocking, near-vertical wall above the minimum floor clearance. Keep enough horizontal speed both before and after projection along the wall. A very fast downward fall is rejected. | Pull away, leave the wall, slow down, exceed the duration, approach the floor, or jump. Verify the mode-ended event for animation and camera cleanup. |
| Rail grind | Enable rail grind and pass the actual Spline Component. A Grindable Rail with Grind on Collision enabled binds overlaps on its generated spline meshes; provide a rail mesh and enable character overlap. | Let the character reach either spline end, or jump out and verify ordinary movement resumes. |
| Coyote jump | Enable coyote jumping and walk off a ledge. Press jump while descending inside the configured grace period. | Repeat past the time limit. Do not test by starting an ordinary upward jump: the eligibility also checks vertical velocity. |

Build a graybox lane with a tall wall, a short wall near the floor, a curved rail with visible endpoints and a simple ledge. Change one setting at a time. First inspect the actual movement mode and exit events; defer animation until those agree. If a custom mode works alone but jitters in multiplayer, compare authority and owning-client motion with simulated proxies, then repeat under simulated latency. Stock Character Movement replication does not by itself prove a project-specific custom-mode transition predicts correctly.

## Verify in a test map

Approach the rail from both directions, check entry and exit, then compare a coyote jump within and outside the configured window. Test wall conditions with both valid and too-low entry speeds.

## Troubleshooting

Do not install this as a second generic component and expect it to drive the character. Check spline and overlap before changing attraction. Validate listen-server and remote-client behavior independently before claiming multiplayer prediction.
