#!/usr/bin/env python3
"""يبني data/audio-manifest.json من الملفات اللي في الريبو + البكت + خرائط voice.js.
كل مفتاح = النص بعد التوحيد (حروف صغيرة، من غير علامات).
المانيفست بيتشحط مع التطبيق ويتحمّل قبل أي لمسة، فالتطبيق يعرف مين عنده صوت ومين لأ.

٢٥ ديسمبر: بقى بيغطي كل حاجة ليها ملف فعلاً:
  - كلمات الريبو audio/words
  - كلمات البكت accent-audio/words (قايمة data/bucket-words.json)
  - مقاطع الدرجات g2/g3/g4 (1753 مقطع لكل درجة، أرقام متتالية)
  - مقاطع الجمل takes/_clips من TEXTIDX
  - HOSTED + فقرات القصص
أي نص مش هنا معناها مفيش ملف خالص، والتطبيق بيسيبه ساكت."""
import json, os, re, sys, unicodedata

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
WORDS_DIR = os.path.join(ROOT, 'audio', 'words')
STORIES_DIR = os.path.join(ROOT, 'audio', 'stories')
VOICE = os.path.join(ROOT, 'js', 'voice.js')
INDEX = os.path.join(ROOT, 'index.html')
OUT = os.path.join(ROOT, 'data', 'audio-manifest.json')
BUCKET_WORDS = os.path.join(ROOT, 'data', 'bucket-words.json')

BUCKET = 'https://lshnoigbdwythysummrn.supabase.co/storage/v1/object/public/accent-audio'
CLIPBASE = BUCKET + '/takes/_clips/'
GRADE_BASE = {'g1': 1, 'g2': 1754, 'g3': 3507, 'g4': 5260}
GRADE_MAX = 1753          # كل درجة فيها 1753 مقطع متتالي
GRADE_FALLBACK = 'g3'
DEFAULT_MAP = {'1': 'g2', '2': 'g3', '3': 'g4'}
RULE_HEADS = set(["Flap T and D","T + R","D + R","T + Y / U (Between Words)","D + Y / U (Between Words)","S / Z + Y / U (Between Words)","Letter C (S sound)","Letter C (K sound)","Light L","Dark L","American R","TH Sounds","Weak Sound (Schwa)","Can vs Can't","Glottal T","Silent T after N","American Short O","Dropped G (ing)","ED (Voiceless T)","ED (Voiced D)","ED (Id)","Magic E","Linking C to C","Linking C to V","Linking V to V","3 Consonants Rule","Dropped H (him)","Dropped H (her)","Dropped TH (them)"])

def key(t):
    # ٢٥ ديسمبر: نفس توحيد voice.js بالحرف — الحروف المزخرفة (é في fiancé، é في café)
    # لازم تتشال زي ما الـJS بيعمل (NFD + شيل العلامات)، وإلا المفتاح بيختلف والملف مش بيتلاقى.
    s = unicodedata.normalize('NFD', str(t or '').lower())
    s = ''.join(ch for ch in s if not unicodedata.combining(ch))
    s = s.replace('\u2019', "'").replace('\u2018', "'").replace('`', "'").replace('\u00b4', "'")
    s = s.replace('\u201c', '"').replace('\u201d', '"')
    s = re.sub(r"[^a-z0-9' ]+", ' ', s)
    return re.sub(r'\s+', ' ', s).strip()

def fnv1a(t):
    """بصمة ثابتة للنص اللي مالهوش أي حروف لاتينية (زي الفقرة العربية):
    التوحيد بيرجّع مفتاح فاضي، ولو حطينا مفتاح فاضي أي نص عربي هياخد نفس الملف."""
    h = 0x811c9dc5
    for b in str(t or '').encode('utf-8'):
        h ^= b
        h = (h * 0x01000193) & 0xffffffff
    return '#%08x' % h

def ex_clean(t):
    return re.sub(r'\[\[|\]\]', '', str(t or ''))

def word_key(w):
    k = str(w or '').lower().replace('\u2019', "'")
    k = k.replace("'", '-')
    k = re.sub(r'[^a-z0-9-]', '', k)
    return k.strip('-')

def spoken_head(card):
    t = ex_clean(card.get('word_en'))
    if t.strip() not in RULE_HEADS and not re.search(r'[\u0600-\u06FF/]', t):
        return t
    first = re.split(r'\s*/\s*', str(card.get('example_en') or ''))[0].split('->')[0]
    first = ex_clean(first).strip()
    return first or t

def grade_clip(pos, level):
    g = DEFAULT_MAP.get(str(level or 1), GRADE_FALLBACK)
    try:
        pos = int(pos)
    except Exception:
        return ''
    if pos < 1 or pos > GRADE_MAX:
        return ''
    return '%s/%s/%d.mp3' % (BUCKET, g, GRADE_BASE[g] + pos - 1)

