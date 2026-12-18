---
title: Simple Perception System
---

import ArchitectureDiagram from "@site/src/components/ArchitectureDiagram";
import DesignerTypes from "@site/src/components/DesignerTypes";
import GuideJumpLinks from "@site/src/components/GuideJumpLinks";
import architectureDiagram from "@site/src/data/uml/simple-perception-system.json";
import BlueprintNodeCatalog from "@site/src/components/BlueprintNodeCatalog";
import blueprintNodes from "@site/src/data/blueprints/simple-perception-system.json";

# Simple Perception System

Give an Unreal actor sight, damage awareness, and a short memory of actors that it can no longer sense directly. Use a Perception Config Data asset to define what to detect; consume the component's events or query its current state from your AI.

<GuideJumpLinks designerTypes={architectureDiagram.designerTypes} />

<DesignerTypes data={architectureDiagram} blueprint={blueprintNodes} />

## Blueprint node reference

<BlueprintNodeCatalog data={blueprintNodes} architecture={architectureDiagram} guideSlug="simple-perception-system" />

## First setup

1. Enable the plugin. Create a Data Asset of class **Perception Config Data** and add a **Sight** entry to its instanced sense list. Leave damage awareness off until sight works.
2. Add **Simple Perceiver** to the actor Blueprint. Assign the asset in its **Perception** defaults. Set **Sight Location Offset** if the actor origin is not a good sensing point; this is added to the actor's location, not looked up from a socket.
3. Start with a possessed Pawn facing a test actor. Put the test actor within detection and validation distances and configure it to respond to the sphere sensor's trace channel. Leave a clear line between observer and target.
4. In non-shipping builds, run `SimplePerceptionSystem.Debug 1` to see status information and traces. Use `SimplePerceptionSystem.Debug 0` to turn it off. This is diagnostic only and is off by default.

## Runtime classes and settings

### Simple Perceiver and its Configuration

- **`USimplePerceiver`** is an auto-activated actor component. Assign **Perception Config Data** in the component defaults; no default asset is supplied by the class. **Sight Location Offset** defaults to (0, 0, 0). At Begin Play the component creates runtime senses from the asset. A processing tick runs those senses, then revalidates existing records. Deactivation clears the perception map and broadcasts its clear event.
- **`UPerceptionConfigData`** is a reusable Primary Data Asset. Add instanced senses under **Perception** and set **Memory Duration**, default **10 seconds**. It applies to remembered records, not the initial sight detection. If two NPCs share an asset, each still receives its own duplicated sense instances.
- **`FSensedActorInfo`** describes one perceived actor: reporting sense, last known transform, and status are Blueprint-readable. The timestamp is native data. A default record has identity transform and status **None**. The status values are **Direct**, **Memory**, and **None**. A map entry does not necessarily mean a direct sighting.

### Senses and sensors

- **`USenseBase`** owns instanced sensors and validators. It starts with status **Direct**. A sensor submits a candidate; validators run in list order and the first rejection stops the chain. For a known actor, a failed validator can set its failure status (default **Memory**). Do not rely on a sense with no validators to maintain existing records: its revalidation path requires a nonempty validator array.
- **`USense_Sight`** is the ready-made Direct sense. Add it to the config asset; it comes with a sphere-trace sensor plus distance, angle and line-of-sight validators. Change the asset's nested objects rather than constructing the runtime instances yourself.
- **`USense_Damage`** is the ready-made Memory sense. Add it to the config asset after verifying sight. It comes with a damage sensor and an **Is A** validator set to **Pawn**, so an event can be received without producing a memory if the source is not a Pawn.
- **`USensorBase`** is the extension point for a custom data source. Add the custom sensor to a sense, implement Blueprint **Process** (delta time in seconds) or the matching C++ override, then submit actual candidates with **Sense Actor**. Do not initialize the sensor separately; its owning sense supplies context first.
- **`USensor_SphereTrace`** finds candidates around the sight location. Its **Radius** defaults to **2,000 Unreal units**, and its **Trace Channel** to **Visibility**. It has an actor-class filter defaulting to **Actor**, but the filter enable flag is not an ordinary editor-exposed property in this revision. Use the **Is A** validator for a designer-configurable class restriction.
- **`USensor_Damage`** binds to the owner's Unreal **On Take Any Damage** event during initialization. It uses the instigating controller's Pawn when a controller exists, and the damage causer otherwise. A valid controller without a Pawn does not take the fallback branch. Provide a real damage event and instigator when testing, not only a cosmetic effect.

