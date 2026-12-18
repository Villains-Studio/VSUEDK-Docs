---
title: Resource Attributes System
---

import ArchitectureDiagram from "@site/src/components/ArchitectureDiagram";
import DesignerTypes from "@site/src/components/DesignerTypes";
import GuideJumpLinks from "@site/src/components/GuideJumpLinks";
import architectureDiagram from "@site/src/data/uml/resource-attributes-system.json";
import BlueprintNodeCatalog from "@site/src/components/BlueprintNodeCatalog";
import blueprintNodes from "@site/src/data/blueprints/resource-attributes-system.json";

# Resource Attributes System

Use a **Resource Attributes Manager** component to host named, bounded resources such as stamina or battery charge. A resource data asset defines its defaults and optional regeneration or decrease behavior. Each runtime attribute holds its current state.

<GuideJumpLinks designerTypes={architectureDiagram.designerTypes} />

<DesignerTypes data={architectureDiagram} blueprint={blueprintNodes} />

## Blueprint node reference

<BlueprintNodeCatalog data={blueprintNodes} architecture={architectureDiagram} guideSlug="resource-attributes-system" />

## Configure a resource

1. Enable **ResourceAttributesSystem**. Add **Resource Attributes Manager** to the actor that owns the state.
2. Register a gameplay tag such as `Resource.Battery` and create a **Resource Attribute Data** asset with that **Attribute Tag**. Set the minimum, maximum and starting value to a clear test range, for example 0 to 100. If you want regeneration, configure its value, timing, and cap explicitly.
3. Add the asset to **Starting Attributes**. With **Auto Init** on, the authority creates these attributes during BeginPlay. If your C++ integration disables it, call `Init` at a deliberate time.
4. In a networked game, enable replication on the owning actor and issue gameplay mutations from authority. Do not treat calls on a client as a server request.

Use distinct tags for different resources. Lookup matches the specific attribute tag; do not rely on hierarchical tag matching.

## Example: drain a flashlight battery

On the server, call **Try Modify Attribute Value By Tag** with `Resource.Battery` and a negative amount. Check its return value before acting on the resource. In your UI, get the attribute with **Get Attribute By Tag**, then read **Get Value As Percent** for the progress bar. When the attribute is unavailable during client initialization, wait for **On Attribute Added** or refresh when it arrives instead of treating it as empty. A depletion response can listen for `OnResourceAttributeReachedMinValue`.

Avoid building the UI around one specific starting value. Change the data asset to test another range without modifying the gameplay code.

## Verify and troubleshoot

- Apply a delta larger than the available charge and verify the resource clamps to its configured minimum.
- Configure regeneration independently and observe the value after the initial delay and at its cap. If nothing changes, check both the enable flag and the relevant trigger or explicit **Start Regen** call.
- In a two-client test, change the resource on authority and confirm the owning actor and attribute value reach the relevant clients. A valid local UI reference does not prove that authority applied the action.
- If the attribute cannot be found, confirm the data asset is in **Starting Attributes**, the manager initialized, and the caller uses its exact tag.

## Configure timed changes and UI

`bAutoInit` initializes the starting attributes at BeginPlay, but initialization, adding and removing attributes require authority. Listen for attribute-added notifications as well as trying an initial tag lookup: the UI may exist before the client receives the replicated attribute objects. When refreshing the HUD, subscribe to value changes plus changes to the bounds if they affect the bar. Rebind if the attribute is removed and replaced.

Despite the **Rate** label, regeneration and decrease use the configured number as a time interval between steps. **Value** is the amount per step. For an illustrative oxygen resource, use a decrease interval of `0.5` and a decrease value of `2` to drain in steps of two, typically about twice per second. A regeneration interval of `0.5` and value of `4` refill in larger steps when regeneration is active. Set the regeneration limit to the intended ceiling, independently of the maximum value. Use positive intervals; check competing regen/decrease settings before enabling both. Test the observed sequence, not exact wall-clock timing under a low frame rate.

`GetValueAsPercent(false)` normalizes against the current bounds, while `true` uses the original data asset bounds. It returns a fraction rather than a 0–100 number. Keep the two bounds distinct and clamp the fraction for a progress bar when using a reference range different from the current range.

For an authoritative C++ use (assuming your actor already has a configured manager and a registered `OxygenTag`):

```cpp
if (HasAuthority() && ResourceManager)
{
    const bool bFound = ResourceManager->TryModifyAttributeValueByTag(OxygenTag, -10.0f);
    // If false, check that the tag is registered and the attribute exists.
}
```

A successful tag lookup does not imply a changed value: a clamped edit can land on the existing minimum or maximum. In a two-client test, check server state and the owning client's HUD separately.


## Class map and defaults

