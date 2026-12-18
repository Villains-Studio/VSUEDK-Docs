import BlueprintGraph from "@site/src/components/BlueprintGraph";

# Multiplayer Voice Chat

Multiplayer Voice Chat uses Vivox for session-scoped voice. Its Blueprint helpers let your UI request joins, connect audio, query connection state and choose how a client transmits. The bundled Vivox SDK is described in the [Vivox Core reference](./vivox-core.md).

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

| Situation | Start with | What it establishes |
| --- | --- | --- |
| Local hardware check | Echo | Input/output path on one client only. |
| Two-client baseline | NonPositional | Both clients can join and transmit without distance attenuation. |
| Proximity check | Positional | Connection plus local speaker/listener transforms and distance behavior. |

Do not publish signing credentials or log token payloads. Treat the position component and the join authorization as separate checks; changing transforms can't repair a token that was minted for another channel.

## Blueprint

<BlueprintGraph
  title="Request a positional channel and check audio readiness"
  nodes={[
    {name: "Join Proximity", kind: "event", outputs: [["Exec", "Custom Event, after Vivox login", "exec"]]},
    {name: "Request Join Channel", link: "Exec", inputs: [["Channel Name", "Use the same name on both clients"], ["Type", "Positional"], ["Connect Audio", "True", "bool"], ["Switch Transmission", "True", "bool"]]},
    {name: "Is Connected to Audio", kind: "pure", link: "Check later", inputs: [["Channel Name", "Same channel name"], ["Type", "Positional"]], outputs: [["Return Value", "Use as a Branch condition", "bool"]], note: "The join is asynchronous; calling this immediately is not a completion signal."},
  ]}
  caption="The VivoxVOIP component handles position updates on the locally controlled actor. The two-client proximity test still measures whether voice actually attenuates."
/>

## Test with two clients

Start with both players near each other; speak in both directions. Move one player away and listen for attenuation, then move them back to confirm recovery. Test a respawn or possession change as a separate case. Compare against **NonPositional** with the same microphone and output setup.

## Verify and troubleshoot

- **Echo works but the teammate is silent:** Echo is not a multiplayer test. Check both players share the same session-scoped channel and type, can see an audio-connected state, and are actually transmitting to that channel.
- **Positional join fails:** verify the token service targets the exact channel identifier produced for the positional channel, including its 3D properties. Diagnose by result/status and do not log bearer tokens or signing material.
- **Joined but proximity is wrong:** confirm only the relevant local voice source contributes position, both actors share the same coordinate basis, and the selected audio route is the positional channel. Verify near/far/return behavior with two clients after every positional change. A pass in Echo does not validate attenuation or panning.
- **Speech stops after leaving or travelling:** check session teardown behavior and whether your new level or possession reattaches the intended position source. Rejoin explicitly if your game does not use automatic join.
