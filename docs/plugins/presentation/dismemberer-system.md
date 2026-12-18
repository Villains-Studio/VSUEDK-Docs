---
title: Dismemberer System
---

Use this component for skeletal actors whose configured limbs can be detached and restored. The example uses a modular training robot.

## Set up a skeletal actor

1. Enable the plugin and make sure Niagara, its declared dependency, is available. Start with a Skeletal Mesh and a Physics Asset that has bodies on the bones you want to detach.
2. Create a Dismemberable Avatar Data asset. Use the matching Physics Asset to populate the limb list and review the generated entries. Limb entries identify a bone by name and can define its mass and optional explosion-related data.
3. Add a Dismemberer component to the actor and assign the avatar data. Call **Init** with the actor's intended Skeletal Mesh Component before invoking limb operations.
4. Check a target with **Is Limb Dismemberable**, then use **Dismember Limb** with the configured bone name, impulse and damage. Use **Reconstruct Limb** or **Reconstruct All Limbs** when the actor resets.

## Example: training robot reset

On a debug input, detach a configured forearm with a small sideways impulse. On a second input, reconstruct all limbs. Repeat the sequence to verify that the actor returns to a usable state every time. Keep optional visual effects out of the first test so you can check bone selection and reset behavior separately.

## Verify and troubleshoot

Use **Is Limb Dismembered** after each operation. If the operation has no effect, compare the input against the bone names in the avatar data and confirm the component was initialized with the correct mesh. For a character with multiple skeletal meshes, pass the one that owns the matching skeleton. Do not assume a bone name on one skeleton exists on another.
