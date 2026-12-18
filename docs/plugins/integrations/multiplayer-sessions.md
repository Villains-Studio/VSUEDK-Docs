# Multiplayer Sessions

Use Multiplayer Sessions to create, discover, join and clean up online sessions. It wraps Unreal's Online Subsystem; it does not replace your project's chosen provider, net driver or replicated gameplay.

## Prerequisites and setup

1. Enable **MultiplayerSessions**, **OnlineSubsystem** and **OnlineSubsystemUtils**, and configure the provider and networking required by your project. Test the provider's actual capabilities: LAN sessions, presence, invitations and lobbies are not interchangeable.
2. Create a **Multiplayer Session Data** primary data asset and set suitable host and search defaults. In **Project Settings → Villains Studio - Online → Multiplayer Sessions**, assign this asset and a valid **Host Map**. Include that map in your packaged test build.
3. Use the Blueprint utility nodes to call **Host Session**, **Join Default Session** or **Join Session by Search Key**. Get the runtime flow subsystem with **Get Session Flow Subsystem** and bind **On Host Session Flow Complete** and **On Join Session Flow Complete** before starting. Use **Is Session Flow Busy** to prevent duplicate UI submissions. A return value of true means the operation started, not that it completed.
4. The default post-create handler opens the configured map as a listen server. The default post-join handler calls client travel with the resolved address. Replace those strategies through settings if your project needs another routing or travel flow.

## Example: two-client lobby by key

Set public connections to two, advertise the session, and use matching provider and LAN/lobby settings on both clients. Have the host publish a simple test search keyword such as `workshop-test`. If your UI joins by keyword, configure **Multiplayer Search Key Join Target Provider** in the joining settings; pass the same key on the second client. Wait for the host to finish creating, then attempt the join and confirm map travel. Test leaving/destroying the session and hosting again; ensure a previous result cannot accidentally be selected.

## Extending the flow

- `UMultiplayerSessionSettingsProvider` supplies host settings asynchronously. A custom provider returns the result through **Complete Session Settings Request**.
- `UMultiplayerJoinTargetProvider` supplies a candidate and reports a result through **Complete Join Target Request**. Keep candidate selection deliberate; a result from the online provider is not necessarily the intended lobby.
- C++ projects with custom menus can use `UMultiplayerSessionSubsystem` for individual create/find/join/end/destroy operations instead. Do not run both flow orchestration and a second copy of the same low-level operation for one click.

## Verify and troubleshoot

- **No sessions found:** check matching LAN, presence, lobby and provider settings, the exact search keyword, and that the host advertises after successful creation.
- **Session found but no travel:** log the join result; check for a resolved address, a valid local player controller and the expected post-join handler. Verify project net-driver settings separately.
- Exercise full/not-found and failed-travel states. Return the UI to a usable state on failure, and re-check in a packaged two-client setup before relying on an editor-only result.
