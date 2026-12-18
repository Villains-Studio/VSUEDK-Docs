---
title: Compass System
---

import ArchitectureDiagram from "@site/src/components/ArchitectureDiagram";
import DesignerTypes from "@site/src/components/DesignerTypes";
import GuideJumpLinks from "@site/src/components/GuideJumpLinks";
import architectureDiagram from "@site/src/data/uml/compass-system.json";
import BlueprintNodeCatalog from "@site/src/components/BlueprintNodeCatalog";
import blueprintNodes from "@site/src/data/blueprints/compass-system.json";

Display direction and world targets on a player's HUD. Use a Compass Component to manage targets and a Compass Widget to present them.

<GuideJumpLinks designerTypes={architectureDiagram.designerTypes} />

<DesignerTypes data={architectureDiagram} blueprint={blueprintNodes} />

## Blueprint node reference

<BlueprintNodeCatalog data={blueprintNodes} architecture={architectureDiagram} guideSlug="compass-system" />

## Configure a HUD compass

1. Enable the plugin. Create a Widget Blueprint based on Compass Widget with a Canvas Panel as the root, so the widget can position target marks.
2. Add a Compass Component to the player setup and initialize it with the compass widget once that widget is available. The shipped component takes its controller from the first player in the world. Start with one local view.
3. Add a Compass Target Component to a world actor. Assign the Target Icon and choose whether its icon should hide when outside the displayed view.
4. Add the target to the initialized compass explicitly with **Add Target**, or enable the target's auto-add option when that suits your initialization flow. Use **Remove Target** when the marker should no longer appear.
5. Adjust target icon size or vertical offset in the widget. Use **Update Cardinal Orientation** in a Widget Blueprint to drive your heading presentation if needed.

## Example: extraction beacon

Mark an extraction beacon using a distinct icon. Stand still and rotate through a full turn, then approach and pass the beacon. Try the out-of-sight setting both ways so you can choose between hiding off-screen markers and retaining guidance.

## Verify and troubleshoot

If markers are absent, check the Canvas Panel root, icon asset and order of initialization/target registration. Confirm that your north convention matches the widget; the cardinal offset lets you align it with the level. The out-of-sight setting is about the displayed compass span, not a visibility trace through walls.

## Runtime behavior and player ownership

Call **Init** when both the compass widget and the first Player Controller exist. The implementation uses that controller's camera for heading and flattens target direction onto the horizontal plane. A marker indicates bearing, not distance, elevation or line of sight. Cardinal directions can use individual icon entries and be rotated as a group via Cardinal Point Offset Degrees. Compare a marker to a known map heading before tuning appearance.

Target auto-add is a one-shot, short delayed attempt from Begin Play. It is not a retry loop that waits for the HUD. Prefer explicit registration if the HUD is created after a transition or replaced on possession. Pair that registration with removal when an actor becomes irrelevant or is destroyed; when testing dynamic markers, verify the icon is gone as well as the actor.

### Blueprint flow for a locally visible objective

After the HUD creates its Compass Widget, call **Init** and then **Add Target** for the extraction marker. Turn the camera 90° without moving, then change elevation and pass behind the marker to verify the intended UI behavior. In a network game, replicate or otherwise supply the mission objective through your own game logic and register it only for clients allowed to see it. Neither the marker nor its visibility is replicated by this UI. The built-in first-controller lookup means multiple independently controlled views need additional integration.

## Widget content

The plugin includes a compass Widget Blueprint. Start from it only if its layout fits your HUD, or make your own Canvas Panel-based widget. When adapting the bundled Blueprint, inspect its art, alignment and angular presentation in the UMG Designer; its graph is not part of this source-only example.

## Class reference: which to place, add, or call

