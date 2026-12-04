// Short interactive adaptations of exercises in the revised Book 2 A/B workbooks.
// Pages are the printed workbook page numbers, not PDF page indices (PDF page = printed page + 4).
const source = {
  1: {
    days: [1, 3, 6, 8, 11], endPage: 13, pages: [1, 1, 4, 2, 2, 8, 13], strokes: 6,
    parts: { pieces: ['讠', '吾'], answer: '语', options: ['语', '说', '读'] },
    spell: { answer: '汉字', options: ['汉字', '汉子', '汉宇'] },
    cloze: { prefix: '老师在学校教我们', answer: '写', suffix: '汉字。', options: ['写', '说', '画'], english: 'The teacher teaches us to write Chinese characters at school.' },
    order: { answer: ['爸爸', '在', '家', '写', '汉字', '。'], english: 'Dad writes Chinese characters at home.' }, readPhrase: 0,
  },
  2: {
    days: [1, 4, 8, 11, 14], endPage: 15, pages: [1, 2, 5, 2, 12, 10, 15], strokes: 4,
    parts: { pieces: ['讠', '井'], answer: '讲', options: ['讲', '认', '说'], meaning: 'to speak or tell' },
    spell: { answer: '本子', options: ['本子', '木子', '本了'] },
    cloze: { prefix: '我', answer: '坐', suffix: '校车去学校。', options: ['坐', '画', '讲'], english: 'I take the school bus to school.' },
    order: { answer: ['这', '是', '老师', '的', '书', '。'], english: 'This is the teacher’s book.' }, readPhrase: 3,
  },
  3: {
    days: [14, 16, 18, 22, 24], endPage: 27, pages: [14, 14, 20, 17, 24, 15, 27], strokes: 8,
    parts: { pieces: ['日', '生'], answer: '星', options: ['星', '朋', '明'], meaning: 'star' },
    spell: { answer: '朋友', options: ['朋友', '朋有', '月友'] },
    cloze: { prefix: '今天', answer: '星期', suffix: '五，放学了。', options: ['星期', '朋友', '放学'], english: 'Today is Friday, and school is over.' },
    order: { answer: ['这', '是', '我的', '好', '朋友', '。'], english: 'This is my good friend.' }, readPhrase: 3,
  },
  4: {
    days: [16, 19, 22, 25, 27], endPage: 30, pages: [16, 17, 25, 28, 28, 21, 30], strokes: 5,
    parts: { pieces: ['讠', '射'], answer: '谢', options: ['谢', '说', '请'] },
    spell: { answer: '没关系', options: ['没关系', '没关糸', '没关东'] },
    cloze: { prefix: '我', answer: '在', suffix: '中文学校学习。', options: ['在', '再', '坐'], english: 'I study at Chinese school.' },
    order: { answer: ['今天', '是', '星期五', '吗', '？'], english: 'Is today Friday?' }, readPhrase: 1,
  },
  5: {
    days: [28, 30, 33, 37, 39], endPage: 42, pages: [28, 30, 29, 34, 35, 29, 42], strokes: 6,
    parts: { pieces: ['乛', '头'], answer: '买', options: ['买', '卖', '头'], meaning: 'to buy' },
    spell: { answer: '买东西', options: ['买东西', '卖东西', '买东酉'] },
    cloze: { prefix: '我', answer: '真', suffix: '高兴。', options: ['真', '具', '很'], english: 'I am really happy.' },
    order: { answer: ['今天', '是', '谁', '的', '生日', '？'], english: 'Whose birthday is today?' }, readPhrase: 3,
  },
  6: {
    days: [31, 33, 37, 40, 44], endPage: 47, pages: [31, 32, 37, 38, 33, 39, 47], strokes: 6,
    parts: { pieces: ['扌', '合'], answer: '拾', options: ['拾', '收', '会'] },
    spell: { answer: '收拾', options: ['收拾', '收十', '手拾'] },
    cloze: { prefix: '我会', answer: '做', suffix: '的事真不少。', options: ['做', '洗', '买'], english: 'I can do quite a lot of things.' },
    order: { answer: ['姐姐', '会', '讲', '中文', '。'], english: 'Older sister can speak Chinese.' }, readPhrase: 1,
  },
  7: {
    days: [43, 46, 48, 50, 53], endPage: 55, pages: [43, 43, 44, 49, 47, 50, 55], strokes: 4,
    parts: { pieces: ['亻', '乍'], answer: '作', options: ['作', '做', '件'], meaning: 'to do or make' },
    spell: { answer: '双手', options: ['双手', '双收', '又手'] },
    cloze: { prefix: '我会', answer: '收', suffix: '拾房间。', options: ['收', '手', '又'], english: 'I can tidy the room.' },
    order: { answer: ['我', '会', '收拾', '小房间', '。'], english: 'I can tidy the little room.' }, readPhrase: 1,
  },
  8: {
    days: [48, 50, 53, 55, 59], endPage: 61, pages: [48, 49, 59, 53, 49, 51, 61], strokes: 4,
    parts: { pieces: ['日', '月'], answer: '明', options: ['明', '朋', '亮'] },
    spell: { answer: '月亮', options: ['月亮', '月两', '月高'] },
    cloze: { prefix: '晚上天上有月', answer: '亮', suffix: '。', options: ['亮', '跟', '很'], english: 'There is a moon in the sky at night.' },
    order: { answer: ['月亮', '不', '会', '跟', '人', '走', '。'], english: 'The moon does not follow people.' }, readPhrase: 2,
  },
  9: {
    days: [56, 58, 61, 64, 67], endPage: 69, pages: [56, 56, 59, 67, 57, 65, 69], strokes: 4,
    parts: { pieces: ['氵', '可'], answer: '河', options: ['河', '何', '流'] },
    spell: { answer: '河水', options: ['河水', '何水', '可水'] },
    cloze: { prefix: '河水会', answer: '流', suffix: '动。', options: ['流', '游', '飞'], english: 'River water can flow.' },
    order: { answer: ['他', '为什么', '学', '画画儿', '？'], english: 'Why does he learn to draw?' }, readPhrase: 2,
  },
  10: {
    days: [62, 65, 68, 72, 74], endPage: 76, pages: [62, 62, 63, 73, 67, 71, 76], strokes: 9,
    characters: ['种', '吧', '要', '发', '芽', '苗', '树', '瓜'],
    parts: {
      pieces: ['艹', '牙'], answer: '芽', options: ['芽', '花', '草'],
      note: 'p. 63 拆字与组字：种 = 禾 + 中，吧 = 口 + 巴，芽 = 艹 + 牙，苗 = 艹 + 田，要 = 覀 + 女。',
    },
    spell: {
      answer: '西瓜', options: ['西瓜', '西爪', '冬瓜'],
      clue: 'watermelon (p. 73 改错别字：把“西爪”改成正确的词语)',
      note: 'p. 73 改错别字答案：玩具、种子、发芽、来吧、西瓜。',
    },
    cloze: {
      prefix: '春天，种子', answer: '发', suffix: '芽了，禾苗长高了。', options: ['发', '种', '要'],
      english: 'In spring, the seed sprouted and the seedling grew tall.',
      note: 'p. 67 选字填空：(1) 种子 (2) 种花 (3) 长大了 (4) 发芽了、长高了 (5) 我要跟你去长城。',
    },
    order: {
      answer: ['种子', '发', '芽', '了', '。'], english: 'The seed has sprouted.',
      note: 'p. 71 连词成句：(1) 种子发芽了。(2) 星期天我们一家去公园。(3) 爷爷要来我家。(4) 方方要跟妈妈来这里。(5) 你要不要唱歌？',
    },
    readPhrase: 4,
  },
  11: {
    days: [70, 73, 76, 80, 83], endPage: 85, pages: [70, 80, 71, 81, 74, 72, 85], strokes: 6,
    characters: ['江', '古', '国', '条', '它', '名', '叫', '长', '最', '母', '亲', '从', '着', '华'],
    parts: {
      pieces: ['氵', '工'], answer: '江', options: ['江', '河', '红'],
      note: 'p. 71 照例子写汉字：氵+工=江，十+口=古，囗+玉=国，口+丩=叫，夂+朩=条，宀+匕=它，夕+口=名。',
    },
    spell: {
      answer: '长江', options: ['长江', '长工', '长汪'], clue: 'Yangtze River (p. 81 连一连：长 + 江)',
      note: 'p. 81 连一连答案：长江、古老、名字、母亲、它们、中国。',
    },
    cloze: {
      prefix: '一', answer: '条', suffix: '小河', options: ['条', '双', '本'], english: 'A small river. (p. 74 选词填空)',
      note: 'p. 74 选词填空：一条鱼、两件大衣、一双小手、五个星期、四本书、七个国家、一条小河、两件事、三个好朋友。',
    },
    order: {
      answer: ['哥哥', '的', '名字', '叫', '冬冬', '。'], english: 'Older brother’s name is Dongdong. (p. 72)',
      note: 'p. 72 连词成句：(1) 哥哥的名字叫冬冬。(2) 姐姐的名字叫云云。(3) 老师的名字叫黄华。(4) 我朋友的名字叫亮亮。',
    },
    readPhrase: 0,
  },
  12: {
    days: [77, 79, 82, 85, 88], endPage: 90, pages: [77, 78, 83, 84, 80, 79, 90], strokes: 11,
    characters: ['假', '以', '旅', '物', '海', '洋', '公', '泳', '帮', '点', '务', '活', '快', '乐'],
    parts: {
      pieces: ['方', '攵'], answer: '放', options: ['放', '旅', '方'], meaning: 'to let go; in 放假, to have a holiday',
      note: 'p. 83 照例子写汉字：邦+巾=帮，夂+力=务，方+攵=放，氵+每=海，氵+羊=洋。',
    },
    spell: {
      answer: '放假', options: ['放假', '放价', '放佳'], clue: 'to have a holiday (p. 84 改错别字)',
      note: 'p. 84 改错别字答案：帮、务、海、旅、物。',
    },
    cloze: {
      prefix: '爸爸', answer: '告诉', suffix: '我，明天我们去动物园。', options: ['告诉', '游泳', '旅游'], english: 'Dad told me we are going to the zoo tomorrow. (p. 80)',
      note: 'pp. 80–81 选词语填空：(1) 旅游 (2) 告诉 (3) 家务活儿 (4) 游泳 (5) 快乐。',
    },
    order: {
      answer: ['我', '想', '去', '游泳', '。'], english: 'I want to go swimming. (p. 79)',
      note: 'p. 79 连词成句：(1) 我想去游泳。(2) 哥哥想买一件玩具。(3) 我想和你去旅游。(4) 我要去中国旅游。(5) 我帮姐姐收拾房间。(6) 谁帮爷爷买面包？',
    },
    readPhrase: 2,
  },
};

const cardTypes = ['write', 'strokes', 'parts', 'spell', 'cloze', 'order', 'read'];
const dayNames = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday'];
const rotate = (items, amount) => [...items.slice(amount % items.length), ...items.slice(0, amount % items.length)];

// Adds ids, booklet, stroke options and a shuffled word bank to each daily workbook card.
function prepareDays(rawDays, booklet) {
  const prepCard = (card, seed) => {
    const item = { booklet, ...card };
    if (item.type === 'strokes' && !item.options) {
      item.options = rotate([item.count - 1, item.count, item.count + 1], seed % 3);
    }
    if (item.type === 'order') {
      item.bankOrder = rotate(item.answer.map((_, i) => i), seed % (item.answer.length - 1) + 1);
    }
    return item;
  };
  return rawDays.map((dayGroup, dIdx) => ({
    ...dayGroup,
    cards: dayGroup.cards.map((card, cIdx) => prepCard({ id: `${dayGroup.id}-${cIdx + 1}`, ...card }, dIdx * 11 + cIdx + 1)),
  }));
}

