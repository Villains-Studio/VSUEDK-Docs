---
title: Weapon System
---

import ArchitectureDiagram from "@site/src/components/ArchitectureDiagram";
import DesignerTypes from "@site/src/components/DesignerTypes";
import GuideJumpLinks from "@site/src/components/GuideJumpLinks";
import architectureDiagram from "@site/src/data/uml/weapon-system.json";
import BlueprintNodeCatalog from "@site/src/components/BlueprintNodeCatalog";
import blueprintNodes from "@site/src/data/blueprints/weapon-system.json";

# Weapon System

An Unreal gameplay-only kit for equipping virtual items and routing game animations and contact. This example concerns software behavior in a fictional game.

<GuideJumpLinks designerTypes={architectureDiagram.designerTypes} />

<DesignerTypes data={architectureDiagram} blueprint={blueprintNodes} />

## Blueprint node reference

<BlueprintNodeCatalog data={blueprintNodes} architecture={architectureDiagram} guideSlug="weapon-system" />

## Set up

Enable WeaponSystem. Create a virtual training-item Blueprint from AWeaponMelee and inspect its default montage and hitbox configuration. Spawn or obtain the item through your game inventory, initialize it through AWeaponBase::Init with the intended pawn, and route Equip, WeaponAttack, EndWeaponAttack and Unequip through gameplay state transitions. Use the matching montage notify path when bracketing the virtual hitbox.

## Example

A practice baton switches between unequipped and equipped states. A single input attempts an animation against a non-player training marker. Observe attack success/fail or the melee hit event without treating input as success.

## Initialize the virtual equipment before accepting input

An auto-initialized Shooter finds child Shoot Barrels and assigns them by child index. If the Blueprint hierarchy is more complex or has multiple behaviours configured, prefer explicit initialization and indexed barrel setup. Configure stable behaviour and magazine indices and use the same behaviour index across input start, release, feedback and reload. Shooter ticks behaviours and bridges their events; trace and physical-projectile behaviours are different implementations, not interchangeable assumptions about timing. Watch the success/failure/sequence-ended signals before adding montage and crosshair logic.

### Illustrative Blueprint verification: training-range toy

1. Set one behaviour, one barrel and one magazine; make exactly one simulated target respond to the configured collision. Check the first action and the no-ammo case before switching on continuous input.
2. Connect action release and cancellation to End Shoot Sequence. Hold, release, and close the menu during input; no sequence should keep running after cancellation.
3. Add a reload montage only after the magazine logic works. Verify the insert-ammo notify and the end/cancel behavior separately; your UI should not invent ammo when a montage did not complete.
4. Verify authority over damage, ammo and equipment in a listen-server test before adding client-side feedback. A local success event or montage is not a guarantee that a replicated gameplay result happened.

## Verify in a test map

Test equip, attempt, cancellation and unequip separately. Interrupt the animation partway through and verify the virtual hitbox does not stay active. Check an unequipped attempt does not advance the intended game state.

## Troubleshooting

Check initialization and montage assignment before changing collision. Keep animation ownership and gameplay authority distinct and validate both before expecting behavior across clients.

## Virtual-game class reference

These classes are for Unreal gameplay and presentation only. The runtime plugin depends on **Object Pool** for pooled actors and **Crosshair System** for its UI integration. Configure gameplay in the weapon Blueprint and Data Assets; the shipped plugin config is primarily compatibility redirects, not a balance settings panel.

### Equipment and data

