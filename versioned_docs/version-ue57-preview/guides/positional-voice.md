---
title: Multiplayer Voice Chat
sidebar_position: 3
---

# Verify positional voice chat

This plugin uses Vivox. Use **Positional** for proximity voice, **NonPositional** as a distance-independent control, and **Echo** to check local microphone routing. Echo does not establish that two clients can communicate.

## Set up the test

1. Enable **MultiplayerVoiceChat** and confirm the bundled **VivoxCore** dependency is available.
2. Configure your Vivox deployment and token service for the test project. Keep signing credentials on the server; do not put them in the game client.
3. Put **VivoxVOIP** on the locally controlled player or its controller. Keep **Update Channel Position** enabled. Use speaker/listener offsets only when you want the voice origin or listening origin to differ from the actor.
4. In two separate client sessions, join the same **Positional** channel with audio enabled and verify both clients are set to transmit to it.

## Test in game

Start with both players near each other; speak in both directions. Move one player away and listen for attenuation, then move them back to confirm recovery. Test a respawn or possession change as a separate case. Compare against **NonPositional** with the same microphone and output setup.

## If it is silent

- **Can't join:** check the join result and that the token target is the exact positional SIP URI, including 3D channel properties.
- **Joined but silent nearby:** check audio connection and transmission, then confirm position updates come from the local player's component.
- **Audible everywhere:** check that you joined a truly positional channel and that both clients publish positions in the same world coordinate system.

An automated test of position routing or URI handling is not a substitute for the two-client audio test.
