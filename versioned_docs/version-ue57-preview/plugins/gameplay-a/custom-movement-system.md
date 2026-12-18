---
title: Custom Movement System
---

import ArchitectureDiagram from "@site/src/components/ArchitectureDiagram";
import DesignerTypes from "@site/src/components/DesignerTypes";
import GuideJumpLinks from "@site/src/components/GuideJumpLinks";
import architectureDiagram from "@site/src/data/uml/custom-movement-system.json";
import BlueprintNodeCatalog from "@site/src/components/BlueprintNodeCatalog";
import blueprintNodes from "@site/src/data/blueprints/custom-movement-system.json";

# Custom Movement System

Extends character movement for wall running, rail grinding and coyote jumping. A regular character does not automatically use these modes.

<GuideJumpLinks designerTypes={architectureDiagram.designerTypes} />

<DesignerTypes data={architectureDiagram} blueprint={blueprintNodes} />

## Blueprint node reference

<BlueprintNodeCatalog data={blueprintNodes} architecture={architectureDiagram} guideSlug="custom-movement-system" />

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

## Classes and settings

### AGvCharacter

Use this as the parent class of the Pawn Blueprint that should wall-run, grind and coyote-jump. It replaces the character's original movement default subobject with `UGvCharacterMovementComponent`; do not add a second movement component to a stock Character. It exposes its cached custom movement after Begin Play and extends the standard jump eligibility check. Keep regular Jump/Stop Jumping bindings so the movement component can handle the current mode.

### UGvCharacterMovementComponent

Set these defaults on the movement component under your Gv Character Blueprint. Start at the native defaults and vary one control at a time. Speeds are in Unreal distance units per second; distance measurements use Unreal units.

- **WallRunning:** **Can Wall Run** is on. Minimum horizontal speed **200**, maximum **800**, and maximum vertical speed magnitude **200**. Both the approach speed and the speed projected along the wall are checked. **Wall Run Pull Away Angle** is **75°**. **Wall Attraction Force** is **200** and **Minimum Height** is **50** beyond the relevant capsule clearance check. **Wall Detection Channel** is **Visibility**; the floor clearance also checks using the **BlockAll** profile. Set collision responses on the prototype wall before tuning speed.
- **WallRunning transition settings:** **Max Wall Run Duration** is **0**, which does not impose a time cap; positive values impose one. **Wall Jump Off Normal Force** and **Wall Jump Off Vertical Force** are **300** each. The two optional gravity-scale curves can adjust gravity by tangent acceleration and elapsed wall-run time respectively; use one at a time first to understand its effect.
- **RailGrinding:** **Can Rail Grind** is on, **Max Rail Grind Speed** defaults to **1,000**, **Rail Attraction Force** to **1,500**, and **Distance Offset** to **0**. Tune attraction if the pawn reaches the rail too slowly. If it traverses in the wrong direction, inspect approach movement and spline direction before adding extra forces. The entry selects a nearby point and the rail physics then drives movement along the spline; a true result from **Try Rail Grind** does not mean the actor already reached its rail approach point.
- **CoyoteJump:** **Coyote Jump Enabled** is off. **Coyote Time** defaults to **0.2 seconds** after leaving the ledge; the check also requires downward velocity.

### AGrindableRail

Place this Actor to build a grindable route using its root Spline. Assign a static **Rail Mesh** if you want generated mesh segments and automatic collision entry. **Stretch Mesh** is off by default; enabling it stretches one segment between spline points. **Mesh Relative Offset** defaults to zero. **Grind on Collision** defaults on and binds overlap entry to the generated meshes. Disable it if your own interaction should call **Try Rail Grind**; provide the actual Spline Component as the argument. Generated segments are rebuilt during construction, so configure the actor and source mesh rather than editing individual generated pieces.

### Module and movement modes

`FCustomMovementSystemModule` is Unreal module registration, not a component you create. The `ECustomMovementMode` entries distinguish Wall Run and Rail Grind under Unreal's **Custom** movement mode; project animations should use the supplied queries rather than relying on numeric enum values.

## Blueprint and C++ calls

**Blueprint:** Wall-run entry is attempted automatically before movement while falling. Use **Is Wall Running** before evaluating **Is Wall Running Right** to choose an animation. Bind **Wall Run Started/Ended** and **Rail Grind Started/Ended** for presentation. For a manually triggered rail, call **Try Rail Grind** (Spline Component input, bool accepted output); handle false for an invalid spline, a disabled feature or an already active grind. **Is Rail Grinding** reports the custom movement mode, and **Can Coyote Jump** reports present grace eligibility rather than triggering a jump.

**C++:** Depend on the runtime `CustomMovementSystem` module, then use the character's existing movement subobject. Example for a project-owned traversal interaction:

```cpp
#include "Components/GvCharacterMovementComponent.h"

bool TryStartTrainingRail(ACharacter* Character, USplineComponent* RailSpline)
{
    if (!IsValid(Character) || !IsValid(RailSpline))
    {
        return false;
    }
    auto* Movement = Cast<UGvCharacterMovementComponent>(Character->GetCharacterMovement());
    return IsValid(Movement) && Movement->TryRailGrind(RailSpline);
}
```

The example is a call adapter, not an RPC. Call it in the appropriate authoritative/predicted flow for your project and validate movement, correction and animation independently in a two-client test.

## UML and architecture

<ArchitectureDiagram data={architectureDiagram} blueprint={blueprintNodes} diagramId="uml-custom-movement-system" />
