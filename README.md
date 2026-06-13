# Bodymovin for Telegram Stickers — After Effects extension for exporting Telegram animated stickers 

Bodymovin-TG is designed to help you export your animations in the **.TGS** format supported by the Telegram Animated Stickers platform.

### Installing
 
1. Close After Effects if it's open
2. Install [the ZXP Installer][zxp_installer] 
3. Download the latest version of [bodymovin-tg][bodymovin_tg] (*bodymovin-tg.zxp*)
4. Open the ZXP Installer and drag the bodymovin-tg extension into the ZXP Installer window
5. Open After Effects.  
**Windows:** Go to Edit > Preferences > Scripting & Expressions > and check "Allow Scripts to Write Files and Access Network"  
**Mac:** Go to Adobe After Effects > Preferences > Scripting & Expressions > and check "Allow Scripts to Write Files and Access Network"
6. Under the menu Window > Extensions you should see **Bodymovin for Telegram Stickers**. Now you're good to go!

For more information on creating and exporting Lottie animations, refer to [this guide][ae_guide].

For more information on Telegram Animated Stickers, see [this page][animated_stickers].

### Sticker requirements

The panel warns you (a `!` badge next to the composition name) when a composition
does not meet Telegram's animated sticker requirements, so you can fix it before
rendering:

* Dimensions **512x512px** (or **100x100px** for the sticker set thumbnail)
* Framerate exactly **30** or **60** FPS
* Duration **no longer than 3 seconds**

The full set of constraints (allowed layer/shape types, the 64 KB file size limit,
etc.) is validated at render time. See `CLAUDE.md` for the complete list.

### Development

The panel is a React + Redux app (in `src/`) paired with an ExtendScript host (in
`bundle/jsx/`). Common scripts:

```
npm install
npm test        # run unit tests
npm run build   # build the extension into ./build
npm start       # run the panel dev server
```

See [CLAUDE.md](CLAUDE.md) for an architecture overview and the export flow.

[//]: # (LINKS)
[zxp_installer]: https://zxpinstaller.com
[bodymovin_tg]: https://github.com/TelegramMessenger/bodymovin-extension/releases
[ae_guide]: http://airbnb.io/lottie/#/after-effects?id=creating-lottie-animations
[animated_stickers]: https://core.telegram.org/animated_stickers
