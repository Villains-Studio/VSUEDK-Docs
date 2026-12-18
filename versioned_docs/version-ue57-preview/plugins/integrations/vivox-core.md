import ArchitectureDiagram from "@site/src/components/ArchitectureDiagram";
import DesignerTypes from "@site/src/components/DesignerTypes";
import GuideJumpLinks from "@site/src/components/GuideJumpLinks";
import architectureDiagram from "@site/src/data/uml/vivox-core.json";
import BlueprintNodeCatalog from "@site/src/components/BlueprintNodeCatalog";
import blueprintNodes from "@site/src/data/blueprints/vivox-core.json";

# Vivox Core

Vivox Core is the bundled third-party Unreal SDK dependency for Multiplayer Voice Chat. It exposes the vendor SDK interfaces; application-specific identity, token issuance, channel choice and UI belong to your project or the [Multiplayer Voice Chat integration](./multiplayer-voice-chat.md). The baseline vendor descriptors restrict the bundled runtime and moderation modules to **Win64**; do not infer support on another platform from Unreal Editor compilation alone.

<GuideJumpLinks designerTypes={architectureDiagram.designerTypes} />

<DesignerTypes data={architectureDiagram} blueprint={blueprintNodes} />

## Blueprint node reference

<BlueprintNodeCatalog data={blueprintNodes} architecture={architectureDiagram} guideSlug="vivox-core" />

## Prerequisites and setup

1. Ensure the complete SDK files supplied with your authorized checkout are present. A missing native binary is not resolved by enabling the plugin in Project Settings.
2. Use the SDK and dependency versions intended for your framework build. Refer to the vendor documentation/license for legal and platform support rather than redistributing SDK binaries or inventing a licensing assumption.
3. Most VSUEDK projects should enable **MultiplayerVoiceChat** instead of creating a second independent Vivox login. If you build a custom native adapter, use the SDK classes for their respective lifetimes: `IClient`, `ILoginSession` and `IChannelSession`.
4. Keep token signing on a trusted service. The application supplies a token for the exact identity or channel operation and waits for asynchronous results. Do not expose the signing key or tokens in config examples or logs.

## Example: a controlled join test

Use one known test client and verify login completion. Create or get your intended channel session, begin connecting its audio using the server-issued join token, then inspect audio state. Try one non-positional test to isolate login/channel setup first. To test 3D, choose a **Positional** channel and send **Set3DPosition** only when audio is connected. Update your local speaker/listener in one consistent world coordinate space. Run the application-level two-client test to verify real attenuation.

## Verify and troubleshoot

| Symptom | First check |
| --- | --- |
| Plugin fails to load | Target support, bundled binary availability and the runtime staging path. |
| Login succeeds but joining fails | Channel type and complete target match the server-issued join token. |
| `Set3DPosition` rejects the request | Audio is connected and the channel is Positional. |
| Tests pass but no audible conversation | Real devices, transmission routing, two distinct users and a matching channel. |

For the vendor's connection and channel contracts, see the [Vivox Unreal SDK guide](https://docs.unity.com/en-us/vivox-unreal).

## Separate lifetimes, connection state and platform checks

The SDK client owns login sessions, which in turn own channel sessions. Check the completion of login before attempting channel connection, and audio connection before sending position updates. A channel can have separate media/connection states; seeing a participant or an accepted login does not prove that the local audio route is ready. Remove callbacks and disconnect per your adapter's lifetime when leaving a lobby or signing out. Do not combine a project-created native session with the framework integration's own state unless you are intentionally building a separate adapter.

For a new positional test, agree on the channel identity and its 3D settings on both clients. The bundled defaults are an audible distance of 2,700 units, a conversational distance of 90 units, and inverse-distance fading. Treat these as SDK values, not universal gameplay meters: verify them in your project's world scale and confirm the actual channel properties first. Start nearby, compare at an intermediate distance, then step beyond the audible range. If nearby audio is silent as well, investigate login, join/token identity, devices and transmission routing before tuning attenuation.

Verify a distributable Win64 build, not only Unreal Editor. Run it on a machine without your development setup and check that the vendor native binary loads and that the project's audio input/output is available. Moderation is a separate vendor module, not a requirement for sending positional voice or a substitute for application-level permissions.

## Configuration and where it belongs