function buildLesson10Days(lesson) {
  const rawDays = [
    {
      id: 'monday',
      day: 'Monday',
      chineseDay: '星期一',
      pages: '62–64',
      summary: 'Write 种吧要发芽 · Stroke counts · Split & combine parts · Read aloud · Picture sentences with 要',
      guide: [
        { title: '1. 写一写 (p. 62)', detail: '种 (9画) · 吧 (7画) · 要 (9画) · 发 (5画) · 芽 (7画)' },
        { title: '2. 数笔画，填空 (pp. 62–63)', detail: '(1) “要”一共有 9 画，第三画是 丨（竖）。 (2) “芽”一共有 7 画，第五画是 𠃍（横折）。 (3) “瓜”一共有 5 画，第三画是 𠄌（竖提）。 (4) “发”一共有 5 画，第三画是 ㇇（横撇）。' },
        { title: '3. 照例子写一写 (p. 63)', detail: '春 → 𡗗 + 日 | 种 → 禾 + 中 | 吧 → 口 + 巴 | 芽 → 艹 + 牙 | 苗 → 艹 + 田 | 要 → 覀 + 女' },
        { title: '4. 照例子连一连，写汉字 (p. 63)', detail: '口 + 巴 → 吧 | 禾 + 子 → 季 | 氵 + 又 → 汉 | 耂 + 攵 → 教 | 覀 + 女 → 要' },
        { title: '5. 读一读 (p. 63)', detail: '种子 树种 花种 瓜种 / 种花 种树 种瓜 / 来吧 去吧 吃吧 走吧 说吧 唱吧 / 小雨、小雨，你下吧！种子要发芽，禾苗要长大，果树要开花，我们要种瓜。滴答滴答，下雨了！', speakText: '小雨、小雨，你下吧！种子要发芽，禾苗要长大，果树要开花，我们要种瓜。滴答滴答，下雨了！' },
        { title: '6. 照例子看图完成句子 (p. 64)', detail: '例：我要写汉字。 (1) 他要去学校。 (2) 妈妈要洗衣服。 (3) 他们要唱歌。 (4) 我们要去公园。 (5) 小明要买书。', speakText: '他要去学校。妈妈要洗衣服。他们要唱歌。我们要去公园。小明要买书。' },
      ],
      cards: [
        { type: 'write', page: 62, day: 'Monday', character: '种', characters: ['种', '吧', '要', '发', '芽'], prompt: '1. 写一写 (p. 62)：点击上方生字，依次描红练习“种、吧、要、发、芽”。' },
        { type: 'strokes', page: 62, day: 'Monday', character: '要', count: 9, prompt: '2(1). 数笔画，填空 (p. 62)：“要”一共有几画？', note: 'p. 62 第2(1)题答案：“要”一共有 9 画，第三画是 丨（竖）。' },
        { type: 'strokes', page: 62, day: 'Monday', character: '芽', count: 7, prompt: '2(2). 数笔画，填空 (p. 62)：“芽”一共有几画？', note: 'p. 62 第2(2)题答案：“芽”一共有 7 画，第五画是 𠃍（横折）。' },
        { type: 'strokes', page: 63, day: 'Monday', character: '瓜', count: 5, prompt: '2(3)–(4). 数笔画，填空 (p. 63)：“瓜”和“发”各有几画？', note: 'p. 63 第2(3)–(4)题答案：“瓜”一共有 5 画，第三画是 𠄌（竖提）；“发”一共有 5 画，第三画是 ㇇（横撇）。' },
        { type: 'parts', page: 63, day: 'Monday', pieces: ['禾', '中'], answer: '种', options: ['种', '吧', '苗'], prompt: '3. 照例子写一写 (p. 63)：禾 + 中 = ？', note: 'p. 63 第3题全部答案：种(禾+中)、吧(口+巴)、芽(艹+牙)、苗(艹+田)、要(覀+女)。' },
        { type: 'parts', page: 63, day: 'Monday', pieces: ['覀', '女'], answer: '要', options: ['要', '吧', '教'], prompt: '4. 照例子连一连，写汉字 (p. 63)：覀 + 女 = ？', note: 'p. 63 第4题全部连线答案：口+巴=吧，禾+子=季，氵+又=汉，耂+攵=教，覀+女=要。' },
        { type: 'read', page: 63, day: 'Monday', phrase: lesson.phrases[0], extraText: '小雨、小雨，你下吧！种子要发芽，禾苗要长大，果树要开花，我们要种瓜。滴答滴答，下雨了！' },
        { type: 'cloze', page: 64, day: 'Monday', prefix: '我们要', answer: '去公园', suffix: '。', options: ['去公园', '发芽', '开花'], english: 'We want to go to the park. (p. 64 Ex. 6(4))', note: 'p. 64 第6题全部看图写句答案：(1) 他要去学校。(2) 妈妈要洗衣服。(3) 他们要唱歌。(4) 我们要去公园。(5) 小明要买书。' },
      ],
    },
    {
      id: 'tuesday',
      day: 'Tuesday',
      chineseDay: '星期二',
      pages: '65–67',
      summary: 'Write 要发芽苗树 · Radicals 艹日彳口木 · Picture matching · Rewrite sentences with 要 · Fill blanks 种要发长',
      guide: [
        { title: '1. 写一写 (p. 65)', detail: '要 (9画) · 发 (5画) · 芽 (7画) · 苗 (8画) · 树 (9画)' },
        { title: '2. 写出带有下列偏旁部首的字 (p. 65)', detail: '艹：芽、苗、花、草 | 日：春、早、明 | 彳：很、得 | 口：吧、吗、哪 | 木：树、校' },
        { title: '3. 照例子看图连一连 (p. 66)', detail: '图1(买花) → 买花 | 图2(下雨的房子) → 下雨 | 图3(小苗发芽) → 发芽 | 图4(小男孩长大) → 长大 | 图5(花开了) → 开花 | 图6(铺床收拾) → 收拾房间' },
        { title: '4. 照例子连一连，写汉字 (p. 67)', detail: '父 + 巴 → 爸 | 覀 + 女 → 要 | 氵 + 可 → 河 | 禾 + 中 → 种 | 纟 + 工 → 红' },
        { title: '5. 照例子写句子 (p. 67)', detail: '例：我种瓜。→ 我要种瓜。 (1) 方方要吃面包。 (2) 明明要买玩具。 (3) 妈妈要看书。 (4) 我要去学校。', speakText: '方方要吃面包。明明要买玩具。妈妈要看书。我要去学校。' },
        { title: '6. 选字填空：种、要、发、长 (p. 67)', detail: '(1) 土地里有（种）子。 (2) 爷爷喜欢（种）花。 (3) 小树（长）大了。 (4) 春天，种子（发）芽了，禾苗（长）高了。 (5) 我（要）跟你去长城。', speakText: '土地里有种子。爷爷喜欢种花。小树长大了。春天，种子发芽了，禾苗长高了。我要跟你去长城。' },
      ],
      cards: [
        { type: 'write', page: 65, day: 'Tuesday', character: '苗', characters: ['要', '发', '芽', '苗', '树'], prompt: '1. 写一写 (p. 65)：点击上方生字，依次练习“要、发、芽、苗、树”。' },
        { type: 'spell', page: 65, day: 'Tuesday', answer: '苗', options: ['苗', '树', '吧'], clue: '2. 找出带有草字头“艹”的汉字 (p. 65 Ex. 2)', note: 'p. 65 第2题答案：艹：芽、苗、花、草 | 日：春、早、明 | 彳：很、得 | 口：吧、吗、哪 | 木：树、校。' },
        { type: 'spell', page: 66, day: 'Tuesday', answer: '发芽', options: ['发芽', '买花', '收拾房间'], clue: '3. 看图连一连 (p. 66)：种子长出嫩绿的小芽（to sprout）', note: 'p. 66 第3题连线（从上到下）：买花、下雨、发芽、长大、开花、收拾房间。' },
        { type: 'parts', page: 67, day: 'Tuesday', pieces: ['氵', '可'], answer: '河', options: ['河', '种', '要'], prompt: '4. 照例子连一连，写汉字 (p. 67)：氵 + 可 = ？', note: 'p. 67 第4题答案：父+巴=爸，覀+女=要，氵+可=河，禾+中=种，纟+工=红。' },
        { type: 'order', page: 67, day: 'Tuesday', answer: ['妈妈', '要', '看', '书', '。'], english: 'Mom wants to read a book. (p. 67 Ex. 5: Add 要 to “妈妈看书。”)', note: 'p. 67 第5题全部答案：(1) 方方要吃面包。(2) 明明要买玩具。(3) 妈妈要看书。(4) 我要去学校。' },
        { type: 'cloze', page: 67, day: 'Tuesday', prefix: '土地里有', answer: '种', suffix: '子，爷爷喜欢种花。', options: ['种', '发', '长'], english: 'There are seeds in the soil, and Grandpa likes planting flowers. (p. 67 Ex. 6(1)–(2))' },
        { type: 'cloze', page: 67, day: 'Tuesday', prefix: '春天，种子', answer: '发', suffix: '芽了，禾苗长高了。', options: ['发', '种', '要'], english: 'In spring, the seed sprouted and the seedling grew tall. (p. 67 Ex. 6(3)–(4))', note: 'p. 67 第6(3)–(4)题：(3) 小树长大了。(4) 春天，种子发芽了，禾苗长高了。' },
        { type: 'cloze', page: 67, day: 'Tuesday', prefix: '我', answer: '要', suffix: '跟你去长城。', options: ['要', '长', '发'], english: 'I want to go to the Great Wall with you. (p. 67 Ex. 6(5))' },
      ],
    },
    {
      id: 'wednesday',
      day: 'Wednesday',
      chineseDay: '星期三',
      pages: '68–71',
      summary: 'Write 芽苗树种瓜 · Combine 2–3 parts · Picture words · Radicals & words · Read aloud · Put words in order (5 sentences)',
      guide: [
        { title: '1. 写一写 (p. 68)', detail: '芽 (7画) · 苗 (8画) · 树 (9画) · 种 (9画) · 瓜 (5画)' },
        { title: '2. 照例子写一写 (p. 68)', detail: '氵 + 古 + 月 → 湖 | 氵 + 方 + 㫃 → 游 | 艹 + 牙 → 芽 | 木 + 又 + 寸 → 树 | 𥫗 + 合 → 答 | 覀 + 女 → 要' },
        { title: '3. 照例子看图写词语 (p. 69)', detail: '例：禾苗 | (1) 种子（或小草） | (2) 果树 | (3) 面包 | (4) 小鸟 | (5) 玩具' },
        { title: '4. 照例子写汉字，再组词语 (p. 70)', detail: '氵：河（河水）、洗（洗手） | 艹：芽（发芽）、苗（禾苗） | 木：树（果树）、校（学校） | 禾：种（种子）、禾（禾苗） | 又：发（出发）、友（朋友）、欢（喜欢）' },
        { title: '5. 读一读 (p. 70)', detail: '种子发芽。 孩子长大了。 果树开花。 / 河水流动。 学校放学。 爷爷种瓜。 / 爸爸开车。 妈妈收拾房间。 姐姐喂猫。', speakText: '种子发芽。孩子长大了。果树开花。河水流动。学校放学。爷爷种瓜。爸爸开车。妈妈收拾房间。姐姐喂猫。' },
        { title: '6. 看图，完成句子 (pp. 70–71)', detail: '(1) 小朋友讲礼貌。 (2) 我和老师再见。 (3) 小鸟飞。 (4) 小鱼游。', speakText: '小朋友讲礼貌。我和老师再见。小鸟飞。小鱼游。' },
        { title: '7. 连词成句 (p. 71)', detail: '(1) 种子发芽了。 (2) 星期天我们一家去公园。 (3) 爷爷要来我家。 (4) 方方要跟妈妈来这里。 (5) 你要不要唱歌？', speakText: '种子发芽了。星期天我们一家去公园。爷爷要来我家。方方要跟妈妈来这里。你要不要唱歌？' },
      ],
      cards: [
        { type: 'write', page: 68, day: 'Wednesday', character: '树', characters: ['芽', '苗', '树', '种', '瓜'], prompt: '1. 写一写 (p. 68)：点击上方生字，依次练习“芽、苗、树、种、瓜”。' },
        { type: 'parts', page: 68, day: 'Wednesday', pieces: ['木', '又', '寸'], answer: '树', options: ['树', '对', '果'], prompt: '2. 照例子写一写 (p. 68)：木 + 又 + 寸 = ？', note: 'p. 68 第2题全部答案：氵+古+月=湖，氵+方+㫃=游，艹+牙=芽，木+又+寸=树，𥫗+合=答，覀+女=要。' },
        { type: 'spell', page: 69, day: 'Wednesday', answer: '果树', options: ['果树', '面包', '玩具'], clue: '3. 照例子看图写词语 (p. 69)：结满红果子的树（fruit tree）', note: 'p. 69 第3题全部答案：例：禾苗 | (1) 种子 | (2) 果树 | (3) 面包 | (4) 小鸟 | (5) 玩具。' },
        { type: 'spell', page: 70, day: 'Wednesday', answer: '发芽', options: ['发芽', '河水', '学校'], clue: '4. 照例子写汉字，再组词语 (p. 70)：带“艹”的词语（to sprout）', note: 'p. 70 第4题参考：氵：河(河水)、洗(洗手) | 艹：芽(发芽)、苗(禾苗) | 木：树(果树)、校(学校) | 禾：种(种子)、禾(禾苗) | 又：发(出发)、友(朋友)、欢(喜欢)。' },
        { type: 'read', page: 70, day: 'Wednesday', phrase: lesson.phrases[3], extraText: '种子发芽。孩子长大了。果树开花。河水流动。学校放学。爷爷种瓜。爸爸开车。妈妈收拾房间。' },
        { type: 'cloze', page: 70, day: 'Wednesday', prefix: '小朋友', answer: '讲', suffix: '礼貌。', options: ['讲', '种', '看'], english: 'Children practise good manners. (pp. 70–71 Ex. 6)', note: 'pp. 70–71 第6题全部答案：(1) 小朋友讲礼貌。(2) 我和老师再见。(3) 小鸟飞。(4) 小鱼游。' },
        { type: 'order', page: 71, day: 'Wednesday', answer: ['种子', '发', '芽', '了', '。'], english: 'The seed has sprouted. (p. 71 Ex. 7(1))' },
        { type: 'order', page: 71, day: 'Wednesday', answer: ['星期天', '我们', '一家', '去', '公园', '。'], english: 'On Sunday our whole family goes to the park. (p. 71 Ex. 7(2))', note: 'p. 71 第7(3)–(4)题答案：(3) 爷爷要来我家。(4) 方方要跟妈妈来这里。' },
        { type: 'order', page: 71, day: 'Wednesday', answer: ['你', '要', '不要', '唱歌', '？'], english: 'Do you want to sing or not? (p. 71 Ex. 7(5))' },
      ],
    },
    {
      id: 'thursday',
      day: 'Thursday',
      chineseDay: '星期四',
      pages: '72–74',
      summary: 'Write 种吧树瓜 · Combine parts · Correct wrong characters · Compare characters · Read aloud · Character riddles (会、坐、苗)',
      guide: [
        { title: '1. 写一写 (p. 72)', detail: '种 (9画) · 吧 (7画) · 树 (9画) · 瓜 (5画)' },
        { title: '2. 照例子连一连，写汉字 (p. 72)', detail: '木 + 对 → 树 | 孑 + 亥 → 孩 | 禾 + 中 → 种 | 艹 + 牙 → 芽 | 覀 + 女 → 要 | 氵 + 充 → 流 | 云 + 力 → 动' },
        { title: '3. 照例子改错别字 (p. 73)', detail: '玩具（改“具”） · 种子（“衤”旁改成“禾”旁“种”） · 发芽（竹字头改成草字头“芽”） · 来吧（改“来”） · 西瓜（“爪”改成“瓜”）' },
        { title: '4. 比一比，再组词语 (p. 73)', detail: '树（果树）/ 对（对不起） | 瓜（西瓜）/ 手（双手） | 种（种子）/ 季（四季） | 西（西瓜）/ 要（不要） | 发（发芽）/ 友（朋友）' },
        { title: '5. 读一读 (p. 73)', detail: '西瓜 南瓜 冬瓜 黄瓜 瓜子 / 树上有小鸟，树下有小朋友。 / 山上有牛羊，山下有小河。 / 我要去中文学校。 / 哥哥要去游泳。 / 姐姐要去看星星。 / 爸爸要去坐火车。 / 妈妈要去买牛奶。 / 明天我们都要去看爷爷、奶奶。', speakText: '西瓜 南瓜 冬瓜 黄瓜 瓜子。树上有小鸟，树下有小朋友。山上有牛羊，山下有小河。我要去中文学校。哥哥要去游泳。' },
        { title: '6. 猜字谜 (p. 74)', detail: '(1) “人”在“云”上面。→ 会 | (2) 两人立土上。→ 坐 | (3) 田上长草。→ 苗' },
      ],
      cards: [
        { type: 'write', page: 72, day: 'Thursday', character: '瓜', characters: ['种', '吧', '树', '瓜'], prompt: '1. 写一写 (p. 72)：点击上方生字，依次练习“种、吧、树、瓜”。' },
        { type: 'parts', page: 72, day: 'Thursday', pieces: ['木', '对'], answer: '树', options: ['树', '孩', '种'], prompt: '2. 照例子连一连，写汉字 (p. 72)：木 + 对 = ？', note: 'p. 72 第2题全部答案：木+对=树，孑+亥=孩，禾+中=种，艹+牙=芽，覀+女=要，氵+充=流，云+力=动。' },
        { type: 'spell', page: 73, day: 'Thursday', answer: '西瓜', options: ['西瓜', '西爪', '冬瓜'], clue: '3. 照例子改错别字 (p. 73)：把“西爪”改成正确的词（watermelon）', note: 'p. 73 第3题全部答案：玩具、种子、发芽、来吧、西瓜。' },
        { type: 'spell', page: 73, day: 'Thursday', answer: '种子', options: ['种子', '四季', '双手'], clue: '4. 比一比，再组词语 (p. 73)：用“种”组词（seed）', note: 'p. 73 第4题参考：树(果树)/对(对不起)，瓜(西瓜)/手(双手)，种(种子)/季(四季)，西(西瓜)/要(不要)，发(发芽)/友(朋友)。' },
        { type: 'read', page: 73, day: 'Thursday', phrase: lesson.phrases[2], extraText: '树上有小鸟，树下有小朋友。山上有牛羊，山下有小河。我要去中文学校。哥哥要去游泳。' },
        { type: 'spell', page: 74, day: 'Thursday', answer: '会', options: ['会', '坐', '苗'], clue: '6(1). 猜字谜 (p. 74)：“人”在“云”上面。（“人” on top of “云”）', note: '字谜解析：“人”在“云”上面是“会”字。' },
        { type: 'spell', page: 74, day: 'Thursday', answer: '坐', options: ['坐', '会', '苗'], clue: '6(2). 猜字谜 (p. 74)：两人立土上。（Two “人” standing on “土”）', note: '字谜解析：两个“人”站在“土”上是“坐”字。' },
        { type: 'spell', page: 74, day: 'Thursday', answer: '苗', options: ['苗', '芽', '草'], clue: '6(3). 猜字谜 (p. 74)：田上长草。（Grass “艹” growing on “田”）', note: '字谜解析：“田”字上面长草“艹”是“苗”字。' },
      ],
    },
    {
      id: 'friday',
      day: 'Friday',
      chineseDay: '星期五',
      pages: '74–76',
      summary: 'Group by stroke count · Complete characters · Picture match · True/False reading check · Sentence building · Recite 《春雨》',
      guide: [
        { title: '1. 数笔画，写一写 (p. 74)', detail: '四画：长 | 五画：发、瓜 | 七画：吧 | 九画：种、要、树' },
        { title: '2. 把下面的字写完整 (p. 75)', detail: '吧 · 芽 · 发 · 瓜 · 树 · 要' },
        { title: '3. 照例子看图连一连 (p. 75)', detail: '图1(两个小朋友) → 朋友 | 图2(西瓜) → 西瓜 | 图3(种树) → 种 | 图4(果树) → 树 | 图5(小鱼游) → 游 | 图6(洗澡) → 洗澡' },
        { title: '4. 比一比，再组词语 (p. 75)', detail: '长（长大）/ 张（一张） | 发（发芽）/ 友（朋友） | 云（白云）/ 去（去吧）/ 走（走吧） | 秋（秋天）/ 种（种子） | 对（不对）/ 树（果树） | 吧（下吧）/ 吗（好吗）' },
        { title: '5. 读课文，判断句子，对的打“√”，错的打“×” (p. 76)', detail: '(1) 下雨了，种子说：“我要长大。” (×，种子说：“我要发芽。”) | (2) 下雨了，禾苗说：“我要长大。” (√) | (3) 下雨了，果树说：“我要开花。” (√) | (4) 下雨了，小朋友们很高兴。 (√) | (5) 他们都喜欢下雨。 (√)' },
        { title: '6. 照例子写句子 (p. 76)', detail: '例：要 → 我要学习中文。 (1) 种 → 我要种瓜。 (2) 喜欢 → 我喜欢春雨。 (3) 为什么 → 月亮为什么会跟人走？ (4) 会不会 → 你会不会说中文？', speakText: '我要种瓜。我喜欢春雨。月亮为什么会跟人走？你会不会说中文？' },
        { title: '7. 把课文背给爸爸妈妈听 (p. 76)', detail: '滴答，滴答，下雨了，下雨了。种子说：“下吧，下吧，我要发芽。”禾苗说：“下吧，下吧，我要长大。”果树说：“下吧，下吧，我要开花。”小朋友说：“下吧，下吧，我要种瓜。”滴答，滴答，下雨了，下雨了。', speakText: '滴答，滴答，下雨了，下雨了。种子说：“下吧，下吧，我要发芽。”禾苗说：“下吧，下吧，我要长大。”果树说：“下吧，下吧，我要开花。”小朋友说：“下吧，下吧，我要种瓜。”滴答，滴答，下雨了，下雨了。' },
      ],
      cards: [
        { type: 'strokes', page: 74, day: 'Friday', character: '树', count: 9, prompt: '1. 数笔画，写一写 (p. 74)：“种、要、树”都是几画？', note: 'p. 74 星期五第1题分类答案 — 四画：长 | 五画：发、瓜 | 七画：吧 | 九画：种、要、树。' },
        { type: 'write', page: 75, day: 'Friday', character: '吧', characters: ['吧', '芽', '发', '瓜', '树', '要'], prompt: '2. 把下面的字写完整 (p. 75)：点击上方生字，依次练习写完整“吧、芽、发、瓜、树、要”。' },
        { type: 'spell', page: 75, day: 'Friday', answer: '西瓜', options: ['西瓜', '洗澡', '朋友'], clue: '3. 照例子看图连一连 (p. 75)：红瓤黑籽的瓜（watermelon）', note: 'p. 75 第3题连线（从左到右）：朋友、西瓜、种、树、游、洗澡。' },
        { type: 'cloze', page: 76, day: 'Friday', prefix: '下雨了，种子说：“我要', answer: '发芽', suffix: '。”', options: ['发芽', '长大', '开花'], english: 'p. 76 Ex. 5(1): The seed says “我要发芽” (so “种子说我要长大” is FALSE ×!)', note: 'p. 76 第5题判断对错答案：(1) × (2) √ (3) √ (4) √ (5) √。' },
        { type: 'cloze', page: 76, day: 'Friday', prefix: '下雨了，禾苗说：“我要', answer: '长大', suffix: '。”', options: ['长大', '发芽', '种瓜'], english: 'p. 76 Ex. 5(2): The seedling says “我要长大” (TRUE √!)' },
        { type: 'order', page: 76, day: 'Friday', answer: ['我', '要', '种', '西瓜', '。'], english: 'I want to plant watermelons. (p. 76 Ex. 6: Make a sentence with 种)', note: 'p. 76 第6题造句参考：(1) 种：我要种西瓜。(2) 喜欢：我喜欢春雨。(3) 为什么：月亮为什么会跟人走？(4) 会不会：你会不会说中文？' },
        { type: 'read', page: 76, day: 'Friday', phrase: lesson.phrases[1], extraText: '滴答，滴答，下雨了，下雨了。种子说：“下吧，下吧，我要发芽。”禾苗说：“下吧，下吧，我要长大。”' },
        { type: 'read', page: 76, day: 'Friday', phrase: lesson.phrases[4], extraText: '果树说：“下吧，下吧，我要开花。”小朋友说：“下吧，下吧，我要种瓜。”滴答，滴答，下雨了，下雨了。' },
      ],
    },
  ];
  return prepareDays(rawDays, 'B');
}

