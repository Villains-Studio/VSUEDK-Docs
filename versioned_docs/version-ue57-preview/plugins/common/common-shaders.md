---
title: Common Shaders
---

import ArchitectureDiagram from "@site/src/components/ArchitectureDiagram";
import DesignerTypes from "@site/src/components/DesignerTypes";
import GuideJumpLinks from "@site/src/components/GuideJumpLinks";
import architectureDiagram from "@site/src/data/uml/common-shaders.json";
import BlueprintNodeCatalog from "@site/src/components/BlueprintNodeCatalog";
import blueprintNodes from "@site/src/data/blueprints/common-shaders.json";

Common Shaders is a content-only plugin. Its descriptor exposes no native classes, modules, Blueprint function library, Developer Settings, or C++ functions. You use its assets through Unreal's normal material, post-process and Blueprint workflows.

<GuideJumpLinks designerTypes={architectureDiagram.designerTypes} />

<DesignerTypes data={architectureDiagram} blueprint={blueprintNodes} />

## Blueprint node reference

<BlueprintNodeCatalog data={blueprintNodes} architecture={architectureDiagram} guideSlug="common-shaders" />

## Set up the plugin

1. Enable **CommonShaders** in the project and restart the Editor if prompted.
2. In the Content Browser, turn on **Show Plugin Content** and open the **CommonShaders** mount.
3. Keep your material instances, test maps and project-specific changes in your game's content. Referencing an original asset is fine; duplicate it before editing its graph.

## Highlight a mesh

**`M_FresnelHighlight`**, **`M_FresnelHighlight_Black`** and **`M_OutlineHighlight`** are the three materials in the Highlight folder. Open each material first and check its domain, blend mode and instance parameters. For a test mesh, use a test material slot or a project-owned duplicate mesh so you can switch between the original and the highlight. Do not assume a material is a post-process blendable just because it has “Outline” in its name.

The folder also includes the Blueprint asset **`AC_Highlitgher`**, using that exact spelling in the Content Browser. Its graph and exposed pins were not inspected in Unreal. Before adding it to a production actor, open it in a disposable test Blueprint and inspect its declared variables, functions and components; check which actors and materials it expects and whether it can restore a mesh's previous appearance. Use a material-only test if you don't need the component.

## Use a post-process material

**`M_OutlineShader`** and **`M_PSXShader`** are in the PostProcess folder. For each one, confirm the material domain before using it. In a reference map with an isolated **Post Process Volume**, add one post-process-domain material at a time to **Post Process Materials**. For testing, set **Infinite Extent (Unbound)** and compare blend weights zero and one from a fixed camera. Remove Unbound if the effect is meant for a particular room.

**Illustrative test:** Put a lamp-lit prop beside a dark crate and frame both against a bright background. Compare the PSX effect at zero and full weight before changing instance parameters. Then disable it, add only the outline effect, and inspect where outlines appear. If the graph reads Custom Depth or Custom Stencil, enable the matching pass and flag only the appropriate meshes; do not assume the graph requires either input from its filename.

## Evaluate vertex snapping

**`MF_VertexSnapping`** is a material function and **`MPC_VertexSnapping`** is a material parameter collection. Open the function to verify its actual inputs/outputs before adding it to a project material. If the effect uses collection values, changing the collection at runtime affects materials that reference it in the world; use instance parameters instead when an effect must be controlled independently on one prop.

Start with **`M_VertexSnapping`** on a duplicate test mesh. Compare **`M_VertexSnappingTwoSided`** on a plane you can view from both sides. Inspect the material settings rather than taking the asset name as a verified graph contract. Move a fixed-path camera slowly past the reference mesh and check deformation, silhouette jitter and whether the effect remains acceptable at your target resolution.

## Blueprint versus C++

There are no plugin-specific C++ modules to add to `Build.cs` and no native Blueprint API to call. Use built-in Unreal material instance and component operations, and inspect the supplied Blueprint asset in your installed Editor before relying on its graph. This guide verifies the descriptor, asset inventory and the standard integration workflow, not binary graph parameters, visual output or packaged builds.

## Troubleshoot

- **Asset missing:** Confirm plugin enablement and **Show Plugin Content**.
- **No post-process effect:** Check material domain, a nonzero blend weight and whether the camera is inside a bounded volume. Disable competing volumes while testing.
- **No visible boundary:** Check the selected graph's depth or stencil inputs and the test mesh's render flags.
- **Editor works, package does not:** Reference your materials or instances from cooked content and verify using a packaged development build.

## UML and architecture

<ArchitectureDiagram data={architectureDiagram} blueprint={blueprintNodes} diagramId="uml-common-shaders" />
