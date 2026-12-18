---
title: Dismemberer System
---

import ArchitectureDiagram from "@site/src/components/ArchitectureDiagram";
import DesignerTypes from "@site/src/components/DesignerTypes";
import GuideJumpLinks from "@site/src/components/GuideJumpLinks";
import architectureDiagram from "@site/src/data/uml/dismemberer-system.json";
import BlueprintNodeCatalog from "@site/src/components/BlueprintNodeCatalog";
import blueprintNodes from "@site/src/data/blueprints/dismemberer-system.json";

Use this component for skeletal actors whose configured limbs can be detached and restored. The example uses a modular training robot.

<GuideJumpLinks designerTypes={architectureDiagram.designerTypes} />

<DesignerTypes data={architectureDiagram} blueprint={blueprintNodes} />

## Blueprint node reference

<BlueprintNodeCatalog data={blueprintNodes} architecture={architectureDiagram} guideSlug="dismemberer-system" />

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

## Class reference: core and extension points

- **UDismemberer — component on the source actor.** Set the avatar data in the owning Actor or Blueprint defaults. At Begin Play pass the source Skeletal Mesh Component to **Init**; query which configured bone can change, then call a detach/reconstruct node. This class owns the record of hidden bones, detached actors and active effects. Do not initialize with a cosmetic mesh that cannot supply the configured bones.
- **UDismemberableAvatarData — one asset per compatible skeleton family.** Create the Primary Data Asset and select its Physics Asset in the editor to seed candidate limb names. Review Dismemberable Limbs after changing the asset; keep only the bone roots you intend to use. The Physics Asset field is editor-only for filling the list, but the actor's actual Skeletal Mesh and Physics Asset must still support the runtime work. Limbs Scale Factor is 1 by default.
- **FDismemberableLimbData — one limb definition.** Key it by Bone Name and set Limb Mass (default 1). Can Explode defaults off; when enabled, supplied damage must be **strictly greater** than Damage To Explode (default 0) to choose the alternate effect branch. Limb Explosion FX is optional and defaults unassigned. Treat it as a different presentation path, not a way to apply damage to gameplay.
- **ADismemberedLimb — spawned visual and physics actor.** The default implementation uses a physics root and a poseable mesh. The factory initializes the source, limb data, impulse and lifetime; the actor configures its pose/appearance and associated collision. Don't place it by itself expecting an initialized limb. For custom lifecycle handling, derive a Blueprint, select it in Dismemberer System Settings, and validate the **On Init** and **Dispose** overrides. The callable lifetime controls set, start or stop the actor's own timer; Auto Start Life Span defaults on. The class also exposes source/limb getters and damage feedback hooks.
- **UDismemberLimbOperation — optional spawn policy.** Supply a derived class in Dismemberer System Settings when the default Spawn Actor behavior must be replaced, for example to acquire a compatible actor from a project pool. The factory creates and initializes the operation with the source Dismemberer. Override **Spawn Limb Actor** to return a valid instance of the requested limb type or null to signal failure. Keep the rest of the factory lifecycle in place; using this hook does not itself configure a pool or guarantee that a custom limb resets correctly.
- **UDismembererFactory — native creation utilities.** Use the component for ordinary Blueprint gameplay. This library supplies native constructors for the operation/callback handler, spawns and initializes a detached limb, and requests Niagara effects or a pooled decal. The factory's limb call takes a valid initialized component, limb record, impulse, life span and optional scale; use it for an explicit source-level extension, not as a substitute for the component's detach state and reconstruction tracking.
- **UDismembererSystemSettings / FDismembererSystemModule — project configuration.** The module registers the Project Settings panel on startup. It is not instantiated by an actor. The settings asset supplies classes, lifetimes, collision and decal policy; tune it before loading the test map.

## Class reference: optional effects and decals