// Workbook A, Lesson 11《江河》, printed pages 70–85 (PDF pages 74–89).
function buildLesson11Days(lesson) {
  const story = lesson.phrases.slice(0, 4).map(item => item.chinese).join('');
  const rawDays = [
    {
      id: 'monday',
      day: 'Monday',
      chineseDay: '星期一',
      pages: '70–72',
      summary: 'Write 江古国条它名叫 · Build characters from parts · Compare look-alikes · Read aloud · Riddles · 我的名字叫……',
      guide: [
        { title: '1. 写一写 (p. 70)', detail: '江 (6画) · 古 (5画) · 国 (8画) · 条 (7画) · 它 (5画) · 名 (6画) · 叫 (5画)' },
        { title: '2. 照例子写汉字 (p. 71)', detail: '例：禾 + 中 → 种 | 氵 + 工 → 江 | 十 + 口 → 古 | 囗 + 玉 → 国 | 口 + 丩 → 叫 | 夂 + 朩 → 条 | 宀 + 匕 → 它 | 夕 + 口 → 名' },
        { title: '3. 比一比，再组词语 (p. 71)', detail: '工（工人）/ 江（长江） | 告（告诉）/ 古（古老） | 园（公园）/ 国（中国） | 条（一条）/ 冬（冬天） | 名（名字）/ 多（多少）' },
        { title: '4. 读一读 (p. 71)', detail: '江河 长江 江水 大江 / 古老 国家 中国 古老的中国 古老的国家 / 黄河 大河 小河 河流 河水 / 名字 他的名字 她的名字 老师的名字 我朋友的名字', speakText: '江河，长江，江水，大江。古老，国家，中国，古老的中国，古老的国家。黄河，大河，小河，河流，河水。名字，他的名字，她的名字，老师的名字，我朋友的名字。' },
        { title: '5. 猜字谜 (p. 72)', detail: '(1) “十”字“口”上坐。→ 古 | (2) “玉”在“囗”中坐。→ 国 | (3) “元”在“囗”中坐。→ 园 | (4) 两人在一起，一个在左，一个在右。→ 从' },
        { title: '6. 照例子连词成句 (p. 72)', detail: '例：我的名字叫方方。 (1) 哥哥的名字叫冬冬。 (2) 姐姐的名字叫云云。 (3) 老师的名字叫黄华。 (4) 我朋友的名字叫亮亮。', speakText: '哥哥的名字叫冬冬。姐姐的名字叫云云。老师的名字叫黄华。我朋友的名字叫亮亮。' },
      ],
      cards: [
        { type: 'write', page: 70, day: 'Monday', character: '江', characters: ['江', '古', '国', '条', '它', '名', '叫'], prompt: '1. 写一写 (p. 70)：点击上方生字，依次练习“江、古、国、条、它、名、叫”。' },
        { type: 'parts', page: 71, day: 'Monday', pieces: ['氵', '工'], answer: '江', options: ['江', '红', '河'], prompt: '2. 照例子写汉字 (p. 71)：氵 + 工 = ？', note: 'p. 71 第2题全部答案：氵+工=江，十+口=古，囗+玉=国，口+丩=叫，夂+朩=条，宀+匕=它，夕+口=名。' },
        { type: 'parts', page: 71, day: 'Monday', pieces: ['囗', '玉'], answer: '国', options: ['国', '园', '四'], prompt: '2. 照例子写汉字 (p. 71)：囗 + 玉 = ？' },
        { type: 'parts', page: 71, day: 'Monday', pieces: ['夕', '口'], answer: '名', options: ['名', '多', '叫'], prompt: '2. 照例子写汉字 (p. 71)：夕 + 口 = ？' },
        { type: 'spell', page: 71, day: 'Monday', answer: '古老', options: ['古老', '告诉', '工人'], clue: '3. 比一比 (p. 71)：古 or 告? Choose the word that means “ancient; very old”.', note: 'p. 71 第3题参考：工(工人)/江(长江)，告(告诉)/古(古老)，园(公园)/国(中国)，条(一条)/冬(冬天)，名(名字)/多(多少)。' },
        { type: 'read', page: 71, day: 'Monday', phrase: lesson.phrases[0], extraText: '江河，长江，江水，大江。古老，国家，中国，古老的中国，古老的国家。黄河，大河，小河，河流，河水。名字，他的名字，她的名字，老师的名字，我朋友的名字。' },
        { type: 'spell', page: 72, day: 'Monday', answer: '古', options: ['古', '国', '从'], clue: '5(1). 猜字谜 (p. 72)：“十”字“口”上坐。（“十” sits on top of “口”）', note: '字谜解析：“十”坐在“口”上面是“古”。' },
        { type: 'spell', page: 72, day: 'Monday', answer: '国', options: ['国', '园', '古'], clue: '5(2). 猜字谜 (p. 72)：“玉”在“囗”中坐。（“玉” sits inside a box）', note: '5(3) “元”在“囗”中坐是“园”。' },
        { type: 'spell', page: 72, day: 'Monday', answer: '从', options: ['从', '双', '叫'], clue: '5(4). 猜字谜 (p. 72)：两人在一起，一个在左，一个在右。（Two people side by side）', note: '字谜解析：两个“人”一左一右是“从”。' },
        { type: 'order', page: 72, day: 'Monday', answer: ['哥哥', '的', '名字', '叫', '冬冬', '。'], english: 'My older brother’s name is Dongdong. (p. 72 Ex. 6(1))', note: 'p. 72 第6题全部答案：(1) 哥哥的名字叫冬冬。(2) 姐姐的名字叫云云。(3) 老师的名字叫黄华。(4) 我朋友的名字叫亮亮。' },
        { type: 'order', page: 72, day: 'Monday', answer: ['老师', '的', '名字', '叫', '黄华', '。'], english: 'The teacher’s name is Huang Hua. (p. 72 Ex. 6(3))' },
      ],
    },
    {
      id: 'tuesday',
      day: 'Tuesday',
      chineseDay: '星期二',
      pages: '73–75',
      summary: 'Write 条它名叫长最母亲 · Count strokes · Add one stroke · Measure words 条双件本个 · Read 最…的 · Sentences with 最',
      guide: [
        { title: '1. 写一写 (p. 73)', detail: '条 (7画) · 它 (5画) · 名 (6画) · 叫 (5画) · 长 (4画) · 最 (12画) · 母 (5画) · 亲 (9画)' },
        { title: '2. 数笔画，填空 (p. 74)', detail: '(1) “右”一共有 5 画，第四画是 𠃍（横折）。 (2) “名”一共有 6 画，第五画是 𠃍（横折）。 (3) “亲”一共有 9 画，第七画是 亅（竖钩）。 (4) “最”一共有 12 画，第十一画是 ㇇（横撇）。 (5) “着”一共有 11 画，第六画是 丿（撇）。 (6) “母”一共有 5 画，第二画是 𠃌（横折钩）。' },
        { title: '3. 照例子加一画，成为另外一个字 (p. 74)', detail: '例：木 → 本 | (1) 日 → 白 / 目 / 田 / 旧 | (2) 口 → 日 / 中 | (3) 月 → 用 | (4) 大 → 太 / 天 / 犬 / 夫 | (5) 十 → 土 / 干 / 千（任写一个）' },
        { title: '4. 选词填空 (p. 74)', detail: '一（条）鱼 · 两（件）大衣 · 一（双）小手 · 五（个）星期 · 四（本）书 · 七（个）国家 · 一（条）小河 · 两（件）事 · 三（个）好朋友', speakText: '一条鱼，两件大衣，一双小手，五个星期，四本书，七个国家，一条小河，两件事，三个好朋友。' },
        { title: '5. 读一读 (p. 75)', detail: '最长的河 最大的湖 / 最小的鸟儿 最多的鱼 最远的星星 / 最好看 最开心 最热闹 最古老 最高兴 / 这是最长的河。这是最大的河。那是最小的鸟儿。那是最远的星星。', speakText: '最长的河，最大的湖，最小的鸟儿，最多的鱼，最远的星星。这是最长的河。这是最大的河。那是最小的鸟儿。那是最远的星星。' },
        { title: '6. 连词成句 (p. 75)', detail: '参考答案：(1) 最高的山是东面。（也可以说：东面的山最高。） (2) 我最爱我的家。 (3) 中国最长的河是长江。 (4) 最远的是星星。', speakText: '我最爱我的家。中国最长的河是长江。最远的是星星。' },
      ],
      cards: [
        { type: 'write', page: 73, day: 'Tuesday', character: '最', characters: ['条', '它', '名', '叫', '长', '最', '母', '亲'], prompt: '1. 写一写 (p. 73)：点击上方生字，依次练习“条、它、名、叫、长、最、母、亲”。' },
        { type: 'strokes', page: 74, day: 'Tuesday', character: '名', count: 6, prompt: '2(2). 数笔画 (p. 74)：“名”一共有几画？', note: '“名”一共有 6 画，第五画是 𠃍（横折）。另：“右”5画，第四画是横折。' },
        { type: 'strokes', page: 74, day: 'Tuesday', character: '亲', count: 9, prompt: '2(3). 数笔画 (p. 74)：“亲”一共有几画？', note: '“亲”一共有 9 画，第七画是 亅（竖钩）。' },
        { type: 'strokes', page: 74, day: 'Tuesday', character: '最', count: 12, prompt: '2(4). 数笔画 (p. 74)：“最”一共有几画？', note: '“最”一共有 12 画，第十一画是 ㇇（横撇）。' },
        { type: 'strokes', page: 74, day: 'Tuesday', character: '着', count: 11, prompt: '2(5). 数笔画 (p. 74)：“着”一共有几画？', note: '“着”一共有 11 画，第六画是 丿（撇）；“母”一共有 5 画，第二画是 𠃌（横折钩）。' },
        { type: 'spell', page: 74, day: 'Tuesday', answer: '用', options: ['用', '朋', '明'], clue: '3(3). 加一画 (p. 74)：月 + one more stroke = ?', meaning: 'to use', note: 'p. 74 第3题参考：日→白/目/田，口→日/中，月→用，大→太/天/夫，十→土/干/千。' },
        { type: 'cloze', page: 74, day: 'Tuesday', prefix: '一', answer: '条', suffix: '鱼', options: ['条', '双', '本'], english: 'one fish (p. 74 Ex. 4)', note: 'p. 74 第4题全部答案：一条鱼、两件大衣、一双小手、五个星期、四本书、七个国家、一条小河、两件事、三个好朋友。' },
        { type: 'cloze', page: 74, day: 'Tuesday', prefix: '一', answer: '双', suffix: '小手', options: ['双', '条', '件'], english: 'a pair of little hands (p. 74 Ex. 4)' },
        { type: 'cloze', page: 74, day: 'Tuesday', prefix: '两', answer: '件', suffix: '大衣', options: ['件', '本', '条'], english: 'two coats (p. 74 Ex. 4)' },
        { type: 'read', page: 75, day: 'Tuesday', phrase: lesson.phrases[2], extraText: '最长的河，最大的湖，最小的鸟儿，最多的鱼，最远的星星。这是最长的河。这是最大的河。那是最小的鸟儿。那是最远的星星。' },
        { type: 'order', page: 75, day: 'Tuesday', answer: ['中国', '最长', '的', '河', '是', '长江', '。'], english: 'China’s longest river is the Yangtze. (p. 75 Ex. 6(3))', note: 'p. 75 第6题参考：(2) 我最爱我的家。(3) 中国最长的河是长江。(4) 最远的是星星。' },
        { type: 'order', page: 75, day: 'Tuesday', answer: ['我', '最', '爱', '我的家', '。'], english: 'I love my home the most. (p. 75 Ex. 6(2))' },
      ],
    },
    {
      id: 'wednesday',
      day: 'Wednesday',
      chineseDay: '星期三',
      pages: '76–79',
      summary: 'Write 长最母亲从着华 · Find the radical · Stroke order · Read 从…到… · Build characters & words · Picture sentences',
      guide: [
        { title: '1. 写一写 (p. 76)', detail: '长 (4画) · 最 (12画) · 母 (5画) · 亲 (9画) · 从 (4画) · 着 (11画) · 华 (6画)' },
        { title: '2. 照例子写出下列字的偏旁部首 (p. 77)', detail: '例：种：禾 | 江：氵 | 国：囗 | 条：夂 | 它：宀 | 名：夕 | 叫：口 | 最：曰' },
        { title: '3. 照例子写一写（按笔顺）(p. 77)', detail: '古 (5画) · 国 (8画) · 名 (6画) · 母 (5画) · 着 (11画) · 条 (7画) · 长 (4画)。点击下面的生字看笔顺动画，再一笔一笔写在练习册上。' },
        { title: '4. 读一读 (pp. 77–78)', detail: '从西流到东 从北开到南 / 从左写到右 从上看到下 / 从东走到西 从南飞到北 / 从今天到明天 从上午到下午 / 从星期一到星期五 从七月到十二月 / 长江从西流到东。汉字从左写到右。小鸟从南飞到北。火车从北开到南。', speakText: '长江从西流到东。汉字从左写到右。小鸟从南飞到北。火车从北开到南。' },
        { title: '5. 照例子写汉字，再组词语 (p. 78)', detail: '例：氵 + 工 → 江（江河） | 十 + 口 → 古（古老） | 口 + 玉 → 国（中国） | 云 + 力 → 动（动物） | 月 + 囟 → 脑（大脑） | 田 + 心 → 思（思考） | 日 + 乍 → 昨（昨天）' },
        { title: '6. 照例子看图完成句子 (pp. 78–79)', detail: '例：我从西走到东。 (1) 方方从左写到右。 (2) 小鸟从南飞到北。 (3) 长江从西流到东。 (4) 火车从南开到北。', speakText: '方方从左写到右。小鸟从南飞到北。长江从西流到东。火车从南开到北。' },
      ],
      cards: [
        { type: 'write', page: 76, day: 'Wednesday', character: '从', characters: ['长', '最', '母', '亲', '从', '着', '华'], prompt: '1. 写一写 (p. 76)：点击上方生字，依次练习“长、最、母、亲、从、着、华”。' },
        { type: 'spell', page: 77, day: 'Wednesday', answer: '囗', options: ['囗', '口', '王'], clue: '2. 偏旁部首 (p. 77)：What is the radical of “国”?', meaning: 'the enclosing box radical (国字框)', note: 'p. 77 第2题全部答案：江：氵，国：囗，条：夂，它：宀，名：夕，叫：口，最：曰。' },
        { type: 'spell', page: 77, day: 'Wednesday', answer: '曰', options: ['曰', '耳', '又'], clue: '2. 偏旁部首 (p. 77)：What is the radical on top of “最”?', meaning: 'the 曰 top radical (曰字头)' },
        { type: 'spell', page: 77, day: 'Wednesday', answer: '夕', options: ['夕', '夂', '口'], clue: '2. 偏旁部首 (p. 77)：What is the radical of “名”?', meaning: 'the evening radical (夕字旁)' },
        { type: 'read', page: 78, day: 'Wednesday', phrase: lesson.phrases[5], extraText: '从西流到东，从北开到南，从左写到右，从上看到下，从东走到西，从南飞到北。长江从西流到东。汉字从左写到右。小鸟从南飞到北。火车从北开到南。' },
        { type: 'parts', page: 78, day: 'Wednesday', pieces: ['云', '力'], answer: '动', options: ['动', '功', '去'], prompt: '5. 照例子写汉字，再组词语 (p. 78)：云 + 力 = ？（动物）', note: 'p. 78 第5题全部答案：古(古老)、国(中国)、动(动物)、脑(大脑)、思(思考)、昨(昨天)。' },
        { type: 'parts', page: 78, day: 'Wednesday', pieces: ['田', '心'], answer: '思', options: ['思', '想', '男'], prompt: '5. 照例子写汉字，再组词语 (p. 78)：田 + 心 = ？（思考）' },
        { type: 'parts', page: 78, day: 'Wednesday', pieces: ['日', '乍'], answer: '昨', options: ['昨', '作', '明'], prompt: '5. 照例子写汉字，再组词语 (p. 78)：日 + 乍 = ？（昨天）' },
        { type: 'cloze', page: 79, day: 'Wednesday', prefix: '方方从左', answer: '写到右', suffix: '。', options: ['写到右', '飞到北', '流到东'], english: 'Fangfang writes from left to right. (p. 79 Ex. 6(1))', note: 'pp. 78–79 第6题全部答案：(1) 方方从左写到右。(2) 小鸟从南飞到北。(3) 长江从西流到东。(4) 火车从南开到北。' },
        { type: 'cloze', page: 79, day: 'Wednesday', prefix: '小鸟从南', answer: '飞到北', suffix: '。', options: ['飞到北', '开到北', '流到东'], english: 'The little bird flies from south to north. (p. 79 Ex. 6(2))' },
        { type: 'cloze', page: 79, day: 'Wednesday', prefix: '火车从南', answer: '开到北', suffix: '。', options: ['开到北', '飞到北', '写到右'], english: 'The train goes from south to north. (p. 79 Ex. 6(4))' },
      ],
    },
    {
      id: 'thursday',
      day: 'Thursday',
      chineseDay: '星期四',
      pages: '80–82',
      summary: 'Write 江古国从着华 · Strokes & character parts · Link to make words · Fill in 好看/古老/热闹/开心/好听 · 从…到… sentences · Song',
      guide: [
        { title: '1. 写一写 (p. 80)', detail: '江 (6画) · 古 (5画) · 国 (8画) · 从 (4画) · 着 (11画) · 华 (6画)' },
        { title: '2. 数笔画，填空 (pp. 80–81)', detail: '(1) “华”一共有 6 画，上边是“化”，下边是“十”。 (2) “江”一共有 6 画，左边是“氵”，右边是“工”。 (3) “条”一共有 7 画，上边是“夂”，下边是“朩”。 (4) “叫”一共有 5 画，左边是“口”，右边是“丩”。 (5) “它”一共有 5 画，上边是“宀”，下边是“匕”。' },
        { title: '3. 照例子连一连，组词语 (p. 81)', detail: '长—江（长江） | 古—老（古老） | 名—字（名字） | 母—亲（母亲） | 它—们（它们） | 中—国（中国）' },
        { title: '4. 选词语填空 (p. 81)', detail: '(1) 花园里花儿开，花儿开了真（好看）。 (2) （古老）的中国有一条河，它的名字叫黄河。 (3) 开学了，学校真（热闹）。 (4) 今天是我的生日，妈妈给我买了我喜欢的玩具，我真（开心）。 (5) 我妈妈唱歌唱得很（好听）。', speakText: '花园里花儿开，花儿开了真好看。古老的中国有一条河，它的名字叫黄河。开学了，学校真热闹。今天是我的生日，妈妈给我买了我喜欢的玩具，我真开心。我妈妈唱歌唱得很好听。' },
        { title: '5. 照例子连词成句 (pp. 81–82)', detail: '例：我从东走到西。 (1) 长江从西流到东。 (2) 小鸟从南飞到北。 (3) 火车从北开到南。 (4) 方方从左写到右。', speakText: '长江从西流到东。小鸟从南飞到北。火车从北开到南。方方从左写到右。' },
        { title: '6. 读儿歌《弯弯的月儿》(p. 82)', detail: '弯弯的月儿，小小的船，小小的船儿两头尖，我在小小的船里坐，只看见，闪闪的星星，蓝蓝的天。', speakText: '弯弯的月儿，小小的船，小小的船儿两头尖，我在小小的船里坐，只看见，闪闪的星星，蓝蓝的天。' },
      ],
      cards: [
        { type: 'write', page: 80, day: 'Thursday', character: '华', characters: ['江', '古', '国', '从', '着', '华'], prompt: '1. 写一写 (p. 80)：点击上方生字，依次练习“江、古、国、从、着、华”。' },
        { type: 'strokes', page: 80, day: 'Thursday', character: '华', count: 6, prompt: '2(1). 数笔画 (p. 80)：“华”一共有几画？', note: '“华”一共有 6 画，上边是“化”，下边是“十”。' },
        { type: 'strokes', page: 81, day: 'Thursday', character: '条', count: 7, prompt: '2(3). 数笔画 (p. 81)：“条”一共有几画？', note: '“条”一共有 7 画，上边是“夂”，下边是“朩”。“叫”5画（口+丩），“它”5画（宀+匕）。' },
        { type: 'spell', page: 81, day: 'Thursday', answer: '母亲', options: ['母亲', '古老', '它们'], clue: '3. 连一连 (p. 81)：母 + ? → “mother”', note: 'p. 81 第3题全部答案：长江、古老、名字、母亲、它们、中国。' },
        { type: 'cloze', page: 81, day: 'Thursday', prefix: '花园里花儿开，花儿开了真', answer: '好看', suffix: '。', options: ['好看', '好听', '古老'], english: 'The flowers in the garden have opened. They are so pretty. (p. 81 Ex. 4(1))', note: 'p. 81 第4题全部答案：(1) 好看 (2) 古老 (3) 热闹 (4) 开心 (5) 好听。' },
        { type: 'cloze', page: 81, day: 'Thursday', prefix: '', answer: '古老', suffix: '的中国有一条河，它的名字叫黄河。', options: ['古老', '热闹', '开心'], english: 'Ancient China has a river called the Yellow River. (p. 81 Ex. 4(2))' },
        { type: 'cloze', page: 81, day: 'Thursday', prefix: '开学了，学校真', answer: '热闹', suffix: '。', options: ['热闹', '好听', '古老'], english: 'School has started, and it is so lively. (p. 81 Ex. 4(3))' },
        { type: 'cloze', page: 81, day: 'Thursday', prefix: '我妈妈唱歌唱得很', answer: '好听', suffix: '。', options: ['好听', '好看', '古老'], english: 'My mum sings beautifully. (p. 81 Ex. 4(5))' },
        { type: 'order', page: 82, day: 'Thursday', answer: ['火车', '从北', '开', '到南', '。'], english: 'The train goes from north to south. (p. 82 Ex. 5(3))', note: 'pp. 81–82 第5题全部答案：(1) 长江从西流到东。(2) 小鸟从南飞到北。(3) 火车从北开到南。(4) 方方从左写到右。' },
        { type: 'order', page: 82, day: 'Thursday', answer: ['方方', '从左', '写', '到右', '。'], english: 'Fangfang writes from left to right. (p. 82 Ex. 5(4))' },
        { type: 'read', page: 82, day: 'Thursday', phrase: lesson.phrases[3], extraText: '弯弯的月儿，小小的船，小小的船儿两头尖，我在小小的船里坐，只看见，闪闪的星星，蓝蓝的天。' },
      ],
    },
    {
      id: 'friday',
      day: 'Friday',
      chineseDay: '星期五',
      pages: '83–85',
      summary: 'Complete 9 characters · Characters with radicals · Compare & make words · Odd one out · Fill in the text · Sentences · Recite 《江河》',
      guide: [
        { title: '1. 把下面的字写完整 (p. 83)', detail: '古 · 国 · 条 · 名 · 叫 · 最 · 母 · 亲 · 着' },
        { title: '2. 照例子写出带有下列偏旁部首的字 (p. 83)', detail: '例：亻：们、他 | 口：叫、吧、吗 | 艹：花、芽、苗 | 氵：江、河、流 | 木：树、校、林 | 宀：它、字、家 | 禾：种、秋、和 | 囗：国、园（参考答案）' },
        { title: '3. 读一读，再组词语 (p. 84)', detail: '间（房间）/ 江（长江） | 古（古老）/ 瓜（西瓜） | 国（中国）/ 果（水果） | 条（一条）/ 叫（名字叫） | 最（最长）/ 对（对不起） | 华（中华）/ 画（画画儿）' },
        { title: '4. 照例子找出不同类的词 (p. 84)', detail: '例：水果 小牛 牛奶 面包（小牛） | (1) 母亲 哥哥 中国 姐姐（中国） | (2) 名字 开心 热闹 古老（名字） | (3) 长江 最长 小湖 黄河（最长） | (4) 叫 写 听 树（树） | (5) 条 双 件 看 个（看）' },
        { title: '5. 读课文，填空 (p. 84)', detail: '（古老）的中国有一（条）江。它的（名字）叫长江。（古老）的中国有（一条河），它的名字（叫）黄河。长江是中国（最长）的江，黄河是中国的（母亲）河。它们（从）西流（到）东，哺育着中华大地。', speakText: story },
        { title: '6. 照例子连词成句 (p. 85)', detail: '例：我的名字叫方方。 (1) 它的名字叫长江。 (2) 黄河从西流到东。 (3) 太阳从东走到西。 (4) 黄河是中国的母亲河。', speakText: '它的名字叫长江。黄河从西流到东。太阳从东走到西。黄河是中国的母亲河。' },
        { title: '7. 把课文背给爸爸妈妈听 (p. 85)', detail: lesson.text, speakText: lesson.text },
      ],
      cards: [
        { type: 'write', page: 83, day: 'Friday', character: '亲', characters: ['古', '国', '条', '名', '叫', '最', '母', '亲', '着'], prompt: '1. 把下面的字写完整 (p. 83)：点击上方生字，依次写完整“古、国、条、名、叫、最、母、亲、着”。' },
        { type: 'spell', page: 83, day: 'Friday', answer: '它', options: ['它', '叫', '江'], clue: '2. 带“宀”（宝盖）的字 (p. 83)：Which character has the roof radical 宀?', note: 'p. 83 第2题参考：口：叫、吧、吗 | 艹：花、芽、苗 | 氵：江、河、流 | 木：树、校、林 | 宀：它、字、家 | 禾：种、秋 | 囗：国、园。' },
        { type: 'spell', page: 84, day: 'Friday', answer: '中国', options: ['中国', '母亲', '姐姐'], clue: '4(1). 找不同类 (p. 84)：母亲 · 哥哥 · 中国 · 姐姐 — which one is NOT a family member?', note: 'p. 84 第4题全部答案：(1) 中国 (2) 名字 (3) 最长 (4) 树 (5) 看。' },
        { type: 'spell', page: 84, day: 'Friday', answer: '树', options: ['树', '叫', '写'], clue: '4(4). 找不同类 (p. 84)：叫 · 写 · 听 · 树 — which one is NOT an action word?' },
        { type: 'spell', page: 84, day: 'Friday', answer: '看', options: ['看', '条', '双'], clue: '4(5). 找不同类 (p. 84)：条 · 双 · 件 · 看 · 个 — which one is NOT a measure word?' },
        { type: 'cloze', page: 84, day: 'Friday', prefix: '长江是中国', answer: '最长', suffix: '的江，黄河是中国的母亲河。', options: ['最长', '最小', '最多'], english: 'The Yangtze is China’s longest river; the Yellow River is China’s mother river. (p. 84 Ex. 5)', note: 'p. 84 第5题答案：古老、条、名字、古老、一条河、叫、最长、母亲、从、到。' },
        { type: 'cloze', page: 84, day: 'Friday', prefix: '它们', answer: '从', suffix: '西流到东，哺育着中华大地。', options: ['从', '到', '叫'], english: 'They flow from west to east, nourishing the land of China. (p. 84 Ex. 5)' },
        { type: 'order', page: 85, day: 'Friday', answer: ['它', '的', '名字', '叫', '长江', '。'], english: 'Its name is the Yangtze River. (p. 85 Ex. 6(1))', note: 'p. 85 第6题全部答案：(1) 它的名字叫长江。(2) 黄河从西流到东。(3) 太阳从东走到西。(4) 黄河是中国的母亲河。' },
        { type: 'order', page: 85, day: 'Friday', answer: ['太阳', '从', '东', '走', '到', '西', '。'], english: 'The sun moves from east to west. (p. 85 Ex. 6(3))' },
        { type: 'read', page: 85, day: 'Friday', phrase: lesson.phrases[0], extraText: lesson.phrases.slice(0, 2).map(item => item.chinese).join('') },
        { type: 'read', page: 85, day: 'Friday', phrase: lesson.phrases[4], extraText: lesson.phrases.slice(2, 5).map(item => item.chinese).join('') },
      ],
    },
  ];
  return prepareDays(rawDays, 'A');
}

