---
title: Dialogue System
---

import ArchitectureDiagram from "@site/src/components/ArchitectureDiagram";
import DesignerTypes from "@site/src/components/DesignerTypes";
import GuideJumpLinks from "@site/src/components/GuideJumpLinks";
import architectureDiagram from "@site/src/data/uml/dialogue-system.json";
import BlueprintNodeCatalog from "@site/src/components/BlueprintNodeCatalog";
import blueprintNodes from "@site/src/data/blueprints/dialogue-system.json";

# Dialogue System

Author conversation content with Blueprint assets and UI rather than a C++ conversation API.

<GuideJumpLinks designerTypes={architectureDiagram.designerTypes} />

<DesignerTypes data={architectureDiagram} blueprint={blueprintNodes} />

## Blueprint node reference

<BlueprintNodeCatalog data={blueprintNodes} architecture={architectureDiagram} guideSlug="dialogue-system" />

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

## Learn the authored graph from the example

Start with the included encounter example, then duplicate the container and node assets into your project rather than editing the plugin's example. Compare its two speaker assets, ordinary nodes and two-choice branch in the Editor. In your copy, author one line that leads into two clearly distinguishable choices; give each choice its own next node or endpoint. Test both branches and then start the encounter again to check that local dialogue presentation resets as intended.

The shipped runtime interaction is authored in Blueprint assets. This guide deliberately does not promise node pin names, graph event order, multiplayer behavior, or a parser/import contract. Inspect the graph in your UE 5.7 Editor to verify wiring for the exact version you installed. Use local authored assets for the first test; editor importing is not a prerequisite for using the bundled content.

## Settings and dependencies

Enable **DialogueSystem** in the Plugin Browser and restart. The descriptor enables **Python Editor Script Plugin**. The C++ module registers no project settings or gameplay API, so configure dialogue by editing assets and component defaults rather than looking for a plugin settings panel. To see the bundled classes, enable **Show Plugin Content** in the Content Browser. Start with local assets; Python, a spreadsheet and cloud authorization are not part of the manual authoring or packaged runtime workflow.

## Blueprint classes and how they fit

### Runtime composition

- **`AC_DialogueManager`** is the bundled manager component. Inspect the example for its intended ownership and references, then mirror that wiring on your project's actor. Keep manager and trigger roles separate: the manager owns presentation/session flow, whereas your trigger decides when to submit a conversation.
- **`AC_DialogueTrigger`** is the bundled trigger component. Compare it with the example before replacing its source, and connect your own stable activation event such as interacting with an inspection terminal. Check that the trigger uses the right manager and container.
- **`BPI_DialogueComponent`** is the plugin's Blueprint interface. Use the existing example as the wiring contract; implement or use the interface only where your graph explicitly expects it. **`BFL_DialogueFunctions`** is the shipped Blueprint function library; search within that library in the Editor rather than assuming native function names.
- **`WBP_DialogueMain`** is the primary widget and **`WBP_Choice`** is the bundled choice widget. Reuse or duplicate them for your project, then regression-test that selecting either rendered choice drives the corresponding branch. Do not fork the node assets simply to change UI visuals.

### Authored conversation

- **`BP_DSContainer`** owns the **Starter Node** asset reference. Point it at the first authored node. **`BP_DSInterlocutor`** supplies **Name** and optional **Image**; create one asset per speaker and reference it from the related nodes rather than duplicating names across every line.
- **`BP_DSNode`** is the authored node base. Set **Interlocutor**, **Sentence**, and optional **Sentence Sound** when the derived node represents a spoken line. Use its concrete derivatives for normal branching rather than treating the base as a standalone complete conversation.
- **`BP_DSSingleNode`** has **Next Node** for a linear step. Assign the next authored node and verify the link lands on that node in your copy of the conversation. **`BP_DSChoiceNode`** owns a **Choices** collection. Each **`BP_DSChoice`** has **Choice Text** and its own **Next Node**. Keep the two separate targets visibly different in your first test.
- **`E_NodeType`** is the bundled authoring enum; **`S_DialogueManagerData`** and **`S_PercentRange`** are bundled Blueprint struct definitions. Follow their actual usages in the example before changing a field; a struct does not create a runtime object and needs no separate actor.
- **`SC_DSButtonsConcurrency`**, **`SC_DSLetterConcurrency`**, and **`SC_DSSentenceConcurrency`** are sound concurrency assets, not dialogue nodes. Inspect their actual settings and preserve the references when adjusting project audio, then separately test UI cues and line playback.

## Blueprint workflow example: restoration terminal

Make a container with a caretaker interlocutor and first line “The generator is offline.” Link it to a choice node. The two choice assets are “What do I need?” and “I'll come back.” Give them different destinations so an incorrect reference is obvious. Test each branch from a fresh conversation, repeat activation quickly, and verify mouse/gamepad focus and input return after closing. Run another test with no sentence sound to isolate presentation from voice playback. Verify the behavior for an unset next node in the bundled example before deliberately using that as your ending convention; the importer setting a link does not prove runtime handling of missing links.

The asset property names above are corroborated by the editor importer. Native source does not establish exact runtime Blueprint pin names, widget callback timing, networking or close semantics. Inspect the installed Blueprint graphs for those details before integrating them with project-specific state.

## Native C++ and optional Editor import

**`FDialogueSystemModule`** is the native module entry point. Its startup/shutdown do not initialize a gameplay service, and there is no native C++ dialogue class to call from this module. Bind your game's C++ to a project Blueprint/API boundary you own if you need typed activation or replicated effects. Keep player choices and reward effects authoritative where required; this plugin's content is not proof of multiplayer support.

**`EUW_DialogueDownloader`** is a bundled editor utility widget, separate from gameplay. The Python import helper takes a sheet link, selected dialogue sheet name, content destination, and the five asset classes (container, interlocutor, single node, choice node, choice). The tool creates interlocutor definitions, then creates dialogue node assets before linking references. Validate the sheet shape and assets on an empty test destination first: linking fails if the start or target assets cannot be found, and a partially populated folder is not proof all links succeeded. Inspect **Starter Node**, ordinary links and each choice target in the Editor after import, then run both branches. Keep external account configuration internal and do not package it with game assets.

## UML and architecture

<ArchitectureDiagram data={architectureDiagram} blueprint={blueprintNodes} diagramId="uml-dialogue-system" />
