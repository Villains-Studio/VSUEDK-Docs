---
title: Dialogue System
---

# Dialogue System

Author conversation content with Blueprint assets and UI rather than a C++ conversation API.

## Prerequisites

Enable `DialogueSystem` and its declared **Python Editor Script Plugin** dependency. Show Plugin Content in the Content Browser. Use a copy of the bundled dialogue examples in your project to avoid editing the plugin's reference content. The native public header does not expose a dialogue-playing API for this baseline.

## Set up and use

1. Inspect the bundled example container together with its default dialogue node, its two interlocutor assets, and its choice node.
2. Duplicate the smallest working asset set into your project; update references after moving or duplicating assets.
3. Use `AC_DialogueManager` and `AC_DialogueTrigger` as the Blueprint integration entry points. Follow their event graphs to wire your start interaction and reuse or replace the included `WBP_DialogueMain` / `WBP_Choice` widgets.
4. Keep references within your project content. Treat the optional downloader and Python tooling as authoring tools, not as prerequisites for a packaged conversation.

## Example

Make a museum guide greet the player, offer **Tell me about the exhibit** and **Goodbye**, and link each choice to a different authored continuation. Start with text only; add audio only after both routes and exit behavior work.

## Safe authoring workflow

Move one line at a time when converting the example. For each node, validate the speaker, text, and next reference together. Leave import tooling out of the first test; a manually authored conversation helps distinguish an asset graph error from an import problem. A packaged build should use cooked dialogue assets, not rely on the editor's downloader at runtime.

## Verify and troubleshoot

Test both choices, closing the UI and starting a second conversation. If a route stops unexpectedly, inspect the node references and speaker data. If a widget does not appear, compare the copied manager/trigger wiring and UI input ownership against the bundled example. The exact Blueprint node pins and runtime behavior are not verified here; follow the sample in your installed build.