// Workbook B, Lesson 12《放假了》, printed pages 77–90 (PDF pages 81–94).
function buildLesson12Days(lesson) {
  const wishes = '假期快乐，祝大家假期快乐。生日快乐，祝你生日快乐。新年快乐，祝爷爷奶奶新年快乐。';
  const rawDays = [
    {
      id: 'monday',
      day: 'Monday',
      chineseDay: '星期一',
      pages: '77–79',
      summary: 'Write 假以旅物泳点 · Count strokes · Compare look-alikes · Read aloud · Build characters · Sentences with 想',
      guide: [
        { title: '1. 写一写 (p. 77)', detail: '假 (11画) · 以 (4画) · 旅 (10画) · 物 (8画) · 泳 (8画) · 点 (9画)' },
        { title: '2. 数笔画，填空 (p. 78)', detail: '(1) “假”一共有 11 画，部首是 亻。 (2) “以”一共有 4 画，第二画是 丶（点）。 (3) “点”一共有 9 画，部首是 灬。 (4) “乐”一共有 5 画，第二画是 𠃊（竖折）。' },
        { title: '3. 比一比，再组词语 (p. 78)', detail: '假（放假）/ 做（做工） | 条（一条）/ 务（家务） | 花（开花）/ 华（中华） | 以（以后）/ 从（从西到东）' },
        { title: '4. 读一读 (p. 78)', detail: '放假了 放学了 下雨了 下雪了 长大了 明白了 / 八点 九点 十点 十一点 十二点 / 做点儿家务活儿 做点儿工作 买点儿水果 买点儿面包 / 学点儿中文 有点儿不高兴 有点儿大 有点儿长', speakText: '放假了，放学了，下雨了，下雪了，长大了，明白了。做点儿家务活儿，做点儿工作，买点儿水果，买点儿面包，学点儿中文。' },
        { title: '5. 照例子写汉字 (p. 78)', detail: '例：方 + 攵 → 放 | 氵 + 永 → 泳 | 占 + 灬 → 点 | 亻 + 叚 → 假 | 忄 + 夬 → 快 | 夂 + 力 → 务' },
        { title: '6. 连词成句 (p. 79)', detail: '(1) 我想去游泳。 (2) 哥哥想买一件玩具。 (3) 我想和你去旅游。 (4) 我要去中国旅游。 (5) 我帮姐姐收拾房间。 (6) 谁帮爷爷买面包？', speakText: '我想去游泳。哥哥想买一件玩具。我想和你去旅游。我要去中国旅游。我帮姐姐收拾房间。谁帮爷爷买面包？' },
      ],
      cards: [
        { type: 'write', page: 77, day: 'Monday', character: '假', characters: ['假', '以', '旅', '物', '泳', '点'], prompt: '1. 写一写 (p. 77)：点击上方生字，依次练习“假、以、旅、物、泳、点”。' },
        { type: 'strokes', page: 78, day: 'Monday', character: '假', count: 11, prompt: '2(1). 数笔画 (p. 78)：“假”一共有几画？', note: '“假”一共有 11 画，部首是 亻（单人旁）。' },
        { type: 'strokes', page: 78, day: 'Monday', character: '以', count: 4, prompt: '2(2). 数笔画 (p. 78)：“以”一共有几画？', note: '“以”一共有 4 画，第二画是 丶（点）。' },
        { type: 'strokes', page: 78, day: 'Monday', character: '点', count: 9, prompt: '2(3). 数笔画 (p. 78)：“点”一共有几画？', note: '“点”一共有 9 画，部首是 灬（四点底）。' },
        { type: 'strokes', page: 78, day: 'Monday', character: '乐', count: 5, prompt: '2(4). 数笔画 (p. 78)：“乐”一共有几画？', note: '“乐”一共有 5 画，第二画是 𠃊（竖折）。' },
        { type: 'spell', page: 78, day: 'Monday', answer: '以后', options: ['以后', '从后', '已后'], clue: '3. 比一比 (p. 78)：以 or 从? Choose the word that means “after; afterwards”.', note: 'p. 78 第3题参考：假(放假)/做(做工)，条(一条)/务(家务)，花(开花)/华(中华)，以(以后)/从(从西到东)。' },
        { type: 'read', page: 78, day: 'Monday', phrase: lesson.phrases[0], extraText: '放假了，放学了，下雨了，下雪了，长大了，明白了。做点儿家务活儿，做点儿工作，买点儿水果，买点儿面包，学点儿中文。' },
        { type: 'parts', page: 78, day: 'Monday', pieces: ['氵', '永'], answer: '泳', options: ['泳', '冰', '河'], prompt: '5. 照例子写汉字 (p. 78)：氵 + 永 = ？', note: 'p. 78 第5题全部答案：氵+永=泳，占+灬=点，亻+叚=假，忄+夬=快，夂+力=务。' },
        { type: 'parts', page: 78, day: 'Monday', pieces: ['占', '灬'], answer: '点', options: ['点', '热', '店'], prompt: '5. 照例子写汉字 (p. 78)：占 + 灬 = ？' },
        { type: 'parts', page: 78, day: 'Monday', pieces: ['忄', '夬'], answer: '快', options: ['快', '块', '决'], prompt: '5. 照例子写汉字 (p. 78)：忄 + 夬 = ？' },
        { type: 'order', page: 79, day: 'Monday', answer: ['哥哥', '想', '买', '一件', '玩具', '。'], english: 'My older brother wants to buy a toy. (p. 79 Ex. 6(2))', note: 'p. 79 第6题全部答案：(1) 我想去游泳。(2) 哥哥想买一件玩具。(3) 我想和你去旅游。(4) 我要去中国旅游。(5) 我帮姐姐收拾房间。(6) 谁帮爷爷买面包？' },
        { type: 'order', page: 79, day: 'Monday', answer: ['谁', '帮', '爷爷', '买', '面包', '？'], english: 'Who helps Grandpa buy bread? (p. 79 Ex. 6(6))' },
      ],
    },
    {
      id: 'tuesday',
      day: 'Tuesday',
      chineseDay: '星期二',
      pages: '79–81',
      summary: 'Write 旅物公泳帮务活 · Complete characters · Compare & make words · Fill in 告诉/游泳/旅游/家务活儿/快乐 · Radicals · Finish sentences',
      guide: [
        { title: '1. 写一写 (pp. 79–80)', detail: '旅 (10画) · 物 (8画) · 公 (4画) · 泳 (8画) · 帮 (9画) · 务 (5画) · 活 (9画)' },
        { title: '2. 把下面的字写完整 (p. 80)', detail: '旅 · 物 · 泳 · 帮 · 假 · 活 · 乐' },
        { title: '3. 比一比，再组词语 (p. 80)', detail: '旅（旅游）/ 房（房间）/ 放（放假） | 泳（游泳）/ 活（生活）/ 河（河水） | 园（公园）/ 国（中国）/ 间（房间）' },
        { title: '4. 选词语填空 (pp. 80–81)', detail: '(1) 很多人去中国（旅游）。 (2) 爸爸（告诉）我，明天我们去动物园。 (3) 方方帮妈妈做（家务活儿）。 (4) 夏天来了，我去（游泳）。 (5) 这个假期我们玩得很（快乐）。', speakText: '很多人去中国旅游。爸爸告诉我，明天我们去动物园。方方帮妈妈做家务活儿。夏天来了，我去游泳。这个假期我们玩得很快乐。' },
        { title: '5. 写出带有下列偏旁部首的字 (p. 81)', detail: '例：氵：河、江 | 讠：说、话（也可以写：讲、请、谢） | 方：放、旅 | 灬：点、热（参考答案）' },
        { title: '6. 照例子完成句子 (p. 81)', detail: '例：我跟妈妈去买礼物。 (1) 我跟哥哥去游泳。 (2) 我帮妈妈做家务活儿。 (3) 老师教我写汉字。 (4) 妈妈帮哥哥收拾房间。 (5) 我跟爷爷学汉语。（参考答案）', speakText: '我跟哥哥去游泳。我帮妈妈做家务活儿。老师教我写汉字。妈妈帮哥哥收拾房间。我跟爷爷学汉语。' },
      ],
      cards: [
        { type: 'write', page: 79, day: 'Tuesday', character: '旅', characters: ['旅', '物', '公', '泳', '帮', '务', '活'], prompt: '1. 写一写 (pp. 79–80)：点击上方生字，依次练习“旅、物、公、泳、帮、务、活”。' },
        { type: 'spell', page: 80, day: 'Tuesday', answer: '旅游', options: ['旅游', '房间', '放假'], clue: '3. 比一比 (p. 80)：旅 · 房 · 放 — which word means “to travel”?', note: 'p. 80 第3题参考：旅(旅游)/房(房间)/放(放假)，泳(游泳)/活(生活)/河(河水)，园(公园)/国(中国)/间(房间)。' },
        { type: 'spell', page: 80, day: 'Tuesday', answer: '游泳', options: ['游泳', '生活', '河水'], clue: '3. 比一比 (p. 80)：泳 · 活 · 河 — which word means “to swim”?' },
        { type: 'cloze', page: 80, day: 'Tuesday', prefix: '很多人去中国', answer: '旅游', suffix: '。', options: ['旅游', '告诉', '快乐'], english: 'Many people travel to China. (p. 80 Ex. 4(1))', note: 'pp. 80–81 第4题全部答案：(1) 旅游 (2) 告诉 (3) 家务活儿 (4) 游泳 (5) 快乐。' },
        { type: 'cloze', page: 80, day: 'Tuesday', prefix: '爸爸', answer: '告诉', suffix: '我，明天我们去动物园。', options: ['告诉', '旅游', '快乐'], english: 'Dad told me we are going to the zoo tomorrow. (p. 80 Ex. 4(2))' },
        { type: 'cloze', page: 80, day: 'Tuesday', prefix: '方方帮妈妈做', answer: '家务活儿', suffix: '。', options: ['家务活儿', '游泳', '旅游'], english: 'Fangfang helps Mum do housework. (p. 80 Ex. 4(3))' },
        { type: 'cloze', page: 81, day: 'Tuesday', prefix: '夏天来了，我去', answer: '游泳', suffix: '。', options: ['游泳', '告诉', '快乐'], english: 'Summer is here, so I go swimming. (p. 81 Ex. 4(4))' },
        { type: 'cloze', page: 81, day: 'Tuesday', prefix: '这个假期我们玩得很', answer: '快乐', suffix: '。', options: ['快乐', '告诉', '家务活儿'], english: 'We had a very happy time this holiday. (p. 81 Ex. 4(5))' },
        { type: 'spell', page: 81, day: 'Tuesday', answer: '点', options: ['点', '海', '帮'], clue: '5. 偏旁部首 (p. 81)：Which character has the four-dot radical 灬?', note: 'p. 81 第5题参考：讠：说、话 | 方：放、旅 | 灬：点、热。' },
        { type: 'order', page: 81, day: 'Tuesday', answer: ['我', '跟', '哥哥', '去', '游泳', '。'], english: 'I go swimming with my older brother. (p. 81 Ex. 6(1))', note: 'p. 81 第6题参考答案：(1) 我跟哥哥去游泳。(2) 我帮妈妈做家务活儿。(3) 老师教我写汉字。(4) 妈妈帮哥哥收拾房间。(5) 我跟爷爷学汉语。' },
        { type: 'order', page: 81, day: 'Tuesday', answer: ['妈妈', '帮', '哥哥', '收拾', '房间', '。'], english: 'Mum helps my older brother tidy his room. (p. 81 Ex. 6(4))' },
        { type: 'read', page: 81, day: 'Tuesday', phrase: lesson.phrases[1], extraText: '我跟哥哥去游泳。我帮妈妈做家务活儿。老师教我写汉字。妈妈帮哥哥收拾房间。我跟爷爷学汉语。' },
      ],
    },
    {
      id: 'wednesday',
      day: 'Wednesday',
      chineseDay: '星期三',
      pages: '82–84',
      summary: 'Write 海洋公帮务活快乐 · Build characters · Read 帮… and 祝…快乐 · Compare & make words · Fix wrong characters · Questions with 想',
      guide: [
        { title: '1. 写一写 (p. 82)', detail: '海 (10画) · 洋 (9画) · 公 (4画) · 帮 (9画) · 务 (5画) · 活 (9画) · 快 (7画) · 乐 (5画)' },
        { title: '2. 照例子写汉字 (p. 83)', detail: '例：氵 + 舌 → 活 | 邦 + 巾 → 帮 | 夂 + 力 → 务 | 方 + 攵 → 放 | 氵 + 每 → 海 | 氵 + 羊 → 洋' },
        { title: '3. 读一读 (p. 83)', detail: '帮一帮 帮帮我 请帮帮我。 / 帮妈妈买面包。妈妈帮哥哥收拾房间。 / 哥哥帮姐姐喂小鸟。姐姐帮爸爸买书。 / 爸爸帮爷爷种花。我帮爷爷买东西。 / 假期快乐 祝大家假期快乐。 / 生日快乐 祝你生日快乐。 / 新年快乐 祝爷爷奶奶新年快乐。', speakText: '请帮帮我。帮妈妈买面包。妈妈帮哥哥收拾房间。哥哥帮姐姐喂小鸟。姐姐帮爸爸买书。爸爸帮爷爷种花。我帮爷爷买东西。' + wishes },
        { title: '4. 读一读，再组词语 (p. 83)', detail: '公（公园）/ 工（工作） | 帮（帮妈妈）/ 方（方方） | 物（动物）/ 务（家务） | 做（做工）/ 作（工作）' },
        { title: '5. 照例子改错别字 (p. 84)', detail: '例：冰 → 泳。把写错的字改成正确的字：帮 · 务 · 海 · 旅 · 物（对照生字，一笔一笔检查）。' },
        { title: '6. 照例子连词成句 (p. 84)', detail: '例：你们想去哪儿？ (1) 你想买什么？ (2) 我想帮你种花。 (3) 你们想跟我去玩儿吗？ (4) 我想买一件玩具。', speakText: '你想买什么？我想帮你种花。你们想跟我去玩儿吗？我想买一件玩具。' },
      ],
      cards: [
        { type: 'write', page: 82, day: 'Wednesday', character: '海', characters: ['海', '洋', '公', '帮', '务', '活', '快', '乐'], prompt: '1. 写一写 (p. 82)：点击上方生字，依次练习“海、洋、公、帮、务、活、快、乐”。' },
        { type: 'parts', page: 83, day: 'Wednesday', pieces: ['邦', '巾'], answer: '帮', options: ['帮', '布', '那'], prompt: '2. 照例子写汉字 (p. 83)：邦 + 巾 = ？', note: 'p. 83 第2题全部答案：邦+巾=帮，夂+力=务，方+攵=放，氵+每=海，氵+羊=洋。' },
        { type: 'parts', page: 83, day: 'Wednesday', pieces: ['氵', '每'], answer: '海', options: ['海', '洋', '梅'], prompt: '2. 照例子写汉字 (p. 83)：氵 + 每 = ？' },
        { type: 'parts', page: 83, day: 'Wednesday', pieces: ['氵', '羊'], answer: '洋', options: ['洋', '样', '海'], prompt: '2. 照例子写汉字 (p. 83)：氵 + 羊 = ？' },
        { type: 'parts', page: 83, day: 'Wednesday', pieces: ['夂', '力'], answer: '务', options: ['务', '冬', '条'], prompt: '2. 照例子写汉字 (p. 83)：夂 + 力 = ？' },
        { type: 'read', page: 83, day: 'Wednesday', phrase: lesson.phrases[5], extraText: '请帮帮我。帮妈妈买面包。妈妈帮哥哥收拾房间。哥哥帮姐姐喂小鸟。姐姐帮爸爸买书。爸爸帮爷爷种花。' + wishes },
        { type: 'spell', page: 83, day: 'Wednesday', answer: '公园', options: ['公园', '工园', '公圆'], clue: '4. 读一读，再组词语 (p. 83)：公 or 工? Choose the word that means “park”.', note: 'p. 83 第4题参考：公(公园)/工(工作)，帮(帮妈妈)/方(方方)，物(动物)/务(家务)，做(做工)/作(工作)。' },
        { type: 'spell', page: 83, day: 'Wednesday', answer: '动物', options: ['动物', '动务', '动勿'], clue: '4. 读一读，再组词语 (p. 83)：物 or 务? Choose the word that means “animal”.' },
        { type: 'spell', page: 84, day: 'Wednesday', answer: '游泳', options: ['游泳', '游冰', '游永'], clue: '5. 改错别字 (p. 84)：冰 → 泳。Which one is the correct way to write “to swim”?', note: 'p. 84 第5题答案：帮、务、海、旅、物。' },
        { type: 'order', page: 84, day: 'Wednesday', answer: ['你', '想', '买', '什么', '？'], english: 'What do you want to buy? (p. 84 Ex. 6(1))', note: 'p. 84 第6题全部答案：(1) 你想买什么？(2) 我想帮你种花。(3) 你们想跟我去玩儿吗？(4) 我想买一件玩具。' },
        { type: 'order', page: 84, day: 'Wednesday', answer: ['你们', '想', '跟', '我', '去', '玩儿', '吗', '？'], english: 'Do you want to come and play with me? (p. 84 Ex. 6(3))' },
      ],
    },
    {
      id: 'thursday',
      day: 'Thursday',
      chineseDay: '星期四',
      pages: '85–87',
      summary: 'Write 洋活快乐假以点 · Which stroke is it? · Picture words · Make words · Read 我想… · Say the right wish',
      guide: [
        { title: '1. 写一写 (p. 85)', detail: '洋 (9画) · 活 (9画) · 快 (7画) · 乐 (5画) · 假 (11画) · 以 (4画) · 点 (9画)' },
        { title: '2. 照例子填空 (p. 86)', detail: '例：“𠃋”是“公”的第三画。 (1) “丨”是“快”的第三画。 (2) “𠃊”是“乐”的第二画。 (3) “𠃊”是“海”的第六画。 (4) “𠄌”是“以”的第一画。' },
        { title: '3. 照例子看图写词语 (p. 86)', detail: '例：公园 | 图1（动物园大门）→ 动物园 | 图2（看鱼的一家人）→ 海洋公园 | 图3（在水里游的人）→ 游泳 | 图4（弯弯的月亮）→ 月亮' },
        { title: '4. 照例子组词语 (p. 87)', detail: '例：江：江河、长江 | 以：以后、可以 | 哪：哪儿、哪里 | 假：放假、假期 | 海：海洋、大海 | 国：中国、国家' },
        { title: '5. 读一读 (p. 87)', detail: '放假以后，你想做什么？ / 我想去中国旅游。 / 我想去动物园。 / 我想去游泳。 / 我想帮妈妈做家务活儿。 / 我想去学中文。 / 我想去学画画儿。', speakText: '放假以后，你想做什么？我想去中国旅游。我想去动物园。我想去游泳。我想帮妈妈做家务活儿。我想去学中文。我想去学画画儿。' },
        { title: '6. 想一想，完成句子 (p. 87)', detail: '(1) 今天是云云的生日，我们对他说：“生日快乐！” (2) 新年到了，我对大家说：“新年快乐！” (3) 今天是新年，我对爷爷说：“新年快乐！” (4) 今天放假了，老师对同学们说：“假期快乐！”', speakText: '生日快乐！新年快乐！假期快乐！' },
      ],
      cards: [
        { type: 'write', page: 85, day: 'Thursday', character: '快', characters: ['洋', '活', '快', '乐', '假', '以', '点'], prompt: '1. 写一写 (p. 85)：点击上方生字，依次练习“洋、活、快、乐、假、以、点”。' },
        { type: 'strokes', page: 86, day: 'Thursday', character: '快', count: 7, prompt: '2(1). 照例子填空 (p. 86)：“快”一共有几画？', note: '“快”一共有 7 画，“丨”是“快”的第三画。' },
        { type: 'strokes', page: 86, day: 'Thursday', character: '海', count: 10, prompt: '2(3). 照例子填空 (p. 86)：“海”一共有几画？', note: '“海”一共有 10 画，“𠃊”是“海”的第六画。另：“𠃊”是“乐”的第二画，“𠄌”是“以”的第一画。' },
        { type: 'spell', page: 86, day: 'Thursday', answer: '动物园', options: ['动物园', '公园', '学校'], clue: '3. 看图写词语 (p. 86)：🦒🐘 A gate with animals inside — where is it?', note: 'p. 86 第3题答案：动物园、海洋公园、游泳、月亮。' },
        { type: 'spell', page: 86, day: 'Thursday', answer: '游泳', options: ['游泳', '旅游', '洗澡'], clue: '3. 看图写词语 (p. 86)：🏊 A person moving through the water — what are they doing?' },
        { type: 'spell', page: 87, day: 'Thursday', answer: '假期', options: ['假期', '星期', '以后'], clue: '4. 照例子组词语 (p. 87)：Make a word with 假 that means “holiday time”.', note: 'p. 87 第4题参考：以(以后、可以)，哪(哪儿、哪里)，假(放假、假期)，海(海洋、大海)，国(中国、国家)。' },
        { type: 'cloze', page: 87, day: 'Thursday', prefix: '放假', answer: '以后', suffix: '，你想做什么？', options: ['以后', '以前', '可以'], english: 'What do you want to do after school breaks up? (p. 87 Ex. 5)' },
        { type: 'read', page: 87, day: 'Thursday', phrase: lesson.phrases[3], extraText: '放假以后，你想做什么？我想去中国旅游。我想去动物园。我想去游泳。我想帮妈妈做家务活儿。我想去学中文。我想去学画画儿。' },
        { type: 'cloze', page: 87, day: 'Thursday', prefix: '今天是云云的生日，我们对他说：“', answer: '生日快乐', suffix: '！”', options: ['生日快乐', '新年快乐', '假期快乐'], english: 'It is Yunyun’s birthday today, so we say: “Happy birthday!” (p. 87 Ex. 6(1))', note: 'p. 87 第6题全部答案：(1) 生日快乐 (2) 新年快乐 (3) 新年快乐 (4) 假期快乐。' },
        { type: 'cloze', page: 87, day: 'Thursday', prefix: '新年到了，我对大家说：“', answer: '新年快乐', suffix: '！”', options: ['新年快乐', '生日快乐', '假期快乐'], english: 'The New Year is here, so I say to everyone: “Happy New Year!” (p. 87 Ex. 6(2))' },
        { type: 'cloze', page: 87, day: 'Thursday', prefix: '今天放假了，老师对同学们说：“', answer: '假期快乐', suffix: '！”', options: ['假期快乐', '生日快乐', '新年快乐'], english: 'School breaks up today, so the teacher says: “Happy holidays!” (p. 87 Ex. 6(4))' },
      ],
    },
    {
      id: 'friday',
      day: 'Friday',
      chineseDay: '星期五',
      pages: '88–90',
      summary: 'Group by stroke count · Characters with radicals · Choose the right character · Sentences · Complete characters · Fill in the text · Read 《放假了》',
      guide: [
        { title: '1. 数笔画，写一写 (p. 88)', detail: '五画：乐 | 八画：泳 | 九画：帮、活 | 十画：旅 | 十一画：假' },
        { title: '2. 写出带有下列偏旁部首的字 (p. 88)', detail: '例：辶：过、还 | 夂：务、条（也可以写：冬） | 忄：快 | 方：旅、放 | 心：想、思（参考答案）' },
        { title: '3. 选字填空 (pp. 88–89)', detail: '(1) 我想去中国（旅）游。我想去（游）泳。 (2) 放假（以）后，我想去黄石公园。我（从）学校走到家里。 (3) （东）面是学校。祝你生日快（乐）！ (4) 公（园）里有一条小河。老师的家很（远），要坐车到学校。 (5) 这是学校的（公）物，不是我的。今天爸爸有很多（工）作。', speakText: '我想去中国旅游。我想去游泳。放假以后，我想去黄石公园。我从学校走到家里。东面是学校。祝你生日快乐！公园里有一条小河。老师的家很远，要坐车到学校。这是学校的公物，不是我的。今天爸爸有很多工作。' },
        { title: '4. 连词成句 (p. 89)', detail: '(1) 你想去哪儿？ (2) 我帮妈妈做家务活儿。 (3) 祝你们假期快乐。 (4) 我想跟爸爸去中国旅游。 (5) 我哪儿都不想去。', speakText: '你想去哪儿？我帮妈妈做家务活儿。祝你们假期快乐。我想跟爸爸去中国旅游。我哪儿都不想去。' },
        { title: '5. 把下面的字写完整 (p. 90)', detail: '公 · 为 · 很 · 也 · 跟 · 远' },
        { title: '6. 读课文，填空 (p. 90)', detail: '放（假）以后，明明想（跟）爸爸妈妈去中国（旅游），方方想去（动物园），亮亮想去海洋公园（游泳）。云云（哪儿）都不去，她想（帮）妈妈做点儿（家务活儿）。老师听了，祝他们假期（快乐）。', speakText: '放假以后，明明想跟爸爸妈妈去中国旅游，方方想去动物园，亮亮想去海洋公园游泳。云云哪儿都不去，她想帮妈妈做点儿家务活儿。老师听了，祝他们假期快乐。' },
        { title: '7. 把课文读给爸爸妈妈听 (p. 90)', detail: lesson.text, speakText: lesson.text },
      ],
      cards: [
        { type: 'strokes', page: 88, day: 'Friday', character: '旅', count: 10, prompt: '1. 数笔画，写一写 (p. 88)：“旅”一共有几画？', note: 'p. 88 第1题分类答案 — 五画：乐 | 八画：泳 | 九画：帮、活 | 十画：旅 | 十一画：假。' },
        { type: 'strokes', page: 88, day: 'Friday', character: '帮', count: 9, prompt: '1. 数笔画，写一写 (p. 88)：“帮”和“活”都是几画？', note: '“帮”和“活”都是 9 画。' },
        { type: 'spell', page: 88, day: 'Friday', answer: '快', options: ['快', '海', '帮'], clue: '2. 偏旁部首 (p. 88)：Which character has the heart radical 忄?', note: 'p. 88 第2题参考：夂：务、条 | 忄：快 | 方：旅、放 | 心：想、思。' },
        { type: 'cloze', page: 88, day: 'Friday', prefix: '我想去中国', answer: '旅', suffix: '游。', options: ['旅', '游', '放'], english: 'I want to travel to China. (p. 88 Ex. 3(1))', note: 'pp. 88–89 第3题全部答案：(1) 旅、游 (2) 以、从 (3) 东、乐 (4) 园、远 (5) 公、工。' },
        { type: 'cloze', page: 89, day: 'Friday', prefix: '放假', answer: '以', suffix: '后，我想去黄石公园。', options: ['以', '从', '已'], english: 'After school breaks up, I want to go to Yellowstone Park. (p. 89 Ex. 3(2))' },
        { type: 'cloze', page: 89, day: 'Friday', prefix: '祝你生日快', answer: '乐', suffix: '！', options: ['乐', '东', '车'], english: 'Happy birthday to you! (p. 89 Ex. 3(3))' },
        { type: 'cloze', page: 89, day: 'Friday', prefix: '老师的家很', answer: '远', suffix: '，要坐车到学校。', options: ['远', '园', '元'], english: 'The teacher’s home is far away, so she takes the bus to school. (p. 89 Ex. 3(4))' },
        { type: 'cloze', page: 89, day: 'Friday', prefix: '今天爸爸有很多', answer: '工', suffix: '作。', options: ['工', '公', '功'], english: 'Dad has a lot of work today. (p. 89 Ex. 3(5))' },
        { type: 'order', page: 89, day: 'Friday', answer: ['你', '想', '去', '哪儿', '？'], english: 'Where do you want to go? (p. 89 Ex. 4(1))', note: 'p. 89 第4题全部答案：(1) 你想去哪儿？(2) 我帮妈妈做家务活儿。(3) 祝你们假期快乐。(4) 我想跟爸爸去中国旅游。(5) 我哪儿都不想去。' },
        { type: 'order', page: 89, day: 'Friday', answer: ['我', '帮', '妈妈', '做', '家务活儿', '。'], english: 'I help Mum do housework. (p. 89 Ex. 4(2))' },
        { type: 'order', page: 89, day: 'Friday', answer: ['我', '哪儿', '都', '不', '想', '去', '。'], english: 'I don’t want to go anywhere. (p. 89 Ex. 4(5))' },
        { type: 'write', page: 90, day: 'Friday', character: '公', characters: ['公', '为', '很', '也', '跟', '远'], prompt: '5. 把下面的字写完整 (p. 90)：点击上方的字，依次写完整“公、为、很、也、跟、远”。' },
        { type: 'cloze', page: 90, day: 'Friday', prefix: '云云', answer: '哪儿', suffix: '都不去，她想帮妈妈做点儿家务活儿。', options: ['哪儿', '那儿', '这儿'], english: 'Yunyun is not going anywhere; she wants to help Mum with some housework. (p. 90 Ex. 6)', note: 'p. 90 第6题答案：假、跟、旅游、动物园、游泳、哪儿、帮、家务活儿、快乐。' },
        { type: 'read', page: 90, day: 'Friday', phrase: lesson.phrases[4], extraText: lesson.phrases.slice(0, 3).map(item => item.chinese).join('') },
        { type: 'read', page: 90, day: 'Friday', phrase: lesson.phrases[5], extraText: lesson.phrases.slice(3).map(item => item.chinese).join('') },
      ],
    },
  ];
  return prepareDays(rawDays, 'B');
}

