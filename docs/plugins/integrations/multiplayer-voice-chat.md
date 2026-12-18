import ArchitectureDiagram from "@site/src/components/ArchitectureDiagram";
import DesignerTypes from "@site/src/components/DesignerTypes";
import GuideJumpLinks from "@site/src/components/GuideJumpLinks";
import architectureDiagram from "@site/src/data/uml/multiplayer-voice-chat.json";
import BlueprintNodeCatalog from "@site/src/components/BlueprintNodeCatalog";
import blueprintNodes from "@site/src/data/blueprints/multiplayer-voice-chat.json";

import BlueprintGraph from "@site/src/components/BlueprintGraph";

# Multiplayer Voice Chat

Multiplayer Voice Chat uses Vivox for session-scoped voice. Its Blueprint helpers let your UI request joins, connect audio, query connection state and choose how a client transmits. The bundled Vivox SDK is described in the [Vivox Core reference](./vivox-core.md).

<GuideJumpLinks designerTypes={architectureDiagram.designerTypes} />

<DesignerTypes data={architectureDiagram} blueprint={blueprintNodes} />

## Blueprint node reference

<BlueprintNodeCatalog data={blueprintNodes} architecture={architectureDiagram} guideSlug="multiplayer-voice-chat" />

## Prerequisites and setup

1. Enable **MultiplayerVoiceChat**, **VivoxCore**, **OnlineSubsystem** and **OnlineSubsystemUtils**. Configure your identity/session provider, capture device and project-owned Vivox token service. The baseline obtains the online identity and session ID through the configured subsystem.
2. Use **Voice Chat System** project settings to choose login, auto-join and auto-leave behavior. Configure the channel name and type together. Keep signing keys on the token service, not in packaged clients or project examples. Do not use the development-only client signing option in production.
3. Use the game's own session lifecycle. For manual control, request login after the configured identity is ready, then call **Request Join Channel** with the agreed channel name/type and audio enabled. Wait for **Is Connected to Audio**; **Is Connected to Channel** alone does not prove the voice stream is connected.
4. Choose transmission intentionally with **Set Transmission Mode** or the switch-transmission flag when joining. If you have more than one channel, check which one the microphone should target before asking a player to speak.

## Example: check devices, then test proximity

Use **Echo** on one client to confirm the input and output device, then leave that channel. Use the same **NonPositional** channel on two clients with a valid session to confirm the transport. For **Positional**, attach **VivoxVOIP** to your local voice source, enable its position updates and run the two-client positional checklist below. Keep your own speech listener vs. speaker offsets if needed; start at their defaults during the first test.

## Connection lifecycle

1. **Identity and authentication:** the subsystem requests a linked-account authentication ticket from the configured online subsystem. Auto Login requests a Vivox login after that ticket arrives. When using manual login, wait for the game's online identity and authentication to be ready first.
2. **Session and channel:** the baseline appends the requested channel name to the ID of Unreal's named game session. Start with two clients in the same game session; matching only the display name is not enough across different sessions. Auto Join reacts to successful create/join events and uses the configured default channel.
3. **Audio and transmission:** a channel operation is asynchronous. Check audio connection separately from channel connection, and choose whether joining should also switch the microphone target. A received stream and an active microphone are separate parts of the setup.
4. **Leave and travel:** Auto Leave reacts to successful session destruction. If you bypass that session flow, explicitly leave the voice channel and rejoin after the next session is ready. Test both a host and a joining client.

Do not publish signing credentials or log token payloads. Treat the position component and join authorization as separate checks.

## Project Settings reference

Open **Project Settings → Villains Studio - Online → Voice Chat System**. These are framework defaults, not values for any specific project. Configure them before initializing the game instance.

### Vivox

- **Voice Server**, **Voice Domain** and **Voice Issuer** (all empty by default): use the matching service values for your environment. The server is used at login; domain and issuer form the account and channel identifiers. Do not mix environments.
- **Insecure Token Key** (empty): leave blank in production. It is read only for development-style local token signing, never needed for the hosted service path.

