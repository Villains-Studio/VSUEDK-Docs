---
title: Custom Settings System
---

import ArchitectureDiagram from "@site/src/components/ArchitectureDiagram";
import DesignerTypes from "@site/src/components/DesignerTypes";
import GuideJumpLinks from "@site/src/components/GuideJumpLinks";
import architectureDiagram from "@site/src/data/uml/custom-settings-system.json";
import BlueprintNodeCatalog from "@site/src/components/BlueprintNodeCatalog";
import blueprintNodes from "@site/src/data/blueprints/custom-settings-system.json";

Use Custom Settings System to store tagged numeric player preferences and apply them through reusable option objects. The settings menu is yours to build; the plugin supplies the storage and application layer.

<GuideJumpLinks designerTypes={architectureDiagram.designerTypes} />

<DesignerTypes data={architectureDiagram} blueprint={blueprintNodes} />

## Blueprint node reference

<BlueprintNodeCatalog data={blueprintNodes} architecture={architectureDiagram} guideSlug="custom-settings-system" />

## Set it up

1. Enable **Custom Settings System** and restart the editor if prompted.
2. Configure Unreal to create the plugin's user settings class. For example, in the project's `Config/DefaultEngine.ini`:

   ```ini
   [/Script/Engine.Engine]
   GameUserSettingsClassName=/Script/CustomSettingsSystem.CustomGameUserSettings
   ```

3. In **Project Settings → Villains Studio → Custom Game User Settings**, add an entry to **Custom Settings Map**. Use a registered Gameplay Tag as the key. Fill in the option's default, minimum, and maximum values.
4. If the option needs to change gameplay or presentation, create a Blueprint or C++ subclass of `UCustomOptionObject` and assign it to **Custom Option Class**. Use `OnCustomSettingsApplied(float)` to apply the selected value; `OnCustomOptionChanged(float)` is available for responding to edits.
5. In your menu, use `GetCustomUserSettings` to obtain the active settings object. On open, use `TryGetCustomOption` to set the corresponding widget. On edit, call `SetCustomOption`; invoke `ApplyAllSettings` from your Apply action. Decide separately whether that action should apply resolution changes.

## Example: Aim sensitivity

Register `Settings.Input.AimSensitivity`, set a default of `1.0` and a range such as `0.25`–`2.0`, then bind a slider to that same tag. Your option object can pass the applied value to your input setup. This example range is illustrative, not a built-in setting.

## Verify and troubleshoot

- Test on a standalone game instance. Change the slider, apply it, then reopen the menu and verify that the displayed value matches the setting. Restart and check that your desired persistence behavior works.
- If the getter returns no settings object, check the configured class and restart the process. A standard Unreal settings instance cannot be cast to the plugin's type.
- If reading an option fails, check the exact registered tag and the map entry. If the UI changes but gameplay does not, check the option class binding and verify the apply callback in a running world.
- Test partial settings updates separately from display mode changes. The plugin also exposes presets and display defaults, but a project must decide how its menu handles Apply, Cancel, and Reset.

## Apply order and preview

The world subsystem creates option objects at World Begin Play, initializes each successfully loaded class with that world, and applies the current values immediately. Keep world-dependent setup in the option object; the menu is not needed to apply previously stored settings. An entry without an assigned, loadable **Custom Option Class** can store a number but won't have option-object callbacks. Use **On Custom Option Changed** for a reversible preview and **On Custom Settings Applied** for the committed effect. Use the built-in reset functions according to intent: defaults and the values loaded from disk are not interchangeable. Try opening a new standalone map to check that the setting is reapplied without reopening the menu.


## Project Settings reference

- **Auto Detect Resolution** is on by default. When building defaults, it uses display metrics instead of **Default Resolution**, which is `1920 × 1080`. Verify on the display setup you ship against.
- **Default Frame Rate Limit** is `360`; **Default VSync** is on. These are inputs to the defaults/reset path, not overrides for every frame.
- **Custom Settings Map** begins empty. Each `FCustomOptionData` starts with default `0`, minimum `0`, maximum `1` and no option class. Choose a valid registered tag and a sensible range; the runtime clamps edits to the configured limits.
- **Use Presets** is on; **Default Preset** starts unset and **Preset Settings Map** empty. Use a configured preset tag, not a row number stored in a save. `FPresetOptionsData` defaults each quality to Medium. The switches for shading, texture, foliage, visual effects, anti-aliasing, view distance, global illumination, shadow, post-process and reflection are on. Audio is off until enabled. A preset's custom-option map begins empty.
- `EQualityType` selects which quality domain changes; `EQualityLevel` offers Low, Medium, High, Epic and Cinematic. Anti-aliasing **quality** is separate from the renderer's anti-aliasing **method**.

## How the classes fit together