- **`AWeaponBase`** is the equipment actor parent. Initialize against the owning Pawn (optional game-owned payload), then Equip before using its attack contract. **Weapon Attack** returns acceptance; **End Weapon Attack** ends the request. Bind equip/unequip and attack outcome signals for your inventory UI. The base **`FWeaponData`** has automatic initialization enabled by default; disable it if an inventory explicitly sets the owner during equip.
- **`AWeaponFirearm`** is the ranged virtual weapon wrapper around Shooter, montages and reload. Use a valid behaviour index (default 0) for Shoot, aim, ammo and spread queries. Use **Reload** with a structured request, **Full Reload** for a configured multi-magazine flow, and **Interrupt Reload** for cancellation. **`FWeaponFirearmData`** disallows attack while reloading by default. Keep magazine index separate from behaviour index; multiple configured behaviours need not each own a different magazine.
- **`AWeaponMelee`** is the close-range virtual equipment actor. Use the attack/defense interface and place proper montage notifies for attack, block and collision windows. **`FWeaponMeleeData`** starts with a **Visibility** damage trace channel and Unreal's default Damage Type. Prefer a single configured test hitbox before adding combo or interruption behavior.
- **`UAmmoTypeData`** is a Data Asset used for matching virtual ammo in reload/refill logic. Use the same asset identity in the magazine and refill source; matching display names alone is not sufficient.
- **`UShootData`** defines per-behaviour configuration: **Sequential** shot distribution; empty list of shoot-mode templates until configured; no infinite ammo; **Visibility** sight trace; Unreal default Damage Type; **1** ammo per virtual shot; **0** damage; **300** fire-rate value and **10,000** game-unit range. Author at least one mode and a positive virtual damage value if you expect a health change. Optional recoil and spread flags default off; the curve fields default unassigned. Recoil strength/time are **1**/**0.1 seconds**. Spread starts at **0**, caps at **10**, and change/recovery rates are **15**. Treat these as game feel values, not measurements of physical equipment.
- **`UWeaponShootData`** adds montage indices to Shoot Data. Its success, failure and reload indices default to **0** and the three montage-enable flags default on. Make sure the configured index actually exists in the corresponding montage collection.

### Shooter runtime components and policies

- **`UShooter`** owns indexed behaviour templates, magazine configuration and feedback. **Auto Initialize** and **Can Shoot in Parallel** default off. On an explicitly initialized component call **Init** with the Pawn and **Setup Shoot Barrel** with barrel plus behaviour index; use **Shoot** and **End Shoot Sequence** on that same behaviour. Automatic init binds child barrels by index. The bool returned by the request is not a guarantee of game damage.
- **`UShootBarrel`** is a scene component used by a behaviour. Attach **`UShootPoint`** scene components as its children and align their transforms in the equipment Blueprint. The point supports configuring/generating virtual spread. Verify the framework found points after setup; do not ask the caller to pass world transforms for every attempt.
- **`UShooterBehaviourBase`** owns the controls for one configured use of a shooter; it creates handlers and forwards ammo and attempt outcomes. Start from a concrete behaviour, give it Shoot Data and a valid assigned barrel. **Use Direction to Target** is on by default. Use runtime setters/resetters for temporary items or accessibility modifiers and restore defaults when the effect ends.
- **`UShooterTraceBehaviour`** uses instant simulated collision. It defaults to **Default Trace**, **Visibility** damage trace, **Max Penetration 1**, and repeated hits on one actor off. For a virtual practice dummy, diagnose sight and damage trace channel separately before changing game logic.
- **`UShooterPhysicProjectileBehaviour`** spawns a pooled actor. Assign the pool tag and a compatible configured actor class. Default **Projectile Speed** is **1,000** game units per second; verify pool provisioning and reset independently from collision.

### Shoot modes and per-behaviour helpers

- **`UShootModeBase`** is the per-trigger policy extension point. Configure a concrete mode in Shoot Data; the owner initializes its runtime copy. Override request, processing and sequence-ended hooks for a new policy. Use **Finish Shoot Request** to communicate deploy/success/end-processing intent to the handler.
- **`UShootMode_Automatic`** is the repeated-while-held option for virtual input. Wire input release and cancel to end the sequence. **`UShootMode_Semiautomatic`** is the discrete-request variant. Neither should be a separate actor component.
- **`UShooterHandlerBase`** supplies behaviour context and event binding to owned runtime helpers; **`UHandlersFactory`** constructs those internal helpers. Assign Shoot Data and let the behaviour create them rather than spawning handlers manually.
- **`UCooldownHandler`** owns the delay between behaviour requests. Check cooldown and request handling when an input is accepted only intermittently.
- **`URecoilHandler`** turns configured recoil into a virtual view impulse. Leave it disabled when testing damage; enable and compare view behavior afterwards. Do not treat the visual impulse as state proving a hit.
- **`USpreadHandler`** handles current, dynamic and default spread. Runtime modifiers can set, interpolate and reset values. Test return to baseline after the equipment is put away.
- **`UShootModesHandler`** duplicates configured shoot-mode templates, selects the mode by index (initial **0**) and tracks handled requests. No templates or a bad index means no usable request route. It is not the same index as a Shooter behaviour.
- **`UMagazinesManager`** owns the Shooter's runtime magazines based on configured **`FMagData`**. **`UMagazine`** holds current ammunition, capacity and refill events. **Initially Full** defaults off. Configure ammo type and starting state explicitly; consider the refill return count and remaining ammo when synchronizing inventory.

### Melee windows, montages and animation metadata

- **`UMeleeHitbox`** is the scene component for a virtual impact area. Attach it to the correct simulated prop or mesh movement source, configure its tracer and keep the hitbox inactive outside the timeline window.
- **`UMeleeHitboxesManager`** is the weapon-owned component that initializes configured hitboxes, controls tracing and handles already-hit actors during the window. Use attack data to decide repeat hit policy, rather than adding an independent damage loop.
- **`UMeleeHitboxDamageProcessor`** is the per-hitbox damage customization object. **Damage Multiplier** starts at **1**; **Use Custom Damage Type** starts off. Attach it through the hitbox config, not by calling it from the UI.
- **`UMeleeHitboxTracerBase`** owns the trace implementation and preview for a hitbox. Choose **`UMeleeHitboxCapsuleTracer`** (native half height **44**, radius **22**), **`UMeleeHitboxCubeTracer`** (half extent **10** on each axis), or **`UMeleeHitboxSphereTracer`** (radius **30**) as the instanced collision shape. These are Unreal shape values; verify collision geometry in the Editor rather than assuming an animation mesh defines the trace.
- **`UWeaponMeleeAttackData`** describes a virtual melee attack and its cadence/repeat policy. **Allows Multiple Hits** is off, **Max Hits** defaults to **0**, and **Attack Tick Rate** to **0**; verify simulated hit counts before changing all three.
- **`UWeaponMontagesManagerBase`** resolves an animation instance on a mesh tagged **AnimInstanceMesh** by default. **`FWeaponMontageData`** links character and equipment montages, which may be authored separately; both stop-all flags default off. Configure clear montage ownership and test interruption, not just ordinary completion.
- **`UFirearmMontagesManager`** selects success, failure and reload animations by index. Its native Try Play methods return whether the attempted montage start could be made; if a gameplay result occurs but no montage plays, inspect the index, enable flags and animation instance.
- **`UMeleeMontagesManager`** manages sequence, buffering, block and interruption animation state. Base attack, defense and interruption speeds and their multipliers default to **1**; defense cooldown is **0.5 seconds**. Begin with a single montage and check it ends before adding buffering and a combo.
- **`UWeaponAnimMetaData`** links an animation instance's weapon context; **`UWeaponAnimFactory`** creates that metadata for the owning weapon. Use correct manager setup to supply context rather than constructing metadata for every animation callback.
- **`UWeaponNotifyStateBase`** supplies weapon context to custom notify states. Add **`UMeleeWeaponAttackStateNotify`** for attack-state begin/end, **`UMeleeWeaponBufferAttackStateNotify`** for the input buffer interval, **`UMeleeWeaponDamageHitboxNotify`** for the active virtual hit window, and **`UMeleeWeaponDefenseStateNotify`** for the block state window. Defense **Disable Block on Exit** defaults off; configure it if the end of that state should force block off. **`UReloadInsertAmmoNotify`** inserts ammo into a behaviour selected by its index (default **0**). **`UWeaponEquipHideStateNotify`** controls the weapon's visibility during an equipment montage window; use it for presentation, not as inventory ownership truth.
- **`UReloadManager`** coordinates reload requests and optional montages behind the firearm wrapper. **`FReloadRequest`** contains reload input, **`FReloadEntry`** describes entries, and **`FReloadEventData`** contains runtime progress. Test initial, insert, normal-end and interrupted-end events; montage visibility is not an ammo reconciliation path.

### Pooled virtual actors and UI

- **`AProjectileBase`** is a pooled actor initialized with virtual owner attribution, game damage and movement state. Its **On Init**, hit, lifespan and disposal hooks are the extension points. Do not leave per-use state on the actor after returning it to the pool. **`AProjectileBullet`** specializes point impact; **`AProjectileExplosive`** specializes virtual area effects; **`AProjectileGrenade`** adds a collision-channel mask for choosing special hit behavior (default zero). Assign the desired class to a matching game pool and test spawn, finish and reuse for that class.
- **`UThrower`** is the scene component that starts the pooled throwable route from its transform. Use its configured pool and native/Blueprint **Throw** function with simulated force and optional angular speed (default **0**). **`AThrowableBase`** is a distinct pooled actor path with a default **5-second** virtual lifespan and overridable despawn behavior. **`AThrowableGrenade`** is the game's area-effect variant with an explosion callback. Choose this path or the shooter projectile path according to the game feature; do not assume configuring one also establishes the other.
- **`UWeaponCrosshairComponent`** attaches the world's weapon to its Crosshair System UI lifecycle. **`UWeaponCrosshairWidget`** is the visual base reacting to weapon attack outcome; **`UFirearmCrosshairWidget`** adds ranged aim, spread and reload signals, defaulting to behaviour index **0**. Bind to the owning local player and check equip/unequip before debugging the effect. Do not replicate gameplay through widget events.
- **`FWeaponSystemModule`** registers the runtime module and logs. Internal enums distinguish request type, trace strategy, failure reason, reload mode, montage completion policy and virtual throwable spin axis; pick named options in the Editor, not hardcoded enum numbers.

## Native usage and virtual verification

Use the runtime `WeaponSystem` dependency and the same configured actor/component methods available to Blueprint. Keep cancellation in the caller: check the owning Pawn/context, request one behaviour, and call sequence end on input release or deactivation. Inspect actual success and failure events rather than assuming the request returns a deployed result. For pooled actors, record a first and second use of the same pool class and check attribution, collision, lifespan and UI separately. In a two-client test, authoritative gameplay state should change once; use project-owned replication for ammo and damage and use local events for presentation.

## UML and architecture

<ArchitectureDiagram data={architectureDiagram} blueprint={blueprintNodes} diagramId="uml-weapon-system" />
