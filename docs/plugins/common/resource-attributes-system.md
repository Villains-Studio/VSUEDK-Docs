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