- **`UResourceAttributesManager`** is a Blueprint-spawnable actor component and the owner of the runtime resource objects. Its **Auto Init** defaults on; **Starting Attributes** begins empty. It is replicated by default and uses the registered subobject list, so enable replication on the owning actor as well. The native **Init** is authority-only and does nothing after successful initialization. If you turn Auto Init off in a Blueprint-only project, expose a project-owned native entry point or add resources explicitly on authority rather than looking for a stock Init Blueprint node.
- **`UResourceAttributeData`** is the Data Asset template. Set the **Attribute Tag** (no tag by default), **Starting Value** (100), absolute **Min/Max Value** (0/100) and **Starting Min/Max Value** (0/100). Absolute bounds constrain runtime bounds; starting bounds determine the initial active range. Set the fields in a consistent order of values and avoid equal bounds for percentage UI.
- **`UResourceAttribute`** is a replicated, tickable object created from one data asset by its manager. Call its value, bounds and timer methods on the object returned from the manager; do not attach it as an actor component.
- **`UResourceAttributesFactory`** creates and initializes the runtime attribute from a valid data asset and manager, using the manager as its outer. Direct creation alone is not the manager's registration/replication path. Use the manager's **Try Add Attribute** in gameplay.
- **`FResourceAttributesSystemModule`** is Unreal's module lifecycle class, not a component you instantiate. The plugin does not add project-wide gameplay settings for these values; configure the data asset and per-actor manager.

**Regeneration settings:** Off by default, including **Regen On Client**, **Regen On Init**, **Regen After Increment**, and **Regen After Decrement**. Limit defaults to 100. Delay on init defaults to zero; delays after increment/decrement default to one second. Rate and step value default to one each. The after-change flags can schedule a new regen start when the corresponding value change event runs. If checking a change that appears to restart the delay, turn off unrelated automatic triggers for that test.

**Decrease settings:** **Enable Decrease Over Time**, **Decrease On Init**, and **Decrease On Client** are off. Rate and step value both default to one. Start methods take a delay, default zero. Regen refuses to start at/above its configured cap, and decrease refuses to start at or below the active minimum. In multiplayer, enable client-side time simulation only if you intend local ticking; it does not make the client the authority for spending or granting resources.

## Blueprint: author an oxygen meter

1. On the actor's Resource Attributes Manager set **Starting Attributes** to contain your oxygen asset. Let the server own gameplay changes. Register one asset for each distinct tag: the tag lookup returns the first matching attribute and does not disambiguate duplicates.
2. In the HUD, call **Get Attribute By Tag** with the oxygen tag and check for a valid object. Use **Get Attributes** to enumerate the current resources. Subscribe to the manager's added/removed events if the object is not ready yet or can change during play.
3. The server calls **Try Modify Attribute Value By Tag** with a delta or **Try Set Attribute Value By Tag** with the new value. The Boolean means the resource was found and the call was issued, not that clamping produced a different value. **Try Add Attribute** takes the data asset and yields the new object on success; **Try Remove Attribute By Tag** reports whether the matching resource was removed.
4. Bind the oxygen attribute's value-changed event for the bar, and use increase/decrease or min/max events for specific UI reactions. Their arguments describe old/new/current values; a threshold event is not a permanent state. For current state use **Is At Min**, **Is At Max**, and the getter functions.
5. For consumption over time, enable decrease in the asset then call **Start Decrease**; call **Stop Decrease** when the actor leaves the hazard. Use **Start Regen**/**Stop Regen** for restoring oxygen. Compare the bar to the authoritative value in a host/client test.

## API groups for native and Blueprint use

- **Read:** `GetValue`, `GetMinValue`, `GetMaxValue`, `GetValueAsPercent` and `GetMaxValueAsPercent` return numbers; `IsAtMin` and `IsAtMax` return Booleans. Native code also has current rate/step getters and `HasRegen`/`HasDecrease`.
- **Mutate:** `SetValue` and `ModifyValue` take a float and return no status. `DrainToMin` and `FillToMax` target the active bounds. `SetMinValue`/`SetMaxValue` and their Modify variants constrain bounds to the template and may move the value into the new range. Check changes with the delegates if a UI needs confirmation.
- **Tune timers:** `SetRegenerationLimit`, rate/value setters for regen and decrease, and corresponding reset calls work on the live instance. Test reset with **Reset Value**, **Reset Min Value**, **Reset Max Value** (optionally reset current value), or **Reset** for the full attribute. For networking, input should invoke validated game-specific server logic; these ordinary mutators do not authenticate the client's action.
- **Observe:** Listen for value, amount/direction, bounds reached or changed, and regen/decrease start/stop events as appropriate. Verify that late joiners see a valid object and snapshot before expecting incremental events; test with an independent host and client rather than calling a client-side mutator and considering it replicated.

The numerical behavior and API were checked in source. Neither the example Blueprint nor the multiplayer HUD was run in Unreal.

## UML and architecture

<ArchitectureDiagram data={architectureDiagram} blueprint={blueprintNodes} diagramId="uml-resource-attributes-system" />
