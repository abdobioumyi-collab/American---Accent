#!/usr/bin/env python3
"""يبني data/audio-manifest.json من الملفات اللي في الريبو + خرائط voice.js.
كل مفتاح = النص بعد التوحيد (حروف صغيرة، من غير علامات).
المانيفست بيتشحط مع التطبيق ويتحمّل قبل أي لمسة، فالتطبيق يعرف مين عنده صوت ومين لأ."""
import json, os, re, sys

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
WORDS_DIR = os.path.join(ROOT, 'audio', 'words')
BYID_DIR = os.path.join(ROOT, 'audio', 'by-id')
STORIES_DIR = os.path.join(ROOT, 'audio', 'stories')
VOICE = os.path.join(ROOT, 'js', 'voice.js')
OUT = os.path.join(ROOT, 'data', 'audio-manifest.json')

def key(t):
    # نفس دالة norm() في voice.js بالظبط: حروف صغيرة، من غير أكسنت، علامات الترقيم بمسافة
    s = str(t or '').lower()
    s = s.replace('\u2019', "'").replace('\u2018', "'").replace('`', "'").replace('\u00b4', "'")
    s = s.replace('\u201c', '"').replace('\u201d', '"')
    s = re.sub(r"[^a-z0-9' ]+", ' ', s)
    return re.sub(r'\s+', ' ', s).strip()

def main():
    items = {}
    # 1) ملفات الكلمات/الحروف: audio/words/<key>.wav|mp3
    if os.path.isdir(WORDS_DIR):
        for fn in sorted(os.listdir(WORDS_DIR)):
            base, ext = os.path.splitext(fn)
            if ext.lower() not in ('.wav', '.mp3'):
                continue
            src = '/audio/words/' + fn
            for k in {key(base), key(base.replace('-', ' ')), key(base.replace('-', "'"))}:
                if not k:
                    continue
                cur = items.get(k)
                # wav قبل mp3
                if cur is None or (cur['src'].endswith('.mp3') and ext.lower() == '.wav'):
                    items[k] = {'src': src, 'type': 'word'}
    # 2) مقاطع الجمل من voice.js: TEXTIDX (takes/_clips) و HOSTED (audio/by-id)
    try:
        src = open(VOICE, encoding='utf-8').read()
        m = re.search(r'var TEXTIDX\s*=\s*(\{.*?\});', src, re.S)
        if m:
            for text, cid in json.loads(m.group(1)).items():
                k = key(text)
                if k and k not in items:
                    items[k] = {'src': 'https://lshnoigbdwythysummrn.supabase.co/storage/v1/object/public/accent-audio/takes/_clips/%s.mp3' % cid, 'type': 'sentence'}
        m2 = re.search(r'var HOSTED\s*=\s*(\{.*?\});', src, re.S)
        if m2:
            for text, path in json.loads(m2.group(1)).items():
                k = key(text)
                if k:
                    items[k] = {'src': path, 'type': 'sentence'}
    except Exception as e:
        print('WARN voice.js maps: %s' % e, file=sys.stderr)
    # 3) فقرات القصص: data/story_audio.json -> audio/stories/<id>/p<n>.mp3
    story = os.path.join(ROOT, 'data', 'story_audio.json')
    stories = {}
    if os.path.exists(story):
        try:
            for sid, files in json.load(open(story, encoding='utf-8')).items():
                stories[sid] = [f if f.startswith('/') else '/' + f for f in files]
        except Exception as e:
            print('WARN story_audio: %s' % e, file=sys.stderr)
    os.makedirs(os.path.dirname(OUT), exist_ok=True)
    out = {
        'built': __import__('datetime').datetime.utcnow().strftime('%Y-%m-%dT%H:%M:%SZ'),
        'count': len(items),
        'words': items,
        'stories': stories,
    }
    json.dump(out, open(OUT, 'w', encoding='utf-8'), ensure_ascii=False, separators=(',', ':'))
    print('audio-manifest: %d items, %d stories -> %s' % (len(items), len(stories), os.path.relpath(OUT, ROOT)))

if __name__ == '__main__':
    main()
