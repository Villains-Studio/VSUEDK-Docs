import ArchitectureDiagram from "@site/src/components/ArchitectureDiagram";
import DesignerTypes from "@site/src/components/DesignerTypes";
import GuideJumpLinks from "@site/src/components/GuideJumpLinks";
import architectureDiagram from "@site/src/data/uml/multiplayer-sessions.json";
import BlueprintNodeCatalog from "@site/src/components/BlueprintNodeCatalog";
import blueprintNodes from "@site/src/data/blueprints/multiplayer-sessions.json";

# Multiplayer Sessions

Use Multiplayer Sessions to create, discover, join and clean up online sessions. It wraps Unreal's Online Subsystem; it does not replace your project's chosen provider, net driver or replicated gameplay.

<GuideJumpLinks designerTypes={architectureDiagram.designerTypes} />

<DesignerTypes data={architectureDiagram} blueprint={blueprintNodes} />

## Blueprint node reference

<BlueprintNodeCatalog data={blueprintNodes} architecture={architectureDiagram} guideSlug="multiplayer-sessions" />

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

## Know which completion you are waiting for

The flow layer begins in Idle, resolves host settings or a join target, then waits for the underlying online operation. Keep the menu disabled while it is busy and re-enable it from the flow completion. Keep transport-level and gameplay-level feedback separate:

| Milestone | What it proves |
| --- | --- |
| Host flow accepted | The subsystem accepted the request; settings, creation and travel have not yet been confirmed. |
| Host flow succeeded | Session creation succeeded and the post-create handler accepted the travel request. With the default handler, listen travel is requested; the session start is attempted after the map loads. |
| Join flow succeeded | The provider joined, a connect string resolved, and the post-join handler accepted the travel request. It is not proof that the client loaded the correct map. |
| Gameplay ready | The host loaded the expected map, or the client arrived and your gameplay initialization completed. This signal belongs to your project. |

Use the host's local player and valid online identity for the default host flow. This is a listen-server setup, not dedicated-server registration. The join flow runs on the joining client and needs its local player. Session metadata is not replicated gameplay state; use standard Unreal ownership and replication for squads, match status and gameplay decisions.

## Public browsing, code lookup and invitations

- **Public browser:** leave the search keyword blank and display the returned results from **On Find Sessions Complete**. The baseline intentionally excludes keyed sessions from results for a blank keyword.
- **Code entry:** use matching lobby and LAN settings, supply the advertised key, and show an explicit no-match message if the search completes with no results. A successful search with zero results is not a provider failure. A keyword is for discovery, not access control.
- **Generated codes:** use `UUniqueSearchKeySessionSettingsProvider` as the settings provider if you need generated codes. It probes for collisions using host-compatible search settings, retries collisions up to its configured attempt count, and fails if the collision check itself fails. The check is not an atomic reservation: two hosts can race, or a search can miss a newly advertised session.
- **Friend or invite:** friend lookup and accepted invites expose separate callbacks. If the project supports invite-driven travel, pass a validated invite result through the provided join-with-target flow; if travel is already in progress, decide explicitly whether to defer or decline the invitation.

When writing a custom search/menu integration, serialize operations that share the same session subsystem; do not launch another low-level search while the flow is still resolving a target. Use consistent presence/lobby values when configuring the host and when testing the returned results against your chosen provider. The wrapper's join path expects presence/lobby-compatible results; do not assume alternate join modes are accepted merely because a provider returns a result.

## Build a reliable host–leave–rehost test

1. Start two packaged clients with the intended provider and distinct identities as required. Confirm the host is on the expected map before searching.
2. Host a public session, browse from the second client, join it, and verify both participants appear in-game.
3. Exit and observe **On End Session Complete** or **On Destroy Session Complete**, as appropriate. Ending and destroying are separate provider operations; destroy and wait for confirmation when removing the named session before hosting again.
4. Repeat with a keyed match. Verify an empty search does not show it, the wrong key matches nothing, and the correct key yields a joinable result. Then fill the session and test a stale or no-longer-joinable result.
5. Intentionally omit the host map from a disposable build, or test a bad client travel route. Verify your project handles travel failures separately rather than trusting a successful flow callback.

## Settings and defaults by location

In **Project Settings → Villains Studio - Online → Multiplayer Sessions**, assign a **Default Session Data** asset and **Host Map**. Both are unassigned until configured. The four strategy selectors default to their base classes: Session Settings Provider, Post Create Handler, Join Target Provider and Post Join Handler. Select subclasses there rather than placing or spawning strategies in a map.

In the **Default Session Data** asset:

