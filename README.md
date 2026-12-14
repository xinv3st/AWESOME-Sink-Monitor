# Factory Deck Sink

**An AWESOME Sink extension for Factory Deck and Ficsit Remote Monitoring, by Andreas Udby Andersen (xinv3st).**

Where did the plastic go? If your factory makes 80 Plastic per minute and the Sink accepts 100, the missing 20 come from storage. This extension shows that drawdown in Production and gives your Stream Deck + a dedicated Sink folder.

The game mod counts each accepted item at the Sink, across the local world. Mixed belts, changed inputs and new Sinks work without belt monitors or manual assignments. The companion adds the measured rate to machine usage once. Production, Made / Used and the deficit summary share that adjustment. No recipes, saves, coupon rewards or FRM files are changed.

## Compatibility

This first release targets **Windows x64, Steam, single player or the local host**. Tested with Satisfactory 1.2.6 build 523335, SML 3.12.1, Ficsit Remote Monitoring 1.5.6, Factory Deck 1.9.1.0 and Stream Deck +. The Steam binary does not support Epic, dedicated servers or remote clients. The game component can also be used alone as a local JSON data source.

## Installation

1. Install SML and Ficsit Remote Monitoring using Satisfactory Mod Manager. Close the game. Download [the current release](https://github.com/xinv3st/FactoryDeckSink/releases/latest). Extract FactoryDeckSink-Steam.zip into the game's FactoryGame/Mods folder. Check that FactoryGame/Mods/FactoryDeckSink/FactoryDeckSink.uplugin exists. Use only one installation of this mod.
2. Install Factory Deck 1.9.1.0 in Stream Deck and connect it to FRM on localhost. Quit Stream Deck from the system tray. Extract FactoryDeckSink-Companion.zip and run Install.cmd. The installer uses the Node runtime included with Stream Deck. It checks the original plugin hash, keeps a backup and refuses unsupported builds. Factory Deck itself is not included.
3. Restart Stream Deck and open Sink.streamDeckProfile. This imports a separate profile. Copy the Sink folder to a free key in your Factory Deck profile. Existing Production keys automatically include the new consumption.
4. Load your world. If FRM is offline, run `/frm http start` in the in-game chat. Allow a minute for the rolling average to fill.

## Reading the keys

Points shows estimated points per minute from the actual accepted items multiplied by FRM's item values. Items counts units per minute. Tap Items to cycle through pages of five materials. Each item shows its rate and point contribution. Rare or modded items missing from FRM's price list cause an unknown point total. The game's graph uses different time boundaries. Production uses Factory Deck's own smoothing and only covers items present in its production feed.

When FRM reports a pause, the latest reading is held with a Pause label. A question mark during play means no valid current reading. Check that the mod is installed on the same PC and that FRM is running. On a paused cold start, the companion checks the first line of the local game log to reject data predating this game process.

The mod writes %LOCALAPPDATA%/FactoryGame/Saved/FactoryDeckSink.json roughly once per active second. Version 1 contains seconds and counts keyed by item class. Rate per minute equals count times 60 divided by seconds. No extra network service or account is required by the mod.

## Remove or update

Quit Stream Deck, run Restore.cmd from the same companion release, then remove the Sink folder or imported profile. Close the game and move FactoryDeckSink out of FactoryGame/Mods. Restore before updating Factory Deck. Updates can replace the integration. If the installer detects unexpected files it stops. Keep your own profile backup.

## Development

Copy FactoryDeckSink into Mods in a configured SML checkout. Build FactoryGameSteam Win64 Shipping with the FactoryDeckSink module using the matching Coffee Stain Unreal Engine. Run `python package.py PATH_TO_BUILT_WIN64_FOLDER OUTPUT_FOLDER`. FactoryDeckSink.zip uses the merged Windows upload layout. The Steam zip is for manual installation. Run `node Tests/test.mjs PATH_TO_ORIGINAL_FACTORY_DECK_PLUGIN_JS` to test the integration against an unmodified local copy. Please report issues with versions and steps at [GitHub Issues](https://github.com/xinv3st/FactoryDeckSink/issues). Do not post tokens or save files.

Independent community add-on. Thanks to the teams behind SML and [Ficsit Remote Monitoring](https://docs.ficsit.app/ficsitremotemonitoring/latest/index.html).
