# Vivox Core

Vivox Core is the bundled third-party Unreal SDK dependency for Multiplayer Voice Chat. It exposes the vendor SDK interfaces; application-specific identity, token issuance, channel choice and UI belong to your project or the [Multiplayer Voice Chat integration](./multiplayer-voice-chat.md). The baseline vendor descriptors restrict the bundled runtime and moderation modules to **Win64**; do not infer support on another platform from Unreal Editor compilation alone.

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