### Validators

- **`USenseValidatorBase`** defines **Validate** (Actor in, bool out). Set **To Fail Sensed Status** on the validator; the default is **Memory**. Override validation for a project-specific rule. A rejected new candidate is not added when the sensor first sees it.
- **`USenseValidator_Distance`** checks the candidate's origin against the sight location. **Max Distance** defaults to **2,000 Unreal units**. This and the sphere radius are separate limits; increasing one does not override the other.
- **`USenseValidator_Dot`** uses the observer's facing. **Dot Threshold** is expressed as degrees, despite its name: default **45°**, editor range **0–180°**. Test front, edge and rear positions independently.
- **`USenseValidator_IsA`** checks whether the candidate is of the configured **Actor Class** or a subclass. Set the class explicitly on custom entries; the damage preset supplies Pawn.
- **`USenseValidator_LineOfSight`** uses a line trace from the sight point to the target origin, ignoring the observer and target. **Trace Channel** defaults to **Visibility**. A blocking obstacle fails the validator. A visible portion of a mesh does not automatically pass if its actor origin is behind a blocker.

### Ownership helpers and module

- **`USimplePerceiverObjectBase`** is the abstract shared context for sensors, senses and validators. Framework initialization provides the perceiver and owner; controller-based ownership resolves the Pawn. Custom classes can use the provided owner and sight-location getters after initialization. For damage awareness, verify possession timing because the damage delegate is bound during sensor initialization.
- **`USimplePerceptionFactory`** duplicates a config sense under its perceiver and initializes the copy. Normal users only supply the asset; this native helper is not a Blueprint creation node.
- **`FSimplePerceptionSystemModule`** registers the module logging and debug console variable. It is not a runtime service to instantiate in game code.

## Blueprint usage

- **Is Perceived** accepts an Actor and returns whether the component currently holds a record. Use **Get Perceived Actor Info** on that actor and inspect **Sensed Status** before treating it as visible. Missing entries return the default record. **Get Perceived Actors** gets a snapshot of current records with valid actors.
- Bind **On Perceived New Actor** for acquisition, **On Perceived Actor** for acquisition/status changes, **On Perceived Actor Lost** for failed validation and **On Perceived Actor Forgotten** for removal after memory expiry. These carry the actor and its record. Revalidation can emit loss more than once; make status listeners safe to repeat and avoid using event counts as unique target counts. Invalid actors may be cleaned up without a forgotten event.
- **Clear Perception** drops current records and emits **On Clear Perception**. **On Perception Updated** is a notification for updates, not a per-frame feed of refreshed transforms.
- **Perceive Actor** takes an Actor and a status and manually inserts a record without a sense. It bypasses validators on insertion and emits the new-actor event even for a known actor; subsequent normal validation does not have a source sense for that record. Prefer actual sensor reporting for durable observations.

## C++ usage

Add the `SimplePerceptionSystem` module dependency to the project module using the types. Include `SimplePerceiver.h` to query a configured component. This consumer distinguishes remembered actors from directly sensed ones:

```cpp
bool HasDirectContact(const USimplePerceiver* Perceiver, AActor* Candidate)
{
    return IsValid(Perceiver) && IsValid(Candidate)
        && Perceiver->IsPerceived(Candidate)
        && Perceiver->GetPerceivedActorInfo(Candidate).SensedStatus == ESensedStatus::Direct;
}
```

For custom sensors or validators, extend the respective base class and put the configured object in the asset. Do not call the component's native `SenseActor(Actor, SensedBy)` with a null or uninitialized sense; the safe integration route is to submit through the owned sensor/sense after setup.

## Verification: maintenance robot

Let a robot detect a moving inspection drone in an unobstructed corridor. Once the record says **Direct**, move the drone behind a blocking wall and leave it there past the memory duration. Check that the robot preserves the last known transform while remembered, and that the record eventually disappears. Test a drone hitting the robot with the game's Unreal damage path separately, comparing a Pawn instigator to a non-Pawn damage source.

In networked play, consume perception as gameplay truth on the server and replicate the resulting AI state if clients need it. The component does not provide perception RPCs. If sight fails, inspect the config asset, sphere collision response, range, facing and line of sight in that order. If only damage memory fails, verify the owner received the event and the source passed the class filter.

## UML and architecture

<ArchitectureDiagram data={architectureDiagram} blueprint={blueprintNodes} diagramId="uml-simple-perception-system" />
