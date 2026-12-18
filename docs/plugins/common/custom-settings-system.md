---
title: Custom Settings System
---

Use Custom Settings System to store tagged numeric player preferences and apply them through reusable option objects. The settings menu is yours to build; the plugin supplies the storage and application layer.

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
