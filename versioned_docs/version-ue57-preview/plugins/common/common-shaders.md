---
title: Common Shaders
---

# Common Shaders

Common Shaders is a content-only plugin. It supplies materials and material functions; there is no C++ module to add to your project's Build.cs.

## Set up

1. Enable **CommonShaders** in the project and restart the editor if prompted.
2. In the Content Browser settings, enable **Show Plugin Content**. Open the **CommonShaders** mount.
3. Pick one effect and evaluate it in a test map before combining it with your project's existing materials or post-process stack.

| Area | Assets to start with |
| --- | --- |
| Mesh highlights | `M_FresnelHighlight`, `M_FresnelHighlight_Black`, `M_OutlineHighlight` |
| Post processing | `M_OutlineShader`, `M_PSXShader` |
| Vertex snapping | `MF_VertexSnapping`, `MPC_VertexSnapping`, `M_VertexSnapping`, `M_VertexSnappingTwoSided` |

## Example: compare a stylized post-process effect

Create a small scene with a bright prop, a dark prop, and a silhouette against the sky. In a **Post Process Volume**, add a post-process-domain material instance derived from the supplied PSX material to **Post Process Materials**. For one test map, set the volume to **Infinite Extent (Unbound)**. Compare the same camera framing with blend weight zero and one before tuning individual material parameters. Switch off Unbound when the effect is meant for a particular room.

Keep project-specific material instances in your game's content so the plugin assets remain reusable. For a mesh-only effect, use an appropriate material on an isolated mesh instead of assuming every shader is a post-process blendable.

## Verify and troubleshoot

- If the material is missing in the picker, confirm the plugin is enabled and plugin content is visible.
- If the volume has no effect, check whether the active camera is inside a bounded volume, the blend weight is nonzero, and the material is valid for the post-process domain.
- If an outline depends on custom-depth data, inspect the material graph and enable the required Custom Depth/Stencil pass for the test mesh. Do not turn on the pass globally without checking whether the selected graph needs it.
- Verify with a packaged development build. Materials visible in the editor still need to be referenced by content that is cooked for your target.

## Keep a reference scene

Use one test mesh, one fixed camera and one test map to compare the original look against each effect. Try the outline and PSX post-process materials independently before combining them. Inspect instance parameters and the asset's graph in your installed Editor version rather than assuming an asset name implies a fixed parameter contract. This is a content-only plugin: no native module exposes a shader API, and the exact binary asset graph or editor pins were not verified in this source review.