- **`UCSSSettings`** is the project-wide definition object, registered in the Editor by **`FCustomSettingsSystemModule`**. Configure it through Project Settings; don't create one per widget. The plugin configuration includes redirects for old class, property and function names; new code should use current names.
- **`UCustomGameUserSettings`** is the engine-owned instance. Don't instantiate it in a menu or subclass it in Blueprint. Get it using **`UCustomSettingsUtility`**. Its getter has no input and can return null if the configured class is wrong or Unreal has not initialized it.
- **`UCustomSettingsSubsystem`** is a world subsystem. It creates option objects for configured classes at world start, initializes them and applies the current values. Let Unreal own it; a HUD does not create it or dispatch the handlers itself.
- **`UCustomOptionObject`** is the abstract extension point. Create a Blueprint child and assign its class in a custom option's map entry. **On Init** runs before the initial apply in a running world. Use **On Custom Option Changed** for reversible preview and **On Custom Settings Applied** to apply the actual effect. In C++ `Init` and world access support the object lifecycle; the extension events themselves are Blueprint events.

## Blueprint: build a settings panel

1. On open, get the custom settings object. Call **Try Get Custom Option** with the tag and only consume the float output on true. Use **Get Custom Option Min Value** and **Max Value** for a known tag; they use float outputs rather than a Boolean success result.
2. On input change, **Set Custom Option** takes a tag and float. Unknown tags are ignored and known values are clamped. An edit to a preset-controlled option can clear the active preset. For a slider, refresh the UI from the actual stored value after editing rather than trusting the unbounded input.
3. For presets, use **Try Get Preset** to obtain the preset data and index, then **Set Settings With Preset** using its tag. **Set Settings With Preset By Index** silently ignores out-of-range indices. **Try Get Current Preset Tag** provides active tag/index; **Is Using Preset** checks selection, and **Disable Preset** clears it. Use tags as durable identifiers.
4. Bind **On Custom Settings UI Needs Update** to refresh the panel after apply/reset/preset changes. The per-option, graphics-quality and preset change delegates supply the corresponding tag/type/value outputs; use them if you need targeted refreshes.
5. Apply using **Apply All Settings** with two Boolean inputs for command-line override checks and the explicit resolution application path. For a game menu, use a display confirmation flow rather than treating this method as a graphics rollback system.
6. For reset, **Set All To Defaults** resets video and custom options; **Set All Custom Options To Defaults** only resets custom values; **Set Custom Options To Defaults** accepts a tag array. **Reset To File Settings** reloads stored values. The inherited Unreal reset-to-current path is not a replacement for undoing arbitrary widget edits.
7. For quality dropdowns, call **Set Quality Level** with a type, quality level and optional notification flag (on by default); read back with **Get Quality Level**. For method selection, **Set AA Method** takes the renderer's integer method, **Get AA Method** reads the live method, and **Set AA Method To Default** uses **Get Default AA Method**, which reads the renderer config with a fallback of zero when not configured. Do not mix these values with the quality-level enum.

## Blueprint and C++: settings-backed input modifiers

Add these modifiers to the relevant Enhanced Input mapping or action, then test in a running game. Raw input initializes the common **`UInputModifierSettingsBase`** behavior; the base is a lifecycle helper, not a modifier you need to call directly.

- **`UInputModifierSettingsScalar`** reads X/Y/Z option tags for axes you enable. All axes start disabled and default multiplier components are one. Enable only the axes your input action uses, then bind those tags to separately defined scalar preferences.
- **`UInputModifierSettingsDeadZone`** reads **Dead Zone Tag**, with a default threshold of `0.2`. It zeroes an analog input below the threshold; it does not remap the remainder of the range. Test near the threshold with the right input action type.
- **`UInputModifiersSettingsNegate`** reads the enabled X/Y/Z axis tags, starts with inversion off, and inverts an enabled axis when its option value is greater than zero. Use a zero/one preference for an inversion checkbox. Verify changes after Apply and on a fresh game session, not only in a live widget preview.

Native callers use the same settings operations and can include `Utility/CustomSettingsUtility.h` from a module depending on `CustomSettingsSystem`. This illustrative snippet edits a registered setting without requesting the explicit resolution-application step:

```cpp
if (UCustomGameUserSettings* Settings = UCustomSettingsUtility::GetCustomUserSettings())
{
    Settings->SetCustomOption(AimSensitivityTag, 1.25f);
    Settings->ApplyAllSettings(false, false);
}
```

**Restart test:** The first `LoadSettings` on an instance calls the defaults/apply path after Unreal loads its settings. Thus an Apply test in a single session is not proof that a non-default preference survives cold start. Save a distinct value, fully exit, reopen and inspect it before introducing a settings migration or shipping menu. If it returns to the defaults, inspect the first-load path rather than retrying the slider binding. These startup details were checked in source, not run in Unreal.

## UML and architecture

<ArchitectureDiagram data={architectureDiagram} blueprint={blueprintNodes} diagramId="uml-custom-settings-system" />
