---
title: Aim Assist System
---

import ArchitectureDiagram from "@site/src/components/ArchitectureDiagram";
import DesignerTypes from "@site/src/components/DesignerTypes";
import GuideJumpLinks from "@site/src/components/GuideJumpLinks";
import architectureDiagram from "@site/src/data/uml/aim-assist-system.json";
import BlueprintNodeCatalog from "@site/src/components/BlueprintNodeCatalog";
import blueprintNodes from "@site/src/data/blueprints/aim-assist-system.json";

# Aim Assist System

A locally controlled game-camera aid that finds eligible virtual gameplay targets. Camera adjustment does not determine game hit results.

<GuideJumpLinks designerTypes={architectureDiagram.designerTypes} />

<DesignerTypes data={architectureDiagram} blueprint={blueprintNodes} />

## Blueprint node reference

<BlueprintNodeCatalog data={blueprintNodes} architecture={architectureDiagram} guideSlug="aim-assist-system" />

## Set up

Enable AimAssistSystem and add UAimAssistComponent to a locally controlled test character. Check that the player controller and camera manager are available. Configure Targets Object Channel, the detection distances/radius and the angle. Add an Adjust Aim Curve and conservative Adjust Aim Force; use a bone name only when it exists on the target. Wire EnableAimAssist and DisableAimAssist to the state that owns the feature.

## Example

Put two colored practice orbs in a test room. Enable assistance only while a gamepad modifier is held. Use OnNewTargetDetected and OnTargetLost for a debug label so acquisition is observable separately from camera adjustment.

## Local-player checks

Enable the component only when the intended player's controller and camera are available. The enable path can fall back to player index zero and resolves the camera manager at index zero; check routing before using it in split-screen. The target pass sweeps for candidates and scores alignment relative to the aim direction. Once selected, the adjustment interpolates controller rotation, with distinct ramp-in and release behavior. Compare results with one candidate inside the detection cone and another closer in distance but off-center. Keep this on the local presentation/input path; multiplayer hit or score decisions still belong to your game authority.

## Verify in a test map

Start with one valid orb, then try two at different screen positions and finally put both outside the configured range. Release the modifier during an adjustment and verify normal camera control returns.

## Troubleshooting

Check the target collision object's actual channel. Verify acquisition before changing the curve. Do not treat a camera correction as an authoritative hit or score.

## Class and settings

**`UAimAssistComponent`** is the spawnable Actor Component. Attach it to the local Player Controller Blueprint so it controls the intended viewpoint; it does not tick until explicitly enabled. **`FAimAssistSystemModule`** is Unreal module registration only.

In the component's **Aim Assist** defaults:

- **Min Detection Distance** defaults to **0** and **Max Detection Distance** to **5,000** Unreal units. They bound the camera-forward sweep.
- **Detection Radius** defaults to **100** Unreal units. **Aim Assist Min Angle** defaults to **45°** (editor range **0–90°**). Despite the name, the angle sets how far off-center candidates may be, then the best alignment wins.
- **Targets Object Channel** defaults to **Pawn**. Match the practice dummy's root collision object type. Test a blocker between camera and target as a separate case from target discovery.
- **Bone To Aim** is a skeletal bone name. Test on a Character with the expected skeleton; the adjustment is not a generic world-point alignment API.
- **Adjust Aim Force** defaults to **100** and controls the constant rotation interpolation speed when no curve is provided. **Adjust Aim Curve** is optional; assign a Vector Curve using elapsed seconds on the time axis, with X for acquisition strength and Y for release strength. The Z curve channel is unused. Bring Y to zero for a finite release tail.
- **Show Debug** is off by default. Turn it on briefly for collision tests, then off again for normal play.

## Blueprint usage

Call **Enable Aim Assist** only after the local player controller/camera is ready, for example when entering a virtual training mode. Call **Disable Aim Assist** as part of leaving that mode, possessing another pawn, or disabling the player's accessibility setting. The two calls are void and not RPCs. Bind **On New Target Detected** and **On Target Lost** (Actor payload) to prototype a local indicator; neither confirms a hit. Disable also resets tracking state, so explicitly clear your indicator instead of relying on a final loss event.

## C++ usage and verification

Add the `AimAssistSystem` runtime module as a dependency for native callers. Use the same enable/disable component methods rather than writing to the Player Controller rotation from two systems on the same frame. Check for local control in your caller. In an illustrative virtual training map, align the view with one dummy, then introduce another slightly off-axis and a wall. Verify candidate acquisition, block, loss and curve release separately. Because the implementation uses camera manager index zero, do not claim split-screen routing without proving it or adapting the integration.

## UML and architecture

<ArchitectureDiagram data={architectureDiagram} blueprint={blueprintNodes} diagramId="uml-aim-assist-system" />
