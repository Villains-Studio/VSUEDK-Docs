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

## Verify in a test map

Approach the rail from both directions, check entry and exit, then compare a coyote jump within and outside the configured window. Test wall conditions with both valid and too-low entry speeds.

## Troubleshooting

Do not install this as a second generic component and expect it to drive the character. Check spline and overlap before changing attraction. Validate listen-server and remote-client behavior independently before claiming multiplayer prediction.
