---
title: Simple Tracer Handler
---

import ArchitectureDiagram from "@site/src/components/ArchitectureDiagram";
import DesignerTypes from "@site/src/components/DesignerTypes";
import GuideJumpLinks from "@site/src/components/GuideJumpLinks";
import architectureDiagram from "@site/src/data/uml/simple-tracer-handler.json";
import BlueprintNodeCatalog from "@site/src/components/BlueprintNodeCatalog";
import blueprintNodes from "@site/src/data/blueprints/simple-tracer-handler.json";

# Simple Tracer Handler

A Blueprint-driven Unreal combat trace tool. Despite the name, its bundled assets point to animation-driven collision queries and filtering, not merely a line-rendering effect. Use it for virtual game hits and author any cosmetic tracer separately.

<GuideJumpLinks designerTypes={architectureDiagram.designerTypes} />

<DesignerTypes data={architectureDiagram} blueprint={blueprintNodes} />

## Blueprint node reference

<BlueprintNodeCatalog data={blueprintNodes} architecture={architectureDiagram} guideSlug="simple-tracer-handler" />

## Set up an isolated virtual practice target

1. Enable the plugin and show Plugin Content. Open `AC_CombatTracerHandler` first. The asset contains socket-location lookups and a capsule trace for object types. Determine which mesh the graph reads and create two matching sockets on your test mesh.
2. In your test Blueprint, add the trace component and assign the available trace settings. Set the intended collision object types on the interactive dummy so the trace can find it. Keep non-test geometry apart initially.
3. Inspect `AnimNotify_TracerHandler`. The asset references trace start and end. Use its graph to decide where to place the notify/state in a test montage and verify both hooks. Do not rely on an animation that only starts the query and never ends it.
4. Add the attack wrapper only after bare trace detection works. Use one montage, one attack tag and one unmistakable dummy result until the configuration is validated.

## Blueprint classes and data

- **`AC_CombatTracerHandler`** is the core tracing component. Verified serialized names include **Hit Trace Start Socket**, **Hit Trace End Socket**, **Trace Radius**, **Trace Half Height**, **Trace Object Types**, **Filters**, **Start Trace**, **Stop Trace**, and start/end event names. Inspect which properties are editor-exposed in the current Blueprint before setting them. Compare detection with no filters and with one filter so a geometry failure cannot be confused with a filter rejection.
- **`AnimNotify_TracerHandler`** is the animation-side relay used to link tracing to a montage. Its asset references **Start Trace** and **End Trace**. Verify the notify finds the intended actor's trace component and explicitly test interruption/cancellation.
- **`BP_TraceFilterBase`** is the filter Blueprint asset. It includes a symbol named **Apply Filter**. Use a project-owned derived filter to implement a simple exclusion, after checking input/output types and how the handler combines several filter results. A filter is not a substitute for collision filtering or server checks.
- **`AC_AttackComponent`** wraps trace use in attack data and animation. Serialized names include **Attack Tag**, **Attack Data**, **Request Attack**, **On Attack Completed** and damage activity. Treat it as a different role from the lower-level trace component; do not attach competing attack handlers to the same test actor. The asset contains server/multicast-named symbols, but names alone cannot prove execution role, permission or deduplication.
- **`S_AttackData`** is the associated Blueprint struct. Its saved field names include montage, game damage and damage type. Inspect exact pin types before making rows or maps in your project.
- **`FSimpleTracerHandlerModule`** is a native registration shell; it does not expose a native gameplay API. There is no verified runtime Project Settings panel or known C++ default for the Blueprint fields. Read Class Defaults on the trace component in the Editor rather than using guessed socket strings or dimensions.

## C++ usage and verification

For a native project, own your gameplay/authority interface in C++, attach the provided components in a derived Blueprint, and pass their validated results back into that interface. Do not depend on Blueprint node names extracted from metadata as a native API. So far the asset classes, dependencies and serialized symbols are verified; exact graphs and runtime behavior require an Editor test.

In an illustrative virtual test room, play the same mock attack animation on three trials: one in range, one out of range, and one with a filter rejection. Log **begin**, **candidate**, **accepted candidate**, and **end** separately. If a candidate appears outside the active animation window, check notify cleanup. If a candidate appears but no gameplay effect occurs, check the attack wrapper and authority separately. In listen-server and remote-client PIE, verify that damage state changes only once and that presentation still occurs on the intended clients.

## UML and architecture

<ArchitectureDiagram data={architectureDiagram} blueprint={blueprintNodes} diagramId="uml-simple-tracer-handler" />
