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

## Initialization, points of contact, and reset

The avatar asset's Physics Asset field is an editor-side convenience for generating candidate limb names. Review those names rather than assuming every bone is removable. The component builds its supported list at Begin Play; assign the data before then. **Init** selects the actual Skeletal Mesh Component. It does not construct an actor's meshes or replace a missing avatar asset.

The component listens for the owner's point-damage feedback, but that handler does **not** make the detach decision. If your game uses a damage threshold or scripted training sequence, explicitly call **Dismember Limb** after your own decision. A configured limb can take the detach path or, with its optional settings enabled, a separate effect path; use the plain detach path in a reset test. Optional visual effects are independent of the bones and can be omitted from this example.

### Blueprint flow for a pooled robot

**Begin Play → Init (Body Mesh)**. On a debug event, first check **Is Limb Dismemberable** and **Is Limb Dismembered** for the test bone, then call **Dismember Limb** only once. Before putting the actor back into a pool, call **Reconstruct All Limbs** with destruction of spawned pieces enabled, and independently reset your project's movement and animation state. Check both the bone query and the visual mesh after reuse.

Treat the component's bone/visual operations as local effects until your project explicitly synchronizes them. On a networked actor, let authoritative gameplay decide which configured bone changed and then deliver that state through your own replication. Test a late-joining client if it must see the accumulated state; do not make a local detach call from UI stand in for replication.
