module.exports = {
  "guide": [
    "index",
    {
      "type": "category",
      "label": "Plugins",
      "link": {
        "type": "doc",
        "id": "plugins/index"
      },
      "collapsed": false,
      "items": [
        {
          "type": "category",
          "label": "Common",
          "link": {"type": "doc", "id": "plugins/categories/common"},
          "items": [
            "plugins/common/common-shaders",
            "plugins/common/custom-settings-system",
            "plugins/common/object-pool",
            "plugins/common/resource-attributes-system",
            "plugins/common/save-system",
            "plugins/common/simple-flashlight",
            "plugins/common/state-machine-system"
          ],
          "collapsed": true,
          "collapsible": true
        },
        {
          "type": "category",
          "label": "Gameplay",
          "link": {"type": "doc", "id": "plugins/categories/gameplay"},
          "items": [
            {
              "type": "category",
              "label": "AI",
              "items": [
                "plugins/gameplay-a/simple-flying-system",
                "plugins/gameplay-a/simple-perception-system",
                "plugins/gameplay-a/vgoap"
              ],
              "collapsed": true,
              "collapsible": true
            },
            {
              "type": "category",
              "label": "Character",
              "items": [
                "plugins/gameplay-a/aim-assist-system",
                "plugins/gameplay-a/custom-movement-system",
                "plugins/gameplay-a/dynamic-camera-system",
                "plugins/gameplay-a/grappling-hook-system"
              ],
              "collapsed": true,
              "collapsible": true
            },
            {
              "type": "category",
              "label": "Combat",
              "items": [
                "plugins/gameplay-a/combat-allocation-system",
                "plugins/gameplay-a/combat-event-system",
                "plugins/gameplay-a/hit-detection-system",
                "plugins/gameplay-a/simple-tracer-handler",
                "plugins/gameplay-a/weapon-system"
              ],
              "collapsed": true,
              "collapsible": true
            },
            {
              "type": "category",
              "label": "Input",
              "items": [
                "plugins/gameplay-a/input-binding-system",
                "plugins/gameplay-a/inputs-glyphs-system",
                "plugins/gameplay-a/inputs-handler-system"
              ],
              "collapsed": true,
              "collapsible": true
            },
            {
              "type": "category",
              "label": "Progression",
              "items": [
                "plugins/gameplay-b/battle-pass-system",
                "plugins/gameplay-b/dialogue-system",
                "plugins/gameplay-b/inventory-system",
                "plugins/gameplay-b/quest-system",
                "plugins/gameplay-b/rpg-system"
              ],
              "collapsed": true,
              "collapsible": true
            },
            {
              "type": "category",
              "label": "World",
              "items": [
                "plugins/gameplay-b/encounter-system",
                "plugins/gameplay-b/environmental-scanner-system",
                "plugins/gameplay-b/events-dispatcher-system",
                "plugins/gameplay-b/gameplay-door-system",
                "plugins/gameplay-b/interaction-system",
                "plugins/gameplay-b/quick-time-event-system",
                "plugins/gameplay-b/sequences-manager-system",
                "plugins/gameplay-b/smart-respawn-system",
                "plugins/gameplay-b/squad-system",
                "plugins/gameplay-b/world-trigger-system"
              ],
              "collapsed": true,
              "collapsible": true
            }
          ],
          "collapsed": true,
          "collapsible": true
        },
        {
          "type": "category",
          "label": "Integrations",
          "link": {"type": "doc", "id": "plugins/categories/integrations"},
          "items": [
            "plugins/integrations/gameplay-llm-suite",
            "plugins/integrations/inventory-save-bridge",
            "plugins/integrations/quest-save-bridge",
            "plugins/integrations/rpg-save-bridge"
          ],
          "collapsed": true,
          "collapsible": true
        },
        {
          "type": "category",
          "label": "Online",
          "link": {"type": "doc", "id": "plugins/categories/online"},
          "items": [
            "plugins/integrations/multiplayer-sessions",
            "plugins/integrations/multiplayer-voice-chat",
            "plugins/integrations/steam-achievements-system"
          ],
          "collapsed": true,
          "collapsible": true
        },
        {
          "type": "category",
          "label": "Presentation",
          "link": {"type": "doc", "id": "plugins/categories/presentation"},
          "items": [
            {
              "type": "category",
              "label": "Audio",
              "items": [
                "plugins/presentation/audio-environment-system"
              ],
              "collapsed": true,
              "collapsible": true
            },
            {
              "type": "category",
              "label": "Effects",
              "items": [
                "plugins/presentation/dismemberer-system",
                "plugins/presentation/dynamic-cutout-system",
                "plugins/presentation/game-effects-cue-system"
              ],
              "collapsed": true,
              "collapsible": true
            },
            {
              "type": "category",
              "label": "UI",
              "items": [
                "plugins/presentation/better-drag-system",
                "plugins/presentation/better-ui",
                "plugins/presentation/compass-system",
                "plugins/presentation/crosshair-system",
                "plugins/presentation/cursor-handler-system",
                "plugins/presentation/loading-screen-system",
                "plugins/presentation/pop-up-system"
              ],
              "collapsed": true,
              "collapsible": true
            }
          ],
          "collapsed": true,
          "collapsible": true
        },
        {
          "type": "category",
          "label": "ThirdParty",
          "link": {"type": "doc", "id": "plugins/categories/thirdparty"},
          "items": [
            "plugins/integrations/vivox-core"
          ],
          "collapsed": true,
          "collapsible": true
        },
        "plugins/common/vsuedk-core"
      ]
    },
    "versions"
  ]
};
