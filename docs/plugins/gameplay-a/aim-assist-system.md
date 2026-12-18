---
title: Aim Assist System
---

# Aim Assist System

A locally controlled game-camera aid that finds eligible virtual gameplay targets. Camera adjustment does not determine game hit results.

## Set up

Enable AimAssistSystem and add UAimAssistComponent to a locally controlled test character. Check that the player controller and camera manager are available. Configure Targets Object Channel, the detection distances/radius and the angle. Add an Adjust Aim Curve and conservative Adjust Aim Force; use a bone name only when it exists on the target. Wire EnableAimAssist and DisableAimAssist to the state that owns the feature.

## Example

Put two colored practice orbs in a test room. Enable assistance only while a gamepad modifier is held. Use OnNewTargetDetected and OnTargetLost for a debug label so acquisition is observable separately from camera adjustment.

## Verify in a test map

Start with one valid orb, then try two at different screen positions and finally put both outside the configured range. Release the modifier during an adjustment and verify normal camera control returns.

## Troubleshooting

Check the target collision object's actual channel. Verify acquisition before changing the curve. Do not treat a camera correction as an authoritative hit or score.
