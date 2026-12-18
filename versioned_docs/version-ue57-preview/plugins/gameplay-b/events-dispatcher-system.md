---
title: Events Dispatcher System
---

import ArchitectureDiagram from "@site/src/components/ArchitectureDiagram";
import DesignerTypes from "@site/src/components/DesignerTypes";
import GuideJumpLinks from "@site/src/components/GuideJumpLinks";
import architectureDiagram from "@site/src/data/uml/events-dispatcher-system.json";
import BlueprintNodeCatalog from "@site/src/components/BlueprintNodeCatalog";
import blueprintNodes from "@site/src/data/blueprints/events-dispatcher-system.json";

# Events Dispatcher System

Send in-world notifications using gameplay tags without making every listener depend on the caller's class.

<GuideJumpLinks designerTypes={architectureDiagram.designerTypes} />

<DesignerTypes data={architectureDiagram} blueprint={blueprintNodes} />

## Blueprint node reference

<BlueprintNodeCatalog data={blueprintNodes} architecture={architectureDiagram} guideSlug="events-dispatcher-system" />

## Prerequisites

Enable `EventsDispatcherSystem`; declare gameplay tags before using them. The dispatcher is a world subsystem. Use the instance associated with the relevant world; don't treat it as replicated transport.

## Set up and use

1. Add a specific tag such as `Event.Exhibit.Opened` to your project. Choose whether listeners need an object payload.
2. Bind a plain handler with `BindEventTo` or a payload handler with `BindPayloadEventTo`. In C++, use the corresponding delegate type and preserve the handle/delegate you will use to unbind.
3. Call `CallEvent(Tag, bUsePayload, bStrictDispatch, Payload)`. Strict dispatch selects only the plain or payload listener family according to **Use Payload**. Non-strict dispatch notifies both.
4. Unbind individual listeners at teardown with the matching unbind function. Reserve unbind-all operations for the owner of the dispatcher contract, not one consumer.

## Example

Wire a museum door's **Opening Finished** event to an exhibit tag. Have a light react using a plain listener and a sign update from an optional context object on the payload path. Verify with strict and non-strict dispatch separately.

## Design event names and payloads

Use distinct tags for different facts, such as a door opening and a player entering a room. Publish only after the actual state changes. Validate payload type in the subscriber before reading it, and document who binds and who unbinds. If a widget subscribes repeatedly when reopened, pair each subscribe path with teardown so obsolete listeners aren't retained.

## Verify and troubleshoot

If a listener doesn't fire, compare actual gameplay tag, world, and binding family. Check that the event is called after binding and that teardown removes the binding. Test the originating world in multi-PIE; use explicit multiplayer state/RPCs when the event must cross the network.

## Payload contract and subscriber lifecycle

The dispatcher stores entries keyed by gameplay tags and offers distinct plain and payload delegate registrations. Always agree on the actual tag, whether a payload is sent, and dispatch strictness. Start with one exact tag and pin behavior with a plain and a payload listener before relying on mixed listeners. If you send an object, the receiver should check the type and validity rather than assuming a matching tag guarantees data shape.

An event called before listeners bind is not a durable game record. Make startup dependencies explicit, unbind the same delegate at teardown, and use the exact same tag in the matching unbind operation. Reserve broad unbind operations for ownership boundaries you control. Do not use this dispatcher as network transport; route cross-machine state through the game's replicated or RPC mechanisms, then call a local event as needed.

## Public API and types

**`UEventsDispatcherSubsystem`** is a world subsystem. Get the one for the sender's current world rather than constructing one. It manages a per-tag **`FEventEntry`** holding listeners; entries are implementation state, not objects you create. **`UEventsDispatcherUtility`** wraps access for Blueprint; initialize the world normally before using it. **`FEventsDispatcherSystemModule`** is runtime module plumbing. The native module registers no designer settings panel or event catalog: define your event tags in the game's Gameplay Tags, and keep the payload contract in project documentation.

The **`FEventsDispatcherSystemEditorModule`** and **`UUK2Node_CallEvent`** provide editor node support. Treat the node as a graph authoring entry point, not a second runtime dispatcher or replicated channel.

In Blueprint, bind a plain or payload listener to an exact tag before using **Call Event**. On the send, specify the tag, whether to use the payload, strict dispatch and the payload object as appropriate. For a mistyped tag or the wrong world there is no useful receiver result, so check **Is Bound** during diagnosis, and never rely on past events being replayed. A payload listener should validate its input object before casting. If you have both plain and payload listeners, test payload/no-payload and strict/non-strict separately before wiring reward or save logic.

Native equivalents on the subsystem are `BindEventTo(Tag, Delegate)` for a plain listener, `BindPayloadEventTo(Tag, Delegate)` for a payload listener, and `CallEvent(Tag, bUsePayload, bStrictDispatch, Payload)` to send. Match teardown to the exact delegate type and tag; unbinding all listeners is only appropriate when you own that whole boundary. Example: bind a HUD status update to `Archive.Power.Restored`, call it after the authoritative project flow restores power, and destroying/recreating the HUD should not leave a stale or duplicate listener.

## UML and architecture

<ArchitectureDiagram data={architectureDiagram} blueprint={blueprintNodes} diagramId="uml-events-dispatcher-system" />