- **UDismembererBloodsData** is the optional presentation asset assigned on the Dismemberer. Populate Hit Effects, Blood Spill Effects and decal materials only after the simple detach/reconstruct test passes. The Niagara callback name defaults to `User.Callback`. A Niagara asset that plays visually is not enough to prove the callback is exporting compatible particle data.
- **UBloodParticlesNiagaraCallbackHandler** is constructed by the native factory for an initialized component. It consumes exported Niagara positions, checks configured assets and throttles decal attempts. You normally configure the Niagara system and data asset rather than making one callback handler per effect. Its output depends on the selected decal material, world and callback contract.
- **FBloodDecalSpawnParams** controls selection chance (0.8), size range (15–50) and sort-order range (-10 to 10). These belong to the optional VFX asset, not the skeletal actor or the decal pool. Use a fixed temporary size/chance during diagnosis, then restore ranges.
- **UBloodDecalsPool** is a world subsystem. It seeds available decal actors at world startup when allowed, serves `AcquireDecal()`, and takes instances back with `ReleaseDecal(Actor)`. An empty available list can cause an attempt to create another instance; treat the configured Pool Size as an initial count rather than a hard ceiling.
- **ABloodDecal** is the individual, pooled actor. Native creation calls **Init** with material, orientation, size, duration, sort order and fade timings. The actor updates a dynamic decal material and returns to the pool at expiry. Customize its optional Blueprint hooks only if needed; do not destroy pool-managed actors from ordinary fade callbacks. Verify the selected material actually reads the configured fade parameter.

## Settings and defaults

**Component defaults** in the actor Blueprint: Avatar Data and Bloods Data unassigned; Limb Physics Body Op is None; Apply Impulse On Damage is on, multiplier 10; Linear/Angular Damping are both 0.5. Receive Decals is on; Blood Spill Depth is 10 and rotation offset is pitch -90°, yaw/roll 0°. Hard Reset is off. Change Hard Reset only after testing ordinary reconstruction; it determines the stronger mesh-reset path and is not the setting for restoring gameplay state.

**Project Settings → Villains Studio → Dismemberer System**:

- **Limbs:** stock Dismembered Limb actor and Dismember Limb Operation classes; default lifetime 60 seconds; collision profile **Ragdoll**. Confirm that named profile behaves as intended after adding your project's collision presets.
- **Decals:** stock Blood Decal actor; default Allowed Decal Game Modes list includes `AGameModeBase`; when an authoritative game mode exists the check tests its concrete class against the list, so explicitly add a custom game mode for testing. Initial Pool Size 100, Spawn Rate 0.05 seconds, Duration 30 seconds, Fade In 0.1 seconds, Fade Out 1 second and fade scalar `DecalFade`.
- Older serialized names are redirected by plugin configuration. After migration, open and save representative assets, check the selected classes, and retest a new level session instead of judging a stale graph by its label.

## Blueprint API: what to pass and what to read

1. **Init(Skeletal Mesh Component)** selects the target mesh, then **Is Limb Dismemberable(Bone Name)** checks whether the bone is configured. The latter is not a mesh validity test, so branch on the owning actor and mesh being valid first.
2. **Dismember Limb(Bone, Impulse, Damage)** changes the named limb, **Dismember Limbs** takes an array, and **Dismember Random Limbs** samples available configured limbs up to the requested count. **Dismember All Limbs** processes the configured set. Check the result using the state queries; these nodes do not return a success pin.
3. **Is Limb Dismembered** can inspect the general set of affected bones or root entries only. **Get Dismembered Bones Names**, **Get Dismembered Root Bones Names** and **Get Dismembered Limbs** distinguish bone state from spawned actor handles. A poseable actor handle and a hidden root are not the same kind of result, especially when using the alternate effect branch.
4. **Reconstruct Limb** takes a configured root; **Reconstruct Limbs** takes an array and **Reconstruct All Limbs** clears the tracked result. Both the stop-effect and destroy-spawned-actor flags default true. **Stop Blood Spill**, **Stop Blood Spills** and **Stop All Blood Spills** only stop effects; use reconstruction to restore the mesh.

## C++ example: a guarded training prop

Include `Dismemberer.h` from a module depending on `DismembererSystem`. This illustrative fragment assumes the component was initialized in the actor's Begin Play:

~~~cpp
const FName Forearm(TEXT("training_forearm"));
if (Dismemberer &&
    Dismemberer->IsLimbDismemberable(Forearm) &&
    !Dismemberer->IsLimbDismembered(Forearm))
{
    Dismemberer->DismemberLimb(Forearm, FVector(0, 100, 25), 0.f);
}
// Later, as part of returning the actor to its own pool:
if (Dismemberer)
{
    Dismemberer->ReconstructAllLimbs(true, true);
}
~~~

Use your own bone name and reset triggers. Test without the optional assets first, then test lifetime/collision, and only then test Niagara/material customization. Bundled art and Niagara graphs are editable content and are not guarantees of correct integration with your own skeleton or effect.

## UML and architecture

<ArchitectureDiagram data={architectureDiagram} blueprint={blueprintNodes} diagramId="uml-dismemberer-system" />
