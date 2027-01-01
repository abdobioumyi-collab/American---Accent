
/* ================= دروس القواعد (Grammar) =================
   القواعد في داتا المستر عبارة عن 20 عنوان درس في كورس «القواعد».
   الشرح والأمثلة والجداول والخلاصة هنا في الملف، وكل درس متكتوب
   على القاعدة اللي المستر سماها بنفسه وفي نفس ترتيبه. */
(function(){
  'use strict';

  var GX = { rows: [], sel: null, loading: false, cbs: [], cacheKey: '' };

  /* ---------- محتوى الدروس ---------- */
  /* الدرس الافتتاحي: جدول المستر بتاع العائلات التلاتة، مرسوم بنفس ستايل الدروس */
  /* ٢٦ ديسمبر (طلبه): محتوى كورس القواعد من كتاب المستوى الأول نفسه — نفس
     الترتيب ونفس الجداول ونفس الأمثلة ونفس الشرح العربي، من غير أي إعادة صياغة. */
  function gxUseBook(){
    try{
      if(window.GX_BOOK && window.GX_BOOK.lessons && Object.keys(window.GX_BOOK.lessons).length){
        if(window.GX_BOOK.overview) GX_OVERVIEW = window.GX_BOOK.overview;
        GX_LESSONS = window.GX_BOOK.lessons;
        window.__gxFromBook = true;
        return true;
      }
    }catch(e){}
    return false;
  }
  if(!gxUseBook()){
    var _gxT = 0;
    var _gxW = setInterval(function(){ if(gxUseBook() || ++_gxT > 40) clearInterval(_gxW); }, 150);
  }

  var GX_OVERVIEW = {
    rule: 'The Three Families: Be, Do, Have',
    ar: 'أهم ست قواعد في الانجلش',
    enLesson: true,
    hook: 'Every English tense stands on one helper verb. Six helpers, six tenses, one short example each.',
    table: {
      big: true,
      colw: ['26%', '36%', '38%'],
      title: 'The six helpers and the tense each one builds',
      head: ['Helper', 'Tense', 'Example'],
      rows: [
        ['am \u00b7 is \u00b7 are + ing', 'Present continuous', 'She is reading now.'],
        ['was \u00b7 were + ing', 'Past continuous', 'I was reading when he called.'],
        ['do \u00b7 does', 'Present simple', 'He works every day.'],
        ['did', 'Past simple', 'She cooked dinner last night.'],
        ['have \u00b7 has + pp', 'Present perfect', 'I have finished my work.'],
        ['had + pp', 'Past perfect', 'He had gone home before I came.']
      ],
      note: 'pp is the past participle, the third form of the verb: go, went, gone. The helper names the time; the verb names the action.'
    },
    sum: [
      'Be takes + ing: am, is, are for now; was, were for the past.',
      'Do takes the base verb: do, does for now; did for the past.',
      'Have takes pp: have, has for now; had for a past that came before another past.',
      'Read the helper first: it tells you the tense before you read the verb.'
    ]
  };

  var GX_LESSONS = {
    1: {
      "rule": "a / an",
      "hook": "A and an both mean one of something, used the first time you mention it. Which one you use depends on the sound, not the letter.",
      "parts": [
        {
          "label": "Form",
          "formula": "a + consonant sound   |   an + vowel sound",
          "note": "Both go before a singular countable noun, the first time you talk about it.",
          "ex": [
            "I have a new book.",
            "My brother is an engineer."
          ]
        },
        {
          "label": "The sound, not the letter",
          "formula": "a university   |   an hour",
          "note": "Judge the first sound you hear. University starts with a y sound, so a. Hour starts with a vowel sound, so an.",
          "ex": [
            "She studies at a university.",
            "We waited an hour."
          ]
        },
        {
          "label": "No a or an",
          "formula": "books   |   water",
          "note": "Nothing before a plural or an uncountable noun.",
          "ex": [
            "I like books.",
            "I need water."
          ]
        }
      ],
      "table": {
        "title": "The decision is the sound",
        "head": [
          "Word starts with",
          "Article",
          "Examples"
        ],
        "rows": [
          [
            "Consonant sound",
            "a",
            "a book · a car · a university"
          ],
          [
            "Vowel sound",
            "an",
            "an apple · an egg · an hour"
          ]
        ],
        "note": "University begins with a y sound and hour begins with a vowel sound, so the written letter can fool you."
      },
      "sum": [
        "a and an both mean one, before a singular countable noun.",
        "a before a consonant sound, an before a vowel sound.",
        "The sound decides: a university, an hour.",
        "No a or an before plurals or uncountable nouns."
      ]
    },
    2: {
      "rule": "This / That",
      "hook": "This and that both point at one thing. This is near you, that is far from you.",
      "parts": [
        {
          "label": "Form",
          "formula": "this / that + singular noun",
          "note": "Both are for one thing only, and the verb with them is is.",
          "ex": [
            "This book is new.",
            "That car is old."
          ]
        },
        {
          "label": "Negative",
          "formula": "this / that + is not (isn't)",
          "note": "The negative goes after is.",
          "ex": [
            "This isn't my bag.",
            "That isn't our car."
          ]
        },
        {
          "label": "Question",
          "formula": "Is this / Is that ...?",
          "note": "Short answers: Yes, it is. / No, it isn't.",
          "ex": [
            "Is this your pen?",
            "Is that your house?"
          ]
        },
        {
          "label": "WH",
          "formula": "What is this / that?",
          "note": "What asks about the thing itself.",
          "ex": [
            "What is this?",
            "What is that?"
          ]
        }
      ],
      "table": {
        "title": "Near or far",
        "head": [
          "Near",
          "Far",
          "Example"
        ],
        "rows": [
          [
            "this",
            "that",
            "this book · that car"
          ]
        ],
        "note": "Both are singular. For more than one thing use these and those."
      },
      "sum": [
        "this and that are for one thing.",
        "this for something near, that for something far.",
        "The verb with them is is.",
        "Questions: What is this? / Is that yours?"
      ]
    },
    3: {
      "rule": "These / Those",
      "hook": "These and those point at more than one thing. These is near you, those is far from you.",
      "parts": [
        {
          "label": "Form",
          "formula": "these / those + plural noun",
          "note": "Both are for two or more things, and the verb is are.",
          "ex": [
            "These books are new.",
            "Those cars are old."
          ]
        },
        {
          "label": "Negative",
          "formula": "these / those + are not (aren't)",
          "note": "The negative goes after are.",
          "ex": [
            "These aren't my keys.",
            "Those aren't our bags."
          ]
        },
        {
          "label": "Question",
          "formula": "Are these / Are those ...?",
          "note": "Short answers: Yes, they are. / No, they aren't.",
          "ex": [
            "Are these your keys?",
            "Are those your shoes?"
          ]
        },
        {
          "label": "WH",
          "formula": "What are these / those?",
          "note": "The answer takes they.",
          "ex": [
            "What are these?",
            "What are those?"
          ]
        }
      ],
      "table": {
        "title": "Near or far, plural",
        "head": [
          "Near",
          "Far",
          "Example"
        ],
        "rows": [
          [
            "these",
            "those",
            "these books · those cars"
          ]
        ],
        "note": "The noun after them is always plural and the verb is are."
      },
      "sum": [
        "these and those are for more than one thing.",
        "these for something near, those for something far.",
        "The noun after them is plural and the verb is are.",
        "this and that are for one thing; these and those for many."
      ]
    },
    4: {
      "rule": "Verb To Be",
      "hook": "Be tells you who someone is or how they are. It has three present forms: am, is, are.",
      "parts": [
        {
          "label": "Form",
          "formula": "I am   |   he / she / it is   |   you / we / they are",
          "note": "Short forms are normal in speech: I'm, he's, they're.",
          "ex": [
            "I am a teacher.",
            "They are at home."
          ]
        },
        {
          "label": "Negative",
          "formula": "am not   |   is not (isn't)   |   are not (aren't)",
          "note": "Put not after the verb.",
          "ex": [
            "I am not tired.",
            "She isn't here."
          ]
        },
        {
          "label": "Question",
          "formula": "Am / Is / Are + subject ...?",
          "note": "Short answers: Yes, I am. / No, she isn't.",
          "ex": [
            "Are you ready?",
            "Is he a doctor?"
          ]
        },
        {
          "label": "WH",
          "formula": "WH + am / is / are + subject ...?",
          "note": "The question word comes first, then the verb, then the subject.",
          "ex": [
            "Where is my bag?",
            "Why are you late?"
          ]
        }
      ],
      "table": {
        "title": "Positive, negative, question",
        "head": [
          "Subject",
          "Positive",
          "Negative",
          "Question"
        ],
        "rows": [
          [
            "I",
            "I am",
            "I am not",
            "Am I ...?"
          ],
          [
            "he / she / it",
            "He is",
            "He isn't",
            "Is he ...?"
          ],
          [
            "you / we / they",
            "They are",
            "They aren't",
            "Are they ...?"
          ]
        ],
        "note": "Short forms in speech: I'm · he's · they're"
      },
      "sum": [
        "am with I, is with he / she / it, are with you / we / they.",
        "Negative: am not, isn't, aren't.",
        "Question: put the verb first, Is she ...?",
        "Short forms: I'm, he's, they're."
      ]
    },
    5: {
      "rule": "WH-questions",
      "hook": "A WH question starts with a question word, then the helping verb, then the subject.",
      "parts": [
        {
          "label": "Form with be",
          "formula": "WH + am / is / are + subject ...?",
          "note": "Use this when the sentence has no other verb.",
          "ex": [
            "Where is the lesson?",
            "Who is he?"
          ]
        },
        {
          "label": "Form with a verb",
          "formula": "WH + do / does + subject + base verb ...?",
          "note": "After do and does the verb has no s.",
          "ex": [
            "Where do you live?",
            "What does she want?"
          ]
        },
        {
          "label": "When the word is the subject",
          "formula": "Who / What + verb ...?",
          "note": "No do when who or what is the subject of the sentence.",
          "ex": [
            "Who called you?",
            "What happened?"
          ]
        },
        {
          "label": "The question words",
          "formula": "what · who · where · when · why · how · which",
          "note": "Which chooses from a known group.",
          "ex": [
            "When is the class?",
            "How are you?"
          ]
        }
      ],
      "table": {
        "title": "What each word asks about",
        "head": [
          "Word",
          "Asks about",
          "Example"
        ],
        "rows": [
          [
            "what",
            "a thing",
            "What is this?"
          ],
          [
            "who",
            "a person",
            "Who is he?"
          ],
          [
            "where",
            "a place",
            "Where do you live?"
          ],
          [
            "when",
            "a time",
            "When is the lesson?"
          ],
          [
            "why",
            "a reason",
            "Why are you late?"
          ],
          [
            "how",
            "a way or a state",
            "How are you?"
          ]
        ],
        "note": "which chooses between known things: Which book do you want?"
      },
      "sum": [
        "Question word first, then the helping verb, then the subject.",
        "With be: Where is the lesson?",
        "With a normal verb: Where do you live?",
        "After do and does the verb goes back to its base form."
      ]
    },
    6: {
      "rule": "Adjectives",
      "hook": "An adjective describes a noun. In English it never takes s and it goes before the noun.",
      "parts": [
        {
          "label": "Before the noun",
          "formula": "adjective + noun",
          "note": "This is the most common position.",
          "ex": [
            "a small car",
            "two big cars"
          ]
        },
        {
          "label": "After be",
          "formula": "be + adjective",
          "note": "The adjective can come after is, are, was, were.",
          "ex": [
            "The car is small.",
            "The rooms are clean."
          ]
        },
        {
          "label": "More than one adjective",
          "formula": "opinion → size → age → origin",
          "note": "Opinion comes first, then the facts.",
          "ex": [
            "a nice big old Egyptian car",
            "a beautiful small garden"
          ]
        },
        {
          "label": "Watch out",
          "formula": "two big cars (not bigs)",
          "note": "The adjective never takes s, even with a plural noun.",
          "ex": [
            "They are happy.",
            "Three small rooms."
          ]
        }
      ],
      "table": {
        "title": "Where the adjective goes",
        "head": [
          "Position",
          "Shape",
          "Example"
        ],
        "rows": [
          [
            "Before the noun",
            "adjective + noun",
            "a small car"
          ],
          [
            "After be",
            "be + adjective",
            "The car is small."
          ],
          [
            "More than one",
            "opinion → size → age → origin",
            "a nice big old Egyptian car"
          ]
        ],
        "note": "The adjective never takes s: two big cars, not two bigs."
      },
      "sum": [
        "The adjective goes before the noun: a big house.",
        "Or after be: The house is big.",
        "It never takes s in the plural.",
        "With several adjectives, opinion comes first, then size, age and origin."
      ]
    },
    7: {
      "rule": "Countable and Uncountable Nouns",
      "hook": "Countable nouns can be counted. Uncountable nouns cannot, so they take no a and no plural.",
      "parts": [
        {
          "label": "Countable",
          "formula": "a book   |   two books",
          "note": "Takes a or an in the singular and s in the plural.",
          "ex": [
            "I have a pen.",
            "She has three pens."
          ]
        },
        {
          "label": "Uncountable",
          "formula": "water · rice · bread · money",
          "note": "No a or an, and no plural.",
          "ex": [
            "I need water.",
            "We need more money."
          ]
        },
        {
          "label": "Measuring",
          "formula": "a glass of water   |   a piece of bread",
          "note": "Measure uncountable nouns with a container or a piece.",
          "ex": [
            "Two cups of tea.",
            "A bottle of water."
          ]
        },
        {
          "label": "Watch out",
          "formula": "money · news · information",
          "note": "These are plural in Arabic but uncountable in English.",
          "ex": [
            "The news is good.",
            "I need some information."
          ]
        }
      ],
      "table": {
        "title": "Countable or uncountable",
        "head": [
          "Type",
          "Mark",
          "Examples"
        ],
        "rows": [
          [
            "Countable",
            "a / an in the singular, s in the plural",
            "a pen · three pens"
          ],
          [
            "Uncountable",
            "no a / an, no plural",
            "water · rice · bread · money"
          ]
        ],
        "note": "Some nouns are plural in Arabic and uncountable in English: money, news, information."
      },
      "sum": [
        "Countable: a or an for one, s for many.",
        "Uncountable: no a or an, no plural.",
        "Measure uncountable nouns: a glass of water.",
        "money, news and information are uncountable in English."
      ]
    },
    8: {
      "rule": "Plural Rules",
      "hook": "Most plurals add s. The spelling changes in five patterns you can learn once.",
      "parts": [
        {
          "label": "Most nouns",
          "formula": "+ s",
          "note": "The normal plural.",
          "ex": [
            "book → books",
            "car → cars"
          ]
        },
        {
          "label": "After s, sh, ch, x, o",
          "formula": "+ es",
          "note": "The es adds a syllable you can hear.",
          "ex": [
            "bus → buses",
            "watch → watches"
          ]
        },
        {
          "label": "Consonant + y",
          "formula": "y → ies",
          "note": "A vowel before the y keeps the s: days, boys.",
          "ex": [
            "city → cities",
            "baby → babies"
          ]
        },
        {
          "label": "f / fe",
          "formula": "f → ves",
          "note": "Most nouns ending in f or fe change to ves.",
          "ex": [
            "knife → knives",
            "leaf → leaves"
          ]
        },
        {
          "label": "Irregular",
          "formula": "man → men · child → children",
          "note": "These have to be memorised.",
          "ex": [
            "foot → feet",
            "person → people"
          ]
        }
      ],
      "table": {
        "title": "The five patterns",
        "head": [
          "Rule",
          "Change",
          "Examples"
        ],
        "rows": [
          [
            "Most nouns",
            "+ s",
            "book → books"
          ],
          [
            "s / sh / ch / x / o",
            "+ es",
            "bus → buses · watch → watches"
          ],
          [
            "Consonant + y",
            "→ ies",
            "city → cities"
          ],
          [
            "f / fe",
            "→ ves",
            "knife → knives"
          ],
          [
            "Irregular",
            "memorise",
            "man → men · child → children"
          ]
        ],
        "note": "A vowel before y keeps the s: days, boys."
      },
      "sum": [
        "Most nouns add s; after s, sh, ch, x, o add es.",
        "Consonant + y becomes ies, and f or fe becomes ves.",
        "Irregular plurals have to be memorised: men, children, feet, people.",
        "A vowel before y takes a plain s: days."
      ]
    },
    9: {
      "rule": "Quantifiers",
      "hook": "Quantifiers say how much or how many. The noun decides which one you use.",
      "parts": [
        {
          "label": "Some and any",
          "formula": "some (positive)   |   any (negative and question)",
          "note": "Both work with countable and uncountable nouns.",
          "ex": [
            "I have some books.",
            "Do you have any water?"
          ]
        },
        {
          "label": "Many and much",
          "formula": "many + countable   |   much + uncountable",
          "note": "many friends, but much time.",
          "ex": [
            "I have many friends.",
            "We don't have much time."
          ]
        },
        {
          "label": "A few and a little",
          "formula": "a few + countable   |   a little + uncountable",
          "note": "A small amount, enough to be useful.",
          "ex": [
            "A few friends came.",
            "Add a little salt."
          ]
        },
        {
          "label": "A lot of",
          "formula": "a lot of + countable or uncountable",
          "note": "Works with both, in positive sentences.",
          "ex": [
            "A lot of books.",
            "A lot of water."
          ]
        }
      ],
      "table": {
        "title": "Which quantifier with which noun",
        "head": [
          "Quantifier",
          "Goes with",
          "Example"
        ],
        "rows": [
          [
            "some",
            "both, in positive sentences",
            "some books · some water"
          ],
          [
            "any",
            "both, in negatives and questions",
            "any books? · any water?"
          ],
          [
            "many",
            "countable",
            "many friends"
          ],
          [
            "much",
            "uncountable",
            "much time"
          ],
          [
            "a few",
            "countable",
            "a few friends"
          ],
          [
            "a little",
            "uncountable",
            "a little time"
          ],
          [
            "a lot of",
            "both",
            "a lot of books · a lot of water"
          ]
        ],
        "note": "Ask how many for countable nouns and how much for uncountable ones."
      },
      "sum": [
        "some in positive sentences, any in negatives and questions.",
        "many for countable nouns, much for uncountable ones.",
        "a few for countable, a little for uncountable.",
        "a lot of works with both; ask How many? and How much?"
      ]
    },
    10: {
      "rule": "Pronouns & Possessives",
      "hook": "A pronoun replaces a noun. English has one form for the subject, one for the object, and two for ownership.",
      "parts": [
        {
          "label": "Subject and object",
          "formula": "I · me   |   he · him   |   they · them",
          "note": "The subject does the action, the object receives it.",
          "ex": [
            "She called me.",
            "I saw them."
          ]
        },
        {
          "label": "Possessive adjective",
          "formula": "my · your · his · her · our · their + noun",
          "note": "It stands before the noun.",
          "ex": [
            "my book",
            "their house"
          ]
        },
        {
          "label": "Possessive pronoun",
          "formula": "mine · yours · hers · ours · theirs",
          "note": "It stands alone, with no noun after it.",
          "ex": [
            "This book is mine.",
            "Those keys are hers."
          ]
        },
        {
          "label": "Watch out",
          "formula": "its   |   it's",
          "note": "its shows ownership, it's means it is.",
          "ex": [
            "The dog lost its ball.",
            "It's cold today."
          ]
        }
      ],
      "table": {
        "title": "The pronoun table",
        "head": [
          "Subject",
          "Object",
          "+ noun",
          "Alone"
        ],
        "rows": [
          [
            "I",
            "me",
            "my",
            "mine"
          ],
          [
            "you",
            "you",
            "your",
            "yours"
          ],
          [
            "he",
            "him",
            "his",
            "his"
          ],
          [
            "she",
            "her",
            "her",
            "hers"
          ],
          [
            "it",
            "it",
            "its",
            "—"
          ],
          [
            "we",
            "us",
            "our",
            "ours"
          ],
          [
            "they",
            "them",
            "their",
            "theirs"
          ]
        ],
        "note": "its has no apostrophe. it's means it is."
      },
      "sum": [
        "Subject: I, he, they. Object: me, him, them.",
        "A possessive adjective comes before the noun: my book.",
        "A possessive pronoun stands alone: mine, yours, hers.",
        "its is not it's."
      ]
    },
    11: {
      "rule": "Whose",
      "hook": "Whose asks who owns something.",
      "parts": [
        {
          "label": "Form with a noun",
          "formula": "Whose + noun + is / are ...?",
          "note": "The noun comes straight after whose.",
          "ex": [
            "Whose book is this?",
            "Whose keys are these?"
          ]
        },
        {
          "label": "Form alone",
          "formula": "Whose is this?",
          "note": "Whose can stand alone when the thing is clear.",
          "ex": [
            "Whose is this?",
            "Whose are those?"
          ]
        },
        {
          "label": "The answer",
          "formula": "mine · hers · theirs   |   Ali's",
          "note": "Answer with a possessive pronoun or with a name and 's.",
          "ex": [
            "It's mine.",
            "They're Ali's."
          ]
        },
        {
          "label": "Watch out",
          "formula": "is / are follows the noun",
          "note": "A plural noun takes are.",
          "ex": [
            "Whose bag is this?",
            "Whose bags are these?"
          ]
        }
      ],
      "table": {
        "title": "Question and answer",
        "head": [
          "Question",
          "Meaning",
          "Answer"
        ],
        "rows": [
          [
            "Whose book is this?",
            "who owns this book",
            "It's mine."
          ],
          [
            "Whose keys are these?",
            "who owns these keys",
            "They're Ali's."
          ],
          [
            "Whose is this?",
            "who owns this",
            "It's hers."
          ]
        ],
        "note": "A plural noun in the question takes are."
      },
      "sum": [
        "whose asks who owns something.",
        "Whose + noun: Whose bag is this?",
        "It can stand alone: Whose is this?",
        "Answer with mine, hers, theirs or a name with 's."
      ]
    },
    12: {
      "rule": "Simple Present Tense",
      "hook": "The simple present is for habits, facts and things that happen again and again.",
      "parts": [
        {
          "label": "Form",
          "formula": "I / you / we / they + verb   |   he / she / it + verb-s",
          "note": "The s only appears with he, she and it.",
          "ex": [
            "I work here.",
            "She works here."
          ]
        },
        {
          "label": "Negative",
          "formula": "don't / doesn't + base verb",
          "note": "After doesn't the verb loses its s.",
          "ex": [
            "I don't work here.",
            "He doesn't work here."
          ]
        },
        {
          "label": "Question",
          "formula": "Do / Does + subject + base verb ...?",
          "note": "Short answers: Yes, I do. / No, she doesn't.",
          "ex": [
            "Do you work here?",
            "Does he work here?"
          ]
        },
        {
          "label": "WH",
          "formula": "WH + do / does + subject + base verb ...?",
          "note": "The question word comes first, then do or does.",
          "ex": [
            "Where do you work?",
            "What does she want?"
          ]
        }
      ],
      "table": {
        "title": "The whole tense in one table",
        "head": [
          "Subject",
          "Positive",
          "Negative",
          "Question"
        ],
        "rows": [
          [
            "I / you / we / they",
            "work",
            "don't work",
            "Do you work?"
          ],
          [
            "he / she / it",
            "works",
            "doesn't work",
            "Does he work?"
          ]
        ],
        "note": "Time words: every day · usually · always · sometimes · never"
      },
      "sum": [
        "The simple present is for habits and facts.",
        "Add s with he, she and it in the positive.",
        "don't and doesn't build the negative, and the verb goes back to its base form.",
        "Do and Does build the question."
      ]
    },
    13: {
      "rule": "Present Continuous Tense",
      "hook": "The present continuous is for something happening now or around now.",
      "parts": [
        {
          "label": "Form",
          "formula": "am / is / are + V-ing",
          "note": "Be carries the tense, the main verb takes -ing.",
          "ex": [
            "I am working now.",
            "They are studying."
          ]
        },
        {
          "label": "Negative",
          "formula": "am not / isn't / aren't + V-ing",
          "note": "Put not after be.",
          "ex": [
            "I'm not working now.",
            "He isn't studying."
          ]
        },
        {
          "label": "Question",
          "formula": "Am / Is / Are + subject + V-ing ...?",
          "note": "Short answers: Yes, I am. / No, he isn't.",
          "ex": [
            "Are you working now?",
            "Is she studying?"
          ]
        },
        {
          "label": "WH",
          "formula": "WH + am / is / are + subject + V-ing ...?",
          "note": "The question word comes first.",
          "ex": [
            "What are you doing?",
            "Where is he going?"
          ]
        }
      ],
      "table": {
        "title": "The present continuous",
        "head": [
          "Subject",
          "Positive",
          "Negative",
          "Question"
        ],
        "rows": [
          [
            "I",
            "I am working",
            "I'm not working",
            "Am I working?"
          ],
          [
            "he / she / it",
            "He is working",
            "He isn't working",
            "Is he working?"
          ],
          [
            "you / we / they",
            "They are working",
            "They aren't working",
            "Are they working?"
          ]
        ],
        "note": "Spelling: double the last letter in short verbs, drop the e before -ing: run → running, write → writing"
      },
      "sum": [
        "am, is, are plus V-ing.",
        "Use it for something happening now or in this period.",
        "Negative with not after be, question by putting be first.",
        "Time words: now · at the moment · Look! · Listen!"
      ]
    },
    14: {
      "rule": "Be vs Do",
      "hook": "Every sentence has one helping verb: be for identity and states, do for actions.",
      "parts": [
        {
          "label": "Be sentences",
          "formula": "subject + am / is / are + noun or adjective",
          "note": "There is no other verb in a be sentence.",
          "ex": [
            "She is a doctor.",
            "They are tired."
          ]
        },
        {
          "label": "Do sentences",
          "formula": "subject + verb (+ s)",
          "note": "The do only appears in negatives and questions.",
          "ex": [
            "She works here.",
            "They live in Cairo."
          ]
        },
        {
          "label": "Negative and question",
          "formula": "Is she ...?   |   Does she ...?",
          "note": "Never use both: Is she a doctor? not Does she be a doctor?",
          "ex": [
            "Is she a doctor?",
            "Does she work here?"
          ]
        },
        {
          "label": "WH",
          "formula": "Where is she?   |   Where does she work?",
          "note": "Choose the helper that matches the sentence.",
          "ex": [
            "Where is she?",
            "Where does she work?"
          ]
        }
      ],
      "table": {
        "title": "Which helper in each sentence",
        "head": [
          "Sentence",
          "Question",
          "Negative"
        ],
        "rows": [
          [
            "She is a doctor.",
            "Is she a doctor?",
            "She isn't a doctor."
          ],
          [
            "She works here.",
            "Does she work here?",
            "She doesn't work here."
          ]
        ],
        "note": "Do is also a normal verb meaning to perform: I do my homework. As a helper it never takes s; the s goes to does."
      },
      "sum": [
        "be is am, is, are, and it stands alone.",
        "do and does are the helpers for normal verbs.",
        "With be there is no do: Is she ...?",
        "After does the verb goes back to its base form."
      ]
    },
    15: {
      rule: 'Simple Past Tense',
      hook: 'Use the simple past for an action that finished at a known time in the past.',
      parts: [
        { label: 'Form', formula: 'Subject + past form',
          note: 'Regular verbs add -ed. Irregular verbs have their own past form.',
          ex: ['I worked late yesterday.', 'She went home early.'] },
        { label: 'Negative', formula: 'Subject + did not (didn\'t) + base verb',
          note: 'After didn\'t, the verb goes back to its base form.',
          ex: ['I didn\'t work yesterday.', 'She didn\'t go home early.'] },
        { label: 'Question', formula: 'Did + subject + base verb?',
          note: 'Short answers: Yes, I did. / No, I didn\'t.',
          ex: ['Did you work yesterday?', 'Did she go home early?'] },
        { label: 'WH', formula: 'WH + did + subject + base verb?',
          note: 'Where, when, why, what and how come first.',
          ex: ['Where did you go last night?', 'Why did she leave early?'] }
      ],
      table: {
        title: 'Regular and irregular verbs',
        head: ['Verb', 'Past', 'Example'],
        rows: [
          ['work', 'worked', 'I worked all day.'],
          ['play', 'played', 'We played football.'],
          ['go', 'went', 'She went home.'],
          ['see', 'saw', 'I saw him yesterday.'],
          ['eat', 'ate', 'They ate at eight.'],
          ['buy', 'bought', 'He bought a car.']
        ],
        note: 'Time words: yesterday · last week · two days ago · in 2020'
      },
      sum: [
        'The simple past describes a finished action at a known past time.',
        'Regular verbs add -ed; irregular verbs take their own past form.',
        'Negative: didn\'t + base verb.',
        'Question: Did + subject + base verb?',
        'WH questions: Where did you go?'
      ]
    },
    16: {
      "rule": "Continuous Past Tense",
      "hook": "The past continuous is for something that was happening at a time in the past.",
      "parts": [
        {
          "label": "Form",
          "formula": "was / were + V-ing",
          "note": "was with I, he, she, it; were with you, we, they.",
          "ex": [
            "I was working at eight.",
            "They were playing outside."
          ]
        },
        {
          "label": "Negative",
          "formula": "wasn't / weren't + V-ing",
          "note": "Put not after was or were.",
          "ex": [
            "I wasn't working.",
            "They weren't playing."
          ]
        },
        {
          "label": "Question",
          "formula": "Was / Were + subject + V-ing ...?",
          "note": "Short answers: Yes, I was. / No, they weren't.",
          "ex": [
            "Were you working at eight?",
            "Was she sleeping?"
          ]
        },
        {
          "label": "WH",
          "formula": "WH + was / were + subject + V-ing ...?",
          "note": "The question word comes first.",
          "ex": [
            "What were you doing?",
            "Where was he going?"
          ]
        }
      ],
      "table": {
        "title": "The past continuous",
        "head": [
          "Subject",
          "Positive",
          "Negative"
        ],
        "rows": [
          [
            "I / he / she / it",
            "was working",
            "wasn't working"
          ],
          [
            "you / we / they",
            "were working",
            "weren't working"
          ]
        ],
        "note": "The difference: the simple past is a finished action, the past continuous is an action that was in progress at that time."
      },
      "sum": [
        "was or were plus V-ing.",
        "was with I, he, she, it; were with you, we, they.",
        "Use it for something in progress, often interrupted by another action.",
        "Negative wasn't or weren't, question by putting was or were first."
      ]
    },
    17: {
      "rule": "Conjunctions: When / While",
      "hook": "When and while join two past actions: one was in progress, the other happened in the middle of it.",
      "parts": [
        {
          "label": "While",
          "formula": "while + past continuous",
          "note": "While introduces the longer action.",
          "ex": [
            "While I was walking, I saw him.",
            "While she was cooking, the phone rang."
          ]
        },
        {
          "label": "When",
          "formula": "when + past simple",
          "note": "When introduces the action that happened.",
          "ex": [
            "I was walking when I saw him.",
            "He called when I was sleeping."
          ]
        },
        {
          "label": "The same idea",
          "formula": "long action + past continuous",
          "note": "Swap the order and the meaning stays the same.",
          "ex": [
            "While I was studying, it started to rain.",
            "It started to rain when I was studying."
          ]
        },
        {
          "label": "When with a period",
          "formula": "When I was young, ...",
          "note": "When can also open a period of time, and then it takes the past continuous or past simple.",
          "ex": [
            "When I was young, I lived in Cairo.",
            "When I was a student, I worked part time."
          ]
        }
      ],
      "table": {
        "title": "Which goes with which",
        "head": [
          "Word",
          "Goes with",
          "Example"
        ],
        "rows": [
          [
            "while",
            "past continuous",
            "While I was walking, I saw him."
          ],
          [
            "when",
            "past simple",
            "I was walking when I saw him."
          ]
        ],
        "note": "Both join the same idea: one action was in progress, the other happened during it."
      },
      "sum": [
        "while goes with the past continuous.",
        "when goes with the past simple.",
        "The longer action takes the continuous, the shorter one takes the simple past.",
        "when can also open a period: When I was young ..."
      ]
    },
    18: {
      "rule": "Simple Future Tense",
      "hook": "Will plus the base verb talks about the future: decisions, predictions and promises.",
      "parts": [
        {
          "label": "Form",
          "formula": "will + base verb",
          "note": "Will never changes: it is the same with every subject.",
          "ex": [
            "They will travel tomorrow.",
            "I will call you."
          ]
        },
        {
          "label": "Negative",
          "formula": "won't + base verb",
          "note": "won't is the short form of will not.",
          "ex": [
            "They won't travel.",
            "She won't be late."
          ]
        },
        {
          "label": "Question",
          "formula": "Will + subject + base verb ...?",
          "note": "Short answers: Yes, I will. / No, I won't.",
          "ex": [
            "Will they travel?",
            "Will you help me?"
          ]
        },
        {
          "label": "WH",
          "formula": "WH + will + subject + base verb ...?",
          "note": "The question word comes first.",
          "ex": [
            "When will they travel?",
            "Where will you go?"
          ]
        }
      ],
      "table": {
        "title": "The simple future",
        "head": [
          "Sentence",
          "Shape",
          "Example"
        ],
        "rows": [
          [
            "Positive",
            "will + base verb",
            "They will travel."
          ],
          [
            "Negative",
            "won't + base verb",
            "They won't travel."
          ],
          [
            "Question",
            "Will + subject + base verb",
            "Will they travel?"
          ]
        ],
        "note": "Time words: tomorrow · next week · soon · in the future"
      },
      "sum": [
        "will plus the base verb, the same with every subject.",
        "Use it for predictions and decisions made now.",
        "Negative: won't plus the base verb.",
        "Question: Will + subject + base verb?"
      ]
    },
    19: {
      "rule": "Comparative Adjectives",
      "hook": "Compare two things with -er than, or more ... than for long adjectives.",
      "parts": [
        {
          "label": "Short adjectives",
          "formula": "adjective + er + than",
          "note": "One-syllable adjectives take er.",
          "ex": [
            "He is taller than me.",
            "This room is bigger than that one."
          ]
        },
        {
          "label": "Long adjectives",
          "formula": "more + adjective + than",
          "note": "Two syllables or more usually take more.",
          "ex": [
            "It is more interesting than the first one.",
            "She is more careful than him."
          ]
        },
        {
          "label": "Irregular",
          "formula": "good → better · bad → worse",
          "note": "These do not take er or more.",
          "ex": [
            "This one is better than that.",
            "The weather is worse than yesterday."
          ]
        },
        {
          "label": "Watch out",
          "formula": "than, not from",
          "note": "English uses than for the comparison word.",
          "ex": [
            "older than me",
            "more expensive than this"
          ]
        }
      ],
      "table": {
        "title": "Comparing two things",
        "head": [
          "Adjective",
          "Comparative",
          "Example"
        ],
        "rows": [
          [
            "tall (short)",
            "taller than",
            "He is taller than me."
          ],
          [
            "interesting (long)",
            "more interesting than",
            "It is more interesting than the first one."
          ],
          [
            "good",
            "better than",
            "This one is better than that."
          ],
          [
            "bad",
            "worse than",
            "The weather is worse than yesterday."
          ]
        ],
        "note": "Comparison is between two things only. For more than two, use the superlative."
      },
      "sum": [
        "Comparison is between two things only.",
        "Short adjectives: er + than. Long adjectives: more + than.",
        "Irregular: better, worse, further.",
        "Spelling: bigger, easier."
      ]
    },
    20: {
      "rule": "Superlative Adjectives",
      "hook": "The superlative compares one thing with a whole group: the tallest, the most interesting.",
      "parts": [
        {
          "label": "Short adjectives",
          "formula": "the + adjective + est",
          "note": "One-syllable adjectives take est, with the before them.",
          "ex": [
            "He is the tallest in the class.",
            "This is the biggest room."
          ]
        },
        {
          "label": "Long adjectives",
          "formula": "the most + adjective",
          "note": "Two syllables or more take the most.",
          "ex": [
            "It is the most interesting book.",
            "She is the most careful student."
          ]
        },
        {
          "label": "Irregular",
          "formula": "good → the best · bad → the worst",
          "note": "These do not take est or most.",
          "ex": [
            "She is the best student.",
            "It is the worst day."
          ]
        },
        {
          "label": "Watch out",
          "formula": "in + place or group",
          "note": "Use in with the group you compare against.",
          "ex": [
            "the tallest in the class",
            "the best in the school"
          ]
        }
      ],
      "table": {
        "title": "The best of the group",
        "head": [
          "Adjective",
          "Superlative",
          "Example"
        ],
        "rows": [
          [
            "tall",
            "the tallest",
            "He is the tallest in the class."
          ],
          [
            "interesting",
            "the most interesting",
            "It is the most interesting book."
          ],
          [
            "good",
            "the best",
            "She is the best student."
          ],
          [
            "bad",
            "the worst",
            "It is the worst day."
          ]
        ],
        "note": "Comparative compares two (taller than); superlative compares with the whole group (the tallest)."
      },
      "sum": [
        "The superlative compares one thing with a whole group.",
        "Short adjectives: the + est. Long adjectives: the most + adjective.",
        "Irregular: the best, the worst, the furthest.",
        "Use in with the place or group."
      ]
    },
  };

  /* محتوى كتاب القواعد المطبوع: شرح قصير + رسم + مثال لكل عنصر ولكل نقطة. */
  var GX_BOOK = {
    1: {"line": "A before a consonant sound, an before a vowel sound.", "shape": "pair", "elements": [["a", "consonant sound", "I have a small bird."], ["an", "vowel sound", "She has an apple."]], "points": [["Use it for one thing, not a special one.", "I see a cat."]], "watch": ["The sound decides, not the letter.", "an hour · a university"]},
    2: {"line": "This for one thing near you, that for one thing further away.", "shape": "nearfar", "elements": [["this", "one, near", "This is my book."], ["that", "one, far", "That is your car."]], "points": [["Both are for one thing.", "This book is new."]], "watch": ["Never \"this books\".", "this book · these books"]},
    3: {"line": "These for many things near you, those for many things further away.", "shape": "nearfar", "elements": [["these", "many, near", "These are my books."], ["those", "many, far", "Those are my pens."]], "points": [["Both take are.", "These are my books."]], "watch": ["Never \"these is\".", "these are · those are"]},
    4: {"line": "am, is, are: saying what something is.", "shape": "stack", "elements": [["I", "am", "I am a teacher."], ["he · she · it", "is", "She is my sister."], ["we · you · they", "are", "They are at home."]], "points": [["Negative: is not, are not.", "The tea is not hot."]], "watch": ["Never \"I is\".", "I am ready."]},
    5: {"line": "Six words that start a question.", "shape": "hub", "elements": [["where", "a place", "Where is the bathroom?"], ["what", "a thing", "What is your name?"], ["who", "a person", "Who is your teacher?"], ["when", "a time", "When is the lesson?"], ["why", "a reason", "Why are you late?"], ["how", "the way", "How do you go to school?"]], "points": [["The question word comes first.", "Where is my bag?"]], "watch": ["Yes or no questions have no question word.", "Are you ready?"], "center": ["?", "question word"]},
    6: {"line": "The word that describes a noun.", "shape": "pair", "elements": [["before the noun", "adjective + noun", "a small boy"], ["after is", "noun + is + adjective", "The boy is small."]], "points": [["It tells size, colour and kind.", "a red car · a kind man"]], "watch": ["The adjective never takes s.", "two small boys"]},
    7: {"line": "Things you can count, and things you cannot.", "shape": "pair", "elements": [["countable", "many + noun", "many books"], ["uncountable", "much + noun", "much water"]], "points": [["You can count a countable noun.", "one book, two books"], ["You cannot count an uncountable one.", "water · tea · money"]], "watch": ["No a or an with uncountable nouns.", "some water, not a water"]},
    8: {"line": "How a noun becomes more than one.", "shape": "row3", "elements": [["+ s", "most nouns", "two books"], ["+ es", "after s, sh, ch, x", "two boxes"], ["change", "you learn these", "one child, two children"]], "points": [["Two or more of the same thing.", "We have forty students."]], "watch": ["One child, but two children.", "three children"]},
    9: {"line": "How much, and how many.", "shape": "row3", "elements": [["a few · many", "countable", "a few books"], ["a little · much", "uncountable", "a little water"], ["some · a lot of", "both", "some tea · a lot of books"]], "points": [["Some in a positive sentence.", "I have some money."]], "watch": ["Any in a question.", "Do you have any tea?"]},
    10: {"line": "A word instead of a noun, and a word for who owns it.", "shape": "stack", "elements": [["I → my", "my book", "This is my book."], ["you → your", "your bag", "Your bag is here."], ["he → his", "his car", "His car is new."], ["she → her", "her pen", "Her pen is red."], ["we → our", "our house", "Our house is small."], ["they → their", "their room", "Their room is clean."]], "points": [["The pronoun stands instead of the noun.", "She is my mother."]], "watch": ["Never \"he car\".", "his car"]},
    11: {"line": "Asking who owns something.", "shape": "flow", "elements": [["Whose bag is this?", "the question", "It is Ali’s bag."], ["It is Ali’s.", "the answer", "The bag is his."]], "points": [["Add ’s to the owner.", "It is the boy’s ball."]], "watch": ["Never \"It is Ali\".", "It is Ali’s."]},
    12: {"line": "Things that are true, and things you do again and again.", "shape": "stack", "elements": [["I · you · we · they", "verb", "They play in the garden."], ["he · she · it", "verb + s", "He works every day."]], "points": [["A habit, again and again.", "I drink tea every morning."]], "watch": ["Never \"he work\".", "he works"]},
    13: {"line": "Something happening right now.", "shape": "flow", "elements": [["am · is · are", "helper verb", "He is in the room."], ["verb + ing", "the action", "He is sitting."]], "points": [["Right now, at this minute.", "I am reading now."]], "watch": ["Never \"he is sit\".", "he is sitting"]},
    14: {"line": "Two helper verbs, two different jobs.", "shape": "pair", "elements": [["be", "what or where it is", "She is at school."], ["do", "questions and negatives", "Do you like tea?"]], "points": [["Negative with do: does not.", "The poor man does not have money."]], "watch": ["Never \"does not has\".", "does not have"]},
    15: {"line": "Something that finished.", "shape": "timeline", "elements": [["yesterday", "finished", "She cooked dinner last night."], ["last week", "finished", "We visited the school."], ["many change", "go → went", "He went home."]], "points": [["Negative: did not + verb.", "I did not go."]], "watch": ["Never \"did not went\".", "did not go"]},
    16: {"line": "Something that was happening.", "shape": "overlap", "elements": [["long action", "was · were + ing", "I was reading."], ["short action", "when + past", "He called."]], "points": [["was with I, he, she, it.", "She was cooking."], ["were with we, you, they.", "They were playing."]], "watch": ["Never \"I were\".", "I was"]},
    17: {"line": "Two actions joined together.", "shape": "join", "elements": [["while", "two actions at once", "A child swims while an adult swims."], ["when", "one action, then the other", "I was reading when he called."]], "points": [["While often takes verb + ing.", "While I was reading, he called."]], "watch": ["While takes the long action.", "While I was reading …"]},
    18: {"line": "Something that will happen later.", "shape": "timeline", "elements": [["will + verb", "later", "I will call you tomorrow."], ["will not", "negative", "He will not come."], ["next week", "a time word", "We will meet next week."]], "points": [["Time words: tomorrow, next week.", "I will see you tomorrow."]], "watch": ["Never \"will to\".", "I will go"]},
    19: {"line": "Comparing two things.", "shape": "ladder", "elements": [["tall", "the first", "My brother is tall."], ["taller", "short word: + er", "My brother is taller than me."], ["more beautiful", "long word: more", "This car is more beautiful."]], "points": [["Comparing two things.", "This book is better than that one."]], "watch": ["Never \"more better\".", "better"]},
    20: {"line": "The one at the top of the whole group.", "shape": "ladder", "elements": [["tall", "the group", "The boys are tall."], ["the tallest", "short word: the + est", "He is the tallest boy."], ["the most beautiful", "long word: the most", "This is the most beautiful room."]], "points": [["One against the whole group.", "This is the biggest room in the house."]], "watch": ["Never \"the most biggest\".", "the biggest"]},
  };

  /* ---------- أدوات ---------- */
  function gxEsc(v){
    return String(v == null ? '' : v).replace(/[&<>"]/g, function(c){
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c];
    });
  }
  /* اتجاه النص: إنجليزي شمال-يمين، عربي يمين-شمال، عشان الحروف والعلامات متتقلبش */
  function gxDir(v){
    return /[\u0600-\u06FF]/.test(String(v == null ? '' : v)) ? 'rtl' : 'ltr';
  }
  function gxCatIsGrammar(cat){
    if(!cat) return false;
    return /القواعد|grammar/i.test(String(cat.name || ''));
  }
  function gxCurCat(){
    try{
      var arr = (typeof categories !== 'undefined' && categories) ? categories : [];
      for(var i = 0; i < arr.length; i++){ if(String(arr[i].id) === String(currentCategoryId)) return arr[i]; }
    }catch(e){}
    return null;
  }
  function gxIsGrammar(){ return gxCatIsGrammar(gxCurCat()); }
  /* درس القواعد مش درس كلمات: بنستثنيه من مولّد اختبار الكلمات */
  function gxLessonIsGrammar(l){
    if(!l) return false;
    try{
      var cats = (typeof categories !== 'undefined' && categories) ? categories : [];
      for(var i = 0; i < cats.length; i++){ if(String(cats[i].id) === String(l.category_id)) return gxCatIsGrammar(cats[i]); }
    }catch(e){}
    return false;
  }
  function gxNumOf(r){
    var m = /lesson\s*(\d+)/i.exec(String(r && r.word_en || ''));
    if(m) return parseInt(m[1], 10);
    return (parseInt(r && r.order_index, 10) || 0) + 1;
  }

  /* ---------- قراءة صفوف القواعد من داتا المستر ---------- */
  function gxLoadRows(cb){
    if(cb) GX.cbs.push(cb);
    if(GX.loading) return;
    var ids = [];
    try{ ids = (lessons || []).map(function(l){ return l.id; }); }catch(e){}
    if(!ids.length) return;
    var key = ids.join(',');
    if(GX.cacheKey === key && GX.rows.length){ var q = GX.cbs; GX.cbs = []; q.forEach(function(f){ try{ f(); }catch(e){} }); return; }
    GX.loading = true;
    _supabase.from('course').select('id,word_en,word_ar,example_en,example_ar,order_index,created_at,lesson_id,level,image_url,video_url,video_title').in('lesson_id', ids).order('order_index', { ascending: true })
      .then(function(res){
        if(!res.error && res.data){ GX.rows = res.data; GX.cacheKey = key; }
        GX.loading = false;
        var list = GX.cbs; GX.cbs = [];
        list.forEach(function(f){ try{ f(); }catch(e){} });
      }, function(){ GX.loading = false; });
  }

  function gxBuildItems(src){
    if(!src || !src.length) return [];
    var rank = {};
    try{ (lessons || []).forEach(function(l, i){ rank[String(l.id)] = i; }); }catch(e){}
    var hasRank = Object.keys(rank).length > 0;
    var out = [];
    src.forEach(function(r){
      if(!r || !r.word_en) return;
      if(hasRank && rank[String(r.lesson_id)] === undefined) return;
      out.push({
        n: gxNumOf(r),
        rule: r.example_en || r.word_en,
        ar: r.example_ar || '',
        rank: rank[String(r.lesson_id)] != null ? rank[String(r.lesson_id)] : 0,
        ord: parseInt(r.order_index, 10) || 0
      });
    });
    out.sort(function(a, b){ return (a.rank - b.rank) || (a.ord - b.ord); });
    var seen = {};
    return out.filter(function(it){ if(seen[it.n]) return false; seen[it.n] = 1; return true; });
  }

  function gxItems(){
    var out = gxBuildItems(GX.rows);
    if(!out.length && typeof DC !== 'undefined' && DC.ready){
      var src = [];
      try{ (lessons || []).forEach(function(l){ (DC.wordsFor(l.id) || []).forEach(function(r){ src.push(r); }); }); }catch(e){}
      out = gxBuildItems(src);
    }
    if(!out.length) out = gxBuildItems(currentWordsList);
    if(out.length) out.unshift({ n: 0, rule: GX_OVERVIEW.rule, ar: GX_OVERVIEW.ar, rank: -1, ord: -1 });
    return out;
  }

  function gxSelItem(){
    var items = gxItems();
    if(!items.length) return null;
    for(var i = 0; i < items.length; i++){ if(items[i].n === GX.sel) return items[i]; }
    GX.sel = items[0].n;
    return items[0];
  }

  /* ---------- التبويبات فوق ---------- */
  function gxNav(){
    if(!gxIsGrammar()) return false;
    var nav = document.getElementById('lessonsNav');
    if(!nav) return false;
    var items = gxItems();
    if(!items.length){
      nav.innerHTML = '';
      gxLoadRows(function(){ try{ renderLessonsNav(); renderWordsGrid(); }catch(e){} });
      return true;
    }
    if(GX.sel == null){ GX.sel = items[0].n; }
    nav.style.display = '';
    nav.innerHTML = items.map(function(it){
      return '<div class="unit-tab lesson-tab gx-tab' + (it.n === GX.sel ? ' active' : '') + '" data-gxn="' + it.n + '">'
        + (it.n === 0 ? '<i class="fa-solid fa-layer-group" style="margin-left:2px"></i><span class="gx-tab-t" dir="ltr">Overview</span>'
                      : '<span class="gx-tab-n">' + it.n + '</span><span class="gx-tab-t" dir="' + gxDir(it.rule) + '">' + gxEsc(it.rule) + '</span>') + '</div>';
    }).join('');
    try{ var act = nav.querySelector('.gx-tab.active'); if(act && act.scrollIntoView) act.scrollIntoView({ block: 'nearest', inline: 'center' }); }catch(e){}
    Array.prototype.forEach.call(nav.querySelectorAll('.gx-tab'), function(el){
      el.onclick = function(){
        GX.sel = parseInt(el.getAttribute('data-gxn'), 10);
        Array.prototype.forEach.call(nav.querySelectorAll('.gx-tab'), function(x){ x.classList.remove('active'); });
        el.classList.add('active');
        try{ pauseSpeaking(); }catch(e){}
        gxRender();
        try{
          var wc = document.getElementById('wordsContainer');
          if(wc) wc.scrollIntoView({ block: 'start', behavior: 'smooth' });
        }catch(e){}
      };
    });
    return true;
  }

  /* ---------- عرض الدرس ---------- */
  function gxTableHTML(tb){
    if(!tb) return '';
    function cellHTML(cell, isHead){
      var lines = Array.isArray(cell) ? cell : String(cell).split('\n');
      var txt = lines.join(' ');
      var hasAr = /[\u0600-\u06FF]/.test(txt);
      var hasLat = /[A-Za-z]/.test(txt);
      var formula = hasLat && /[+\u2192\u2190()]/.test(txt);
      var cls = '', dir = ' dir="' + gxDir(txt) + '"';
      if(!hasAr){
        cls = (txt.indexOf('·') >= 0) ? ' class="gx-c-en"' : ' class="gx-c-lat"';
      } else if(formula){
        dir = ' dir="ltr"';
        cls = ' class="gx-c-fx"';
      }
      var inner = lines.length > 1
        ? lines.map(function(l){ return '<span class="gx-c-line">' + l + '</span>'; }).join('')
        : cell;
      return '<td' + cls + dir + '>' + inner + '</td>';
    }
    var head = '<tr>' + tb.head.map(function(h){ return '<th dir="' + gxDir(h) + '">' + h + '</th>'; }).join('') + '</tr>';
    var body = tb.rows.map(function(row){
      return '<tr>' + row.map(function(cell){ return cellHTML(cell); }).join('') + '</tr>';
    }).join('');
    if(tb.foot && tb.foot.length){
      body += '<tr class="gx-tbl-foot">' + tb.foot.map(function(cell){ return cellHTML(cell); }).join('') + '</tr>';
    }
    var cols = tb.colw ? '<colgroup>' + tb.colw.map(function(w){ return '<col style="width:' + w + '">'; }).join('') + '</colgroup>' : '';
    return '<div class="gx-sec">'
      + '<div class="gx-sec-h"><i class="gx-ic-a fa-solid fa-table-list"></i>' + gxEsc(tb.title || 'القاعدة في جدول') + '</div>'
      + '<div class="gx-tbl-wrap"><table class="gx-tbl' + (tb.big ? ' gx-tbl-big' : '') + '" dir="ltr">' + cols + '<thead>' + head + '</thead><tbody>' + body + '</tbody></table></div>'
      + (tb.note ? '<div class="gx-note">' + tb.note + (tb.noteEn ? '<div class="gx-note-en" dir="ltr">' + gxEsc(tb.noteEn) + '</div>' : '') + '</div>' : '')
      + '</div>';
  }

  function gxPartsHTML(c){
    if(!c.parts || !c.parts.length) return '';
    return '<div class="gx-parts">' + c.parts.map(function(pt){
      var ex = (pt.ex || []).map(function(x, i){
        return '<div class="gx-pex"><span class="gx-pex-n">' + (i + 1) + '</span>'
          + '<span class="gx-pex-t" dir="' + gxDir(x) + '">' + gxEsc(x) + '</span>'
          + '<button type="button" class="gx-say" data-say="' + gxEsc(x) + '" title="Listen">🔊</button></div>';
      }).join('');
      return '<div class="gx-part">'
        + '<div class="gx-part-h" dir="' + gxDir(pt.label) + '"><span class="gx-dot"></span><span class="gx-part-t">' + gxEsc(pt.label) + '</span></div>'
        + '<div class="gx-form" dir="' + gxDir(pt.formula) + '">' + gxEsc(pt.formula) + '</div>'
        + (pt.note ? '<div class="gx-pnote" dir="' + gxDir(pt.note) + '">' + gxEsc(pt.note) + '</div>' : '')
        + ex
        + '</div>';
    }).join('') + '</div>';
  }

  /* ---------- رسم القاعدة زي صفحة الكتاب المطبوع ---------- */
  function gxbHTML(b){
    var ac = ['', 'ac2', 'ac3', 'ac4'];
    function node(el, i){
      return '<div class="gxb-node ' + ac[i % 4] + '">'
        + '<div class="gxb-l" dir="' + gxDir(el[0]) + '"><i></i><span class="gxb-l-t">' + gxEsc(el[0]) + '</span></div>'
        + '<div class="gxb-g" dir="' + gxDir(el[1]) + '">' + gxEsc(el[1]) + '</div>'
        + '<div class="gxb-e" dir="' + gxDir(el[2]) + '"><span>' + gxEsc(el[2]) + '</span>'
        + '<button type="button" class="gx-say" data-say="' + gxEsc(el[2]) + '" title="Listen">🔊</button></div>'
        + '</div>';
    }
    var els = b.elements || [], sh = b.shape || 'pair', body = '';
    if(sh === 'stack'){
      body = '<div class="gxb-draw sh-stack">' + els.map(node).join('') + '</div>';
    } else if(sh === 'nearfar'){
      body = '<div class="gxb-draw sh-nearfar">' + els.map(node).join('') + '</div>';
    } else if(sh === 'row3'){
      body = '<div class="gxb-draw sh-row3">' + els.map(node).join('') + '</div>';
    } else if(sh === 'flow'){
      var f = []; els.forEach(function(el, i){ if(i) f.push('<div class="gxb-arrow">↓</div>'); f.push(node(el, i)); });
      body = '<div class="gxb-draw sh-flow">' + f.join('') + '</div>';
    } else if(sh === 'join'){
      var j = []; els.forEach(function(el, i){ if(i) j.push('<div class="gxb-mid">and</div>'); j.push(node(el, i)); });
      body = '<div class="gxb-draw sh-join">' + j.join('') + '</div>';
    } else if(sh === 'timeline'){
      body = '<div class="gxb-draw sh-timeline">' + els.map(function(el, i){
        return '<div class="gxb-col"><span class="gxb-dot"></span>' + node(el, i) + '</div>';
      }).join('') + '</div>';
    } else if(sh === 'overlap'){
      body = '<div class="gxb-draw sh-overlap">' + els.map(node).join('') + '</div>';
    } else if(sh === 'ladder'){
      body = '<div class="gxb-draw sh-ladder">' + els.map(node).join('') + '</div>';
    } else if(sh === 'hub'){
      var core = b.center || ['?', ''];
      body = '<div class="gxb-draw sh-hub">'
        + '<div class="gxb-core"><div class="q">' + gxEsc(core[0]) + '</div><div class="c">' + gxEsc(core[1]) + '</div></div>'
        + '<div class="gxb-grid">' + els.map(node).join('') + '</div></div>';
    } else {
      body = '<div class="gxb-draw sh-pair">' + els.map(node).join('') + '</div>';
    }
    var pts = '';
    if(b.points && b.points.length){
      pts = '<div class="gxb-pts">' + b.points.map(function(pt, i){
        return '<div class="gxb-pt"><span class="n">' + (i + 1) + '</span><span class="t" dir="' + gxDir(pt[0]) + '">' + gxEsc(pt[0])
          + '<span class="e" dir="' + gxDir(pt[1]) + '">' + gxEsc(pt[1]) + '</span></span></div>';
      }).join('') + '</div>';
    }
    var warn = '';
    if(b.watch && b.watch.length){
      warn = '<div class="gxb-warn"><span class="tag" dir="ltr">Watch out</span><span class="t" dir="' + gxDir(b.watch[0]) + '">' + gxEsc(b.watch[0])
        + '<span class="e" dir="' + gxDir(b.watch[1]) + '">' + gxEsc(b.watch[1]) + '</span></span></div>';
    }
    return '<div class="gxb">' + body + pts + warn + '</div>';
  }

  function gxLessonHTML(it){
    var c = (it.n === 0) ? GX_OVERVIEW : (GX_LESSONS[it.n] || null);
    var items = gxItems();
    var total = items.filter(function(x){ return x.n > 0; }).length;
    var idx = 0;
    for(var i = 0; i < items.length; i++){ if(items[i].n === it.n){ idx = i; break; } }

    var en = !!(c && (c.enLesson || (c.parts && c.parts.length)));
    var bk = GX_BOOK[it.n] || null;
    var det = false;
    var html = '<div class="gx-wrap' + (en ? ' gx-en' : '') + '">';
    html += '<div class="gx-hero">'
      + '<div class="gx-chip"><i class="fa-solid fa-' + (it.n === 0 ? 'layer-group' : 'book-open') + '"></i> '
      + (it.n === 0 ? 'قواعد · نظرة عامة' : 'قواعد · الدرس ' + it.n + ' من ' + total) + '</div>'
      + '<div class="gx-rule" dir="ltr">' + gxEsc(it.rule) + '</div>'
      + (it.ar ? '<div class="gx-rule-ar">' + gxEsc(it.ar) + '</div>' : '')
      + (bk ? '<div class="gx-hook" dir="' + gxDir(bk.line) + '">' + gxEsc(bk.line) + '</div>'
             : (c && c.hook ? '<div class="gx-hook" dir="' + gxDir(c.hook) + '">' + gxEsc(c.hook) + '</div>' : ''))
      + (c && c.formula && !(c.parts && c.parts.length) ? '<div class="gx-formula" dir="ltr">' + gxEsc(c.formula) + '</div>' : '')
      + '</div>';

    if(!c){
      html += '<div class="gx-soon"><div class="gx-soon-t">الدرس ده لسه بيتكتب 📝</div>'
        + '<div class="gx-soon-s">قاعدة الدرس زي ما المستر كاتبها: <span class="gx-e">' + gxEsc(it.rule) + '</span>'
        + (it.ar ? ' — ' + gxEsc(it.ar) : '') + '</div></div></div>';
      return html;
    }

    if(bk){
      html += gxbHTML(bk);
      det = !!((c.parts && c.parts.length) || c.table || (c.sum && c.sum.length)
            || (c.explain && c.explain.length) || (c.ar && c.ar.length) || (c.en && c.en.length));
      if(det){
        html += '<details class="gxb-more"><summary>شرح أوسع وأمثلة أكتر</summary><div class="gxb-more-b">';
        if(c.hook) html += '<div class="gx-p">' + c.hook + '</div>';
      }
    }

    if(c.parts && c.parts.length){
      html += gxPartsHTML(c);
    }

    if(c.explain && c.explain.length){
      html += '<div class="gx-sec"><div class="gx-sec-h"><i class="fa-solid fa-lightbulb"></i> الفكرة ببساطة</div>'
        + c.explain.map(function(p){ return '<div class="gx-p">' + p + '</div>'; }).join('')
        + '</div>';
    }

    html += gxTableHTML(c.table);

    if(c.ar && c.ar.map && c.ar.length){
      html += '<div class="gx-sec"><div class="gx-sec-h"><i class="gx-ic-p fa-solid fa-comment-dots"></i> أمثلة عربي</div>'
        + c.ar.map(function(ex, i){
            return '<div class="gx-ex"><div class="gx-ex-n">' + (i + 1) + '</div><div class="gx-ex-b">'
              + '<div class="gx-ex-t">' + ex.t + '</div>'
              + (ex.en ? '<div class="gx-ex-en" dir="ltr">' + gxEsc(ex.en) + '</div>' : '')
              + (ex.note ? '<div class="gx-ex-note">' + ex.note + '</div>' : '')
              + '</div></div>';
          }).join('')
        + '</div>';
    }

    if(c.en && c.en.map && c.en.length){
      html += '<div class="gx-sec"><div class="gx-sec-h"><i class="gx-ic-t fa-solid fa-comment"></i> أمثلة إنجليزي</div>'
        + c.en.map(function(ex, i){
            return '<div class="gx-ex en"><div class="gx-ex-n">' + (i + 1) + '</div><div class="gx-ex-b">'
              + '<div class="gx-ex-line"><div class="gx-ex-t">' + gxEsc(ex.t) + '</div>'
              + '<button type="button" class="gx-say" data-say="' + gxEsc(ex.t) + '" title="اسمعها">🔊</button></div>'
              + (ex.ar ? '<div class="gx-ex-ar">' + gxEsc(ex.ar) + '</div>' : '')
              + '</div></div>';
          }).join('')
        + '</div>';
    }

    if(c.sum && c.sum.length){
      html += '<div class="gx-sec gx-sum"><div class="gx-sec-h"><i class="gx-ic-t fa-solid fa-circle-check"></i> ' + (en ? 'Summary' : 'الخلاصة') + '</div>'
        + '<ul>' + c.sum.map(function(s){ return '<li dir="' + gxDir(s) + '"><span>' + s + '</span></li>'; }).join('') + '</ul></div>';
    }

    if(det) html += '</div></details>';

    html += '<div class="gx-nav2">'
      + '<button type="button" class="gx-prev" data-gxgo="' + (idx - 1) + '"' + (idx <= 0 ? ' disabled' : '') + '>→ الدرس اللي قبله</button>'
      + '<button type="button" class="gx-next" data-gxgo="' + (idx + 1) + '"' + (idx >= total - 1 ? ' disabled' : '') + '>الدرس اللي بعده ←</button>'
      + '</div>';

    html += '</div>';
    return html;
  }

  function gxRender(){
    var wc = document.getElementById('wordsContainer');
    if(!wc) return;
    var items = gxItems();
    if(!items.length){
      wc.innerHTML = '<div class="gx-wrap"><div class="spinner"></div><div class="status-message">جاري تحميل دروس القواعد... ⏳</div></div>';
      gxLoadRows(function(){ try{ renderLessonsNav(); gxRender(); }catch(e){} });
      return;
    }
    var it = gxSelItem();
    if(!it) return;
    wc.innerHTML = gxLessonHTML(it);

    Array.prototype.forEach.call(wc.querySelectorAll('[data-gxgo]'), function(b){
      b.onclick = function(){
        var target = parseInt(b.getAttribute('data-gxgo'), 10);
        if(!(target >= 0) || target >= items.length) return;
        GX.sel = items[target].n;
        try{ renderLessonsNav(); }catch(e){}
        gxRender();
        try{ wc.scrollIntoView({ block: 'start', behavior: 'smooth' }); }catch(e){}
      };
    });
    Array.prototype.forEach.call(wc.querySelectorAll('[data-say]'), function(b){
      b.onclick = function(){
        var txt = b.getAttribute('data-say');
        try{ speakWord(null, txt, null, 'sentence'); }catch(e){}
      };
    });
  }

  function gxLessonView(){
    if(!gxIsGrammar()) return false;
    var items = gxItems();
    if(!items.length){
      gxLoadRows(function(){ try{ renderLessonsNav(); gxRender(); }catch(e){} });
      gxRender();
      return true;
    }
    gxRender();
    return true;
  }

  window.gxIsGrammarLesson = gxLessonIsGrammar;
  window.gxNav = gxNav;
  window.gxLesson = gxLessonView;
  window.gxRender = gxRender;
  window.GX_LESSONS = GX_LESSONS;
  window.gxState = GX;
})();

