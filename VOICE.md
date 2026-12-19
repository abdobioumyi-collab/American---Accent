# VOICE.md — the one voice used for word audio

Every word clip in this program must come from the same voice. This file is the
reference for that voice. If a setting here is missing, fill it in — never guess
a different voice and never ship a clip that does not match these numbers.

## The voice

| Field | Value | Status |
|---|---|---|
| Service | Google Gemini TTS (paid tier) | confirmed by the teacher |
| Model | `gemini-3.8-flash-tts` (API `v1beta`) | to confirm: the masters were made in July 2026, when `gemini-2.5-flash-preview-tts` was current |
| Voice name | not yet confirmed | to confirm by matching a generated sample against a master |
| Language | English (en-US) | confirmed by the content |
| Style / emotion | warm, natural, native American, with feeling | to confirm: set per clip through `speech_metadata.style` |
| Speed | default model pace | to confirm against a master |

## How the master files are encoded

Measured with ffprobe on the live files in the `accent-audio` bucket:

- container / codec: MP3 (LAME, written by ffmpeg `Lavf62`)
- channels: mono
- sample rate: 24 000 Hz
- bit rate: 64 kbps CBR
- peak: −7.3 dBTP
- typical duration: 2–7 s per word

Any new clip must be delivered with exactly these settings, or the app will
sound uneven from card to card.

## Where a clip lives

- Per-word clip: `accent-audio/words/<key>.wav`, where `<key>` is the word
  lower-cased with apostrophes turned into `-` and every character outside
  `a-z0-9-` removed (`can't` → `cant`).
- The key must also be added to the `WORDKEYS` allow-list in `js/voice.js`,
  otherwise the app never asks for the file. That is an app change: bump the
  build number when it ships.
- Sentence / example clips come from the positional master clips, not from this
  folder.

## Rule for every future recording

1. Generate or record with the voice above, never with the browser voice.
2. Encode to the settings above.
3. Check the file with `ffprobe` (mono, 24 kHz, 64 kbps, peak near −7.3 dBTP)
   and compare duration and pitch with an existing master before uploading.
4. Upload to `words/<key>.wav`, add the key to `WORDKEYS`, bump the build.

## Words still waiting for a clip

The list is regenerated from the course data: a card needs a clip when its row
has no positional master clip and its key is not in `WORDKEYS`. As of
2026-12-19 that is 64 real words (kitchen, body, sports, jobs) plus 16
numbers/times that the browser voice may read, and 3 placeholder rows in the
conversation course that are not word cards.
