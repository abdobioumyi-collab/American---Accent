/* ================= KARAOKE: شريط ظل بيتحرك مع الصوت كلمة بكلمة =================
   التوقيت بييجي من خريطة حقيقية (كلمة، بداية ms، نهاية ms) اتقاست من مقاطع الكلمات
   نفسها، مش تقدير. لو مفيش خريطة، الكود بيسكت ومش بيحرك حاجة. */
(function(){
  var MAP = window.KARAOKE_MAP = window.KARAOKE_MAP || {"dembo the elephant woke up one morning and took a tour in the forest looking for friends he ran into a monkey and asked him can we be friends monkey you're too big and you can't swing on trees like me so i can't be your friend said the monkey then he left": {"audio": "audio/karaoke/dumbo_para1.mp3", "words": [{"w": "Dembo", "s": 0, "e": 518}, {"w": "the", "s": 558, "e": 927}, {"w": "elephant", "s": 967, "e": 1763}, {"w": "woke", "s": 1803, "e": 2466}, {"w": "up", "s": 2506, "e": 2896}, {"w": "one", "s": 2936, "e": 3477}, {"w": "morning", "s": 3517, "e": 4309}, {"w": "and", "s": 4349, "e": 4959}, {"w": "took", "s": 4999, "e": 5658}, {"w": "a", "s": 5698, "e": 5789}, {"w": "tour", "s": 5829, "e": 6547}, {"w": "in", "s": 6587, "e": 7100}, {"w": "the", "s": 7140, "e": 7439}, {"w": "forest", "s": 7479, "e": 8418}, {"w": "looking", "s": 8458, "e": 9238}, {"w": "for", "s": 9278, "e": 9832}, {"w": "friends", "s": 9872, "e": 10613}, {"w": "He", "s": 10653, "e": 11240}, {"w": "ran", "s": 11280, "e": 12252}, {"w": "into", "s": 12292, "e": 13049}, {"w": "a", "s": 13089, "e": 13565}, {"w": "monkey", "s": 13605, "e": 14359}, {"w": "and", "s": 14399, "e": 15018}, {"w": "asked", "s": 15058, "e": 15689}, {"w": "him", "s": 15729, "e": 16334}, {"w": "Can", "s": 16374, "e": 17157}, {"w": "we", "s": 17197, "e": 17585}, {"w": "be", "s": 17625, "e": 17980}, {"w": "friends", "s": 18020, "e": 18600}, {"w": "monkey", "s": 18640, "e": 19286}, {"w": "You're", "s": 19326, "e": 19781}, {"w": "too", "s": 19821, "e": 20636}, {"w": "big", "s": 20676, "e": 21347}, {"w": "and", "s": 21387, "e": 21957}, {"w": "you", "s": 21997, "e": 22590}, {"w": "can't", "s": 22630, "e": 23392}, {"w": "swing", "s": 23432, "e": 24464}, {"w": "on", "s": 24504, "e": 24991}, {"w": "trees", "s": 25031, "e": 26024}, {"w": "like", "s": 26064, "e": 26490}, {"w": "me", "s": 26530, "e": 26857}, {"w": "so", "s": 26897, "e": 27569}, {"w": "I", "s": 27609, "e": 28040}, {"w": "can't", "s": 28080, "e": 28691}, {"w": "be", "s": 28731, "e": 29483}, {"w": "your", "s": 29523, "e": 30205}, {"w": "friend", "s": 30245, "e": 30928}, {"w": "said", "s": 30968, "e": 31567}, {"w": "the", "s": 31607, "e": 31977}, {"w": "monkey", "s": 32017, "e": 32715}, {"w": "then", "s": 32755, "e": 33308}, {"w": "he", "s": 33348, "e": 33785}, {"w": "left", "s": 33825, "e": 34503}]}, "dembo carried on until he came upon a rabbit and asked him if he could be his friend you're too big to enter my burrow you can't be my friend said the rabbit so dembo carried on looking for a friend": {"audio": "audio/karaoke/dumbo_p2.mp3", "words": [{"w": "Dembo", "s": 0, "e": 653}, {"w": "carried", "s": 693, "e": 1669}, {"w": "on", "s": 1709, "e": 2191}, {"w": "until", "s": 2231, "e": 3057}, {"w": "he", "s": 3097, "e": 3594}, {"w": "came", "s": 3634, "e": 4191}, {"w": "upon", "s": 4231, "e": 4825}, {"w": "a", "s": 4865, "e": 5212}, {"w": "rabbit", "s": 5252, "e": 6011}, {"w": "and", "s": 6051, "e": 6609}, {"w": "asked", "s": 6649, "e": 7186}, {"w": "him", "s": 7226, "e": 7863}, {"w": "if", "s": 7903, "e": 8380}, {"w": "he", "s": 8420, "e": 8917}, {"w": "could", "s": 8957, "e": 9438}, {"w": "be", "s": 9478, "e": 9843}, {"w": "his", "s": 9883, "e": 10541}, {"w": "friend", "s": 10581, "e": 11428}, {"w": "You're", "s": 11468, "e": 12181}, {"w": "too", "s": 12221, "e": 12673}, {"w": "big", "s": 12713, "e": 13365}, {"w": "to", "s": 13405, "e": 13772}, {"w": "enter", "s": 13812, "e": 14308}, {"w": "my", "s": 14348, "e": 14817}, {"w": "burrow", "s": 14857, "e": 15560}, {"w": "You", "s": 15600, "e": 16155}, {"w": "can't", "s": 16195, "e": 16950}, {"w": "be", "s": 16990, "e": 17355}, {"w": "my", "s": 17395, "e": 17863}, {"w": "friend", "s": 17903, "e": 18751}, {"w": "said", "s": 18791, "e": 19469}, {"w": "the", "s": 19509, "e": 19934}, {"w": "rabbit", "s": 19974, "e": 20733}, {"w": "So", "s": 20773, "e": 21381}, {"w": "Dembo", "s": 21421, "e": 22075}, {"w": "carried", "s": 22115, "e": 23090}, {"w": "on", "s": 23130, "e": 23613}, {"w": "looking", "s": 23653, "e": 24319}, {"w": "for", "s": 24359, "e": 25082}, {"w": "a", "s": 25122, "e": 25469}, {"w": "friend", "s": 25509, "e": 26356}]}, "then he met a frog and asked him if he could be his friend you're too big and heavy and you can't jump like me i'm sorry you can't be my friend said the frog then dembo met a snake and asked him to be his friend and he received the same answer that he's too big and cannot be a snake's friend": {"audio": "audio/karaoke/dumbo_p3.mp3", "words": [{"w": "Then", "s": 0, "e": 548}, {"w": "he", "s": 588, "e": 1085}, {"w": "met", "s": 1125, "e": 1652}, {"w": "a", "s": 1692, "e": 2039}, {"w": "frog", "s": 2079, "e": 2826}, {"w": "and", "s": 2866, "e": 3424}, {"w": "asked", "s": 3464, "e": 4001}, {"w": "him", "s": 4041, "e": 4678}, {"w": "if", "s": 4718, "e": 5195}, {"w": "he", "s": 5235, "e": 5732}, {"w": "could", "s": 5772, "e": 6253}, {"w": "be", "s": 6293, "e": 6658}, {"w": "his", "s": 6698, "e": 7355}, {"w": "friend", "s": 7395, "e": 8243}, {"w": "You're", "s": 8283, "e": 8996}, {"w": "too", "s": 9036, "e": 9488}, {"w": "big", "s": 9528, "e": 10180}, {"w": "and", "s": 10220, "e": 10777}, {"w": "heavy", "s": 10817, "e": 11352}, {"w": "and", "s": 11392, "e": 11949}, {"w": "you", "s": 11989, "e": 12423}, {"w": "can't", "s": 12463, "e": 13218}, {"w": "jump", "s": 13258, "e": 13830}, {"w": "like", "s": 13870, "e": 14456}, {"w": "me", "s": 14496, "e": 14908}, {"w": "I'm", "s": 14948, "e": 15358}, {"w": "sorry", "s": 15398, "e": 15971}, {"w": "you", "s": 16011, "e": 16444}, {"w": "can't", "s": 16484, "e": 17239}, {"w": "be", "s": 17279, "e": 17644}, {"w": "my", "s": 17684, "e": 18153}, {"w": "friend", "s": 18193, "e": 19041}, {"w": "said", "s": 19081, "e": 19758}, {"w": "the", "s": 19798, "e": 20223}, {"w": "frog", "s": 20263, "e": 21011}, {"w": "Then", "s": 21051, "e": 21599}, {"w": "Dembo", "s": 21639, "e": 22293}, {"w": "met", "s": 22333, "e": 22860}, {"w": "a", "s": 22900, "e": 23246}, {"w": "snake", "s": 23286, "e": 23932}, {"w": "and", "s": 23972, "e": 24530}, {"w": "asked", "s": 24570, "e": 25107}, {"w": "him", "s": 25147, "e": 25784}, {"w": "to", "s": 25824, "e": 26192}, {"w": "be", "s": 26232, "e": 26596}, {"w": "his", "s": 26636, "e": 27294}, {"w": "friend", "s": 27334, "e": 28182}, {"w": "and", "s": 28222, "e": 28779}, {"w": "he", "s": 28819, "e": 29316}, {"w": "received", "s": 29356, "e": 30182}, {"w": "the", "s": 30222, "e": 30647}, {"w": "same", "s": 30687, "e": 31345}, {"w": "answer", "s": 31385, "e": 32030}, {"w": "that", "s": 32070, "e": 32478}, {"w": "he's", "s": 32518, "e": 33031}, {"w": "too", "s": 33071, "e": 33523}, {"w": "big", "s": 33563, "e": 34215}, {"w": "and", "s": 34255, "e": 34812}, {"w": "cannot", "s": 34852, "e": 35590}, {"w": "be", "s": 35630, "e": 35995}, {"w": "a", "s": 36035, "e": 36381}, {"w": "snake's", "s": 36421, "e": 37482}, {"w": "friend", "s": 37522, "e": 38370}]}, "the next day all the animals in the forest were running in fear dembo stopped a bear and asked him what was happening the bear said that a tiger was attacking every animal in sight": {"audio": "audio/karaoke/dumbo_p4.mp3", "words": [{"w": "The", "s": 0, "e": 439}, {"w": "next", "s": 479, "e": 1080}, {"w": "day", "s": 1120, "e": 1496}, {"w": "all", "s": 1536, "e": 2054}, {"w": "the", "s": 2094, "e": 2519}, {"w": "animals", "s": 2559, "e": 3412}, {"w": "in", "s": 3452, "e": 4313}, {"w": "the", "s": 4353, "e": 4778}, {"w": "forest", "s": 4818, "e": 5700}, {"w": "were", "s": 5740, "e": 6146}, {"w": "running", "s": 6186, "e": 7039}, {"w": "in", "s": 7079, "e": 7939}, {"w": "fear", "s": 7979, "e": 8566}, {"w": "Dembo", "s": 8606, "e": 9260}, {"w": "stopped", "s": 9300, "e": 9990}, {"w": "a", "s": 10030, "e": 10377}, {"w": "bear", "s": 10417, "e": 11104}, {"w": "and", "s": 11144, "e": 11702}, {"w": "asked", "s": 11742, "e": 12279}, {"w": "him", "s": 12319, "e": 12956}, {"w": "what", "s": 12996, "e": 13656}, {"w": "was", "s": 13696, "e": 14415}, {"w": "happening", "s": 14455, "e": 15259}, {"w": "The", "s": 15299, "e": 15737}, {"w": "bear", "s": 15777, "e": 16465}, {"w": "said", "s": 16505, "e": 17183}, {"w": "that", "s": 17223, "e": 17631}, {"w": "a", "s": 17671, "e": 18018}, {"w": "tiger", "s": 18058, "e": 18751}, {"w": "was", "s": 18791, "e": 19510}, {"w": "attacking", "s": 19550, "e": 20359}, {"w": "every", "s": 20399, "e": 20970}, {"w": "animal", "s": 21010, "e": 21838}, {"w": "in", "s": 21878, "e": 22738}, {"w": "sight", "s": 22778, "e": 23351}]}, "dembo wanted to save the weak animals so he went to the tiger and said please sir leave my friends alone don't eat them the tiger didn't listen to dembo and told him to mind his own business so the elephant kicked the tiger and frightened him the tiger ran away": {"audio": "audio/karaoke/dumbo_p5.mp3", "words": [{"w": "Dembo", "s": 0, "e": 653}, {"w": "wanted", "s": 693, "e": 1677}, {"w": "to", "s": 1717, "e": 2084}, {"w": "save", "s": 2124, "e": 2827}, {"w": "the", "s": 2867, "e": 3292}, {"w": "weak", "s": 3332, "e": 3989}, {"w": "animals", "s": 4029, "e": 4882}, {"w": "so", "s": 4922, "e": 5604}, {"w": "he", "s": 5644, "e": 6141}, {"w": "went", "s": 6181, "e": 7202}, {"w": "to", "s": 7242, "e": 7610}, {"w": "the", "s": 7650, "e": 8075}, {"w": "tiger", "s": 8115, "e": 8808}, {"w": "and", "s": 8848, "e": 9406}, {"w": "said", "s": 9446, "e": 10123}, {"w": "Please", "s": 10163, "e": 11280}, {"w": "sir", "s": 11320, "e": 11928}, {"w": "leave", "s": 11968, "e": 12955}, {"w": "my", "s": 12995, "e": 13463}, {"w": "friends", "s": 13503, "e": 14110}, {"w": "alone", "s": 14150, "e": 14838}, {"w": "Don't", "s": 14878, "e": 15566}, {"w": "eat", "s": 15606, "e": 16172}, {"w": "them", "s": 16212, "e": 16760}, {"w": "The", "s": 16800, "e": 17239}, {"w": "tiger", "s": 17279, "e": 17972}, {"w": "didn't", "s": 18012, "e": 18648}, {"w": "listen", "s": 18688, "e": 19258}, {"w": "to", "s": 19298, "e": 19666}, {"w": "Dembo", "s": 19706, "e": 20359}, {"w": "and", "s": 20399, "e": 20957}, {"w": "told", "s": 20997, "e": 21869}, {"w": "him", "s": 21909, "e": 22546}, {"w": "to", "s": 22586, "e": 22953}, {"w": "mind", "s": 22993, "e": 23684}, {"w": "his", "s": 23724, "e": 24381}, {"w": "own", "s": 24421, "e": 24942}, {"w": "business", "s": 24982, "e": 25790}, {"w": "So", "s": 25830, "e": 26438}, {"w": "the", "s": 26478, "e": 26903}, {"w": "elephant", "s": 26943, "e": 27804}, {"w": "kicked", "s": 27844, "e": 28498}, {"w": "the", "s": 28538, "e": 28963}, {"w": "tiger", "s": 29003, "e": 29696}, {"w": "and", "s": 29736, "e": 30294}, {"w": "frightened", "s": 30334, "e": 31283}, {"w": "him", "s": 31323, "e": 31959}, {"w": "The", "s": 31999, "e": 32438}, {"w": "tiger", "s": 32478, "e": 33171}, {"w": "ran", "s": 33211, "e": 33828}, {"w": "away", "s": 33868, "e": 34488}]}, "dembo then returned to the other animals and told them what had happened when they heard how the elephant had saved their lives they all said in harmony your size is just right to become our friend the animals realized that a friend is not measured by his shape size or color but by loyalty and love": {"audio": "audio/karaoke/dumbo_p6.mp3", "words": [{"w": "Dembo", "s": 0, "e": 653}, {"w": "then", "s": 693, "e": 1317}, {"w": "returned", "s": 1357, "e": 2190}, {"w": "to", "s": 2230, "e": 2598}, {"w": "the", "s": 2638, "e": 3063}, {"w": "other", "s": 3103, "e": 3562}, {"w": "animals", "s": 3602, "e": 4455}, {"w": "and", "s": 4495, "e": 5053}, {"w": "told", "s": 5093, "e": 5965}, {"w": "them", "s": 6005, "e": 6554}, {"w": "what", "s": 6594, "e": 7254}, {"w": "had", "s": 7294, "e": 7952}, {"w": "happened", "s": 7992, "e": 8695}, {"w": "When", "s": 8735, "e": 9258}, {"w": "they", "s": 9298, "e": 10109}, {"w": "heard", "s": 10149, "e": 10883}, {"w": "how", "s": 10923, "e": 11643}, {"w": "the", "s": 11683, "e": 12108}, {"w": "elephant", "s": 12148, "e": 13009}, {"w": "had", "s": 13049, "e": 13708}, {"w": "saved", "s": 13748, "e": 14504}, {"w": "their", "s": 14544, "e": 15350}, {"w": "lives", "s": 15390, "e": 16270}, {"w": "they", "s": 16310, "e": 17121}, {"w": "all", "s": 17161, "e": 17679}, {"w": "said", "s": 17719, "e": 18397}, {"w": "in", "s": 18437, "e": 19298}, {"w": "harmony", "s": 19338, "e": 20012}, {"w": "Your", "s": 20052, "e": 20599}, {"w": "size", "s": 20639, "e": 21720}, {"w": "is", "s": 21760, "e": 22311}, {"w": "just", "s": 22351, "e": 22916}, {"w": "right", "s": 22956, "e": 23725}, {"w": "to", "s": 23765, "e": 24132}, {"w": "become", "s": 24172, "e": 24830}, {"w": "our", "s": 24870, "e": 25269}, {"w": "friend", "s": 25309, "e": 26157}, {"w": "The", "s": 26197, "e": 26635}, {"w": "animals", "s": 26675, "e": 27528}, {"w": "realized", "s": 27568, "e": 28747}, {"w": "that", "s": 28787, "e": 29196}, {"w": "a", "s": 29236, "e": 29582}, {"w": "friend", "s": 29622, "e": 30470}, {"w": "is", "s": 30510, "e": 31061}, {"w": "not", "s": 31101, "e": 31804}, {"w": "measured", "s": 31844, "e": 32735}, {"w": "by", "s": 32775, "e": 33282}, {"w": "his", "s": 33322, "e": 33979}, {"w": "shape", "s": 34019, "e": 34591}, {"w": "size", "s": 34631, "e": 35712}, {"w": "or", "s": 35752, "e": 36160}, {"w": "color", "s": 36200, "e": 36745}, {"w": "but", "s": 36785, "e": 37364}, {"w": "by", "s": 37404, "e": 37911}, {"w": "loyalty", "s": 37951, "e": 38774}, {"w": "and", "s": 38814, "e": 39371}, {"w": "love", "s": 39411, "e": 40015}]}, "if you're free after class we could grab a bite somewhere near the station": {"audio": "audio/karaoke/lesson_sentence.mp3", "words": [{"w": "If", "s": 0, "e": 475}, {"w": "you're", "s": 515, "e": 802}, {"w": "free", "s": 842, "e": 1268}, {"w": "after", "s": 1308, "e": 1837}, {"w": "class", "s": 1877, "e": 2628}, {"w": "we", "s": 2668, "e": 3388}, {"w": "could", "s": 3428, "e": 3971}, {"w": "grab", "s": 4011, "e": 4689}, {"w": "a", "s": 4729, "e": 5043}, {"w": "bite", "s": 5083, "e": 5645}, {"w": "somewhere", "s": 5685, "e": 6368}, {"w": "near", "s": 6408, "e": 6868}, {"w": "the", "s": 6908, "e": 7408}, {"w": "station", "s": 7448, "e": 8263}]}, "at a grocery store in the city lived a large family of mice it was a perfect place for them to live for there was plenty of food for all the family members they had big appetites for all kinds of delicious food they ate everything spoiled bags of grain bread biscuits and fruits in the grocery store where they lived": {"audio": "audio/karaoke/catbell_p1.mp3", "words": [{"w": "At", "s": 0, "e": 419}, {"w": "a", "s": 459, "e": 806}, {"w": "grocery", "s": 846, "e": 1514}, {"w": "store", "s": 1554, "e": 2353}, {"w": "in", "s": 2393, "e": 3254}, {"w": "the", "s": 3294, "e": 3719}, {"w": "city", "s": 3759, "e": 4263}, {"w": "lived", "s": 4303, "e": 4898}, {"w": "a", "s": 4938, "e": 5285}, {"w": "large", "s": 5325, "e": 6223}, {"w": "family", "s": 6263, "e": 7017}, {"w": "of", "s": 7057, "e": 7529}, {"w": "mice", "s": 7569, "e": 8479}, {"w": "It", "s": 8519, "e": 8807}, {"w": "was", "s": 8847, "e": 9566}, {"w": "a", "s": 9606, "e": 9952}, {"w": "perfect", "s": 9992, "e": 10788}, {"w": "place", "s": 10828, "e": 11765}, {"w": "for", "s": 11805, "e": 12528}, {"w": "them", "s": 12568, "e": 13117}, {"w": "to", "s": 13157, "e": 13524}, {"w": "live", "s": 13564, "e": 14231}, {"w": "for", "s": 14271, "e": 14994}, {"w": "there", "s": 15034, "e": 15439}, {"w": "was", "s": 15479, "e": 16198}, {"w": "plenty", "s": 16238, "e": 16971}, {"w": "of", "s": 17011, "e": 17483}, {"w": "food", "s": 17523, "e": 18264}, {"w": "for", "s": 18304, "e": 19027}, {"w": "all", "s": 19067, "e": 19585}, {"w": "the", "s": 19625, "e": 20050}, {"w": "family", "s": 20090, "e": 20844}, {"w": "members", "s": 20884, "e": 21648}, {"w": "They", "s": 21688, "e": 22024}, {"w": "had", "s": 22064, "e": 22722}, {"w": "big", "s": 22762, "e": 23414}, {"w": "appetites", "s": 23454, "e": 24359}, {"w": "for", "s": 24399, "e": 25122}, {"w": "all", "s": 25162, "e": 25680}, {"w": "kinds", "s": 25720, "e": 26525}, {"w": "of", "s": 26565, "e": 27037}, {"w": "delicious", "s": 27077, "e": 28211}, {"w": "food", "s": 28251, "e": 28991}, {"w": "They", "s": 29031, "e": 29367}, {"w": "ate", "s": 29407, "e": 29915}, {"w": "everything", "s": 29955, "e": 30631}, {"w": "spoiled", "s": 30671, "e": 31822}, {"w": "bags", "s": 31862, "e": 32579}, {"w": "of", "s": 32619, "e": 33091}, {"w": "grain", "s": 33131, "e": 33771}, {"w": "bread", "s": 33811, "e": 34304}, {"w": "biscuits", "s": 34344, "e": 35091}, {"w": "and", "s": 35131, "e": 35689}, {"w": "fruits", "s": 35729, "e": 36465}, {"w": "in", "s": 36505, "e": 37365}, {"w": "the", "s": 37405, "e": 37831}, {"w": "grocery", "s": 37871, "e": 38538}, {"w": "store", "s": 38578, "e": 39378}, {"w": "where", "s": 39418, "e": 39910}, {"w": "they", "s": 39950, "e": 40761}, {"w": "lived", "s": 40801, "e": 41396}]}, "when the grocer saw how the mice had destroyed the goods and bags of food he was worried about his store and goods for the mice wasted much of it so he thought i should buy a cat and let it stay in the store to scare the mice they will escape to somewhere else and that way i will be rid of them": {"audio": "audio/karaoke/catbell_p2.mp3", "words": [{"w": "When", "s": 0, "e": 523}, {"w": "the", "s": 563, "e": 988}, {"w": "grocer", "s": 1028, "e": 1697}, {"w": "saw", "s": 1737, "e": 2175}, {"w": "how", "s": 2215, "e": 2935}, {"w": "the", "s": 2975, "e": 3400}, {"w": "mice", "s": 3440, "e": 4350}, {"w": "had", "s": 4390, "e": 5049}, {"w": "destroyed", "s": 5089, "e": 6105}, {"w": "the", "s": 6145, "e": 6570}, {"w": "goods", "s": 6610, "e": 7303}, {"w": "and", "s": 7343, "e": 7901}, {"w": "bags", "s": 7941, "e": 8657}, {"w": "of", "s": 8697, "e": 9169}, {"w": "food", "s": 9209, "e": 9950}, {"w": "he", "s": 9990, "e": 10487}, {"w": "was", "s": 10527, "e": 11246}, {"w": "worried", "s": 11286, "e": 11991}, {"w": "about", "s": 12031, "e": 13409}, {"w": "his", "s": 13449, "e": 14107}, {"w": "store", "s": 14147, "e": 14946}, {"w": "and", "s": 14986, "e": 15544}, {"w": "goods", "s": 15584, "e": 16276}, {"w": "for", "s": 16316, "e": 17039}, {"w": "the", "s": 17079, "e": 17504}, {"w": "mice", "s": 17544, "e": 18455}, {"w": "wasted", "s": 18495, "e": 19582}, {"w": "much", "s": 19622, "e": 20607}, {"w": "of", "s": 20647, "e": 21119}, {"w": "it", "s": 21159, "e": 21542}, {"w": "So", "s": 21582, "e": 22190}, {"w": "he", "s": 22230, "e": 22727}, {"w": "thought", "s": 22767, "e": 23228}, {"w": "I", "s": 23268, "e": 23908}, {"w": "should", "s": 23948, "e": 24450}, {"w": "buy", "s": 24490, "e": 24939}, {"w": "a", "s": 24979, "e": 25325}, {"w": "cat", "s": 25365, "e": 25873}, {"w": "and", "s": 25913, "e": 26471}, {"w": "let", "s": 26511, "e": 27011}, {"w": "it", "s": 27051, "e": 27434}, {"w": "stay", "s": 27474, "e": 28170}, {"w": "in", "s": 28210, "e": 29071}, {"w": "the", "s": 29111, "e": 29536}, {"w": "store", "s": 29576, "e": 30375}, {"w": "to", "s": 30415, "e": 30783}, {"w": "scare", "s": 30823, "e": 31394}, {"w": "the", "s": 31434, "e": 31859}, {"w": "mice", "s": 31899, "e": 32809}, {"w": "They", "s": 32849, "e": 33185}, {"w": "will", "s": 33225, "e": 33707}, {"w": "escape", "s": 33747, "e": 34425}, {"w": "to", "s": 34465, "e": 34833}, {"w": "somewhere", "s": 34873, "e": 35517}, {"w": "else", "s": 35557, "e": 36106}, {"w": "and", "s": 36146, "e": 36703}, {"w": "that", "s": 36743, "e": 37152}, {"w": "way", "s": 37192, "e": 38005}, {"w": "I", "s": 38045, "e": 38685}, {"w": "will", "s": 38725, "e": 39208}, {"w": "be", "s": 39248, "e": 39612}, {"w": "rid", "s": 39652, "e": 40269}, {"w": "of", "s": 40309, "e": 40781}, {"w": "them", "s": 40821, "e": 41369}]}, "and so the grocer bought a big cat and left him in the store at night which was when the mice came out to eat the cat had fun chasing and catching the mice they weren't able to move freely now because they were afraid of the cat that guarded the grocery store at night": {"audio": "audio/karaoke/catbell_p3.mp3", "words": [{"w": "And", "s": 0, "e": 515}, {"w": "so", "s": 555, "e": 1238}, {"w": "the", "s": 1278, "e": 1703}, {"w": "grocer", "s": 1743, "e": 2411}, {"w": "bought", "s": 2451, "e": 3062}, {"w": "a", "s": 3102, "e": 3448}, {"w": "big", "s": 3488, "e": 4140}, {"w": "cat", "s": 4180, "e": 4688}, {"w": "and", "s": 4728, "e": 5286}, {"w": "left", "s": 5326, "e": 5837}, {"w": "him", "s": 5877, "e": 6514}, {"w": "in", "s": 6554, "e": 7414}, {"w": "the", "s": 7454, "e": 7879}, {"w": "store", "s": 7919, "e": 8718}, {"w": "at", "s": 8758, "e": 9094}, {"w": "night", "s": 9134, "e": 10144}, {"w": "which", "s": 10184, "e": 10834}, {"w": "was", "s": 10874, "e": 11593}, {"w": "when", "s": 11633, "e": 12149}, {"w": "the", "s": 12189, "e": 12614}, {"w": "mice", "s": 12654, "e": 13564}, {"w": "came", "s": 13604, "e": 14161}, {"w": "out", "s": 14201, "e": 14700}, {"w": "to", "s": 14740, "e": 15108}, {"w": "eat", "s": 15148, "e": 15714}, {"w": "The", "s": 15754, "e": 16192}, {"w": "cat", "s": 16232, "e": 16740}, {"w": "had", "s": 16780, "e": 17438}, {"w": "fun", "s": 17478, "e": 18163}, {"w": "chasing", "s": 18203, "e": 18952}, {"w": "and", "s": 18992, "e": 19550}, {"w": "catching", "s": 19590, "e": 20217}, {"w": "the", "s": 20257, "e": 20682}, {"w": "mice", "s": 20722, "e": 21633}, {"w": "They", "s": 21673, "e": 22008}, {"w": "weren't", "s": 22048, "e": 22632}, {"w": "able", "s": 22672, "e": 23223}, {"w": "to", "s": 23263, "e": 23631}, {"w": "move", "s": 23671, "e": 24701}, {"w": "freely", "s": 24741, "e": 25618}, {"w": "now", "s": 25658, "e": 26317}, {"w": "because", "s": 26357, "e": 27422}, {"w": "they", "s": 27462, "e": 28273}, {"w": "were", "s": 28313, "e": 28719}, {"w": "afraid", "s": 28759, "e": 29600}, {"w": "of", "s": 29640, "e": 30112}, {"w": "the", "s": 30152, "e": 30577}, {"w": "cat", "s": 30617, "e": 31125}, {"w": "that", "s": 31165, "e": 31574}, {"w": "guarded", "s": 31614, "e": 32609}, {"w": "the", "s": 32649, "e": 33074}, {"w": "grocery", "s": 33114, "e": 33782}, {"w": "store", "s": 33822, "e": 34621}, {"w": "at", "s": 34661, "e": 34997}, {"w": "night", "s": 35037, "e": 36047}]}};
  function norm(s){
    s = String(s == null ? '' : s).toLowerCase();
    try{ s = s.normalize('NFD').replace(/[\u0300-\u036f]/g,''); }catch(e){}
    s = s.replace(/[\u2019\u2018`\u00b4]/g,"'").replace(/[\u201c\u201d]/g,'"');
    s = s.replace(/[^a-z0-9' ]+/g,' ');
    return s.replace(/\s+/g,' ').trim();
  }
  function keyOf(t){ return norm(t); }

  function buildSpans(host, text){
    host.innerHTML = '';
    var parts = String(text).split(/(\s+)/);
    var spans = [];
    parts.forEach(function(p){
      if(!p) return;
      if(/^\s+$/.test(p)){ host.appendChild(document.createTextNode(p)); return; }
      var sp = document.createElement('span');
      sp.className = 'k-word';
      sp.textContent = p;
      host.appendChild(sp);
      spans.push(sp);
    });
    return spans;
  }

  function attach(host, text, audioEl, map){
    if(!host || !audioEl || !map || !map.words || !map.words.length) return null;
    var spans = buildSpans(host, text);
    if(spans.length !== map.words.length) return null;   /* مش متطابق: منعملش حاجة */
    var band = document.createElement('div');
    band.className = 'k-band';
    host.classList.add('k-host');
    host.appendChild(band);
    var raf = null, lastIdx = -1;

    function rects(){
      var hr = host.getBoundingClientRect();
      return spans.map(function(sp){
        var r = sp.getBoundingClientRect();
        return {l: r.left - hr.left, w: r.width, t: r.top - hr.top, h: r.height};
      });
    }
    var R = null;
    function measure(){ R = rects(); }

    function paint(){
      var t = (audioEl.currentTime || 0) * 1000;
      var ws = map.words, i = 0;
      while(i < ws.length - 1 && t >= ws[i].e) i++;
      if(t < ws[0].s) i = 0;
      if(!R) measure();
      var cur = R[i], nxt = R[Math.min(i + 1, R.length - 1)];
      var span = Math.max(1, ws[i].e - ws[i].s);
      var raw = Math.max(0, Math.min(1, (t - ws[i].s) / span));
      /* الشريط يفضل على الكلمة طول ما هي بتتنطق، ويبدأ يزحف للكلمة اللي بعدها في آخر 35% */
      var p = raw < 0.65 ? 0 : (raw - 0.65) / 0.35;
      p = p * p * (3 - 2 * p);
      var x = cur.l + (nxt.l - cur.l) * p;
      var w = cur.w + (nxt.w - cur.w) * p;
      var y = cur.t + (nxt.t - cur.t) * p;
      band.style.transform = 'translate3d(' + x.toFixed(1) + 'px,' + y.toFixed(1) + 'px,0)';
      band.style.width = Math.max(8, w).toFixed(1) + 'px';
      band.style.height = cur.h.toFixed(1) + 'px';
      if(i !== lastIdx){
        if(lastIdx > -1 && spans[lastIdx]) spans[lastIdx].classList.remove('k-on');
        spans[i].classList.add('k-on');
        lastIdx = i;
        /* خلي السطر اللي بيتقرأ في النص */
        var box = host.closest('.karaoke-scroll') || host.parentElement;
        if(box){
          var br = box.getBoundingClientRect(), sr = spans[i].getBoundingClientRect();
          if(sr.top < br.top + 8 || sr.bottom > br.bottom - 8){
            box.scrollTo({top: box.scrollTop + (sr.top - br.top) - br.height/2 + sr.height/2, behavior:'smooth'});
          }
        }
      }
      raf = requestAnimationFrame(paint);
    }
    function start(){
      measure();
      /* أول فريم من غير transition: الشريط يستقر على الكلمة الأولى فورًا بدل ما يزحف من بره الشاشة */
      band.style.transition = 'none';
      paintOnce();
      setTimeout(function(){ band.style.transition = ''; }, 60);
      if(raf) cancelAnimationFrame(raf);
      raf = requestAnimationFrame(paint);
    }
    function paintOnce(){
      var t = (audioEl.currentTime || 0) * 1000;
      var ws = map.words, i = 0;
      while(i < ws.length - 1 && t >= ws[i].e) i++;
      if(!R) measure();
      var cur = R[i];
      band.style.transform = 'translate3d(' + cur.l.toFixed(1) + 'px,' + cur.t.toFixed(1) + 'px,0)';
      band.style.width = Math.max(8, cur.w).toFixed(1) + 'px';
      band.style.height = cur.h.toFixed(1) + 'px';
      if(spans[i]) spans[i].classList.add('k-on');
      lastIdx = i;
    }
    function stop(){ if(raf) cancelAnimationFrame(raf); raf = null; if(lastIdx>-1 && spans[lastIdx]) spans[lastIdx].classList.remove('k-on'); band.style.transform='translate3d(-9999px,0,0)'; }

    audioEl.addEventListener('play', start);
    audioEl.addEventListener('seeked', measure);
    audioEl.addEventListener('ended', stop);
    audioEl.addEventListener('pause', stop);
    window.addEventListener('resize', measure);
    band.style.transform = 'translate3d(-9999px,0,0)';
    return {measure: measure, stop: stop, spans: spans, band: band};
  }


  window.karaokeMountInto = function(el, text){
    var map = window.karaokeFor(text);
    if(!el || !map) return false;
    var wrap = document.createElement('div');
    wrap.className = 'karaoke-scroll';
    var line = document.createElement('div');
    line.className = 'k-text';
    wrap.appendChild(line);
    var au = document.createElement('audio');
    au.preload = 'metadata'; au.src = map.audio; au.setAttribute('playsinline','');
    wrap.appendChild(au);
    var btn = document.createElement('button');
    btn.type = 'button'; btn.className = 'k-play'; btn.textContent = '\u25B6 اسمع مع الكلمات';
    btn.onclick = function(ev){
      if(ev) ev.stopPropagation();
      if(au.paused){ au.currentTime = 0; au.play(); btn.textContent = '\u23F8 وقف'; }
      else { au.pause(); btn.textContent = '\u25B6 اسمع مع الكلمات'; }
    };
    au.addEventListener('ended', function(){ btn.textContent = '\u25B6 اسمع مع الكلمات'; });
    el.innerHTML = '';
    el.appendChild(wrap);
    el.appendChild(btn);
    karaokeAttach(line, text, au, map);
    return true;
  };


  var scanTimer = null;
  function scan(){
    if(!window.karaokeFor || !window.karaokeMountInto) return;
    var cards = document.querySelectorAll('.word-card');
    for(var i=0;i<cards.length;i++){
      var card = cards[i];
      if(card.dataset && card.dataset.kDone) continue;
      var el = card.querySelector('.word-en');
      var ex = card.querySelector('.example-block .example-en') || card.querySelector('.example-block .example-lines');
      if(el && !el.querySelector('.k-band') && window.karaokeFor(el.textContent)){
        if(window.karaokeMountInto(el, el.textContent) && card.dataset) card.dataset.kDone = '1';
      } else if(ex && !ex.querySelector('.k-band') && window.karaokeFor(ex.textContent)){
        if(window.karaokeMountInto(ex, ex.textContent) && card.dataset) card.dataset.kDone = '1';
      }
    }
  }
  function scanSoon(){ if(scanTimer) return; scanTimer = setTimeout(function(){ scanTimer = null; try{ scan(); }catch(e){} }, 250); }
  try{
    new MutationObserver(scanSoon).observe(document.documentElement, {childList:true, subtree:true});
    document.addEventListener('DOMContentLoaded', function(){ setTimeout(scan, 600); });
    setTimeout(scan, 1500);
  }catch(e){}

  window.karaokeAttach = attach;
  window.karaokeFor = function(text){ var m = window.KARAOKE_MAP || MAP; return m[keyOf(text)] || null; };
})();