### Token Service

- **Use Client Login** (false): use the token service by default. Enabling this also switches channel token creation to the client-signing path. The local token lifetime is 90 seconds; do not ship this mode or a signing key.
- **Vivox Token Service URL** (empty): set the HTTPS base URL for your service. The client concatenates this value and the endpoint text directly.
- **Login Endpoint** (*/login*) and **Join Endpoint** (*/join*): configure separately. A login token authenticates an account; a channel token authorizes entry to one channel. They are not interchangeable.
- **Linked Account Auth Token Type** (empty): configure the value accepted by the selected online identity provider. The integration requests the ticket for local user index 0. Turning off automatic Vivox login does not turn off the linked-account ticket request.

### Flow Control

- **Auto Login** (true): requests Vivox login after a successful linked-account ticket response. It does not retry if the identity interface or the ticket is unavailable at initialization.
- **Auto Join Channel** (false): binds callbacks for successful online session create/join events. This is not a guarantee that Vivox login has completed before the callback. Prefer a game-managed flow where session and login readiness must be coordinated.
- **Auto Join Channel Name** (empty): provide a consistent logical name, such as a project-owned proximity or team channel. Pass the same name to join, query and leave. The wrapper prepends the current Unreal game-session ID; do not prepend it yourself.
- **Auto Join Channel Type** (Echo): **Echo** loops the client's voice back for diagnostics, **NonPositional** is normal voice without distance attenuation, and **Positional** uses spatial audio.
- **Auto Join Audio** (true): connects audio as part of automatic join. Joining without audio still connects channel text internally; this plugin does not offer a Blueprint chat-message API.
- **Auto Join Transmission** (false): passes the switch-transmission flag for automatic join. It is separate from connecting audio and differs from the manual join node's default (true).
- **Auto Leave Channels** (true): on successful online session destruction, disconnects active channel sessions. It does not hook arbitrary map travel.

### VivoxVOIP component settings

- **Speaker Transform** and **Listener Transform** (identity): local offsets relative to the selected actor's transform. The positions come from the respective offsets; listener orientation supplies the forward and up vectors. On a controller the selected actor is its current pawn; otherwise it is the component owner. There is no separate per-frame camera lookup in the baseline.
- **Update Channel Position** (true): controls submission of positional samples from this component. The component ticks every 0.2 s by default. In this baseline it submits to tracked positional channels without checking local ownership or audio-ready state. Only enable one local source on each client; do not enable it indiscriminately on replicated actors or multiple actors.
- **VOIP.Debug** (false): an optional, non-Shipping console variable. It shows the two positions and the listener's axes to help confirm which source is active. The wrapper does not expose attenuation settings as Developer Settings; the default positional channel is constructed with the bundled SDK properties.

## Classes and data types

- `UVoiceChatUtility` is the static Blueprint and C++ facade. The subsystem registers itself here during initialization. Because the facade uses one weak subsystem reference, independently running client processes are a better verification setup than single-process multi-instance PIE.
- `UVoiceChatSubsystem` owns the Vivox client access, account session and authentication ticket in a game instance. Its public native API is useful for explicit game-instance routing; it is not a Blueprint component to place on actors.
- `UVivoxVOIP` supplies speaker/listener poses. It is a spawnable actor component, not a voice account or channel. Attach it to the local player controller (with a possessed pawn) or a controlled actor.
- `UVoiceChatSettings` exposes the defaults listed above; `FVivoxCredentials` groups the service metadata and development-only key field.
- `FOnlineUtility` is the module's native adapter for retrieving the online identity/session and resolving the ID of Unreal's named game session.
- `FVivoxTokenUtility` is the native HTTP adapter for login and join token requests. `FVivoxTokenDelegate` carries a token on success, not an error result.
- `FMultiplayerVoiceChatModule` is the Unreal module entry point. Its lifecycle methods have no application setup; it defines the module log category and the optional debug variable.

