---
title: Events Dispatcher System
---

# Events Dispatcher System

Send in-world notifications using gameplay tags without making every listener depend on the caller's class.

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