The vendor plugin does not replace the game-facing settings of Multiplayer Voice Chat. For framework consumers, configure identity, channel policy and secure login/join through that integration. For a custom C++ adapter, supply SDK configuration when initializing the client. SDK defaults for codecs, buffering and timeouts are version- and platform-dependent; preserve them unless you are troubleshooting a measured problem. The documented override groups include device polling/shared capture, audio buffering/autolevels, codec/DTX, logging and network/proxy options. Some platform options are inactive outside their supported target. Do not copy deployment values or credentials into the vendor plugin configuration.

## Native public API map

### Core identity and sessions

- **IClient** is the SDK entry point. Initialize one according to the vendor contract, obtain the login session for the intended user, and release it during shutdown once application callbacks are removed.
- **AccountId** describes the vendor identity. Construct it from values assigned by your deployment and authenticated account; the identity is not authorization. Supply the matching login token to the login session.
- **ILoginSession** owns login state and the user's channel sessions. Begin login, wait for the state/result, then get the intended channel session. Disconnect channels and finish the login lifecycle when the user leaves.
- **ChannelId** describes a vendor channel identity and type. For positional audio, supply **Channel3DProperties** consistently when constructing the channel identity. Its audible/conversational distances and fade configuration should be part of the shared channel policy. Different channel properties can mean a different join target.
- **IChannelSession** owns a particular channel connection. Begin connecting with the correct channel token, observe connection status, route transmission intentionally, and send **Set3DPosition** only when positional audio is connected. Disconnect when the channel is no longer needed.
- **IChannelConnectionState** exposes connection information. Use it alongside audio state when handling asynchronous join/leave; do not use successful login as a substitute.

### Audio devices and participants

- **IAudioDevices** is the collection/selection interface for a direction of audio; **IAudioDevice** represents one endpoint. Read device availability before changing selection, account for changes when hardware is unplugged, and validate both capture and rendering in Echo.
- **IParticipant** represents a participant in a connected channel; **IParticipantProperties** supplies optional participant metadata. Drive roster indicators from the channel's participant events and stop referencing participants after removal or channel disconnect.
- **VivoxConfig** represents native SDK initialization options. Configure it before initializing the client if you need a documented deviation, and test that change on the packaged target. It is not a way to switch an active session from positional to non-positional.

### Optional vendor surfaces

These are native vendor interfaces, not guarantees of enabled service features or framework UI:

- **ITextMessage** is the base view of a received message; **IChannelTextMessage** and **IDirectedTextMessage** distinguish channel messages from directed messages. Subscribe through the relevant SDK session only if your game actually offers text messaging. Read these payloads in the callback rather than constructing them manually.
- **Presence**, **IPresenceLocation** and **IPresenceSubscription** describe the SDK's presence model. Use login-session presence/subscription services only when your application uses this separate capability; never use presence visibility as proof that a player joined a voice channel.
- **ITextToSpeech** provides native TTS access where supported. Discover an **ITTSVoice**, submit a message through the configured service and consume **ITTSMessage** status/payload or **ITTSAudioBuffer** according to the vendor API. None of these are required for positional voice.
- **ITranscribedMessage** describes transcription callbacks where available. Consume only when your service configuration and project privacy policy enable transcription; it is not raw microphone access.
- **UVivoxModerationSubsystem** is the optional C++ reporting adapter. Obtain it from the game instance, construct a **FVivoxModerationReport** with the correct user identity and **EVivoxModerationReportReason**, then submit with **ReportPost** and a response handler. Auth and feature enablement are separate from voice connection. Inspect **FVivoxModerationReportResponse** before marking a report as delivered.
- **FVivoxCoreModule** and **FVivoxModerationModule** are SDK module bootstraps. Platform loaders, generated API code, SDK-side implementations and native binaries are vendor-owned internals, not game integration points.

## Blueprint usage

Use the framework's [Multiplayer Voice Chat nodes](./multiplayer-voice-chat.md) for gameplay. The native SDK interfaces above are not Blueprint nodes. For a moderation UI or SDK-only capability, build and test your own wrapper only after enabling the corresponding service. Never pass the signing key through it.

For a native smoke test, log only stage and success status: login, channel joined, audio connected, transmission selected, local position accepted. Then run one near/far/return conversation across two clients. This tells you whether a failure is in authentication, audio setup or attenuation without exposing tokens or participant identifiers.

## UML and architecture

<ArchitectureDiagram data={architectureDiagram} blueprint={blueprintNodes} diagramId="uml-vivox-core" />