def load_js_map(src, name):
    m = re.search(r'var %s\s*=\s*(\{.*?\});' % name, src, re.S)
    return json.loads(m.group(1)) if m else {}

def main():
    items = {}
    def put(k, src, typ):
        if k and k not in items:
            items[k] = {'src': src, 'type': typ}

    # 1) ملفات الكلمات في الريبو
    if os.path.isdir(WORDS_DIR):
        for fn in sorted(os.listdir(WORDS_DIR)):
            base, ext = os.path.splitext(fn)
            if ext.lower() not in ('.wav', '.mp3'):
                continue
            src = '/audio/words/' + fn
            variants = {key(base), key(base.replace('-', ' ')), key(base.replace('-', "'"))}
            if base.isdigit() and len(base) == 4:
                # كروت الوقت: الملف 1200.wav والنص 12:00 -> 12 00
                variants.add(key(base[:2] + ':' + base[2:]))
            for k in variants:
                if k:
                    cur = items.get(k)
                    if cur is None or (cur['src'].endswith('.mp3') and ext.lower() == '.wav'):
                        items[k] = {'src': src, 'type': 'word'}

    # 2) كلمات البكت (قايمة متولدة من التخزين)
    # اسم الملف في البكت بيستخدم شرطة مكان الأبوستروف (aren-t.wav)،
    # لكن مفتاح النص وقت التشغيل هو الشكل الطبيعي (aren't) زي norm() في voice.js.
    # لازم نحافظ على اسم الملف كما هو، وإلا المرجع بيبقى arent.wav المكسور.
    if os.path.exists(BUCKET_WORDS):
        try:
            for raw in json.load(open(BUCKET_WORDS, encoding='utf-8')):
                raw = str(raw or '').strip()
                k = key(raw.replace('-', "'"))
                if raw and k:
                    put(k, '%s/words/%s.wav' % (BUCKET, raw), 'word')
        except Exception as e:
            print('WARN bucket-words: %s' % e, file=sys.stderr)

    # 3) خرائط voice.js
    voice_src = open(VOICE, encoding='utf-8').read()
    src = voice_src
    try:
        for text, cid in load_js_map(src, 'TEXTIDX').items():
            k = key(text)
            if k:
                items[k] = {'src': '%s%s.mp3' % (CLIPBASE, cid), 'type': 'sentence'}
        for text, path in load_js_map(src, 'HOSTED').items():
            k = key(text)
            if k:
                items[k] = {'src': path, 'type': 'sentence'}
    except Exception as e:
        print('WARN voice.js maps: %s' % e, file=sys.stderr)
    idx = load_js_map(src, 'IDX')

    # 4) مقاطع الدرجات: كل كارت ليه مقطع بكلمة وبمثال
    try:
        html = open(INDEX, encoding='utf-8').read()
        m = re.search(r'id="accSeed"[^>]*>(.*?)</script>', html, re.S)
        seed = json.loads(m.group(1)) if m else {'wk': [], 'w': {}}
        wk = seed.get('wk') or []
        added = 0
        for lid, arr in (seed.get('w') or {}).items():
            for row in arr:
                card = dict(zip(wk, row))
                card['lesson_id'] = int(lid)
                level = card.get('level') or 1
                pos_w = idx.get('%s-%s-w' % (lid, card.get('id'))) or idx.get('%s-%s-p' % (lid, card.get('id'))) or 0
                pos_e = idx.get('%s-%s-e' % (lid, card.get('id'))) or 0
                w = spoken_head(card)
                k = key(w)
                if k and k not in items:
                    u = grade_clip(pos_w, level)
                    if u:
                        items[k] = {'src': u, 'type': 'word'}; added += 1
                ex = card.get('example_en') or ''
                parts = [p.strip() for p in re.split(r'\s*/\s*', ex) if p.strip()]
                if len(parts) > 1:
                    # كل سطر بيتشغل لوحده: كل جزء يدور على ملفه هو
                    for p in parts:
                        kp = key(ex_clean(p))
                        if kp and kp not in items:
                            u = grade_clip(0, level)
                            wk_ = word_key(ex_clean(p))
                            if wk_:
                                pass
                    continue
                ke = key(ex_clean(ex))
                if ke and ke not in items:
                    u = grade_clip(pos_e, level)
                    if u:
                        items[ke] = {'src': u, 'type': 'sentence'}; added += 1
        print('grade clips added: %d' % added)
    except Exception as e:
        print('WARN seed/grade: %s' % e, file=sys.stderr)

    # 4ب) مقاطع إضافية بترفع لوحدها: data/extra-clips.json = { "النص": "words/xxx.mp3" }
    extra = os.path.join(ROOT, 'data', 'extra-clips.json')
    if os.path.exists(extra):
        try:
            add = json.load(open(extra, encoding='utf-8'))
            cnt = 0
            for text, path in add.items():
                k = key(text) or fnv1a(text)
                if not path:
                    continue
                if path.startswith('http') or path.startswith('/'):
                    src = path
                else:
                    src = '%s/%s' % (BUCKET, path.lstrip('/'))
                items[k] = {'src': src, 'type': 'word' if len(str(text).split()) == 1 else 'sentence'}
                cnt += 1
            print('extra clips: %d' % cnt)
        except Exception as e:
            print('WARN extra-clips: %s' % e, file=sys.stderr)

    # 5) فقرات القصص
    stories = {}
    story = os.path.join(ROOT, 'data', 'story_audio.json')
    if os.path.exists(story):
        try:
            for sid, files in json.load(open(story, encoding='utf-8')).items():
                stories[sid] = [f if f.startswith('/') else '/' + f for f in files]
        except Exception as e:
            print('WARN story_audio: %s' % e, file=sys.stderr)

    # 6) ملفات الكاراوكي المرجعية فعلًا في js/karaoke.js (مش كل نسخ المجلد القديمة)
    karaoke = []
    try:
        karaoke_src = open(os.path.join(ROOT, 'js', 'karaoke.js'), encoding='utf-8').read()
        karaoke = sorted({'/' + p.lstrip('/') for p in re.findall(r'["\']([^"\']*audio/karaoke/[^"\']+\.mp3)["\']', karaoke_src)})
    except Exception as e:
        print('WARN karaoke: %s' % e, file=sys.stderr)

    # 7) كلمات القصص اللي ملهاش ملف كلمة مستقل وبتعتمد على مقطع موضعي.
    # بنضمّن الدرجات الافتراضية التلاتة للمواضع دي بس، بدل تنزيل كل مقاطع الدرجات.
    story_word_clips = []
    try:
        wordkeys_line = next((line for line in voice_src.splitlines() if 'var WORDKEYS' in line), '')
        wordkeys = set(wordkeys_line.split("Set('", 1)[1].rsplit("'.split", 1)[0].split())
        widx = {}
        for lid, arr in (seed.get('w') or {}).items():
            for row in arr:
                card = dict(zip(wk, row))
                k = key(ex_clean(card.get('word_en')))
                if k and k not in widx:
                    pos = idx.get('%s-%s-w' % (lid, card.get('id'))) or idx.get('%s-%s-p' % (lid, card.get('id')))
                    if pos:
                        widx[k] = int(pos)

        def word_forms(k):
            out = [k]
            def add(v):
                if v and len(v) > 1 and v not in out:
                    out.append(v)
            add(re.sub(r'ies$', 'y', k)); add(re.sub(r'ied$', 'y', k))
            add(re.sub(r'es$', '', k)); add(re.sub(r'ed$', '', k)); add(re.sub(r'ing$', '', k))
            add(re.sub(r'([bcdfgklmnprstvz])\1(ed|ing)$', r'\1', k))
            add(re.sub(r's$', '', k)); add(re.sub(r"'s$", '', k)); add(re.sub(r'ly$', '', k))
            return out

        positions = set()
        stories_data = json.load(open(os.path.join(ROOT, 'data', 'stories.json'), encoding='utf-8'))
        for story in stories_data.get('stories') or []:
            for para in story.get('chapter_paragraphs') or []:
                for token in set(key(para).split()):
                    if word_key(token) in wordkeys:
                        continue
                    pos = next((widx[f] for f in word_forms(token) if f in widx), 0)
                    if pos:
                        positions.add(pos)
        for pos in sorted(positions):
            for grade in ('g2', 'g3', 'g4'):
                story_word_clips.append('%s/%s/%d.mp3' % (BUCKET, grade, GRADE_BASE[grade] + pos - 1))
        print('karaoke: %d, story word clips: %d (%d positions)' % (len(karaoke), len(story_word_clips), len(positions)))
    except Exception as e:
        print('WARN story word clips: %s' % e, file=sys.stderr)

    os.makedirs(os.path.dirname(OUT), exist_ok=True)
    out = {
        'built': __import__('datetime').datetime.utcnow().strftime('%Y-%m-%dT%H:%M:%SZ'),
        'count': len(items),
        'words': items,
        'stories': stories,
        'karaoke': karaoke,
        'storyWordClips': story_word_clips,
    }
    json.dump(out, open(OUT, 'w', encoding='utf-8'), ensure_ascii=False, separators=(',', ':'))
    print('audio-manifest: %d items, %d stories -> %s' % (len(items), len(stories), os.path.relpath(OUT, ROOT)))

if __name__ == '__main__':
    main()
