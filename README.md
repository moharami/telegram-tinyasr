# Telegram TinyASR

> Unofficial cross-platform desktop app (**macOS & Windows**) powered by Telegram's open-source [TinyASR](https://github.com/dkaraush/tinyasr) engine (~34 MB models, 75 languages, 100% offline).

## Download (No Coding Required)

Go to the [**Releases page**](https://github.com/moharami/telegram-tinyasr/releases/latest) and download the file for your system:

- **macOS (Apple Silicon M1/M2/M3/M4):** `Telegram-TinyASR-*-mac-arm64.dmg`
- **macOS (Intel):** `Telegram-TinyASR-*-mac-x64.dmg`
- **Windows (Installer):** `Telegram-TinyASR-*-win-setup.exe`
- **Windows (Portable — no install):** `Telegram-TinyASR-*-win-portable.exe`

> Note for macOS: Because the app is not notarized with an Apple Developer ID, on first open you may need to right-click the app → **Open** (or allow it in **System Settings → Privacy & Security**).

## Features

- **100% Offline & Private** — Speech recognition runs completely locally on your computer via WebAssembly SIMD (`tinyasr-relaxed.wasm`). No audio ever leaves your machine.
- **Tiny ~34 MB Models (75 Languages)** — Built-in model manager downloads the language pack you need once (including **Persian `fa` ~34.2 MB**, English, Arabic, Turkish, Russian, French, German, Spanish, and more).
- **Cross-Platform (macOS + Windows + Linux)** — Built with Electron so both macOS (Apple Silicon & Intel) and Windows users get the same fast experience.
- **Save Documents Right Next to Audio** — Drag & drop files or folders and automatically save outputs in the **same folder** as:
  - `.docx` (Microsoft Word with automatic RTL/LTR support for Persian & Arabic)
  - `.txt` (clean punctuated paragraphs)
  - `.srt` (timestamped subtitles)
  - `.json` (word-level & segment timestamps)
- **Interactive Player & Context Biasing** — Play audio inside the app, click any timestamp to jump, edit text inline, and optionally boost recognition of custom names or domain keywords.
- **Bilingual UI** — Instant **English / فارسی** interface toggle.

## Quick Start (Development)

```bash
git clone https://github.com/moharami/telegram-tinyasr.git
cd telegram-tinyasr
npm install
npm start
```

## Build Installers

```bash
# macOS (.dmg & .zip for Apple Silicon + Intel)
npm run build:mac

# Windows (.exe installer & portable)
npm run build:win

# Both
npm run build:all
```

Built installers are written to `dist/`.

## Supported Formats

Natively decodes `.ogg`, `.oga`, `.opus`, `.mp3`, `.m4a`, `.aac`, `.wav`, `.flac`, `.mp4`, `.mov`, `.mkv`, and `.webm` with zero external tools. If `ffmpeg` is installed on your `PATH`, `.amr` and `.wma` are supported too.

## Credits & License

- Powered by [dkaraush/tinyasr](https://github.com/dkaraush/tinyasr) and [TelegramMessenger/TinyASR](https://huggingface.co/TelegramMessenger/TinyASR) (Apache-2.0).
- Voice activity detection uses [Silero VAD](https://github.com/snakers4/silero-vad) (MIT).
- Licensed under [Apache-2.0](LICENSE).