## Blueprint API

### Login and channel membership

- **Request Login**: no inputs or result. Starts async login via the configured signing path. For manual mode, wait until the game identity and linked-account ticket are ready. The node does not return a completion event.
- **Request Join Channel**: `Channel Name`, `Type`, `Connect Audio` (true), `Switch Transmission` (true); no synchronous result. Call after online session and Vivox login readiness. If already connected to the same channel, it leaves the existing audio/transmission state alone; adjust those settings with their own nodes.
- **Request Leave Channel**: name and type; no synchronous result. Disconnects that channel's audio and text. This is not a Vivox logout or an Unreal game-session leave.

### Connect audio and route the microphone

- **Set Audio to Channel**: name, type, `Connect Audio` and `Switch Transmission`; no result. Requires that channel membership already be connected. Passing false disconnects the audio path without leaving membership.
- **Set Audio to Channels of Type**: type and the two flags; no result. Applies the operation to every tracked session of that type, not just the current channel. The wrapper does not perform the same connected-membership guard as the single-channel version; use the single-channel node for explicit sequencing.
- **Set Transmission Mode**: mode, type and optional name; no result. `None` transmits to no channels, `Single` to one channel, `All` to all channels. For a deliberate single-channel route supply its exact name and type. An empty name uses the SDK's untargeted mode and the type is not consulted. This controls transmission, not whether audio reception is connected.

### Query state

- **Is Connected to Audio**: name and type → bool; true once that channel's audio connection is connected. Not a microphone-level, mute or audibility test.
- **Is Connected to Channel**: name and type → bool; true once channel membership is connected, even if audio is not.
- **Is Connected to Any Channel**: no inputs → bool; true when any tracked channel membership is connected. If the subsystem is unavailable, the facade queries return false. False is not a distinct failure code; a request may still be pending.

### Blueprint graph example



<BlueprintGraph
  title="Request a positional channel and check audio readiness"
  connections={[[0, "Exec", 1, "Execute"]]}
  nodes={[
    {name: "Join Proximity", kind: "event", outputs: [["Exec", "Custom Event, after Vivox login", "exec"]]},
    {name: "Request Join Channel", link: "After Vivox login", inputs: [["Execute", "Execution", "exec"], ["Channel Name", "Use the same name on both clients"], ["Type", "Positional"], ["Connect Audio", "True", "bool"], ["Switch Transmission", "True", "bool"]]},
    {name: "Is Connected to Audio", kind: "pure", link: "Check later", inputs: [["Channel Name", "Same channel name"], ["Type", "Positional"]], outputs: [["Return Value", "Use as a Branch condition", "bool"]], note: "The join is asynchronous; calling this immediately is not a completion signal."},
  ]}
  caption="Enable VivoxVOIP updates only on the intended local source. The baseline does not filter remote actor copies. The two-client proximity test still measures whether voice actually attenuates."
/>

## C++ API and implementation boundaries

### Runtime integration

- `UVoiceChatSubsystem::RequestLogin` and `RequestJoinChannel` correspond to the Blueprint calls. `LeaveChannel` is the native counterpart of **Request Leave Channel**. The audio, transmission and state methods have the Blueprint contracts above.
- `LeaveAllChannels()` disconnects every tracked Vivox channel without logging out. It is also called by successful session teardown when enabled.
- `GetChannelSession(Name, Type)` returns a borrowed SDK session pointer or `nullptr` when there is no login session. It resolves the session-scoped ID and obtains the SDK handle; a handle can exist before membership connects, so still check the SDK state. Do not keep it across login or travel teardown. `GetChannelSessions()` returns a copied map of shared handles, empty without a login session. Both are also exposed as native facade methods; neither is a Blueprint node.
- `UVoiceChatUtility::Init(Subsystem)` is the subsystem's registration hook. Do not call it from an actor or a UI panel. It replaces the facade's weak reference rather than creating a second client.
- `UVoiceChatSettings::GetVoiceChatSettings()` and `GetVivoxCredentials()` return the mutable class defaults and a reference to their Vivox settings respectively. Reading is appropriate for diagnostics that exclude sensitive fields. Mutating defaults does not rebuild an active session.
- `UVivoxVOIP::BeginPlay` caches a controller owner when present; `TickComponent` computes a sample from the current pawn or owner and forwards it to positional sessions. Use the exposed fields or control which local actor owns the component rather than manually invoking lifecycle methods. `UpdateChannelPosition` is internal.

