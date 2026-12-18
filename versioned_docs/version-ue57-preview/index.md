---
title: Getting started
slug: /
sidebar_position: 1
---

# Getting started

VSUEDK is Villains Studio's modular Unreal Engine framework. Use the plugin directory to choose the parts needed by your project; you do not have to turn on every plugin.

This is a public documentation preview for the **Unreal Engine 5.7 baseline**, not a download or a public source release. You need authorized access to a compatible copy of the framework to use it.

1. Open a project that already has the framework available under its plugin search paths.
2. In **Edit → Plugins**, enable the plugin you need and the dependencies declared for that plugin. Restart the editor if prompted.
3. For C++ modules, declare the module dependency in your project's `Build.cs` when you include its public headers.
4. Start with a clean test map and the smallest working configuration before integrating it into a production level.

- [Plugin directory](./plugins/index.md)
- [Practical guides](./guides/index.md)
- [Documentation versions](./versions.md)