export function buildWorkbookHomework(lesson) {
  const entry = source[lesson.number];
  if (!entry) throw new Error(`No Book 2 workbook homework for lesson ${lesson.number}.`);
  const booklet = lesson.number % 2 ? 'A' : 'B';
  const cards = cardTypes.map((type, index) => {
    const page = entry.pages[index];
    const day = Math.max(0, entry.days.findLastIndex(start => start <= page));
    const exercise = type === 'write' || type === 'strokes' ? { character: lesson.character, count: entry.strokes, ...(entry.characters ? { characters: entry.characters } : {}) }
      : type === 'read' ? { phrase: lesson.phrases[entry.readPhrase] }
        : { ...entry[type] };
    if (type === 'strokes') exercise.options = rotate([entry.strokes - 1, entry.strokes, entry.strokes + 1], lesson.number % 3);
    if (type === 'order') exercise.bankOrder = rotate(exercise.answer.map((_, i) => i), lesson.number % (exercise.answer.length - 1) + 1);
    return { id: type, type, booklet, page, day: dayNames[day], ...exercise };
  });
  cards.sort((a, b) => a.page - b.page || cardTypes.indexOf(a.type) - cardTypes.indexOf(b.type));
  const dayBuilders = { 10: buildLesson10Days, 11: buildLesson11Days, 12: buildLesson12Days };
  const days = dayBuilders[lesson.number] ? dayBuilders[lesson.number](lesson) : null;
  return { booklet, firstPage: entry.days[0], lastPage: entry.endPage, cards, ...(days ? { days } : {}) };
}