### Online and token adapters

- `FOnlineUtility::GetOnlineIdentity(World)` and `GetSession(World)` get the world's configured subsystem interfaces, returning null when unavailable. `GetUserId(World, LocalUserNum)` returns the unique player ID or null; the current integration uses player 0. `GetSessionId(World)` reads `NAME_GameSession` and returns an empty string if no such session exists. Configure the normal session before join rather than relying on a channel name with an empty session prefix.
- `FVivoxTokenUtility::RequestVivoxLoginToken(Ticket, Callback)` and `RequestVivoxChannelToken(Ticket, ChannelNameId, Type, Callback)` deliver a string token to the bound callback on a successful response. The second call expects the already-scoped name and the exact channel type. Error responses, malformed JSON or missing token fields do not invoke the success callback. Do not treat silence as success or show response content in player UI.
- The subsystem initializes and uninitializes the SDK through Unreal's lifecycle. Its private authentication callback stores the ticket and optionally calls login. Its private join path resolves a channel session, selects the token and begins connecting. It always connects text while making the audio and transmit-switch flags configurable. The completion callback logs the SDK result; Blueprint callers still observe readiness through the query nodes.
- The service takes an identity ticket on login; join also carries the scoped channel name and type. For positional join, the service must authorize the *same* channel properties used by the SDK. Keep signing material on the service, validate caller authorization there and return sanitized errors. The current join error log can include the service response body for a non-200 result: never put credentials, tickets or other secrets in that body. Use a game-side timeout for UI that would otherwise wait indefinitely.

### Example: native readiness gate

```cpp
#include "Engine/GameInstance.h"
#include "VoiceChatSubsystem.h"

bool IsProximityAudioReady(UGameInstance* GameInstance)
{
    const auto* Voice = GameInstance
        ? GameInstance->GetSubsystem<UVoiceChatSubsystem>()
        : nullptr;

    return Voice && Voice->IsConnectedToAudio(
        TEXT("Proximity"), ChannelType::Positional);
}
```

Call after submitting the asynchronous join (for example, in a bounded UI wait). In your consumer module, add a dependency on `MultiplayerVoiceChat`. Keep the requested logical name and type consistent, then select the single-channel microphone route if your game is using more than one channel.


## Test with two clients

Start with both players near each other; speak in both directions. Move one player away and listen for attenuation, then move them back to confirm recovery. Test a respawn or possession change as a separate case. Compare against **NonPositional** with the same microphone and output setup.

## Verify and troubleshoot

- **Echo works but the teammate is silent:** Echo is not a multiplayer test. Check both players share the same session-scoped channel and type, can see an audio-connected state, and are actually transmitting to that channel.
- **Positional join fails:** verify the token service targets the exact channel identifier produced for the positional channel, including its 3D properties. Diagnose by result/status and do not log bearer tokens or signing material.
- **Joined but proximity is wrong:** confirm only the relevant local voice source contributes position, both actors share the same coordinate basis, and the selected audio route is the positional channel. Verify near/far/return behavior with two clients after every positional change. A pass in Echo does not validate attenuation or panning.
- **Speech stops after leaving or travelling:** check session teardown behavior and whether your new level or possession reattaches the intended position source. Rejoin explicitly if your game does not use automatic join.

## UML and architecture

<ArchitectureDiagram data={architectureDiagram} blueprint={blueprintNodes} diagramId="uml-multiplayer-voice-chat" />
