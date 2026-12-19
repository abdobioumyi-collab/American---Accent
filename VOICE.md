# VOICE.md — the one voice used for word audio

Every word clip in this program must come from the same voice. This file is the
reference for that voice. If a setting here is missing, fill it in — never guess
a different voice and never ship a clip that does not match these numbers.

## The voice

| Field | Value | Status |
|---|---|---|
| Service | Google Gemini TTS (paid tier) | confirmed by the teacher |
| Model | Gemini TTS (3.8 Flash family) | confirmed by the teacher |
| Voice name | `Gacrux` | confirmed: matched against the masters and confirmed by the teacher side by side |
| Language | English (en-US) | confirmed by the content |
| Style / emotion | warm, natural, native American, with feeling | to confirm: set per clip through `speech_metadata.style` |
| Speed | default model pace | matches the masters |
| Instruction | "Natural American English, warm and clear, like a teacher saying one word for a student" | used for the 64 word clips made on 2026-12-19 |

## How the master files are encoded

Measured with ffprobe on the live files in the `accent-audio` bucket:

- container / codec: MP3 (LAME, written by ffmpeg `Lavf62`)
- channels: mono
- sample rate: 24 000 Hz
- bit rate: 64 kbps CBR
- loudness: about −16 to −20 LUFS (measured on five master word clips)
- true peak: −0.1 to −3.9 dBFS on the same five clips (one lesson clip measured
  −7.3 dBTP, so treat the peak as "just under 0 dBFS", not a fixed number)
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
- The 64 clips made on 2026-12-19 (voice Gacrux) are hosted by the app itself:
  `/audio/words/<key>.wav` in this repo, plus an id-named copy at
  `/audio/by-id/<course row id>.mp3`. They are listed in `WORDNEW` in
  `js/voice.js`, and `speakText` plays them before any master clip or device
  voice.

## Rule for every future recording

1. Generate or record with the voice above, never with the browser voice.
2. Encode to the settings above.
3. Check the file with `ffprobe` (mono, 24 kHz, 64 kbps), normalise it to about
   −18 LUFS with true peak under −1 dBFS, and compare duration and pitch with an
   existing master before uploading.
4. Upload to `words/<key>.wav`, add the key to `WORDKEYS`, bump the build.

## Words still waiting for a clip

The list is regenerated from the course data: a card needs a clip when its row
has no positional master clip and its key is not in `WORDKEYS`. As of
2026-12-19 that is 64 real words (kitchen, body, sports, jobs) plus 16
numbers/times that the browser voice may read, and 3 placeholder rows in the
conversation course that are not word cards.
