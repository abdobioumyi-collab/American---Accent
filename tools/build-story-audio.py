#!/usr/bin/env python3
"""Rebuild data/story_audio.json from the mp3 files actually present in audio/stories/.
Paragraph text always comes from data/stories.json and is never edited here."""
import json, os
stories = json.load(open('data/stories.json'))['stories']
out = {}
for s in stories:
    ps = []
    for i in range(len(s['chapter_paragraphs'])):
        rel = f"audio/stories/{s['id']}/p{i+1}.mp3"
        ps.append(rel if os.path.exists(rel) else "")
    while ps and not ps[-1]:
        ps.pop()
    if any(ps):
        out[str(s['id'])] = ps
json.dump(out, open('data/story_audio.json', 'w'), ensure_ascii=False, indent=1)
print('stories mapped:', len(out), 'clips:', sum(1 for v in out.values() for x in v if x))