- **UCompassComponent — controller for the local compass widget.** Add to a local HUD-owning actor. Create the widget first, retrieve the first player context, and call **Init(Compass Widget)** before any Add Target call. Add/Remove are not a deferred queue and expect an initialized widget. The component manages the cardinal icons, updates each target from the camera every tick and asks the widget to render the resulting position. It is not a map, collision, or distance-query component.
- **UCompassWidget — UMG rendering surface.** Create a Widget Blueprint subclass with a root Canvas Panel. The widget creates and removes named image children as the component registers targets. Set **Default Target Icons Size** (64 by 64) and **Target Icons Vertical Offset** (0) here. Use **Update Target Icon Position(Name, Normalized Position, Hide At Edge)** only when driving an existing marker; an unknown name is ignored. Implement **Update Cardinal Orientation** to rotate any authored directional background or decoration if the chosen UI design uses it.
- **UCompassTargetComponent — marker attached to a world actor.** Add to an objective or other existing actor, select an icon resource and register it with the compass. The native position reader uses the owner actor's location, not the position of a child scene component. If a beacon needs a different offset or local pivot, put the target on a separate marker actor at that location. Its native Get Location, Get Target Icon, Should Hide Icon If Out Of Sight and Get Target Name readers are not substitute Blueprint setters.
- **ACompassTargetActor — ready-to-place marker.** Instead of adding a target component on your existing objective, place or subclass this actor; it constructs a Compass Target Component for you. Set the icon and registration policy on that embedded component, position the actor, and register it after HUD setup. Use this form for scene/business logic that already knows a world marker position but need not modify the real objective actor.
- **UCompassUtility — statically routed convenience library.** Its Add/Remove forward to the most recently initialized compass component; they return false when it has not been installed. **Update Cardianl Orientation** (native spelling as shipped) forwards an orientation to the same compass. Prefer holding the specific compass component when managing HUD lifetimes. Do not initialize a second compass unless you understand which context the global utility will target.
- **UCompassTarget / ICompassTarget — optional abstract interface.** It declares **Get Compass Target Location**, **Get Icon** and **Hide Icon If Out Of Sight**. The baseline runtime Add Target path accepts a **Compass Target Component** and does not discover or query arbitrary interface-only actors. Implement it only for project code that deliberately consumes it; for the plugin workflow use the component above.
- **FCompassSystemModule** loads the Unreal module. It is not a widget, listener, or marker class. Native integrations add CompassSystem to their module dependencies.
- **FCardinalPoint / ECardinalPoint** represent a direction and icon. The struct defaults to None and no icon. The component builds the entries from its assigned assets; configure those asset slots rather than manually constructing internal rows in Blueprint.

## Settings and expected geometry

There is no system-wide Project Settings panel. On the **Compass Component**, assign any of the eight cardinal icon slots as needed; a missing icon does not create an image for that direction. **Cardinal Point Offset Degrees** starts at 0, and **Orient Compass Widget** defaults off. The orientation event uses normalized turns (controller yaw divided by 360), not degrees. For example, 90° maps to 0.25 turns. If translating back to degrees in a Blueprint graphic, multiply by 360. Direction markers use the camera's horizontal direction while this optional event uses control rotation: test the difference in a free-look camera.

On the **target component**, Target Icon starts unassigned and both **Hide Icon If Out Of Sight** and **Auto Add To Compass** default off. Targets in front move across the compass over about ±90° from center. A target behind the camera clamps to an edge; the hide flag hides it at that edge. It does not use a physical occlusion trace or the camera component's arbitrary FOV setting.

## Blueprint and C++ call sequences

1. **Create Widget → Add To Viewport → Init** with a valid Compass Widget. Keep the created widget available before registering targets.
2. **Add Target(Target Component)** returns true only for a newly tracked target and false for null/duplicate input. A successful registration is not proof of a visible image: an icon can be unassigned or the widget can lack its Canvas root.
3. **Remove Target(Target Component)** returns true only if it removed a tracked target. Run this explicitly before destroying a temporary marker or replacing the compass HUD. Late removal should not rely on a dropped reference to recreate the old target name.
4. In C++, include the component and marker headers and use these same instance calls. The widget's explicit Add/Remove mark rendering only and do not update a controller's set of tracked components. Use the component for normal gameplay; use the widget-only calls only for a deliberate display-only layer.

**Verification:** position one objective directly ahead, another 90° to the side and a third behind. Rotate slowly and compare marker placement with the geometry above. Toggle the hide flag, remove one objective, rebuild the HUD and explicitly register intended survivors. In a split-screen or concurrent PIE case, validate player ownership separately before relying on the static utility or existing first-controller behavior.

## UML and architecture

<ArchitectureDiagram data={architectureDiagram} blueprint={blueprintNodes} diagramId="uml-compass-system" />
