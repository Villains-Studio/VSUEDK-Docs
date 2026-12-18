---
title: Resource Attributes System
---

# Resource Attributes System

Use a **Resource Attributes Manager** component to host named, bounded resources such as stamina or battery charge. A resource data asset defines its defaults and optional regeneration or decrease behavior. Each runtime attribute holds its current state.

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