- **Hosting:** 4 public connections, 0 private, LAN off. Presence and lobbies on. Joining in progress, advertising and invites on; friends-only presence joining off. Keyword is empty. Lobby voice is a separate provider-dependent flag with no explicit initializer in this baseline; choose it deliberately. These flags advertise or request capabilities, not gameplay permissions.
- **Finding:** maximum 2,000 provider results, LAN off, presence and lobbies on. Keyword empty. This limit is applied before local filtering; increase it cautiously if a crowded test environment hides the intended result.
- **Generated key strategy class defaults:** 6 characters, up to 10 attempts and 2,000 results per collision search. The default alphabet is uppercase letters and digits excluding easily confused characters. Configure these on a subclass's defaults, not on the host menu.

## Blueprint API by intent

- **Host Session** uses project defaults; **Host Session With Settings** accepts a full settings struct instead. A bool tells whether the flow accepted the request. Bind **On Host Session Flow Complete** to receive the outcome, then confirm gameplay load independently.
- **Join Default Session** calls the configured target strategy; **Join Session by Search Key** supplies optional UI text; **Join Session With Target** on the flow subsystem accepts an existing result. Bind **On Join Session Flow Complete** for success and join result. The Blueprint library's **Join Session** is also a target-based entry point. Keep raw create/find and flow orchestration distinct.
- **Find Sessions** takes the find settings and completes with a success flag, result count and results. **Find Friend Session** takes a provider friend identity and returns the analogous event. **End Session**, **Destroy Session** and update nodes report through their corresponding subsystem delegates, not through an immediate result pin.
- **Update Session Search Keyword** takes a new nonblank key to advertise; **Update Session Float/String/Bool** takes a typed map of advertised metadata. Update the active named session and observe the update callback. An empty keyword in the shared C++ update implementation does not remove a previously advertised keyword.
- **Is Hosting Session**, **Is Joining Session** and **Is Session Flow Busy** are flow snapshots. **Get Last Session Search Keyword** reads the session's last configured keyword, not a credential and not a validator.

## C++ classes and extension points

- **UMultiplayerSessionsSettings** is the engine-owned config object; **UMultiplayerSessionData** is the chosen primary asset. Its **FMultiplayerSessionSettingsData** and **FMultiplayerFindSettings** are value inputs; use **FMultiplayerJoinTargetRequest** for per-attempt search input. **EMultiplayerJoinResult** distinguishes success, full, absent, missing address and unknown error.
- **UMultiplayerSessionFlowSubsystem** owns the state machine and strategy instances. Retrieve from the game instance, bind its events and invoke a host/join entry point once. It clears busy state when the flow completes; it does not persist a game save or take over gameplay replication.
- **UMultiplayerSessionSubsystem** owns provider interoperability for the named session. Retrieve from the same world/game instance and use low-level **CreateSession**, **FindSessions**, **FindFriendSession**, **JoinSession**, **EndSession**, **DestroySession** or **UpdateSession** when writing an alternative flow. Bind delegates first; invalid subsystem, identity or result can fail early. Join reports a resolved address on success; travel remains a separate step.
- **UMultiplayerSessionUtility** is the static Blueprint/C++ facade initialized by its subsystem. Do not initialize it manually. When testing several PIE worlds, prefer explicit C++ lookups on the intended game instance for unambiguous routing.
- **UMultiplayerSessionSettingsProvider** reads the default asset. Override **RequestSessionSettings** if host settings come from UI or another source. Call **CompleteSessionSettingsRequest** once with success and a settings struct, including failure when no settings are available.
- **UUniqueSearchKeySessionSettingsProvider** overrides that request to generate and probe for keys; it unbinds lifecycle callbacks on finish or destruction. Set its class defaults and select it in Project Settings. A failed search is not proof of key availability.
- **UMultiplayerJoinTargetProvider** can override **RequestJoinTarget** and **SelectJoinTarget**. Call **GetDefaultFindSettings**, **SearchForJoinTarget**, and complete with selection/result; handle no target instead of returning an invalid success.
- **UMultiplayerSearchKeyJoinTargetProvider** specializes the request path for a supplied key; select it for code entry. It uses the project asset's find settings as its search baseline.
- **UMultiplayerSessionPostCreateHandler** receives resolved host settings in **HandleSessionCreated**, usually requests listen travel and returns whether that action was accepted. Override for custom travel; return false if required configuration is missing.
- **UMultiplayerSessionPostJoinHandler** receives the target and resolved address in **HandleSessionJoined** and normally issues client travel. A blank address or missing controller fails. Override if your UI needs a different documented handoff.
- **FMultiplayerSessionsModule** is Unreal's module bootstrap, not a session service to instantiate yourself.

## UML and architecture

<ArchitectureDiagram data={architectureDiagram} blueprint={blueprintNodes} diagramId="uml-multiplayer-sessions" />
