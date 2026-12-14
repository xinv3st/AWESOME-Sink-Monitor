# AWESOME Sink Monitor

**An unofficial add-on for [Ficsit Remote Monitoring (FRM)](https://ficsit.app/mod/FicsitRemoteMonitoring) workflows in Satisfactory.**

AWESOME Sink Monitor was built to improve factory monitoring by making Sink consumption visible alongside FRM production data. FRM reports factory production and machine usage. AWESOME Sink Monitor adds a separate count of what your Sinks consume. If you produce 80 Plastic per minute and send 100 to the Sink, your storage loses 20 per minute.

**What you can use today** — The public game mod writes local item counts to `%LOCALAPPDATA%/FactoryGame/Saved/FactoryDeckSink.json`. It works with SML alone. It does not add an FRM endpoint or change FRM’s own production figures.

**Stream Deck preview** — The screens below show the author’s private Factory Deck plugin combining both data sources. Factory Deck is not included or publicly distributed here. The companion download only works if you already have Factory Deck 1.9.1.0.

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

| What you want | What you need |
| --- | --- |
| Local item counts | Satisfactory on Windows x64 via Steam, Satisfactory Mod Loader (SML) 3.12.1 or compatible 3.x, and AWESOME Sink Monitor |
| Points, item breakdown and adjusted Production keys | The above plus FRM on localhost, Factory Deck 1.9.1.0, the companion and a Stream Deck + for the supplied profile |

Tested on Satisfactory 1.2.6 (build 523335) with SML 3.12.1 and FRM 1.5.6. For single player or a local host. Epic, remote clients and dedicated servers are unsupported. An independent add-on by **Andreas Udby Andersen (xinv3st)**.

## Installation

1. Close the game. Install SML with Satisfactory Mod Manager. For manual installation, extract **AWESOME-Sink-Monitor-Steam.zip** into the game's FactoryGame/Mods folder. If you already installed the mod through the manager, skip manual extraction. The internal folder and module stay named **FactoryDeckSink** for compatibility. Use one copy only.
2. Load your world. Read the local JSON file listed above. Divide each item count by the measured seconds and multiply by 60 for items per minute.

### Optional integration for existing Factory Deck users only

1. Install [FRM](https://ficsit.app/mod/FicsitRemoteMonitoring) with the mod manager while the game is closed.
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
