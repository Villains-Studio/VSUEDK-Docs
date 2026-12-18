---
title: VSUEDK Core
---

**VSUEDKCore** is the framework's shared Unreal runtime plugin and content module. It is not the same module as **VSDKCore**, which provides the native-library integration underneath it.

## Set it up

1. Use the framework version that matches your Unreal project. Enable **VSUEDKCore** in the Plugins window if it is not already enabled by the framework configuration, then restart and rebuild.
2. If you want to browse bundled assets, open the Content Browser and enable **Show Plugin Content**. Browse **VSUEDKCore Content**. The plugin includes examples and helpers for camera fade, footsteps, looking at a target, and a currency display.
3. For a consumer C++ module that directly uses VSUEDKCore, add it to the module dependencies in `Build.cs`. Prefer a private dependency when it is only used in source files; use a public dependency when the module's public headers expose it.

## Example: Add a C++ consumer module

In a consumer module's constructor, an illustrative private dependency declaration is:

```csharp
PrivateDependencyModuleNames.Add("VSUEDKCore");
```

This makes the module a compile-time dependency; also ensure the project enables the owning plugin where required. For a Blueprint-only project, no `Build.cs` change is needed to browse assets.

To explore the camera helpers without altering framework content, open `BFL_CameraFade`, `AC_CameraFade` and `WBP_CameraFade` in the Content Browser. Inspect the library's exposed calls and the widget's expected setup, then exercise the helper in a test map using a project-owned Blueprint. Check both entering and exiting the fade before sharing the Blueprint with your team.

## Verify and troubleshoot

- If plugin assets are missing, confirm the plugin is enabled and **Show Plugin Content** is on. Verify that the asset is from the version you're documenting or shipping.
- If the editor builds but a packaged Win64 build cannot load the plugin, verify that the native `VSDK.dll` is staged with the packaged build. Launch a clean package, not just an Editor session.
- Do not infer platform support from an Editor build. Validate native-library availability and packaging for each target you plan to ship.

The runtime module does not register a framework-wide gameplay subsystem at startup. Enable the separate plugin for the feature you need instead of assuming VSUEDKCore enables all features. Its descriptor enables **Python Script Plugin**, but that is not a requirement to execute Python from your packaged gameplay code. Blueprint pins and the packaged smoke test above were not verified in the Editor for this review.
