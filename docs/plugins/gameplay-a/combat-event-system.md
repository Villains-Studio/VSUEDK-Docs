---
title: Combat Event System
---

import ArchitectureDiagram from "@site/src/components/ArchitectureDiagram";
import DesignerTypes from "@site/src/components/DesignerTypes";
import GuideJumpLinks from "@site/src/components/GuideJumpLinks";
import architectureDiagram from "@site/src/data/uml/combat-event-system.json";
import BlueprintNodeCatalog from "@site/src/components/BlueprintNodeCatalog";
import blueprintNodes from "@site/src/data/blueprints/combat-event-system.json";

# Combat Event System

Broadcasts a game-specific defeat event within the world. The plugin does not compute damage or decide when the actor is defeated.

<GuideJumpLinks designerTypes={architectureDiagram.designerTypes} />

<DesignerTypes data={architectureDiagram} blueprint={blueprintNodes} />

## Blueprint node reference

<BlueprintNodeCatalog data={blueprintNodes} architecture={architectureDiagram} guideSlug="combat-event-system" />

## Set up

Enable CombatEventSystem. Bind OnDeathEvent on the UCombatEventSubsystem for the intended world. When the game makes its authoritative defeat decision, construct a FCombatDeathEvent with the available gameplay context and call UCombatEventUtility::NotifyCombatDeathEvent. Bind once per listener lifecycle.

## Example

In an arcade prototype, a practice drone powers down at zero energy. The gameplay owner records that one transition and publishes the event; a scoring listener consumes it once to update the practice tally.

## Subscribe once per world, and publish once per transition

The convenience utility broadcasts through a subsystem reference set at subsystem initialization. It does not send an RPC, persist a log, or deduplicate identical events. With multiple PIE worlds, prefer binding to the subsystem for the intended world and verify the convenience route before using it as a cross-world abstraction. A virtual defeat should be published only when authoritative state changes from active to defeated, not on every later hit. Use a project-owned replication path for a client scoreboard and detach widget subscriptions on teardown.

## Verify in a test map

Reset and defeat one drone repeatedly. The listener should see one event per defeat and none for ordinary damage. Test world changes or multiple PIE instances separately.

## Troubleshooting

Bind in the same world where the event is published. Do not publish the same defeat from both a gameplay state and a cosmetic callback. A world subsystem broadcast is not inherently replicated.

## Types and settings

- **`UCombatEventSubsystem`** is an Unreal World Subsystem. Unreal creates it when a supported world initializes; there is no component to add to your virtual characters. Its **On Death Event** multicast delivers an event struct to bound listeners in that world.
- **`UCombatEventUtility`** is the Blueprint Function Library. **Notify Combat Death Event** accepts a single `FCombatDeathEvent` and returns nothing. It broadcasts to its initialized subsystem; if the stored subsystem is invalid it logs an error instead. Do not initialize the utility by hand or use it as an acknowledgement that a network recipient was notified.
- **`FCombatDeathEvent`** carries **Killer**, **Victim**, and optional **Damage Type** (null by default). For game events with no associated instigator, have the listener handle an empty Killer. There is no built-in score or damage amount.
- **`FCombatEventSystemModule`** is registration only. No plugin-specific Project Settings are needed to enable the broadcaster.

## Blueprint usage

In a virtual practice map, bind the HUD or match controller to **On Death Event** in the correct world at setup time. On the authoritative state transition from active to defeated (not on every later hit), make a Combat Death Event, set the victim and available attribution, and call **Notify Combat Death Event**. On the receiving side, check the victim and optional attribution before incrementing a count or showing a label. Unbind transient widgets at teardown.

## C++ usage and verification

Depend on the runtime `CombatEventSystem` module. Native callers that must choose a particular world can access that world's subsystem and use its published delegate; for normal single-world wrappers, the utility mirrors the Blueprint call. Example publisher for a project-owned virtual training system that already validated the transition:

```cpp
#include "CombatEventSubsystem.h"

void PublishTrainingDefeat(UWorld* World, AActor* Defeated, AActor* InstigatorActor)
{
    if (!IsValid(World) || !IsValid(Defeated) || !Defeated->HasAuthority()) return;
    if (auto* Events = World->GetSubsystem<UCombatEventSubsystem>())
    {
        FCombatDeathEvent Event;
        Event.Victim = Defeated;
        Event.Killer = InstigatorActor;
        Events->OnDeathEvent.Broadcast(Event);
    }
}
```

Use either the explicit-world route or the convenience route for one logical transition, not both. Verify one event for one virtual defeat, no second event after another hit, no error with an empty Killer, and separation across two PIE worlds. Replicate your score/state through the game rather than expecting the multicast delegate to cross the network.

## UML and architecture

<ArchitectureDiagram data={architectureDiagram} blueprint={blueprintNodes} diagramId="uml-combat-event-system" />
