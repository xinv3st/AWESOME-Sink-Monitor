# AWESOME Sink Monitor

## Unofficial add-on for Ficsit Remote Monitoring

**Requires [Ficsit Remote Monitoring (FRM)](https://ficsit.app/mod/FicsitRemoteMonitoring) for production monitoring. Install [AWESOME Sink Monitor](https://ficsit.app/mod/2hmXxqHbZxhHF3) in Satisfactory Mod Manager. Starting with 1.1.0, the manager automatically installs FRM if needed.**

FRM tells you how much your factory produces and how much your machines use. This add-on tracks the missing part of the balance — what your AWESOME Sinks consume. If you produce 80 Plastic per minute and send 100 to the Sink, your storage loses 20 per minute.

**You need a dashboard that reads both sources.** The add-on provides raw Sink counts. It does not update FRM’s built-in figures or install a dashboard. The Stream Deck examples use the author's private Factory Deck 1.9.1.0 plugin, which is not included in the companion download.

Every AWESOME Sink in the world contributes to the same count. Mix items on a belt, change a splitter or build another Sink. There is nothing to assign or recalibrate.

[Download the latest release](https://github.com/xinv3st/AWESOME-Sink-Monitor/releases/latest) · [Installation](#installation) · [Report an issue](https://github.com/xinv3st/AWESOME-Sink-Monitor/issues)

## Factory Deck preview · Same factory, two different readings

[![Two Stream Deck Plus examples with identical production. Plastic changes from plus 80 to minus 20, Rubber from plus 80 to plus 60.](docs/comparison.png)](docs/comparison.png)

[Without the mod](docs/without.png) · [With the mod](docs/with.png)

Both factories make 80 Plastic and 80 Rubber per minute. Machines consume neither material. The Sink accepts 100 Plastic and 20 Rubber.

| Production key | Without Sink usage | With Sink usage | What happens in storage |
| --- | ---: | ---: | --- |
| Plastic | +80/min | **−20/min** | Loses 1,200 units per hour |
| Rubber | +80/min | **+60/min** | Gains 3,600 units per hour while space remains |

The red Plastic key explains why a container can empty even while the original Production screen shows a surplus. All other production keys stay the same. These are illustrative layouts using the original and extended Factory Deck key renderers.

## Inside the Sink folder

![Plastic production stays at 80 per minute while the Sink draws up to 100 and net production falls to minus 20](docs/monitor.gif)

*Selected Stream Deck keys rendered by Factory Deck with example data. No machine consumption in this example. At 100 Plastic and 20 Rubber per minute, the Sink earns about 8,700 points per minute. The extra 20 Plastic comes from storage.*

## How it works

The game mod counts accepted items across all Sinks and writes a local JSON file. The optional Stream Deck companion combines those counts with Ficsit Remote Monitoring (FRM) in Factory Deck. It leaves FRM, recipes, rewards and save files unchanged.

**Net production = produced − machine consumption − items sunk.** The companion counts Sink usage once in Used, net production and the deficit summary.

## Dependencies

| Component | Role |
| --- | --- |
| [Ficsit Remote Monitoring (FRM)](https://ficsit.app/mod/FicsitRemoteMonitoring) | Required for the production and machine usage data in this guide |
| [AWESOME Sink Monitor](https://ficsit.app/mod/2hmXxqHbZxhHF3) | Add-on that supplies consumption by item across all Sinks |
| Monitoring dashboard | Must read both FRM and the add-on's local JSON file |
| Stream Deck example only | Private Factory Deck 1.9.1.0, the companion, FRM on localhost and a Stream Deck + |

Tested on Satisfactory 1.2.6 (build 523335) with SML 3.12.1 and FRM 1.5.6. For single player or a local host. Epic, remote clients and dedicated servers are unsupported. An independent add-on by **Andreas Udby Andersen (xinv3st)**.

## Installation

1. Close the game. In Satisfactory Mod Manager, choose your Windows Steam profile and install or update [AWESOME Sink Monitor](https://ficsit.app/mod/2hmXxqHbZxhHF3) to **1.1.0 or later**.
2. The manager resolves both required mods automatically. It can reuse compatible installations of [FRM](https://ficsit.app/mod/FicsitRemoteMonitoring) (1.5.6 or newer within 1.x) and SML (3.12.1 or newer within 3.x). If you install the Steam ZIP manually, install both dependencies yourself first. Avoid duplicate manual and managed copies.
3. Load your world. If FRM is offline, run `/frm http start` in the in-game chat.
4. Configure your monitoring tool to combine FRM's production data with `%LOCALAPPDATA%/FactoryGame/Saved/FactoryDeckSink.json`. Divide each item count by the measured seconds and multiply by 60 for items per minute.

### Optional integration for existing Factory Deck users only

1. Confirm FRM is running on the same PC.
2. Connect your existing Factory Deck 1.9.1.0 installation to FRM on localhost. If upgrading from 1.0.0–1.0.2, run Restore.cmd from your previous companion with Stream Deck closed first. Quit Stream Deck from the system tray, extract **AWESOME-Sink-Monitor-Companion.zip** and run Install.cmd. It checks the original plugin hash and saves a backup. Factory Deck itself is not included.
3. Restart Stream Deck and open Sink.streamDeckProfile. Copy the Sink folder from the imported profile to a free key in your own Factory Deck profile. Existing Production keys automatically include the new consumption.
4. Load your world. If FRM is offline, run `/frm http start` in the in-game chat. Allow a minute for the rolling average to fill.

## Reading the keys

Points shows estimated points per minute from the actual accepted items multiplied by FRM's item values. Items counts units per minute. Tap Items to cycle through pages of five materials. Each item shows its rate and point contribution. Rare or modded items missing from FRM's price list cause an unknown point total. The game's graph uses different time boundaries. Production uses Factory Deck's own smoothing and only covers items present in its production feed.

When FRM reports a pause, the latest reading is held with a Pause label. A question mark during play means no valid current reading. Check that the mod is installed on the same PC and that FRM is running. On a paused cold start, the companion checks the first line of the local game log to reject data predating this game process.

The mod writes %LOCALAPPDATA%/FactoryGame/Saved/FactoryDeckSink.json roughly once per active second. Version 1 contains seconds and counts keyed by item class. Rate per minute equals count times 60 divided by seconds. No extra network service or account is required by the mod.

## Remove or update

Quit Stream Deck, run Restore.cmd from the same companion release, then remove the Sink folder or imported profile. Close the game and move FactoryDeckSink out of FactoryGame/Mods. Restore before updating Factory Deck. Updates can replace the integration. If the installer detects unexpected files it stops. Keep your own profile backup.

## Development

Copy FactoryDeckSink into Mods in a configured SML checkout. Build FactoryGameSteam Win64 Shipping with the FactoryDeckSink module using the matching Coffee Stain Unreal Engine. Run `python package.py PATH_TO_BUILT_WIN64_FOLDER OUTPUT_FOLDER`. FactoryDeckSink.zip uses the merged Windows upload layout. The Steam zip is for manual installation. Run `node Tests/test.mjs PATH_TO_ORIGINAL_FACTORY_DECK_PLUGIN_JS` to test the integration against an unmodified local copy. Please report issues with versions and steps at [GitHub Issues](https://github.com/xinv3st/AWESOME-Sink-Monitor/issues). Do not post tokens or save files.

Independent community add-on. Thanks to the teams behind SML and [Ficsit Remote Monitoring](https://docs.ficsit.app/ficsitremotemonitoring/latest/index.html).
