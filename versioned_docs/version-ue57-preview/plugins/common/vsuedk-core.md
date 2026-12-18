---
title: VSUEDK Core
---

import ArchitectureDiagram from "@site/src/components/ArchitectureDiagram";
import DesignerTypes from "@site/src/components/DesignerTypes";
import GuideJumpLinks from "@site/src/components/GuideJumpLinks";
import architectureDiagram from "@site/src/data/uml/vsuedk-core.json";
import BlueprintNodeCatalog from "@site/src/components/BlueprintNodeCatalog";
import blueprintNodes from "@site/src/data/blueprints/vsuedk-core.json";

**VSUEDKCore** is the framework's shared Unreal runtime plugin and content module. It is not the same module as **VSDKCore**, which provides the native-library integration underneath it.

<GuideJumpLinks designerTypes={architectureDiagram.designerTypes} />

<DesignerTypes data={architectureDiagram} blueprint={blueprintNodes} />

## Blueprint node reference

<BlueprintNodeCatalog data={blueprintNodes} architecture={architectureDiagram} guideSlug="vsuedk-core" />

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


## Unreal integration classes and settings

**`FVSUEDKCoreModule`** is Unreal's runtime module entry. Startup and shutdown contain no gameplay setup. **`VSUEDKCore`** is also the name of its Unreal Build Tool rules class, and **`VSDKCore`** is a separate external-module rules class for native headers/library. These are build/lifecycle types, not Blueprint nodes or actor classes. The module supplies a Boost no-exceptions bridge; it is not an error-recovery API and should not be called by consumers.

There are no VSUEDKCore Developer Settings or startup CVar defaults exposed by this module. The plugin config contains compatibility redirects for old VUNDK script and asset package names and a legacy currency property. Don't create gameplay references to the retired names. If a migrated asset fails to load, verify version alignment and resolve/compile the asset in a copy of the project before resaving. The redirect declarations were inspected; a live migration was not run.

## Blueprint: locate the right starter assets

- **Camera fade:** Begin with `BFL_CameraFade`, `BML_CameraFade`, `AC_CameraFade` and `WBP_CameraFade`. Open the library/interface/component/widget as appropriate in the Content Browser to inspect their actual types and direct references. In a separate map, verify both showing and clearing the overlay before applying it to gameplay. Test from a fixed camera without another active overlay.
- **Currency display:** Open `WBP_CurrencyViewer` and inspect its designer, graph and dependencies before creating a project-owned copy. For a test widget, verify a visible counter change from test input and then inspect how your own inventory or currency system would drive it. The asset name does not promise a complete currency subsystem.
- **Footsteps:** Browse `AC_FootstepsManager` beside `BP_FootstepNotify`. Inspect the component first and the notify's expected context before adding either to a disposable actor/animation. Run the animation in an empty level with known audio output, and test that a single notify occurrence triggers the expected response; do not assume event order, pins or replication from the names.
- **Look-at:** Open `BFL_LookAt` and inspect its exported Blueprint functions. Use one fixed actor and one clearly offset target when testing it so you can see which axis moves, then check missing-target behavior in your own Blueprint.

These are binary assets. Their names are verified; the graphs, widget types, pins and editor behavior were not independently inspected. Native SDK classes below are not Blueprint-visible by themselves.

## C++: supported native library surface

Include supported headers from `vsdk/` in a native module and access the classes through the VSDK namespaces, not via a Blueprint binding. Prefer project wrappers if designers need Blueprint access.

- **`VSDK::Math::Range<T>`** stores an arithmetic value and bounds. Construct it with value, minimum and maximum, or use the default zero range and set the limits before writing a value. `SetValue` and arithmetic updates clamp to the current bounds. `SetRange` sorts the endpoints; setting one endpoint alone constrains it against the other. Read `GetValue`, `GetMin`, `GetMax` or assign the current value to a boundary with `SetToMin` or `SetToMax`. Avoid zero divisors when using the division operators. **`Arithmetic`** is the template constraint, not a runtime setting.
- **`VSDK::Math::IsAlmostEqual`** compares two floats with a configurable tolerance (default `0.0001`). Use a project scale-appropriate tolerance; this is a native function, not an Unreal Blueprint node.
- **`VSDK::Core::Events::Event<...>`** owns a typed signal. Connect a callable through the registration operator, keep the returned connection when you need explicit removal, and use `Invoke` with the declared parameter types. It provides callback dispatch, not an Unreal game-thread scheduler or replication layer.
- **`VSDK::Core::Events::EventListener<...>`** subscribes to an event. Derive and override `OnEvent`, then `Bind` the matching event. Binding replaces its existing subscription, and unbinding/destruction disconnects it. Extend lifetime carefully when callbacks point to an Unreal object. The included event declaration macro supplies typed event/listener wrappers; it does not register reflected Unreal events.
- **`VSDK::Gameplay::Attributes::AttributeValue`** holds an attribute name and value. Construct with name, default, starting value, minimum and maximum, and optionally pass a typed **`AttributeValueChangeEventListener`**. Read the name/value and use `SetValue`, `ModifyValue` or `ResetValue`, which return a float. Use **`AttributeValueChangeEvent`** / listener when native consumers need change callbacks. Do not equate this type with the replicated **Resource Attributes System** plugin's `UResourceAttribute`.
- **`VSDK::Gameplay::Attributes::AttributesContainer`** tracks shared pointers to native attributes. Supply a typed **`AttributesChangeEventListener`** if needed, add attributes with `AddAttribute` (Boolean), retrieve by name with `GetAttribute`, and remove by name with `RemoveAttribute` (returns a shared pointer). Check returned pointers before use. The **`AttributesChangeEvent`** / listener pair is for native consumers; verify game-thread dispatch and persistence in your own integrated system.

Illustrative native use of the header-only range:

```cpp
#include <vsdk/math/Range.hpp>

VSDK::Math::Range<float> Blend(0.25f, 0.0f, 1.0f);
Blend.SetValue(1.5f);
// Blend.GetValue() is now 1.0f.
```

The external build rules add the SDK headers and stage a delay-loaded native DLL for **Win64**. Header inspection does not establish a supported binary on Linux, macOS or a console. Upgrade headers, library and DLL as a matched set and confirm a packaged build launches without an Editor session. Boost and other bundled vendor/transitive headers are implementation dependencies, not VSUEDK gameplay classes or a supported Blueprint surface.

## UML and architecture

<ArchitectureDiagram data={architectureDiagram} blueprint={blueprintNodes} diagramId="uml-vsuedk-core" />
