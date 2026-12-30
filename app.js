/* =========================================================
   四上数学 · 闯关实验室
   Single-page, offline, no-dependency review + random test generator.
   ========================================================= */

const $ = (sel, root = document) => root.querySelector(sel);
const $$ = (sel, root = document) => [...root.querySelectorAll(sel)];

const MASCOT_SVG = `
<svg class="mascot-svg" viewBox="0 0 320 300" role="img" aria-label="铅笔小侠">
  <ellipse cx="160" cy="280" rx="96" ry="13" fill="#1F2A44" opacity=".14"/>
  <g stroke="#1F2A44" stroke-width="5" stroke-linecap="round" fill="none">
    <path d="M46 72 L62 80"/><path d="M38 112 L56 112"/>
    <path d="M274 86 L258 94"/><path d="M282 126 L264 126"/>
  </g>
  <path d="M112 156 C82 148 68 128 62 106" fill="none" stroke="#1F2A44" stroke-width="8" stroke-linecap="round"/>
  <circle cx="61" cy="102" r="12" fill="#FFF8E9" stroke="#1F2A44" stroke-width="5"/>
  <path d="M208 156 C238 148 252 128 258 106" fill="none" stroke="#1F2A44" stroke-width="8" stroke-linecap="round"/>
  <circle cx="259" cy="102" r="12" fill="#FFF8E9" stroke="#1F2A44" stroke-width="5"/>
  <path d="M130 218 L112 254" fill="none" stroke="#1F2A44" stroke-width="8" stroke-linecap="round"/>
  <path d="M190 218 L208 254" fill="none" stroke="#1F2A44" stroke-width="8" stroke-linecap="round"/>
  <ellipse cx="105" cy="259" rx="19" ry="9" fill="#FF6B4A" stroke="#1F2A44" stroke-width="5"/>
  <ellipse cx="215" cy="259" rx="19" ry="9" fill="#FF6B4A" stroke="#1F2A44" stroke-width="5"/>
  <rect x="116" y="72" width="88" height="150" rx="18" fill="#FFC83D" stroke="#1F2A44" stroke-width="6"/>
  <rect x="116" y="42" width="88" height="38" rx="14" fill="#FF6B4A" stroke="#1F2A44" stroke-width="6"/>
  <rect x="116" y="74" width="88" height="16" fill="#FFFDF7" stroke="#1F2A44" stroke-width="6"/>
  <path d="M116 222 L204 222 L160 278 Z" fill="#F4D3A8" stroke="#1F2A44" stroke-width="6" stroke-linejoin="round"/>
  <path d="M145 254 L175 254 L160 278 Z" fill="#1F2A44" stroke="#1F2A44" stroke-width="4" stroke-linejoin="round"/>
  <circle cx="143" cy="137" r="6.5" fill="#1F2A44"/>
  <circle cx="177" cy="137" r="6.5" fill="#1F2A44"/>
  <circle cx="132" cy="154" r="9" fill="#FF6B4A" opacity=".38"/>
  <circle cx="188" cy="154" r="9" fill="#FF6B4A" opacity=".38"/>
  <path d="M145 157 Q160 174 175 157" fill="none" stroke="#1F2A44" stroke-width="6" stroke-linecap="round"/>
  <path d="M160 92 l4.2 8.5 9.4 1.4 -6.8 6.6 1.6 9.3 -8.4 -4.4 -8.4 4.4 1.6 -9.3 -6.8 -6.6 9.4 -1.4 z" fill="#FFFDF7" stroke="#1F2A44" stroke-width="3.2" stroke-linejoin="round"/>
</svg>`;

/* ---------------- small utilities ---------------- */
const rnd = (min, max) => Math.floor(Math.random() * (max - min + 1)) + min;
const pick = (arr) => arr[Math.floor(Math.random() * arr.length)];
const shuffle = (arr) => {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
};
const pad2 = (n) => String(n).padStart(2, '0');
const escapeHtml = (s) => String(s ?? '')
  .replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;')
  .replaceAll('"', '&quot;').replaceAll("'", '&#39;');
const escapeAttr = escapeHtml;
const fmtTime = (sec) => `${pad2(Math.floor(sec / 60))}:${pad2(sec % 60)}`;
const fmtDate = (ts) => {
  const d = new Date(ts);
  return `${d.getMonth() + 1}月${d.getDate()}日 ${pad2(d.getHours())}:${pad2(d.getMinutes())}`;
};
function parseNumber(raw) {
  if (typeof raw === 'number') return Number.isFinite(raw) ? raw : null;
  let t = String(raw ?? '').trim();
  if (!t) return null;
  t = t.replace(/[０-９]/g, (ch) => String.fromCharCode(ch.charCodeAt(0) - 0xFEE0))
    .replace(/[，,\s]/g, '')
    .replace(/[。．]/g, '.')
    .replace(/[^\d.\-]/g, '');
  if (!t || t === '-' || t === '.') return null;
  const n = Number(t);
  return Number.isFinite(n) ? n : null;
}
function uniqueWrongs(correct, candidates, count = 3) {
  const out = [];
  for (const c of shuffle(candidates)) {
    const s = String(c);
    if (s !== String(correct) && !out.includes(s)) out.push(s);
    if (out.length === count) break;
  }
  return out;
}

/* ---------------- question factories ---------------- */
function mc(unitId, prompt, correct, wrongs, explanation, extra = {}) {
  const all = [String(correct)];
  for (const w of wrongs) {
    const s = String(w);
    if (!all.includes(s) && all.length < 4) all.push(s);
  }
  // Defensive fallback; all generators pass three distinct distractors.
  while (all.length < 4) all.push(String(all.length + 1));
  const opts = shuffle(all);
  return {
    unitId,
    kind: 'choice',
    type: extra.type || '选择题',
    prompt,
    options: opts,
    answer: opts.indexOf(String(correct)),
    answerText: String(correct),
    explanation,
    visual: extra.visual || null,
  };
}
function fill(unitId, prompt, answer, explanation, extra = {}) {
  return {
    unitId,
    kind: 'number',
    type: extra.type || '填空题',
    prompt,
    answer: Number(answer),
    answerText: extra.answerText || String(answer),
    explanation,
    visual: extra.visual || null,
  };
}
function questionKey(q) {
  const plain = q.prompt.replace(/<[^>]+>/g, '').replace(/\s+/g, '');
  return `${plain}|${q.kind === 'choice' ? q.answerText : q.answer}`;
}
function isCorrect(q, ans) {
  if (ans === null || ans === undefined || String(ans).trim() === '') return false;
  if (q.kind === 'choice') return Number(ans) === q.answer;
  const n = parseNumber(ans);
  return n !== null && Math.abs(n - q.answer) < 1e-6;
}
function answerDisplay(q, ans) {
  if (ans === null || ans === undefined || String(ans).trim() === '') return '未作答';
  if (q.kind === 'choice') return q.options[Number(ans)] ?? '未作答';
  return String(ans).trim();
}

/* ---------------- unit metadata ---------------- */
const UNITS = [
  { id: 'u1', num: '01', label: '第1单元', mark: '数', name: '万以上数的认识', domain: '数与代数', color: '#FF6B4A', soft: '#FFE4DB',
    chips: ['亿以内读写', '近似数', '1亿有多大'] },
  { id: 'u2', num: '02', label: '第2单元', mark: '角', name: '角的度量', domain: '图形与几何', color: '#1FA79F', soft: '#D9F5F1',
    chips: ['平角与周角', '角的分类', '量角与画角'] },
  { id: 'u3', num: '03', label: '第3单元', mark: '乘', name: '多位数乘两位数', domain: '数与代数', color: '#D99A00', soft: '#FFF0BF',
    chips: ['口算与笔算', '因数有0', '估算与规律'] },
  { id: 'u4', num: '04', label: '第4单元', mark: '模', name: '加法模型和乘法模型', domain: '数与代数', color: '#2D8FD5', soft: '#DDEEFF',
    chips: ['总量=部分+部分', '总价模型', '路程模型'] },
  { id: 'u5', num: '05', label: '第5单元', mark: '形', name: '平行四边形和梯形', domain: '图形与几何', color: '#12837C', soft: '#D6EFEA',
    chips: ['平行与垂直', '平行四边形', '梯形'] },
  { id: 'u6', num: '06', label: '第6单元', mark: '统', name: '条形统计图', domain: '统计与概率', color: '#B98500', soft: '#FFF0C9',
    chips: ['单式条形图', '复式条形图', '寻找宝藏'] },
  { id: 'u7', num: '07', label: '第7单元', mark: '复', name: '复习与关联', domain: '综合与实践', color: '#7D5FE0', soft: '#EBE4FF',
    chips: ['混合知识', '两步综合', '逆向思考'] },
  { id: 'u8', num: '广角', label: '数学广角', mark: '兔', name: '鸡兔同笼', domain: '综合与实践', color: '#D4547A', soft: '#FFE0EB', special: true,
    chips: ['列表法', '假设法', '检验'] },
];
const UNIT_BY_ID = Object.fromEntries(UNITS.map((u) => [u.id, u]));
const TAG_META = {
  calc: { id: 'calc', label: '计算专项', name: '脱式与竖式', mark: '算', color: '#D99A00', soft: '#FFF0BF' },
  word: { id: 'word', label: '解决问题', name: '应用题专项', mark: '用', color: '#2D8FD5', soft: '#DDEEFF' },
};

function getTagMeta(id) {
  return UNIT_BY_ID[id] || TAG_META[id] || { label: '综合', name: '练习', color: '#1F2A44', soft: '#FFF1D4' };
}

const UNIT_DETAILS = {
  u1: {
    intro: '从万以内走向亿以上：会读、会写、会比较、会改写、会求近似数，还能想象“1 亿有多大”。',
    note: '本册把“亿以上数的认识”前移，知识更连贯；“1 亿有多大”作为综合实践活动保留并拓展。',
    learn: ['亿以内数和亿以上数的读写', '数位顺序表：个级、万级、亿级', '数的大小比较、改写（用“万”“亿”作单位）', '四舍五入求近似数；“1 亿有多大”的估算'],
    must: ['先分级，再读写：每级末尾的 0 不读，其他数位连续几个 0 只读一个 0', '改写用“=”，求近似数用“≈”', '省略万位后面的尾数看千位；省略亿位后面的尾数看千万位'],
    mistakes: ['近似数末尾的 0 不能随便去掉', '不要把“改写”和“求近似数”混在一起', '写答案时不要漏掉“万”或“亿”字'],
    example: { q: '把 35080000 改写成用“万”作单位的数是（ ）万。', a: '3508 万', why: '改写不改变数的大小：去掉末尾的 4 个 0，再写上“万”字，35080000 = 3508 万。' },
  },
  u2: {
    intro: '从旋转的角度重新认识角，学会用量角器量角、画角，弄清平角和周角。',
    note: '线段、射线、直线已经在三年级上册学习，本册不再作为新内容；本册重点是“角的再认识”和度量。',
    learn: ['角的再认识：锐角、直角、钝角、平角、周角', '平角与周角的关系及角的分类', '量角器的使用：量角、画角', '用三角尺拼角、画指定度数的角'],
    must: ['1 周角 = 2 平角 = 4 直角', '量角时：中心点与顶点重合，0 刻度线与一条边重合', '画角时先画一条射线，再量出度数，最后连线'],
    mistakes: ['量角时要注意看内圈还是外圈刻度', '角的大小与边的长短无关，只与两边张开的程度有关', '平角不是一条直线，周角不是一条射线'],
    example: { q: '∠1 和 ∠2 组成一个平角，∠1 = 35°，∠2 =（ ）°。', a: '145°', why: '平角是 180°，所以 ∠2 = 180° − 35° = 145°。' },
  },
  u3: {
    intro: '把口算、笔算、估算和找规律串起来，练好两位数乘两位数和三位数乘两位数。',
    note: '本单元正式名称是“多位数乘两位数”，不是只练“三位数乘两位数”；旧版三下的口算和两位数乘两位数整合到了这里。',
    learn: ['口算乘法与两位数乘两位数', '三位数乘两位数、因数中间或末尾有 0 的乘法', '积的变化规律与乘法估算', '用乘法解决简单实际问题'],
    must: ['相同数位对齐，从个位乘起，满几十就向前一位进几', '因数末尾有 0：先算 0 前面的数，再在积的末尾添上相应个数的 0', '估算时把因数看成接近的整十、整百数，用“≈”连接'],
    mistakes: ['进位时别忘记加上进上来的数', '因数中间有 0 也要乘，不能跳过', '估算结果不是准确值，不要写“=”'],
    example: { q: '计算：138 × 24 =（ ）。', a: '3312', why: '138 × 20 = 2760，138 × 4 = 552，2760 + 552 = 3312。' },
  },
  u4: {
    intro: '用模型看数量关系：加法模型、总价模型、路程模型。先找关系，再列式。',
    note: '这是 2026 秋新版新增的独立单元，旧版只是放在乘法单元里简单带过；现在更重视“先想数量关系”。',
    learn: ['加法模型：总量 = 部分 + 部分', '乘法模型：总价 = 单价 × 数量；路程 = 速度 × 时间', '促销问题、经过时间、往返问题', '从实际问题中抽象数量关系并解答'],
    must: ['先圈出已知条件和问题，再想“求什么、用什么关系”', '速度单位如“千米/时”“米/分”', '经过时间 = 结束时刻 − 开始时刻；满 60 分钟进 1 小时'],
    mistakes: ['单价 × 数量 = 总价，不要写成单价 + 数量', '往返一次是 2 个全程，往返两次是 4 个全程', '时间计算不要按十进制进位，60 分钟 = 1 小时'],
    example: { q: '一辆汽车平均每小时行驶 78 千米，5 小时行驶多少千米？', a: '390 千米', why: '路程 = 速度 × 时间，78 × 5 = 390（千米）。' },
  },
  u5: {
    intro: '认识平行与垂直、平行四边形和梯形，动手画一画、比一比、验证特征。',
    note: '本册删去了“底和高”的集中学习，移到五年级上册“多边形的面积”；本册更重视尺规作图与图形验证。',
    learn: ['同一平面内两条直线的位置关系：平行与垂直', '平行四边形和梯形的特征、各部分名称', '用三角尺、直尺、圆规画平行线、长方形等', '图形特征的观察、验证与说理'],
    must: ['同一平面内不相交的两条直线互相平行', '两条直线相交成直角，就说这两条直线互相垂直', '两组对边分别平行的四边形是平行四边形；只有一组对边平行的四边形是梯形'],
    mistakes: ['平行与垂直的前提是“在同一平面内”', '梯形只有一组对边平行，不要和平行四边形混淆', '作图要保留作图痕迹，用工具验证'],
    example: { q: '一个平行四边形相邻两条边分别是 8 厘米和 6 厘米，它的周长是（ ）厘米。', a: '28 厘米', why: '平行四边形对边相等，周长 = (8 + 6) × 2 = 28（厘米）。' },
  },
  u6: {
    intro: '从单式条形统计图到复式条形统计图，学会读图、比较、分析。',
    note: '新版把复式条形统计图从四年级下册移到本册，与单式条形统计图整合在同一个单元。本单元后还有综合实践“寻找宝藏”，复习东、南、西、北和东北、西北、东南、西南八个方向。',
    learn: ['条形统计图的结构：标题、横轴、纵轴、单位、图例', '单式条形统计图与复式条形统计图', '根据统计图比较数据、求相差与总数', '综合实践“寻找宝藏”：用八个方向描述路线和位置'],
    must: ['先看清每一小格表示多少', '复式条形统计图要看清图例，分清两组数据', '求“多多少 / 少多少”用减法，求“一共”用加法', '地图上通常按“上北下南、左西右东”确定方向；东北与西南相对，西北与东南相对'],
    mistakes: ['不要把格子数直接当人数，要乘每小格表示的数量', '复式统计图不要看错颜色 / 图例', '比较两组数据时要对应同一个项目', '说方向时不要只说“东”或“北”，东北、西北、东南、西南要说清两个方向'],
    example: { q: '在复式条形统计图中，参加跳绳的男生有 18 人、女生有 12 人。男生比女生多（ ）人。', a: '6 人', why: '求相差用减法：18 − 12 = 6（人）。' },
  },
  u7: {
    intro: '不再重复前面单元的题，而是把大数、乘法、数量关系、图形、统计和鸡兔同笼混在一起，做需要两步或逆向思考的综合题。',
    note: '复习与关联使用独立的混合知识模板，不直接调用前面单元的生成器；同一道题可能同时用到两个或多个单元的知识，难度也更高。',
    learn: ['大数 + 乘法 + 近似数：先求总数，再省略万位后面的尾数', '统计图 + 总价：先读图求总人数，再乘单价', '角 + 和差/倍数：平角中的两个角', '周长逆向：已知平行四边形周长和一条边，求邻边', '面积模型：长和宽都增加，求面积增加多少', '行程 + 乘法：步行一段、乘车一段，求总路程', '鸡兔同笼 + 总价：先求鸡兔只数，再求总价值', '方案优化：租车进一法、团体票怎样买最省钱', '钟面旋转：时针/分针旋转了多少度'],
    must: ['先判断这道题用到哪几个知识点，再分步列式', '综合题要写出中间结果，不要跳步', '算完检查是否回答了题目的最后一个问题'],
    mistakes: ['多步题只算了一步就写答案', '近似数、总价、角度、租车问题之间单位混淆', '用“进一法”时忘记最后要加 1 辆车'],
    example: { q: '学校购进 4 批图书，每批 12300 本，总数省略万位后面的尾数约是多少万本？', a: '5 万本', why: '先求总数：4 × 12300 = 49200（本）；千位是 9，四舍五入约是 5 万本。' },
  },
  u8: {
    intro: '数学广角——鸡兔同笼：用列表、假设的方法解决“头与脚”的问题。',
    note: '新版把“鸡兔同笼”从四年级下册移到本册，放在“复习与关联”之后；原来的“数学广角——优化”删除了。',
    learn: ['鸡兔同笼问题的结构：已知总头数和总脚数', '列表尝试法', '假设法：假设全是鸡或全是兔', '检验答案是否符合题意'],
    must: ['假设全是鸡：兔的只数 =（实际脚数 − 2 × 总头数）÷ 2', '假设全是兔：鸡的只数 =（4 × 总头数 − 实际脚数）÷ 2', '算完后要检验头数和脚数'],
    mistakes: ['除以 2 是因为一只兔比一只鸡多 2 条腿', '不要把鸡和兔的只数弄反', '假设全是鸡，先求出的是兔的只数'],
    example: { q: '笼子里有鸡和兔共 10 只，一共有 28 条腿。兔有（ ）只。', a: '4 只', why: '假设全是鸡，共有 2×10 = 20 条腿，少了 28 − 20 = 8 条；每只兔比鸡多 2 条腿，兔有 8 ÷ 2 = 4（只）。' },
  },
};

const SPECIAL_MODULES = [
  {
    id: 'calc', num: '专项', mark: '算', name: '脱式与竖式', domain: '计算专项',
    color: '#D99A00', soft: '#FFF0BF',
    chips: ['脱式计算', '竖式计算', '简算与步骤'], button: '进入计算专项 →',
    intro: '对应“脱式 + 竖式”练习：脱式练运算顺序和简便运算，竖式练多位数乘法，把计算基本功练稳。',
    learn: ['脱式：括号混合、凑整、乘法分配律、结合律、拆数简算、连减与数列求和', '竖式：三位数×一位数、两位数×两位数、三位数×两位数、因数末尾有 0 的乘法', '用竖式解决实际应用问题'],
    must: ['脱式要写出主要步骤，能简算的要简算', '竖式数位对齐，从个位乘起，满几十就向前一位进几', '算完检查结果、单位和进退位'],
    mistakes: ['运算顺序错误：先算加减，后算乘除', '简算时括号、运算符号写错', '竖式进位忘记加，或因数末尾的 0 漏写'],
    example: { q: '脱式计算：125 × 32 × 25', a: '100000', why: '32 = 8 × 4，原式 = (125 × 8) × (4 × 25) = 1000 × 100 = 100000。' },
  },
  {
    id: 'word', num: '专项', mark: '用', name: '解决问题', domain: '应用专项',
    color: '#2D8FD5', soft: '#DDEEFF',
    chips: ['乘法与估算', '行程与路线', '说理与数线'], button: '进入解决问题 →',
    intro: '对应“解决问题”练习：从够不够、估算，到相遇、路线图、说理题，重点练“先找关系，再列式”。',
    learn: ['乘法与数量关系：连乘、归一、几个几', '够不够与估算：买票、买水、演讲字数、红绳长度', '行程与路线：相遇、同向/相背、路线图、自驾估算', '说理与数线：乘法分配律说理、数线排序、近似数范围'],
    must: ['先圈出条件和问题，再想数量关系', '估算题要判断“够不够”，写出比较过程', '行程题先想“路程 = 速度 × 时间”，注意时间单位'],
    mistakes: ['单位不统一就直接计算', '“买几送几”问题把赠送的也算成要付钱', '出发时间、经过时间、到达时间分不清'],
    example: { q: '笑笑每分钟讲 215 字，准备了 3000 字稿子，15 分钟够吗？', a: '够，215 × 15 = 3225（字），3225 > 3000。', why: '先算 15 分钟能讲多少字，再和稿子字数比较。' },
  },
];
const MODULE_BY_ID = Object.fromEntries(SPECIAL_MODULES.map((m) => [m.id, m]));

/* ---------------- storage ---------------- */
const LS_WRONG = 'mathlab_g4_wrong_v1';
const LS_STATS = 'mathlab_g4_stats_v1';
const LS_PREFS = 'mathlab_g4_prefs_v1';
const LS_HISTORY = 'mathlab_g4_history_v1';
const HISTORY_LIMIT = 60;
function loadJSON(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch (e) { return fallback; }
}
function saveJSON(key, value) {
  try { localStorage.setItem(key, JSON.stringify(value)); } catch (e) { /* storage unavailable */ }
}
let stats = loadJSON(LS_STATS, { tests: 0, correct: 0, total: 0, best: 0 });
if (!stats || typeof stats !== 'object') stats = {};
stats = {
  tests: Number(stats.tests) || 0,
  correct: Number(stats.correct) || 0,
  total: Number(stats.total) || 0,
  best: Number(stats.best) || 0,
};
let wrongbook = loadJSON(LS_WRONG, []);
if (!Array.isArray(wrongbook)) wrongbook = [];
wrongbook = wrongbook.filter((e) => e && typeof e === 'object' && e.key && e.prompt);
let paperHistory = loadJSON(LS_HISTORY, []);
if (!Array.isArray(paperHistory)) paperHistory = [];
paperHistory = paperHistory.filter((e) => e && typeof e === 'object' && e.id && Array.isArray(e.questions));
const savedPrefs = loadJSON(LS_PREFS, {});
const state = {
  view: 'scope',
  selectedUnits: new Set(
    Array.isArray(savedPrefs.units) && savedPrefs.units.length
      ? savedPrefs.units.filter((id) => UNIT_BY_ID[id])
      : UNITS.map((u) => u.id)
  ),
  count: [10, 15, 20].includes(savedPrefs.count) ? savedPrefs.count : 10,
  difficulty: [1, 2, 3].includes(savedPrefs.difficulty) ? savedPrefs.difficulty : 2,
  test: null,
  timerId: null,
  confirmCallback: null,
};
function savePrefs() {
  saveJSON(LS_PREFS, { units: [...state.selectedUnits], count: state.count, difficulty: state.difficulty });
}
function saveStats() { saveJSON(LS_STATS, stats); }
function saveWrongbook() { saveJSON(LS_WRONG, wrongbook); }
function saveHistory() {
  // If localStorage quota is exceeded, drop the oldest entries until it fits.
  for (let attempt = 0; attempt < 15; attempt++) {
    try {
      localStorage.setItem(LS_HISTORY, JSON.stringify(paperHistory));
      return true;
    } catch (e) {
      if (paperHistory.length <= 1) return false;
      paperHistory.pop();
    }
  }
  return false;
}

/* =========================================================
   QUESTION GENERATORS
   ========================================================= */

/* ---------- Unit 1: 万以上数的认识 ---------- */
const U1_PLACES = [
  { n: '十亿', v: 1e9 }, { n: '亿', v: 1e8 }, { n: '千万', v: 1e7 }, { n: '百万', v: 1e6 },
  { n: '十万', v: 1e5 }, { n: '万', v: 1e4 }, { n: '千', v: 1e3 }, { n: '百', v: 100 },
  { n: '十', v: 10 }, { n: '一', v: 1 },
];
function vU1Compose(diff) {
  let topRange, count;
  if (diff === 1) { topRange = [2, 5]; count = 3; }        // 千万 ~ 万
  else if (diff === 2) { topRange = [1, 5]; count = rnd(3, 4); } // 亿 ~ 万
  else { topRange = [0, 2]; count = rnd(4, 5); }          // 十亿 ~ 千万
  const top = rnd(topRange[0], topRange[1]);
  const lowerIdx = shuffle([...Array(U1_PLACES.length - top - 1).keys()].map((i) => i + top + 1)).slice(0, count - 1);
  const chosen = [top, ...lowerIdx].sort((a, b) => a - b);
  let number = 0;
  const parts = [];
  for (const idx of chosen) {
    const digit = rnd(1, 9);
    number += digit * U1_PLACES[idx].v;
    parts.push(`${digit}个${U1_PLACES[idx].n}`);
  }
  return fill('u1', `一个数由 ${parts.join('、')}组成，这个数写作（ ）。`, number,
    `把每个数位上的数写出来，没有提到的数位用 0 占位。所以这个数写作 ${number}。`);
}
function vU1Rewrite(diff) {
  if (diff === 1 || (diff === 2 && Math.random() < 0.45)) {
    const k = rnd(12, diff === 1 ? 999 : 9999);
    const n = k * 10000;
    return fill('u1', `把 ${n} 改写成用“万”作单位的数是（ ）万。`, k,
      `改写不改变数的大小：去掉末尾的 4 个 0，再写上“万”字。${n} = ${k} 万。`, { answerText: `${k} 万` });
  }
  const k = diff === 2 ? rnd(12, 99) : rnd(105, 999);
  const n = k * 100000000;
  return fill('u1', `把 ${n} 改写成用“亿”作单位的数是（ ）亿。`, k,
    `改写不改变数的大小：去掉末尾的 8 个 0，再写上“亿”字。${n} = ${k} 亿。`, { answerText: `${k} 亿` });
}
function vU1Approx(diff) {
  const useWan = diff < 3 || Math.random() < 0.55;
  if (useWan) {
    const k = rnd(diff === 1 ? 100 : 1000, diff === 1 ? 9999 : 99999);
    const n = k * 10000 + rnd(0, 9999);
    const digit = Math.floor(n / 1000) % 10;
    const ans = Math.round(n / 10000);
    const rule = digit >= 5 ? '满 5，向前一位进 1 后舍去尾数' : '小于 5，直接舍去尾数';
    return fill('u1', `把 ${n} 省略万位后面的尾数，约是（ ）万。`, ans,
      `省略万位后面的尾数，要看千位。千位上是 ${digit}，${rule}，所以约是 ${ans} 万。`, { answerText: `${ans} 万` });
  }
  const k = rnd(12, 98);
  const n = k * 100000000 + rnd(0, 99999999);
  const digit = Math.floor(n / 10000000) % 10;
  const ans = Math.round(n / 100000000);
  const rule = digit >= 5 ? '满 5，向亿位进 1 后舍去尾数' : '小于 5，直接舍去尾数';
  return fill('u1', `把 ${n} 省略亿位后面的尾数，约是（ ）亿。`, ans,
    `省略亿位后面的尾数，要看千万位。千万位上是 ${digit}，${rule}，所以约是 ${ans} 亿。`, { answerText: `${ans} 亿` });
}
function vU1Compare(diff) {
  const len = diff === 1 ? 7 : diff === 2 ? 8 : 9;
  const base = rnd(Math.pow(10, len - 1) + 10000, Math.pow(10, len) - 100000);
  const deltaMax = Math.max(50, Math.floor(Math.pow(10, len - 2) * 0.07));
  const vals = [base];
  let guard = 0;
  while (vals.length < 4 && guard++ < 200) {
    const v = base + (Math.random() < 0.5 ? -1 : 1) * rnd(Math.ceil(deltaMax * 0.15), deltaMax);
    if (v > 0 && String(v).length === len && !vals.includes(v)) vals.push(v);
  }
  while (vals.length < 4) vals.push(base + vals.length * 137);
  const wantMax = Math.random() < 0.5;
  const correct = wantMax ? Math.max(...vals) : Math.min(...vals);
  const wrongs = vals.filter((v) => v !== correct);
  return mc('u1', `下面各数中，${wantMax ? '最大' : '最小'}的数是（ ）。`, String(correct), wrongs.map(String),
    '位数相同的数，从最高位开始逐位比较；最高位相同，再比下一位。');
}
function vU1PlaceChoice(diff) {
  const len = diff === 1 ? rnd(7, 8) : diff === 2 ? rnd(8, 9) : rnd(9, 10);
  const n = rnd(Math.pow(10, len - 1), Math.pow(10, len) - 1);
  const map = { 7: '百万位', 8: '千万位', 9: '亿位', 10: '十亿位' };
  const correct = map[len];
  const wrongs = uniqueWrongs(correct, ['万位', '十万位', '百万位', '千万位', '亿位', '十亿位'], 3);
  return mc('u1', `数 ${n} 的最高位是（ ）。`, correct, wrongs,
    `这是一个 ${len} 位数。从右往左数，第 ${len} 位是${correct.replace('位', '')}。`);
}
function vU1UnitRelation(diff) {
  const pairs = diff === 1
    ? [['1 亿里面有（ ）个万。', 10000], ['1 亿里面有（ ）个千万。', 10], ['1 亿里面有（ ）个百万。', 100]]
    : [['1 亿里面有（ ）个万。', 10000], ['1 亿里面有（ ）个千万。', 10], ['1 亿里面有（ ）个百万。', 100], ['1 亿里面有（ ）个十万。', 1000], ['10 个千万是（ ）。', 100000000], ['100 个万是（ ）。', 1000000]];
  const [prompt, ans] = pick(pairs);
  return fill('u1', prompt, ans, '每相邻两个计数单位之间的进率是 10。可以借助数位顺序表一位一位地推算。');
}
function vU1RoundExtreme(diff) {
  const targetWan = rnd(15, 980);
  const target = targetWan * 10000;
  const wantMax = Math.random() < 0.5;
  const ans = wantMax ? target + 4999 : target - 5000;
  return fill('u1', `一个数四舍五入到万位约是 ${targetWan} 万，这个数${wantMax ? '最大' : '最小'}可能是（ ）。`, ans,
    wantMax
      ? `“四舍”时千位最大是 4，后面各位都取 9，所以最大是 ${target} + 4999 = ${ans}。`
      : `“五入”时千位最小是 5，后面各位都取 0，所以最小是 ${target} − 5000 = ${ans}。`);
}

/* ---------- Unit 2: 角的度量 ---------- */
function vU2Class() {
  const deg = pick([rnd(15, 89), 90, rnd(91, 179)]);
  const correct = deg < 90 ? '锐角' : deg === 90 ? '直角' : '钝角';
  return mc('u2', `一个角的度数是 ${deg}°，按角分类，它是（ ）。`, correct,
    ['锐角', '直角', '钝角', '平角'].filter((x) => x !== correct),
    '小于 90° 的角是锐角，等于 90° 的是直角，大于 90° 且小于 180° 的是钝角。');
}
function vU2Calc() {
  const mode = pick(['straight', 'right', 'same', 'round']);
  if (mode === 'straight') {
    const x = rnd(25, 155);
    const ans = 180 - x;
    return fill('u2', `∠1 和 ∠2 组成一个平角，∠1 = ${x}°，∠2 =（ ）°。`, ans,
      `平角是 180°，所以 ∠2 = 180° − ${x}° = ${ans}°。`, { answerText: `${ans}°` });
  }
  if (mode === 'right') {
    const x = rnd(15, 75);
    const ans = 90 - x;
    return fill('u2', `一个直角被分成两个角，其中一个是 ${x}°，另一个是（ ）°。`, ans,
      `直角是 90°，所以另一个角是 90° − ${x}° = ${ans}°。`, { answerText: `${ans}°` });
  }
  if (mode === 'same') {
    return fill('u2', '两个完全一样的角合起来是一个平角，每个角是（ ）°。', 90,
      '平角是 180°，两个完全一样的角合起来是 180°，每个角是 180° ÷ 2 = 90°。', { answerText: '90°' });
  }
  return fill('u2', '一个周角被平均分成 4 份，每份是（ ）°。', 90,
    '周角是 360°，平均分成 4 份，每份是 360° ÷ 4 = 90°。', { answerText: '90°' });
}
function vU2Units() {
  const pairs = [
    ['1 周角 =（ ）个直角。', 4, '1 周角 = 360°，1 直角 = 90°，360° ÷ 90° = 4，所以 1 周角 = 4 个直角。'],
    ['1 平角 =（ ）°。', 180, '平角的两条边在同一条直线上，是 180°。'],
    ['1 周角 =（ ）个平角。', 2, '1 周角 = 360°，1 平角 = 180°，360° ÷ 180° = 2。'],
    ['1 周角 =（ ）°。', 360, '一条射线绕端点旋转一周所成的角是周角，周角是 360°。'],
    ['直角的一半是（ ）°。', 45, '直角是 90°，90° ÷ 2 = 45°。'],
    ['平角的一半是（ ）°。', 90, '平角是 180°，180° ÷ 2 = 90°。'],
  ];
  const [prompt, ans, why] = pick(pairs);
  return fill('u2', prompt, ans, why, { answerText: `${ans}${prompt.includes('°') ? '°' : '个'}` });
}
function vU2Clock() {
  const hour = rnd(1, 6);
  const deg = hour * 30;
  return fill('u2', `钟面上 ${hour} 时整，时针和分针所成的角是（ ）°。`, deg,
    `钟面一圈是 360°，平均分成 12 个大格，每个大格是 30°。${hour} 时整，时针和分针之间有 ${hour} 个大格，${hour} × 30° = ${deg}°。`, { answerText: `${deg}°` });
}
function vU2Triangle() {
  const possible = [30, 45, 60, 75, 90, 105, 120, 135, 150, 180];
  const impossible = pick([95, 100, 110, 130, 140]);
  const wrongs = uniqueWrongs(String(impossible), possible, 3).map((x) => `${x}°`);
  return mc('u2', '用一副三角尺不能拼出的角是（ ）。', `${impossible}°`, wrongs,
    '一副三角尺可以拼出 30°、45°、60°、75°、90°、105°、120°、135°、150°、180° 等角。' + `${impossible}° 不能由这两个三角尺的角拼出。`);
}
function vU2Magnify() {
  const deg = pick([20, 30, 35, 40, 45, 60, 70]);
  return fill('u2', `用一个放大 5 倍的放大镜看一个 ${deg}° 的角，看到的角是（ ）°。`, deg,
    '放大镜只把图形放大，角的大小与边的长短无关，所以角的度数不变。', { answerText: `${deg}°` });
}

/* ---------- Unit 3: 多位数乘两位数 ---------- */
function vU3Mult(diff) {
  let a, b;
  if (diff === 1) { a = rnd(12, 49); b = rnd(12, 39); }
  else if (diff === 2) { a = rnd(23, 89); b = rnd(16, 59); }
  else { a = Math.random() < 0.5 ? rnd(112, 798) : rnd(105, 398); b = rnd(23, 79); }
  if (b % 10 === 0) b += 3;
  const tens = Math.floor(b / 10) * 10;
  const ones = b % 10;
  const p = a * b;
  return fill('u3', `计算：${a} × ${b} =（ ）。`, p,
    `${a} × ${b} = ${a} × ${tens} + ${a} × ${ones} = ${a * tens} + ${a * ones} = ${p}。`, { type: '计算题' });
}
function vU3Zero(diff) {
  const mode = diff === 2 ? 'trailing' : pick(['trailing', 'middle']);
  if (mode === 'trailing') {
    const a = rnd(12, 48) * 10;
    const b = rnd(2, 9) * 10;
    const p = a * b;
    return fill('u3', `计算：${a} × ${b} =（ ）。`, p,
      `先算 ${a / 10} × ${b / 10} = ${(a / 10) * (b / 10)}，再在积的末尾添上 2 个 0，得 ${p}。`, { type: '计算题' });
  }
  const a = rnd(2, 9) * 100 + rnd(1, 9);
  const b = rnd(12, 49);
  const tens = Math.floor(b / 10) * 10;
  const ones = b % 10;
  const p = a * b;
  return fill('u3', `计算：${a} × ${b} =（ ）。`, p,
    `${a} × ${b} = ${a} × ${tens} + ${a} × ${ones} = ${a * tens} + ${a * ones} = ${p}。注意 ${a} 中间的 0 也要参与计算。`, { type: '计算题' });
}
function vU3Estimate() {
  let a = rnd(3, 8) * 100 + pick([-4, -3, -2, -1, 1, 2, 3, 4]);
  let b = rnd(3, 8) * 10 + pick([-2, -1, 1, 2]);
  const ar = Math.round(a / 100) * 100;
  const br = Math.round(b / 10) * 10;
  const ans = ar * br;
  const wrongs = [ans + 100, ans - 100, ans + 200].filter((x) => x > 0).map(String);
  return mc('u3', `估算：${a} × ${b} ≈（ ）。`, String(ans), wrongs,
    `把 ${a} 看作 ${ar}，把 ${b} 看作 ${br}，${ar} × ${br} = ${ans}，所以估算结果是 ${ans}。`, { type: '估算题' });
}
function vU3Change() {
  const k = rnd(2, 5);
  const a = rnd(12, 48);
  const b = rnd(11, 29);
  const p = a * b;
  const mode = Math.random() < 0.5 ? 'b' : 'a';
  const prompt = mode === 'b'
    ? `已知 ${a} × ${b} = ${p}，那么 ${a} × ${b * k} =（ ）。`
    : `已知 ${a} × ${b} = ${p}，那么 ${a * k} × ${b} =（ ）。`;
  return fill('u3', prompt, p * k,
    `一个因数不变，另一个因数乘 ${k}，积也乘 ${k}：${p} × ${k} = ${p * k}。`);
}
function vU3Word() {
  const t = pick([
    () => { const a = rnd(20, 45), b = rnd(12, 30); return { q: `学校食堂运来 ${b} 袋大米，每袋 ${a} 千克。一共运来多少千克大米？`, a, b }; },
    () => { const a = rnd(18, 30), b = rnd(20, 35); return { q: `一本故事书每页有 ${a} 行，每行有 ${b} 个字。这一页一共有多少个字？`, a, b }; },
    () => { const a = rnd(22, 36), b = rnd(15, 28); return { q: `电影院每排有 ${a} 个座位，一共有 ${b} 排。一共有多少个座位？`, a, b }; },
    () => { const a = rnd(18, 24), b = rnd(15, 30); return { q: `学校买来 ${b} 箱矿泉水，每箱 ${a} 瓶。一共有多少瓶？`, a, b }; },
  ])();
  const p = t.a * t.b;
  return fill('u3', t.q, p, `求几个相同加数的和，用乘法：${t.a} × ${t.b} = ${p}。`, { type: '解决问题' });
}
function vU3Digits() {
  const a = rnd(112, 798);
  const b = rnd(23, 79);
  const p = a * b;
  const len = String(p).length;
  const map = { 3: '三位数', 4: '四位数', 5: '五位数', 6: '六位数' };
  const correct = map[len] || `${len}位数`;
  const wrongs = uniqueWrongs(correct, ['三位数', '四位数', '五位数', '六位数'], 3);
  return mc('u3', `${a} × ${b} 的积是（ ）。`, correct, wrongs,
    `${a} × ${b} = ${p}，积是 ${len} 位数，所以选“${correct}”。`);
}
function vU3MaxFill() {
  const b = rnd(13, 39);
  const k = rnd(5, 30);
  const r = rnd(1, b - 1);
  const limit = b * k + r;
  const ans = Math.floor((limit - 1) / b);
  return fill('u3', `（ ）× ${b} < ${limit}，括号里最大能填（ ）。`, ans,
    `因为 ${ans} × ${b} = ${ans * b} < ${limit}，而 ${ans + 1} × ${b} = ${(ans + 1) * b} > ${limit}，所以最大填 ${ans}。`);
}

/* ---------- Unit 4: 加法模型和乘法模型 ---------- */
function vU4Add(diff) {
  if (diff === 3 && Math.random() < 0.45) {
    const a = rnd(120, 320), b = rnd(120, 320), c = rnd(120, 320);
    const ans = a + b + c;
    return fill('u4', `书店第一天卖出 ${a} 本书，第二天卖出 ${b} 本，第三天卖出 ${c} 本。三天一共卖出多少本？`, ans,
      `求总量，把三个部分合起来：${a} + ${b} + ${c} = ${ans}（本）。`, { type: '解决问题', answerText: `${ans} 本` });
  }
  const t = pick([
    () => { const a = rnd(120, 480), b = rnd(120, 480); return { q: `图书角有故事书 ${a} 本，科普书 ${b} 本。两种书一共有多少本？`, a, b, u: '本' }; },
    () => { const a = rnd(180, 560), b = rnd(180, 560); return { q: `果园里上午摘了 ${a} 千克苹果，下午摘了 ${b} 千克苹果。这一天一共摘了多少千克苹果？`, a, b, u: '千克' }; },
    () => { const a = rnd(150, 360), b = rnd(150, 360); return { q: `四年级有男生 ${a} 人，女生 ${b} 人。四年级一共有多少人？`, a, b, u: '人' }; },
    () => { const a = rnd(180, 420), b = rnd(180, 420); return { q: `修路队第一周修了 ${a} 米，第二周修了 ${b} 米。两周一共修了多少米？`, a, b, u: '米' }; },
  ])();
  const ans = t.a + t.b;
  return fill('u4', t.q, ans, `求总量，用加法：部分 + 部分 = 总量，${t.a} + ${t.b} = ${ans}（${t.u}）。`, { type: '解决问题', answerText: `${ans} ${t.u}` });
}
function vU4Price() {
  const item = pick([{ n: '笔记本', u: '本' }, { n: '牛奶', u: '箱' }, { n: '钢笔', u: '支' }, { n: '词典', u: '本' }, { n: '面包', u: '个' }]);
  const a = rnd(6, 45), b = rnd(6, 24);
  const ans = a * b;
  return fill('u4', `每${item.u}${item.n} ${a} 元，买 ${b} ${item.u}一共需要多少元？`, ans,
    `总价 = 单价 × 数量，${a} × ${b} = ${ans}（元）。`, { type: '解决问题', answerText: `${ans} 元` });
}
function vU4PriceChange() {
  const mode = pick(['change', 'discount', 'promo']);
  if (mode === 'change') {
    const a = rnd(40, 80), b = rnd(3, 8);
    const cost = a * b;
    const pay = Math.ceil((cost + 20) / 100) * 100;
    const ans = pay - cost;
    return fill('u4', `买 ${b} 个书包，每个 ${a} 元，付给售货员 ${pay} 元，应找回多少元？`, ans,
      `先算总价：${a} × ${b} = ${cost}（元）；再算找回：${pay} − ${cost} = ${ans}（元）。`, { type: '解决问题', answerText: `${ans} 元` });
  }
  if (mode === 'discount') {
    const a = rnd(12, 25), b = rnd(8, Math.min(11, a - 2)), c = rnd(4, 9);
    const ans = (a - b) * c;
    return fill('u4', `每盒饼干原价 ${a} 元，促销价 ${b} 元。买 ${c} 盒比原来便宜多少元？`, ans,
      `每盒便宜 ${a} − ${b} = ${a - b}（元），买 ${c} 盒一共便宜 ${a - b} × ${c} = ${ans}（元）。`, { type: '解决问题', answerText: `${ans} 元` });
  }
  const a = rnd(8, 18);
  const ans = a * 3;
  return fill('u4', `每盒巧克力 ${a} 元，商店搞“买 3 盒送 1 盒”活动。买 4 盒实际需要付多少元？`, ans,
    `4 盒中有 1 盒是送的，只需付 3 盒的钱：${a} × 3 = ${ans}（元）。`, { type: '解决问题', answerText: `${ans} 元` });
}
function vU4Speed() {
  const t = pick([
    () => { const a = rnd(55, 115), b = rnd(3, 9); return { q: `一辆汽车平均每小时行驶 ${a} 千米，${b} 小时行驶多少千米？`, a, b, u: '千米' }; },
    () => { const a = rnd(250, 320), b = rnd(2, 5); return { q: `一列高铁平均每小时行驶 ${a} 千米，${b} 小时行驶多少千米？`, a, b, u: '千米' }; },
    () => { const a = rnd(50, 75), b = rnd(8, 20); return { q: `小明每分钟走 ${a} 米，${b} 分钟走了多少米？`, a, b, u: '米' }; },
  ])();
  const ans = t.a * t.b;
  return fill('u4', t.q, ans, `路程 = 速度 × 时间，${t.a} × ${t.b} = ${ans}（${t.u}）。`, { type: '解决问题', answerText: `${ans} ${t.u}` });
}
function vU4SpeedTime() {
  const mode = pick(['time', 'speed']);
  if (mode === 'time') {
    const speed = rnd(55, 75), minutes = rnd(8, 16);
    const dist = speed * minutes;
    return fill('u4', `小明家到学校的路程是 ${dist} 米，他每分钟走 ${speed} 米。从家到学校需要多少分钟？`, minutes,
      `时间 = 路程 ÷ 速度，${dist} ÷ ${speed} = ${minutes}（分钟）。`, { type: '解决问题', answerText: `${minutes} 分钟` });
  }
  const speed = rnd(60, 95), hours = rnd(3, 8);
  const dist = speed * hours;
  return fill('u4', `一辆汽车 ${hours} 小时行驶了 ${dist} 千米，平均每小时行驶多少千米？`, speed,
    `速度 = 路程 ÷ 时间，${dist} ÷ ${hours} = ${speed}（千米/时）。`, { type: '解决问题', answerText: `${speed} 千米/时` });
}
function vU4Duration() {
  const startH = rnd(8, 18);
  const startM = pick([5, 10, 15, 20, 25, 30, 35, 40, 45, 50]);
  const dur = rnd(75, 155);
  const start = startH * 60 + startM;
  const end = start + dur;
  const endH = Math.floor(end / 60), endM = end % 60;
  let hDiff = endH - startH, mDiff = endM - startM;
  if (mDiff < 0) { hDiff -= 1; mDiff += 60; }
  const tpl = pick(['movie', 'walk']);
  const prompt = tpl === 'movie'
    ? `一场电影 ${pad2(startH)}:${pad2(startM)} 开始，${pad2(endH)}:${pad2(endM)} 结束。这场电影放映了多少分钟？`
    : `小明 ${pad2(startH)}:${pad2(startM)} 从家出发，${pad2(endH)}:${pad2(endM)} 到达学校。他在路上用了多少分钟？`;
  return fill('u4', prompt, dur,
    `从 ${pad2(startH)}:${pad2(startM)} 到 ${pad2(endH)}:${pad2(endM)}，经过 ${hDiff} 小时 ${mDiff} 分，合起来是 ${hDiff * 60 + mDiff} 分钟。`, { type: '解决问题', answerText: `${dur} 分钟` });
}
function vU4RoundTrip() {
  const dist = rnd(650, 1250);
  const ans = dist * 4;
  return fill('u4', `小明家到学校的距离是 ${dist} 米。他每天中午回家吃饭，一天往返两次，一共要走多少米？`, ans,
    `往返一次是 2 个全程，往返两次就是 4 个全程：${dist} × 4 = ${ans}（米）。`, { type: '解决问题', answerText: `${ans} 米` });
}
function vU4TwoStep() {
  const mode = pick(['shopping', 'classes', 'clothes']);
  if (mode === 'shopping') {
    const a = rnd(6, 15), b = rnd(45, 75), c = rnd(5, 12), d = rnd(35, 60);
    const ans = a * b + c * d;
    return fill('u4', `学校买了 ${a} 个足球，每个 ${b} 元；又买了 ${c} 个篮球，每个 ${d} 元。一共花了多少元？`, ans,
      `足球：${a} × ${b} = ${a * b}（元）；篮球：${c} × ${d} = ${c * d}（元）；合计：${a * b} + ${c * d} = ${ans}（元）。`, { type: '解决问题', answerText: `${ans} 元` });
  }
  if (mode === 'classes') {
    const a = rnd(4, 6), b = rnd(40, 48), c = rnd(2, 5);
    const ans = a * b * c;
    return fill('u4', `四年级有 ${a} 个班，每班 ${b} 人，每人做 ${c} 朵小红花。一共做了多少朵？`, ans,
      `先算总人数：${a} × ${b} = ${a * b}（人）；再算花的朵数：${a * b} × ${c} = ${ans}（朵）。`, { type: '解决问题', answerText: `${ans} 朵` });
  }
  const a = rnd(55, 85), b = rnd(40, 60), c = rnd(12, 24);
  const ans = (a + b) * c;
  return fill('u4', `一套校服上衣 ${a} 元，裤子 ${b} 元。买 ${c} 套一共需要多少元？`, ans,
    `先求一套多少钱：${a} + ${b} = ${a + b}（元）；再乘套数：${a + b} × ${c} = ${ans}（元）。`, { type: '解决问题', answerText: `${ans} 元` });
}

/* ---------- Unit 5: 平行四边形和梯形 ---------- */
const U5_PARALLEL = [
  { q: '在同一平面内，不相交的两条直线叫做（ ）。', c: '平行线', w: ['垂线', '射线', '线段'], e: '在同一平面内，不相交的两条直线互相平行，这两条直线叫做平行线。' },
  { q: '两条直线相交成直角，就说这两条直线互相（ ）。', c: '垂直', w: ['平行', '相等', '重合'], e: '两条直线相交成直角，就说这两条直线互相垂直，其中一条直线叫做另一条直线的垂线。' },
  { q: '从直线外一点到这条直线所画的线段中，（ ）最短。', c: '垂直线段', w: ['斜线段', '任意线段', '射线'], e: '从直线外一点到这条直线所画的垂直线段最短，它的长度叫做点到直线的距离。' },
  { q: '在同一平面内，两条直线都和第三条直线垂直，这两条直线互相（ ）。', c: '平行', w: ['垂直', '相交', '无法确定'], e: '在同一平面内，垂直于同一条直线的两条直线互相平行。' },
];
function vU5Parallel() {
  const t = pick(U5_PARALLEL);
  return mc('u5', t.q, t.c, t.w, t.e);
}
const U5_QUAD = [
  { q: '只有一组对边平行的四边形叫做（ ）。', c: '梯形', w: ['平行四边形', '长方形', '正方形'], e: '只有一组对边平行的四边形叫做梯形。' },
  { q: '两组对边分别平行的四边形叫做（ ）。', c: '平行四边形', w: ['梯形', '三角形', '五边形'], e: '两组对边分别平行的四边形叫做平行四边形。' },
  { q: '长方形和正方形都是特殊的（ ）。', c: '平行四边形', w: ['梯形', '三角形', '圆'], e: '长方形和正方形的两组对边都分别平行，所以它们是特殊的平行四边形。' },
  { q: '用两个完全一样的梯形可以拼成一个（ ）。', c: '平行四边形', w: ['长方形', '正方形', '三角形'], e: '把两个完全一样的梯形倒过来拼在一起，可以拼成一个平行四边形。' },
];
function vU5Quad() {
  const t = pick(U5_QUAD);
  return mc('u5', t.q, t.c, t.w, t.e);
}
function vU5PerimPara() {
  let a = rnd(8, 25), b = rnd(6, 20);
  if (a === b) b += 3;
  const ans = 2 * (a + b);
  return fill('u5', `一个平行四边形相邻两条边的长度分别是 ${a} 厘米和 ${b} 厘米，它的周长是（ ）厘米。`, ans,
    `平行四边形对边相等，所以周长 = (${a} + ${b}) × 2 = ${ans}（厘米）。`, { answerText: `${ans} 厘米` });
}
function vU5PerimTrap() {
  const a = rnd(5, 14), b = a + rnd(4, 12), c = rnd(5, 14);
  const ans = a + b + 2 * c;
  return fill('u5', `一个等腰梯形的上底是 ${a} 厘米，下底是 ${b} 厘米，一条腰是 ${c} 厘米，它的周长是（ ）厘米。`, ans,
    `等腰梯形的两条腰相等，周长 = 上底 + 下底 + 腰 × 2 = ${a} + ${b} + ${c} × 2 = ${ans}（厘米）。`, { answerText: `${ans} 厘米` });
}
function vU5Count() {
  const t = pick([
    { q: '过直线外一点画已知直线的垂线，可以画（ ）条。', a: 1, u: '条', e: '过直线外一点，有且只有一条直线与已知直线垂直。' },
    { q: '过直线外一点画已知直线的平行线，可以画（ ）条。', a: 1, u: '条', e: '过直线外一点，有且只有一条直线与已知直线平行。' },
    { q: '一个梯形中最多有（ ）个直角。', a: 2, u: '个', e: '直角梯形中有两个直角，所以一个梯形中最多有 2 个直角。' },
  ]);
  return fill('u5', t.q, t.a, t.e, { answerText: `${t.a} ${t.u}` });
}
function vU5Distance() {
  return mc('u5', '两条平行线之间的距离（ ）。', '处处相等', ['处处不相等', '越远越大', '无法确定'],
    '两条平行线之间可以画无数条垂直线段，这些垂直线段的长度都相等，所以平行线之间的距离处处相等。');
}

/* ---------- Unit 6: 条形统计图 ---------- */
function barChartSVG(categories, series, title, step) {
  const W = 640, H = 330, left = 58, right = 22, top = 64, bottom = 54;
  const plotW = W - left - right, plotH = H - top - bottom;
  const yMax = step * 10;
  const nS = series.length;
  const groupW = plotW / categories.length;
  const barW = nS === 1 ? Math.min(46, groupW * 0.38) : Math.min(26, groupW * 0.25);
  const gap = nS === 1 ? 0 : 6;
  const groupInner = nS * barW + (nS - 1) * gap;
  let s = `<svg viewBox="0 0 ${W} ${H}" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="${escapeAttr(title)}">`;
  s += `<rect x="0" y="0" width="${W}" height="${H}" fill="#FFFDF7"/>`;
  s += `<text x="${W / 2}" y="24" text-anchor="middle" font-family="PingFang SC, Microsoft YaHei, sans-serif" font-size="16" font-weight="800" fill="#1F2A44">${escapeHtml(title)}</text>`;
  if (nS > 1) {
    let lx = W - right - 142;
    series.forEach((sr) => {
      s += `<rect x="${lx}" y="40" width="14" height="14" rx="3" fill="${sr.color}" stroke="#1F2A44" stroke-width="1.5"/>`;
      s += `<text x="${lx + 20}" y="51" font-family="PingFang SC, Microsoft YaHei, sans-serif" font-size="12" font-weight="700" fill="#1F2A44">${escapeHtml(sr.name)}</text>`;
      lx += 72;
    });
  }
  s += `<text x="18" y="${top - 12}" font-family="PingFang SC, Microsoft YaHei, sans-serif" font-size="12" font-weight="700" fill="#5A6680">人数</text>`;
  for (let i = 0; i <= 10; i++) {
    const y = top + plotH - (plotH * i) / 10;
    const major = i % 2 === 0;
    s += `<line x1="${left}" y1="${y}" x2="${W - right}" y2="${y}" stroke="${major ? '#B9C0CE' : '#E3E7EE'}" stroke-width="${major ? 1.2 : 1}" ${i === 0 ? 'stroke="#1F2A44" stroke-width="1.8"' : ''}/>`;
    if (major) {
      s += `<text x="${left - 10}" y="${y + 4}" text-anchor="end" font-family="PingFang SC, Microsoft YaHei, sans-serif" font-size="12" font-weight="700" fill="#1F2A44">${i * step}</text>`;
    }
  }
  s += `<line x1="${left}" y1="${top}" x2="${left}" y2="${top + plotH}" stroke="#1F2A44" stroke-width="1.8"/>`;
  categories.forEach((cat, ci) => {
    const cx = left + groupW * ci + groupW / 2;
    s += `<text x="${cx}" y="${top + plotH + 24}" text-anchor="middle" font-family="PingFang SC, Microsoft YaHei, sans-serif" font-size="13" font-weight="700" fill="#1F2A44">${escapeHtml(cat)}</text>`;
    series.forEach((sr, si) => {
      const v = sr.values[ci];
      const x = left + groupW * ci + (groupW - groupInner) / 2 + si * (barW + gap);
      const h = (plotH * v) / yMax;
      const y = top + plotH - h;
      s += `<rect x="${x}" y="${y}" width="${barW}" height="${h}" rx="4" fill="${sr.color}" stroke="#1F2A44" stroke-width="1.5"><title>${escapeHtml(cat)} ${escapeHtml(sr.name)}：${v} 人</title></rect>`;
    });
  });
  s += '</svg>';
  return s;
}
function makeBarValues(n, step) {
  let vals, guard = 0;
  do {
    vals = Array.from({ length: n }, () => rnd(3, 8) * step);
    guard++;
  } while (new Set(vals).size < n && guard < 100);
  return vals;
}
function singleChart(diff) {
  const cats = shuffle(['跳绳', '踢球', '看书', '画画', '下棋', '跑步']).slice(0, diff === 3 ? 5 : 4);
  const step = pick([2, 3, 4]);
  const vals = makeBarValues(cats.length, step);
  const chart = barChartSVG(cats, [{ name: '人数', color: '#FF6B4A', values: vals }], '四（1）班同学参加各项活动人数统计图', step);
  return { cats, vals, step, chart };
}
function doubleChart(diff) {
  const cats = shuffle(['跳绳', '踢球', '看书', '画画', '下棋', '跑步']).slice(0, 4);
  const step = pick([2, 4]);
  const boys = makeBarValues(cats.length, step);
  let girls;
  let guard = 0;
  do {
    girls = makeBarValues(cats.length, step);
    guard++;
  } while (Math.max(...cats.map((_, i) => Math.abs(boys[i] - girls[i]))) < step && guard < 50);
  const chart = barChartSVG(cats, [
    { name: '男生', color: '#1FA79F', values: boys },
    { name: '女生', color: '#FF6B4A', values: girls },
  ], '四（1）班同学参加各项活动人数统计图（复式）', step);
  return { cats, boys, girls, step, chart };
}
function vU6SingleMax(diff) {
  const d = singleChart(diff);
  const maxV = Math.max(...d.vals);
  const idx = d.vals.indexOf(maxV);
  const wrongs = shuffle(d.cats.filter((_, i) => i !== idx)).slice(0, 3);
  return mc('u6', '观察下面的条形统计图，参加人数最多的活动是（ ）。', d.cats[idx], wrongs,
    `直条越高，表示人数越多。从图中看出，参加“${d.cats[idx]}”的人数最多，是 ${maxV} 人。`, { visual: d.chart, type: '读图题' });
}
function vU6SingleDiff(diff) {
  const d = singleChart(diff);
  const maxV = Math.max(...d.vals), minV = Math.min(...d.vals);
  const maxCat = d.cats[d.vals.indexOf(maxV)], minCat = d.cats[d.vals.indexOf(minV)];
  return fill('u6', '观察下面的条形统计图，参加人数最多的活动比人数最少的多（ ）人。', maxV - minV,
    `人数最多的是“${maxCat}”，${maxV} 人；最少的是“${minCat}”，${minV} 人。相差 ${maxV} − ${minV} = ${maxV - minV}（人）。`,
    { visual: d.chart, type: '读图题', answerText: `${maxV - minV} 人` });
}
function vU6SingleTotal(diff) {
  const d = singleChart(diff);
  const sum = d.vals.reduce((a, b) => a + b, 0);
  return fill('u6', '观察下面的条形统计图，参加这些活动的一共有（ ）人。', sum,
    `把各项人数加起来：${d.cats.map((c, i) => `${d.vals[i]}`).join(' + ')} = ${sum}（人）。`,
    { visual: d.chart, type: '读图题', answerText: `${sum} 人` });
}
function vU6Grid(diff) {
  const d = singleChart(diff);
  return fill('u6', '观察下面的条形统计图，纵轴上每一小格表示（ ）人。', d.step,
    `纵轴上从 0 到 ${d.step * 2} 有 2 小格，所以每一小格表示 ${d.step} 人。`,
    { visual: d.chart, type: '读图题', answerText: `${d.step} 人` });
}
function vU6DoubleCompare() {
  let d, diffs, maxDiff, maxIdx, guard = 0;
  do {
    d = doubleChart(2);
    diffs = d.cats.map((_, i) => Math.abs(d.boys[i] - d.girls[i]));
    maxDiff = Math.max(...diffs);
    maxIdx = diffs.indexOf(maxDiff);
    guard++;
  } while (diffs.filter((x) => x === maxDiff).length > 1 && guard < 50);
  const wrongs = shuffle(d.cats.filter((_, i) => i !== maxIdx)).slice(0, 3);
  return mc('u6', '观察下面的复式条形统计图，男生和女生人数相差最大的活动是（ ）。', d.cats[maxIdx], wrongs,
    `分别比较每个项目两种直条的高度差。“${d.cats[maxIdx]}”的男生和女生相差 ${maxDiff} 人，相差最大。`, { visual: d.chart, type: '读图题' });
}
function vU6DoubleSum() {
  const d = doubleChart(2);
  const idx = rnd(0, d.cats.length - 1);
  const ans = d.boys[idx] + d.girls[idx];
  return fill('u6', `观察下面的复式条形统计图，参加“${d.cats[idx]}”的男生和女生一共有（ ）人。`, ans,
    `“${d.cats[idx]}”：男生 ${d.boys[idx]} 人，女生 ${d.girls[idx]} 人，一共 ${d.boys[idx]} + ${d.girls[idx]} = ${ans}（人）。`,
    { visual: d.chart, type: '读图题', answerText: `${ans} 人` });
}
function vU6DoubleDiff() {
  const d = doubleChart(2);
  const idx = pick(d.cats.map((_, i) => i).filter((i) => d.boys[i] !== d.girls[i]));
  const b = d.boys[idx], g = d.girls[idx];
  const ans = Math.abs(b - g);
  const prompt = g > b
    ? `观察下面的复式条形统计图，参加“${d.cats[idx]}”的女生比男生多（ ）人。`
    : `观察下面的复式条形统计图，参加“${d.cats[idx]}”的男生比女生多（ ）人。`;
  return fill('u6', prompt, ans,
    `“${d.cats[idx]}”：男生 ${b} 人，女生 ${g} 人，相差 ${Math.max(b, g)} − ${Math.min(b, g)} = ${ans}（人）。`,
    { visual: d.chart, type: '读图题', answerText: `${ans} 人` });
}
function vU6DoubleTotal() {
  const d = doubleChart(3);
  const sum = [...d.boys, ...d.girls].reduce((a, b) => a + b, 0);
  return fill('u6', '观察下面的复式条形统计图，四（1）班参加这些活动的男生和女生一共有（ ）人。', sum,
    `把男生和女生的人数全部加起来：${d.boys.join(' + ')} + ${d.girls.join(' + ')} = ${sum}（人）。`,
    { visual: d.chart, type: '读图题', answerText: `${sum} 人` });
}

function vU6Treasure() {
  const t = pick([
    { q: '小明从家出发，先向东走一段路，再向北走一段路，最后到达的地方在家的（ ）方向。', c: '东北', w: ['西北', '东南', '西南'], e: '东和北之间的方向是东北方向。' },
    { q: '小华家在学校的西北方向，那么学校在小华家的（ ）方向。', c: '东南', w: ['西北', '东北', '西南'], e: '西北和东南相对，所以学校在小华家的东南方向。' },
    { q: '小红从营地出发，先向北走一段路，再向西走一段路，她到达的地方在营地的（ ）方向。', c: '西北', w: ['东北', '东南', '西南'], e: '北和西之间的方向是西北方向。' },
    { q: '与东北方向相反的方向是（ ）方向。', c: '西南', w: ['东南', '西北', '正东'], e: '东北和西南相对，所以与东北相反的方向是西南。' },
    { q: '小兔从森林出发，先向南走一段路，再向东走一段路找到了宝藏。宝藏在森林的（ ）方向。', c: '东南', w: ['东北', '西南', '西北'], e: '南和东之间的方向是东南方向。' },
  ]);
  return mc('u6', t.q, t.c, t.w, t.e, { type: '综合实践' });
}

/* ---------- Unit 7: 复习与关联 (dedicated mixed-knowledge templates) ---------- */
function vU7BatchBooks(diff) {
  const batches = diff === 1 ? rnd(3, 5) : diff === 2 ? rnd(5, 7) : rnd(6, 9);
  const per = diff === 1 ? rnd(11000, 26000) : diff === 2 ? rnd(15000, 42000) : rnd(18000, 62000);
  const total = batches * per;
  const ans = Math.round(total / 10000);
  return fill('u7', `学校图书馆购进 ${batches} 批图书，每批 ${per} 本。把这些图书的总数省略万位后面的尾数，约是多少万本？`, ans,
    `先求总数：${batches} × ${per} = ${total}（本）；再省略万位后面的尾数，千位上是 ${Math.floor(total / 1000) % 10}，四舍五入约是 ${ans} 万本。`, { type: '综合题', answerText: `${ans} 万本` });
}
function vU7ChartCost(diff) {
  const d = singleChart(diff);
  const total = d.vals.reduce((a, b) => a + b, 0);
  const price = diff === 1 ? rnd(3, 8) : diff === 2 ? rnd(6, 15) : rnd(12, 24);
  const ans = total * price;
  return fill('u7', `观察下面的条形统计图。参加这些活动的同学，每人买一瓶价格为 ${price} 元的饮料，一共需要多少元？`, ans,
    `先读图求总人数：${d.vals.join(' + ')} = ${total}（人）；再求总价：${total} × ${price} = ${ans}（元）。`, { type: '综合题', visual: d.chart, answerText: `${ans} 元` });
}
function vU7AngleSumDiff(diff) {
  const mode = pick(['diff', 'multiple']);
  const askSmall = Math.random() < 0.5;
  if (mode === 'diff') {
    const d = pick([20, 30, 40, 50, 60, 70, 80]);
    const small = (180 - d) / 2, big = small + d;
    const ans = askSmall ? small : big;
    return fill('u7', `∠1 和 ∠2 组成一个平角，∠2 比 ∠1 大 ${d}°。${askSmall ? '较小' : '较大'}的角是（ ）°。`, ans,
      `两个角的和是 180°，差是 ${d}°。较小角 = (180° − ${d}°) ÷ 2 = ${small}°，较大角 = ${small}° + ${d}° = ${big}°。`, { type: '综合题', answerText: `${ans}°` });
  }
  const k = pick([2, 3, 4, 5]);
  const small = 180 / (k + 1), big = small * k;
  const ans = askSmall ? small : big;
  return fill('u7', `∠1 和 ∠2 组成一个平角，∠2 的度数是 ∠1 的 ${k} 倍。${askSmall ? '较小' : '较大'}的角是（ ）°。`, ans,
    `把 ∠1 看作 1 份，∠2 就是 ${k} 份，一共 ${k + 1} 份是 180°。每份：180° ÷ ${k + 1} = ${small}°，较大角：${small}° × ${k} = ${big}°。`, { type: '综合题', answerText: `${ans}°` });
}
function vU7ParaPerimeterReverse(diff) {
  const side = diff === 2 ? rnd(9, 24) : rnd(10, 30);
  const other = rnd(6, Math.max(6, side - 1));
  const perimeter = 2 * (side + other);
  const askSide = Math.random() < 0.5;
  const known = askSide ? other : side;
  const ans = askSide ? side : other;
  return fill('u7', `一个平行四边形的周长是 ${perimeter} 厘米，其中一条边长 ${known} 厘米。与它相邻的另一条边长（ ）厘米。`, ans,
    `平行四边形对边相等，周长 ÷ 2 = ${perimeter} ÷ 2 = ${side + other}（厘米），这是一组相邻边的和；${side + other} − ${known} = ${ans}（厘米）。`, { type: '综合题', answerText: `${ans} 厘米` });
}
function vU7TwoLegRoute(diff) {
  const walkMin = rnd(8, diff === 1 ? 12 : 16), walkSpeed = rnd(55, 75);
  const walk = walkMin * walkSpeed;
  const busMin = diff === 1 ? rnd(5, 8) : diff === 2 ? rnd(6, 10) : rnd(8, 14);
  const busSpeed = diff === 1 ? rnd(260, 350) : diff === 2 ? rnd(300, 450) : rnd(380, 550);
  const bus = busMin * busSpeed;
  const ans = walk + bus;
  return fill('u7', `小明从家到学校，先步行 ${walkMin} 分钟，每分钟走 ${walkSpeed} 米；再坐公交车 ${busMin} 分钟，每分钟行 ${busSpeed} 米。家到学校一共有多少米？`, ans,
    `步行：${walkMin} × ${walkSpeed} = ${walk}（米）；公交：${busMin} × ${busSpeed} = ${bus}（米）；一共：${walk} + ${bus} = ${ans}（米）。`, { type: '综合题', answerText: `${ans} 米` });
}
function vU7ChickenValue(diff) {
  const heads = diff === 2 ? rnd(10, 16) : rnd(12, 22);
  const rabbits = rnd(2, heads - 2);
  const chickens = heads - rabbits;
  const legs = chickens * 2 + rabbits * 4;
  const pC = rnd(15, 25), pR = rnd(30, 45);
  const ans = chickens * pC + rabbits * pR;
  return fill('u7', `笼子里有鸡和兔共 ${heads} 只，一共有 ${legs} 条腿。如果每只鸡值 ${pC} 元，每只兔值 ${pR} 元，这些鸡和兔一共值多少元？`, ans,
    `先求只数：假设全是鸡，兔有 (${legs} − 2 × ${heads}) ÷ 2 = ${rabbits}（只），鸡有 ${chickens}（只）。再求总价：${chickens} × ${pC} + ${rabbits} × ${pR} = ${ans}（元）。`, { type: '综合题', answerText: `${ans} 元` });
}
function vU7TripSeats(diff) {
  const people = diff === 2 ? rnd(320, 480) : rnd(360, 560);
  const seats = pick([45, 48, 50, 52, 54, 55]);
  const buses = Math.ceil(people / seats);
  return fill('u7', `四年级有 ${people} 名师生租车去科技馆，每辆车限乘 ${seats} 人（不包括司机）。至少需要租多少辆车？`, buses,
    `每辆车坐 ${seats} 人：${seats} × ${buses - 1} = ${seats * (buses - 1)} < ${people}，${seats} × ${buses} = ${seats * buses} ≥ ${people}，所以至少需要租 ${buses} 辆车。`, { type: '综合题', answerText: `${buses} 辆` });
}
function vU7ClockRotation() {
  const mode = pick(['hour', 'minute']);
  if (mode === 'hour') {
    const gap = rnd(1, 4);
    const start = rnd(1, 12 - gap);
    const end = start + gap;
    const ans = gap * 30;
    return fill('u7', `钟面上从 ${start} 时到 ${end} 时，时针旋转了（ ）°。`, ans,
      `时针每小时旋转一大格，也就是 30°；经过 ${gap} 小时，旋转 ${gap} × 30° = ${ans}°。`, { type: '综合题', answerText: `${ans}°` });
  }
  const pos = rnd(1, 6);
  const ans = pos * 30;
  return fill('u7', `钟面上分针从数字 12 走到数字 ${pos}，旋转了（ ）°。`, ans,
    `分针旋转一大格是 30°，从 12 走到 ${pos} 经过 ${pos} 大格，旋转 ${pos} × 30° = ${ans}°。`, { type: '综合题', answerText: `${ans}°` });
}
function vU7AreaIncrease(diff) {
  const a = diff === 2 ? rnd(12, 24) : rnd(15, 32);
  const b = rnd(8, 18), c = rnd(2, 8), d = rnd(2, 6);
  const original = a * b;
  const expanded = (a + c) * (b + d);
  const ans = expanded - original;
  return fill('u7', `一个长方形花坛，原来的长是 ${a} 米、宽是 ${b} 米。扩建后，长增加了 ${c} 米，宽增加了 ${d} 米。扩建后的面积比原来增加了多少平方米？`, ans,
    `原来面积：${a} × ${b} = ${original}（平方米）；扩建后：(${a} + ${c}) × (${b} + ${d}) = ${a + c} × ${b + d} = ${expanded}（平方米）；增加：${expanded} − ${original} = ${ans}（平方米）。`, { type: '综合题', answerText: `${ans} 平方米` });
}
function vU7TicketPlan() {
  const adult = rnd(4, 7), child = rnd(6, 9);
  const total = adult + child;
  const adultPrice = rnd(40, 52), childPrice = rnd(18, 25), groupPrice = rnd(28, 36);
  const separate = adult * adultPrice + child * childPrice;
  const allGroup = total * groupPrice;
  const mixed = 10 * groupPrice + Math.max(0, total - 10) * childPrice;
  const options = [
    { cost: separate, label: '成人买成人票、儿童买儿童票' },
    { cost: allGroup, label: '全部买团体票' },
    { cost: mixed, label: total > 10 ? '买 10 张团体票，其余儿童买儿童票' : '买 10 张团体票' },
  ];
  const best = [...options].sort((x, y) => x.cost - y.cost)[0];
  return fill('u7', `成人票 ${adultPrice} 元/人，儿童票 ${childPrice} 元/人，团体票 ${groupPrice} 元/人（10 人及以上可购买）。现在有 ${adult} 位成人、${child} 名儿童，怎样买票最省钱？最少需要多少元？`, best.cost,
    `分开买：${adult} × ${adultPrice} + ${child} × ${childPrice} = ${separate}（元）；全部买团体票：${total} × ${groupPrice} = ${allGroup}（元）；${total > 10 ? `买 10 张团体票，其余 ${total - 10} 名儿童买儿童票：10 × ${groupPrice} + ${total - 10} × ${childPrice} = ${mixed}（元）` : '10 人正好全部买团体票'}。比较可知，${best.label}最省钱，最少需要 ${best.cost} 元。`, { type: '综合题', answerText: `${best.cost} 元` });
}

/* ---------- Unit 8: 鸡兔同笼 ---------- */
function vU8Chicken(diff) {
  const heads = diff === 1 ? rnd(6, 10) : diff === 2 ? rnd(10, 16) : rnd(12, 24);
  const rabbits = rnd(2, heads - 2);
  const chickens = heads - rabbits;
  const legs = chickens * 2 + rabbits * 4;
  const askRabbits = Math.random() < 0.5;
  const askCount = askRabbits ? rabbits : chickens;
  const prompt = `笼子里有鸡和兔共 ${heads} 只，从下面数一共有 ${legs} 条腿。${askRabbits ? '兔' : '鸡'}有（ ）只。`;
  const explanation = askRabbits
    ? `假设全是鸡，共有 2 × ${heads} = ${2 * heads} 条腿，比实际少 ${legs} − ${2 * heads} = ${legs - 2 * heads} 条。每只兔比鸡多 2 条腿，所以兔有 ${legs - 2 * heads} ÷ 2 = ${rabbits}（只），鸡有 ${heads} − ${rabbits} = ${chickens}（只）。`
    : `假设全是兔，共有 4 × ${heads} = ${4 * heads} 条腿，比实际多 ${4 * heads} − ${legs} = ${4 * heads - legs} 条。每只鸡比兔少 2 条腿，所以鸡有 ${4 * heads - legs} ÷ 2 = ${chickens}（只），兔有 ${heads} − ${chickens} = ${rabbits}（只）。`;
  return fill('u8', prompt, askCount, explanation, { type: '解决问题', answerText: `${askCount} 只` });
}

/* =========================================================
   EXTRA VARIANTS: 原有单元的补充题型
   ========================================================= */
function vU1CardNumbers(diff) {
  const n = diff === 1 ? 5 : diff === 2 ? 6 : 7;
  const digits = [0, ...shuffle([1, 2, 3, 4, 5, 6, 7, 8, 9]).slice(0, n - 1)];
  const display = [...digits].sort((a, b) => a - b).join('、');
  const wantMax = Math.random() < 0.5;
  let ans;
  if (wantMax) {
    ans = Number([...digits].sort((a, b) => b - a).join(''));
  } else {
    const nonzero = digits.filter((x) => x !== 0).sort((a, b) => a - b);
    const rest = digits.filter((x) => x !== 0).sort((a, b) => a - b);
    rest.shift();
    const zeroCount = digits.filter((x) => x === 0).length;
    ans = Number(String(nonzero[0]) + '0'.repeat(zeroCount) + rest.join(''));
  }
  const label = n === 5 ? '五' : n === 6 ? '六' : '七';
  return fill('u1', `用 ${display} 这${label}张数字卡片组成一个${wantMax ? '最大' : '最小'}的${label}位数，这个数是（ ）。`, ans,
    wantMax
      ? `把较大的数字放在较高的数位上：从大到小排列，得到 ${ans}。`
      : `最高位不能是 0：先放最小的非零数字，再把 0 放在后面，其余数字从小到大排列，得到 ${ans}。`);
}
function vU1Convert(diff) {
  if (diff === 1) {
    const k = rnd(12, 999);
    const ans = k * 10000;
    return fill('u1', `${k} 万 =（ ）。`, ans, `${k} 万就是 ${k} 个万，${k} × 10000 = ${ans}。`);
  }
  if (diff === 2) {
    const k = rnd(12, 99);
    const ans = k * 100000000;
    return fill('u1', `${k} 亿 =（ ）。`, ans, `${k} 亿就是 ${k} 个亿，${k} × 100000000 = ${ans}。`);
  }
  const k = rnd(12, 99);
  const ans = k * 10000;
  return fill('u1', `${k} 亿 =（ ）万。`, ans, `1 亿 = 10000 万，所以 ${k} 亿 = ${k} × 10000 = ${ans} 万。`, { answerText: `${ans} 万` });
}
function vU2Protractor(diff) {
  const deg = pick([20, 25, 30, 35, 40, 45, 50, 55, 60, 65, 70, 75, 80, 85, 95, 100, 105, 110, 115, 120, 125, 130, 135, 140, 145, 150, 155, 160]);
  const scale = Math.random() < 0.5 ? '内圈' : '外圈';
  const correct = `${deg}°`;
  const wrongs = [`${180 - deg}°`, `${deg + 5}°`, `${deg - 5}°`];
  return mc('u2', `用量角器量一个角，角的一条边与${scale} 0° 刻度线重合，另一条边对着${scale} ${deg}° 刻度线。这个角是（ ）。`, correct, wrongs,
    `角的一条边对着 0° 刻度线时，另一条边对着的刻度就是角的度数。注意看的是${scale}刻度，所以这个角是 ${deg}°。`);
}
function vU2Statement() {
  const truePool = [
    { t: '1 周角 = 2 个平角', e: '1 周角 = 360°，1 平角 = 180°，360° ÷ 180° = 2。' },
    { t: '角的大小与两条边张开的程度有关', e: '角的大小只与两边张开的程度有关，与边的长短无关。' },
    { t: '平角是 180°', e: '平角的两条边在同一条直线上，度数是 180°。' },
    { t: '用一副三角尺可以拼出 105° 的角', e: '105° = 45° + 60°，可以用一副三角尺拼出。' },
    { t: '量角器的中心点要与角的顶点重合', e: '量角时，中心点与顶点重合，0 刻度线与一条边重合。' },
  ];
  const falsePool = [
    '角的两条边越长，角就越大',
    '平角就是一条直线',
    '周角就是一条射线',
    '大于 90° 的角都是钝角',
    '用一副三角尺可以拼出 100° 的角',
    '量角时，0 刻度线不用和角的一条边重合',
  ];
  const item = pick(truePool);
  return mc('u2', '下面说法正确的是（ ）。', item.t, shuffle(falsePool).slice(0, 3), item.e);
}
function vU3LargestProduct(diff) {
  const pairs = [];
  const products = new Set();
  let guard = 0;
  while (pairs.length < 4 && guard++ < 250) {
    let a, b;
    if (diff === 1) { a = rnd(12, 48); b = rnd(12, 39); }
    else if (diff === 2) { a = rnd(23, 89); b = rnd(16, 59); }
    else { a = rnd(112, 598); b = rnd(23, 79); }
    const p = a * b;
    if (products.has(p)) continue;
    products.add(p);
    pairs.push({ a, b, p, text: `${a} × ${b}` });
  }
  while (pairs.length < 4) {
    const n = pairs.length + 1;
    const a = 100 + n * 17, b = 20 + n * 3;
    pairs.push({ a, b, p: a * b, text: `${a} × ${b}` });
  }
  const maxP = Math.max(...pairs.map((x) => x.p));
  const correct = pairs.find((x) => x.p === maxP);
  const wrongs = pairs.filter((x) => x !== correct).map((x) => x.text);
  const calc = pairs.map((x) => `${x.text} = ${x.p}`).join('；');
  return mc('u3', '下面算式中，积最大的是（ ）。', correct.text, wrongs, `分别算出积：${calc}。所以积最大的是 ${correct.text}。`);
}
function vU3TextCalc(diff) {
  let a, b, c;
  if (diff === 1) { a = rnd(12, 48); b = rnd(12, 29); c = rnd(30, 220); }
  else if (diff === 2) { a = rnd(23, 89); b = rnd(16, 49); c = rnd(80, 600); }
  else { a = rnd(112, 598); b = rnd(23, 59); c = rnd(200, 1600); }
  const p = a * b;
  const add = Math.random() < 0.5;
  if (add) {
    const ans = p + c;
    return fill('u3', `列式计算：${a} 与 ${b} 的积，再加上 ${c}，和是多少？`, ans,
      `先算积：${a} × ${b} = ${p}；再算和：${p} + ${c} = ${ans}。`, { type: '计算题' });
  }
  const sub = rnd(20, Math.max(20, Math.min(c, p - 1)));
  const ans = p - sub;
  return fill('u3', `列式计算：${a} 与 ${b} 的积，比 ${sub} 多多少？`, ans,
    `先算积：${a} × ${b} = ${p}；再算差：${p} - ${sub} = ${ans}。`, { type: '计算题' });
}
function vU4UnitPrice(diff) {
  const p = diff === 1 ? rnd(5, 15) : diff === 2 ? rnd(8, 22) : rnd(12, 30);
  const b = rnd(3, 8);
  const total = p * b;
  const c = diff === 1 ? rnd(5, 12) : diff === 2 ? rnd(8, 18) : rnd(12, 26);
  const ans = p * c;
  const item = pick([{ n: '钢笔', u: '支' }, { n: '笔记本', u: '本' }, { n: '面包', u: '个' }, { n: '小汽车玩具', u: '辆' }]);
  return fill('u4', `买 ${b} ${item.u}同样的${item.n}用了 ${total} 元。照这样计算，买 ${c} ${item.u}需要多少元？`, ans,
    `先求单价：${total} ÷ ${b} = ${p}（元）；再求总价：${p} × ${c} = ${ans}（元）。`, { type: '解决问题', answerText: `${ans} 元` });
}
function vU4Enough(diff) {
  const price = rnd(35, 85), boxes = rnd(4, 9);
  const cost = price * boxes;
  const enough = Math.random() < 0.5;
  let budget;
  if (enough) budget = Math.ceil((cost + rnd(15, 80)) / 10) * 10;
  else budget = Math.max(50, Math.floor((cost - rnd(10, 60)) / 10) * 10);
  const reallyEnough = budget >= cost;
  return mc('u4', `每箱苹果 ${price} 元，买 ${boxes} 箱。带 ${budget} 元够吗？`, reallyEnough ? '够' : '不够',
    ['够', '不够', '无法确定', '刚好用完'].filter((x) => x !== (reallyEnough ? '够' : '不够')),
    `先算总价：${price} × ${boxes} = ${cost}（元）。${budget} ${reallyEnough ? '≥' : '<'} ${cost}，所以${reallyEnough ? '够' : '不够'}。`, { type: '估算题' });
}
function vU5Shortest(diff) {
  const a = rnd(4, 12), b = a + rnd(2, 6), c = b + rnd(2, 7);
  const nums = shuffle([a, b, c]);
  return mc('u5', `从直线外一点到这条直线画了三条线段，长度分别是 ${nums[0]} 厘米、${nums[1]} 厘米、${nums[2]} 厘米。其中有一条是垂直线段，这个点到直线的距离是（ ）。`, `${a} 厘米`,
    [`${b} 厘米`, `${c} 厘米`, '无法确定'],
    `从直线外一点到这条直线所画的线段中，垂直线段最短，所以距离是 ${a} 厘米。`);
}
function vU5Statement() {
  const truePool = [
    { t: '长方形是特殊的平行四边形', e: '长方形的两组对边分别平行，符合平行四边形的特征。' },
    { t: '正方形是特殊的长方形', e: '正方形四个角都是直角，且对边相等，是特殊的长方形。' },
    { t: '只有一组对边平行的四边形是梯形', e: '这是梯形的定义。' },
    { t: '两条平行线之间的距离处处相等', e: '平行线间的垂直线段长度都相等。' },
    { t: '过直线外一点只能画一条已知直线的垂线', e: '过直线外一点，有且只有一条直线与已知直线垂直。' },
  ];
  const falsePool = [
    '两组对边平行的四边形一定是长方形',
    '平行四边形只有一组对边平行',
    '两条直线不相交就一定平行',
    '梯形有两组对边平行',
    '过直线外一点可以画两条已知直线的垂线',
  ];
  const item = pick(truePool);
  return mc('u5', '下面说法正确的是（ ）。', item.t, shuffle(falsePool).slice(0, 3), item.e);
}
function vU6SingleMin(diff) {
  const d = singleChart(diff);
  const minV = Math.min(...d.vals);
  const idx = d.vals.indexOf(minV);
  const wrongs = shuffle(d.cats.filter((_, i) => i !== idx)).slice(0, 3);
  return mc('u6', '观察下面的条形统计图，参加人数最少的活动是（ ）。', d.cats[idx], wrongs,
    `直条越矮，表示人数越少。从图中看出，参加“${d.cats[idx]}”的人数最少，是 ${minV} 人。`, { visual: d.chart, type: '读图题' });
}
function vU6DoubleMoreCat() {
  let d, moreCats, guard = 0;
  do {
    d = doubleChart(2);
    moreCats = d.cats.filter((_, i) => d.boys[i] > d.girls[i]);
    guard++;
  } while (moreCats.length !== 1 && guard < 80);
  if (moreCats.length !== 1) return vU6DoubleSum();
  const correct = moreCats[0];
  const wrongs = d.cats.filter((x) => x !== correct).slice(0, 3);
  const idx = d.cats.indexOf(correct);
  return mc('u6', '观察下面的复式条形统计图，男生人数比女生多的活动是（ ）。', correct, wrongs,
    `“${correct}”：男生 ${d.boys[idx]} 人，女生 ${d.girls[idx]} 人，${d.boys[idx]} > ${d.girls[idx]}，所以男生人数比女生多。`, { visual: d.chart, type: '读图题' });
}
function vU8ChickenDiff(diff) {
  const heads = diff === 2 ? rnd(10, 18) : rnd(12, 26);
  let rabbits = rnd(2, heads - 2);
  if (rabbits === heads - rabbits) rabbits += 1;
  if (rabbits >= heads - 1) rabbits -= 2;
  const chickens = heads - rabbits;
  const legs = chickens * 2 + rabbits * 4;
  const ask = rabbits > chickens ? '兔比鸡多（ ）只。' : '鸡比兔多（ ）只。';
  const ans = Math.abs(rabbits - chickens);
  return fill('u8', `笼子里有鸡和兔共 ${heads} 只，从下面数一共有 ${legs} 条腿。${ask}`, ans,
    `用假设法先求只数：假设全是鸡，兔有 (${legs} − 2 × ${heads}) ÷ 2 = ${rabbits}（只），鸡有 ${heads} − ${rabbits} = ${chickens}（只）。相差 ${Math.max(rabbits, chickens)} − ${Math.min(rabbits, chickens)} = ${ans}（只）。`, { type: '解决问题', answerText: `${ans} 只` });
}
function vU8Wheels(diff) {
  const total = diff === 1 ? rnd(8, 12) : diff === 2 ? rnd(10, 18) : rnd(12, 26);
  const cars = rnd(2, total - 2);
  const motos = total - cars;
  const wheels = cars * 4 + motos * 2;
  const askCars = Math.random() < 0.5;
  const ans = askCars ? cars : motos;
  const prompt = `停车场里有小汽车和摩托车共 ${total} 辆，一共有 ${wheels} 个轮子。${askCars ? '小汽车' : '摩托车'}有（ ）辆。`;
  const why = askCars
    ? `假设全是摩托车，共有 2 × ${total} = ${2 * total} 个轮子，比实际少 ${wheels - 2 * total} 个。每辆小汽车比摩托车多 2 个轮子，所以小汽车有 (${wheels} − ${2 * total}) ÷ 2 = ${cars}（辆）。`
    : `假设全是小汽车，共有 4 × ${total} = ${4 * total} 个轮子，比实际多 ${4 * total - wheels} 个。每辆摩托车比小汽车少 2 个轮子，所以摩托车有 (${4 * total} − ${wheels}) ÷ 2 = ${motos}（辆）。`;
  return fill('u8', prompt, ans, why, { type: '解决问题', answerText: `${ans} 辆` });
}
function vU8Score(diff) {
  const total = diff === 1 ? rnd(8, 12) : diff === 2 ? rnd(10, 18) : rnd(12, 24);
  const threes = rnd(2, total - 2);
  const twos = total - threes;
  const points = threes * 3 + twos * 2;
  const askThrees = Math.random() < 0.5;
  const ans = askThrees ? threes : twos;
  const prompt = `投篮比赛中，小明投中 2 分球和 3 分球共 ${total} 个，一共得到 ${points} 分。${askThrees ? '3 分球' : '2 分球'}投中了（ ）个。`;
  const why = askThrees
    ? `假设全是 2 分球，总分是 2 × ${total} = ${2 * total} 分，比实际少 ${points - 2 * total} 分。每个 3 分球比 2 分球多 1 分，所以 3 分球有 ${points} − ${2 * total} = ${threes}（个）。`
    : `假设全是 3 分球，总分是 3 × ${total} = ${3 * total} 分，比实际多 ${3 * total - points} 分。每个 2 分球比 3 分球少 1 分，所以 2 分球有 ${3 * total} − ${points} = ${twos}（个）。`;
  return fill('u8', prompt, ans, why, { type: '解决问题', answerText: `${ans} 个` });
}

/* =========================================================
   SECTION A: 计算专项 — 脱式 + 竖式 (inspired by PDF 1)
   ========================================================= */
function vCalcBracket(diff) {
  const mode = Math.random() < 0.58 ? 'sub' : 'div';
  if (mode === 'sub') {
    const d = diff === 1 ? rnd(3, 9) : diff === 2 ? rnd(4, 10) : rnd(5, 12);
    const k = diff === 1 ? rnd(5, 16) : diff === 2 ? rnd(8, 24) : rnd(10, 32);
    const sum = diff === 1 ? 100 : pick(diff === 2 ? [100, 200, 300] : [200, 300, 400, 500]);
    const b = rnd(Math.max(20, sum - 95), sum - 15);
    const c = sum - b;
    const a = sum + d * k;
    const expr = `[${a} - (${b} + ${c})] ÷ ${d}`;
    return fill('calc', `脱式计算（能简算的要简算）：<br><span class="calc-expr">${expr}</span>`, k,
      `先算小括号里的：${b} + ${c} = ${sum}；<br>原式 = [${a} - ${sum}] ÷ ${d} = ${d * k} ÷ ${d} = ${k}。`, { type: '脱式计算' });
  }
  const m = diff === 1 ? rnd(2, 9) : rnd(2, 12);
  const d = diff === 1 ? rnd(2, 9) : rnd(3, 10);
  const q = diff === 1 ? rnd(10, 40) : diff === 2 ? rnd(20, 60) : rnd(30, 90);
  const c = rnd(20, 80);
  const b = c + m;
  const a = m * d * q;
  const expr = `${a} ÷ [(${b} - ${c}) × ${d}]`;
  return fill('calc', `脱式计算（能简算的要简算）：<br><span class="calc-expr">${expr}</span>`, q,
    `先算小括号：${b} - ${c} = ${m}；<br>原式 = ${a} ÷ [${m} × ${d}] = ${a} ÷ ${m * d} = ${q}。`, { type: '脱式计算' });
}
function vCalcAddGroup(diff) {
  const sums = diff === 1 ? [100, 100, 200] : diff === 2 ? [100, 200, 300] : [400, 500, 600, 700, 800, 1000];
  const sum1 = pick(sums);
  let sum2 = pick(sums);
  if (sum1 + sum2 > 1500) sum2 = pick([200, 300, 400]);
  const makePair = (sum) => {
    const high = Math.floor(sum * 0.45);
    const low = rnd(sum >= 400 ? 80 : 15, Math.max(sum >= 400 ? 80 : 15, high));
    return [sum - low, low];
  };
  const [a, c] = makePair(sum1);
  const [b, d] = makePair(sum2);
  const terms = shuffle([a, b, c, d]);
  const total = sum1 + sum2;
  return fill('calc', `脱式计算（能简算的要简算）：<br><span class="calc-expr">${terms.join(' + ')}</span>`, total,
    `用加法交换律和结合律，把能凑整的数放在一起：<br>原式 = (${a} + ${c}) + (${b} + ${d}) = ${sum1} + ${sum2} = ${total}。`, { type: '脱式计算' });
}
function vCalcDistribute(diff) {
  const modes = diff === 1 ? ['sum', 'diff'] : ['sum', 'diff', 'plusA', 'three'];
  const mode = pick(modes);
  if (mode === 'sum') {
    const m = pick([12, 15, 24, 25, 36, 45, 75]);
    const sum = pick(diff === 1 ? [100, 200] : [100, 200, 300]);
    const a = rnd(12, sum - 12);
    const b = sum - a;
    const left = Math.random() < 0.5;
    const expr = left ? `${m} × ${a} + ${m} × ${b}` : `${a} × ${m} + ${b} × ${m}`;
    const ans = m * sum;
    const steps = left
      ? `= ${m} × (${a} + ${b}) = ${m} × ${sum} = ${ans}。`
      : `= (${a} + ${b}) × ${m} = ${sum} × ${m} = ${ans}。`;
    return fill('calc', `脱式计算（能简算的要简算）：<br><span class="calc-expr">${expr}</span>`, ans,
      `两个乘法算式里有相同的因数 ${m}，用乘法分配律提取公因数：<br>原式 ${steps}`, { type: '脱式计算' });
  }
  if (mode === 'diff') {
    const m = pick([25, 45, 75, 12, 15, 24, 36]);
    const diffVal = pick([10, 20, 30, 50, 60]);
    const b = rnd(10, 90);
    const a = b + diffVal;
    const left = Math.random() < 0.5;
    const expr = left ? `${m} × ${a} - ${m} × ${b}` : `${a} × ${m} - ${b} × ${m}`;
    const ans = m * diffVal;
    const steps = left
      ? `= ${m} × (${a} - ${b}) = ${m} × ${diffVal} = ${ans}。`
      : `= (${a} - ${b}) × ${m} = ${diffVal} × ${m} = ${ans}。`;
    return fill('calc', `脱式计算（能简算的要简算）：<br><span class="calc-expr">${expr}</span>`, ans,
      `两个乘法算式里有相同的因数 ${m}，用乘法分配律提取公因数：<br>原式 ${steps}`, { type: '脱式计算' });
  }
  if (mode === 'plusA') {
    const a = rnd(12, 48);
    const base = diff >= 3 ? 199 : 99;
    const expr = Math.random() < 0.5 ? `${a} × ${base} + ${a}` : `${base} × ${a} + ${a}`;
    const ans = a * (base + 1);
    return fill('calc', `脱式计算（能简算的要简算）：<br><span class="calc-expr">${expr}</span>`, ans,
      `把后面的 ${a} 看成 ${a} × 1，再用乘法分配律：<br>原式 = ${a} × (${base} + 1) = ${a} × ${base + 1} = ${ans}。`, { type: '脱式计算' });
  }
  // three terms with the same factor
  const m = pick([12, 15, 24, 25, 36, 45, 75, 105, 125, 167]);
  let parts;
  do {
    const target = 10;
    const p1 = rnd(1, 8), p2 = rnd(1, 8);
    const p3 = target - p1 - p2;
    if (p3 >= 1 && p3 <= 9) parts = [p1, p2, p3];
  } while (!parts);
  const sum = parts.reduce((x, y) => x + y, 0);
  const expr = parts.map((x) => `${m} × ${x}`).join(' + ');
  const ans = m * sum;
  return fill('calc', `脱式计算（能简算的要简算）：<br><span class="calc-expr">${expr}</span>`, ans,
    `三个乘法算式里都有相同的因数 ${m}：<br>原式 = ${m} × (${parts.join(' + ')}) = ${m} × ${sum} = ${ans}。`, { type: '脱式计算' });
}
function vCalcAssociate(diff) {
  const pairs = diff === 1 ? [[5, 20], [25, 4], [50, 2]] : [[5, 20], [25, 4], [125, 8], [25, 40], [50, 2]];
  const [p, q] = pick(pairs);
  const b = diff === 1 ? rnd(12, 48) : diff === 2 ? rnd(15, 68) : rnd(24, 96);
  const product = p * q;
  const ans = b * product;
  if (Math.random() < 0.5) {
    return fill('calc', `脱式计算（能简算的要简算）：<br><span class="calc-expr">${p} × ${b} × ${q}</span>`, ans,
      `先算 ${p} × ${q} = ${product}，再乘 ${b}：<br>原式 = ${b} × (${p} × ${q}) = ${b} × ${product} = ${ans}。`, { type: '脱式计算' });
  }
  return fill('calc', `脱式计算（能简算的要简算）：<br><span class="calc-expr">${p} × (${q} × ${b})</span>`, ans,
    `先算 ${p} × ${q} = ${product}，再乘 ${b}：<br>原式 = (${p} × ${q}) × ${b} = ${product} × ${b} = ${ans}。`, { type: '脱式计算' });
}
function vCalcAssociate25(diff) {
  const use125 = diff > 1 && Math.random() < 0.55;
  const k = diff === 1 ? rnd(3, 9) : diff === 2 ? rnd(3, 12) : rnd(5, 16);
  if (use125) {
    const a = k * 8;
    const ans = a * 125;
    return fill('calc', `脱式计算（能简算的要简算）：<br><span class="calc-expr">${a} × 125</span>`, ans,
      `把 ${a} 写成 ${k} × 8：<br>原式 = (${k} × 8) × 125 = ${k} × (8 × 125) = ${k} × 1000 = ${ans}。`, { type: '脱式计算' });
  }
  const a = k * 4;
  const ans = a * 25;
  return fill('calc', `脱式计算（能简算的要简算）：<br><span class="calc-expr">${a} × 25</span>`, ans,
    `把 ${a} 写成 ${k} × 4：<br>原式 = (${k} × 4) × 25 = ${k} × (4 × 25) = ${k} × 100 = ${ans}。`, { type: '脱式计算' });
}
function vCalcDecompose(diff) {
  const modes = diff === 1 ? ['101', '99'] : diff === 2 ? ['101', '99', '100c', '98'] : ['101', '99', '100c', '98', 'm100k', '199'];
  const mode = pick(modes);
  if (mode === '101' || mode === '99') {
    const a = rnd(12, 48);
    const base = mode === '101' ? 101 : 99;
    const ans = a * base;
    return fill('calc', `脱式计算（能简算的要简算）：<br><span class="calc-expr">${a} × ${base}</span>`, ans,
      `把 ${base} 写成 ${mode === '101' ? '100 + 1' : '100 - 1'}：<br>原式 = ${a} × (${mode === '101' ? '100 + 1' : '100 - 1'}) = ${a} × 100 ${mode === '101' ? '+' : '-'} ${a} = ${ans}。`, { type: '脱式计算' });
  }
  if (mode === '100c') {
    const c = rnd(2, 9), b = rnd(11, 29), a = 100 + c;
    const ans = a * b;
    return fill('calc', `脱式计算（能简算的要简算）：<br><span class="calc-expr">${a} × ${b}</span>`, ans,
      `把 ${a} 写成 100 + ${c}：<br>原式 = (100 + ${c}) × ${b} = 100 × ${b} + ${c} × ${b} = ${100 * b} + ${c * b} = ${ans}。`, { type: '脱式计算' });
  }
  if (mode === '98') {
    const a = rnd(12, 49);
    const ans = a * 98;
    return fill('calc', `脱式计算（能简算的要简算）：<br><span class="calc-expr">${a} × 98</span>`, ans,
      `把 98 写成 100 - 2：<br>原式 = ${a} × (100 - 2) = ${a} × 100 - ${a} × 2 = ${a * 100} - ${a * 2} = ${ans}。`, { type: '脱式计算' });
  }
  if (mode === 'm100k') {
    const m = pick([25, 125]), k = pick([2, 3, 4]), c = rnd(1, 9);
    const b = 100 * k + c;
    const ans = m * b;
    return fill('calc', `脱式计算（能简算的要简算）：<br><span class="calc-expr">${m} × ${b}</span>`, ans,
      `把 ${b} 写成 ${100 * k} + ${c}：<br>原式 = ${m} × (${100 * k} + ${c}) = ${m} × ${100 * k} + ${m} × ${c} = ${m * 100 * k} + ${m * c} = ${ans}。`, { type: '脱式计算' });
  }
  const a = rnd(12, 49);
  const ans = 199 * a;
  return fill('calc', `脱式计算（能简算的要简算）：<br><span class="calc-expr">199 × ${a}</span>`, ans,
    `把 199 写成 200 - 1：<br>原式 = (200 - 1) × ${a} = 200 × ${a} - ${a} = ${200 * a} - ${a} = ${ans}。`, { type: '脱式计算' });
}
function vCalcSubtract(diff) {
  const mode = pick(['chain', 'minusPlus', 'four']);
  if (mode === 'chain') {
    const sum = pick([100, 200, 300]);
    const b = rnd(12, sum - 12), c = sum - b;
    const a = sum + rnd(50, diff === 1 ? 300 : 600);
    const ans = a - sum;
    return fill('calc', `脱式计算（能简算的要简算）：<br><span class="calc-expr">${a} - ${b} - ${c}</span>`, ans,
      `连续减去两个数，等于减去这两个数的和：<br>原式 = ${a} - (${b} + ${c}) = ${a} - ${sum} = ${ans}。`, { type: '脱式计算' });
  }
  if (mode === 'minusPlus') {
    const diffVal = pick([100, 200, 300]);
    const c = rnd(20, Math.min(180, diffVal - 20));
    const b = c + diffVal;
    const a = diffVal + rnd(50, diff === 1 ? 300 : 600);
    const ans = a - diffVal;
    return fill('calc', `脱式计算（能简算的要简算）：<br><span class="calc-expr">${a} - ${b} + ${c}</span>`, ans,
      `先算 ${b} - ${c} = ${diffVal}，再从 ${a} 里减去：<br>原式 = ${a} - (${b} - ${c}) = ${a} - ${diffVal} = ${ans}。`, { type: '脱式计算' });
  }
  let sum1 = pick(diff === 1 ? [200, 300, 400] : [300, 400, 500, 600]);
  const sum2 = pick([100, 200, 300]);
  if (sum1 <= sum2) sum1 += 300;
  const a = rnd(20, sum1 - 20), c = sum1 - a;
  const b = rnd(10, sum2 - 10), d = sum2 - b;
  const ans = sum1 - sum2;
  return fill('calc', `脱式计算（能简算的要简算）：<br><span class="calc-expr">${a} - ${b} + ${c} - ${d}</span>`, ans,
    `把能凑整的放在一起：<br>原式 = (${a} + ${c}) - (${b} + ${d}) = ${sum1} - ${sum2} = ${ans}。`, { type: '脱式计算' });
}
function vCalcSeries() {
  const mode = pick(['natural', 'even']);
  if (mode === 'natural') {
    const n = pick([50, 80, 100]);
    const ans = n * (n + 1) / 2;
    return fill('calc', `脱式计算（能简算的要简算）：<br><span class="calc-expr">1 + 2 + 3 + … + ${n - 1} + ${n}</span>`, ans,
      `这是一个等差数列：首项 1，末项 ${n}，项数 ${n}。<br>原式 = (1 + ${n}) × ${n} ÷ 2 = ${n + 1} × ${n} ÷ 2 = ${ans}。`, { type: '脱式计算' });
  }
  const m = pick([20, 25, 30, 40, 50]);
  const last = 2 * m;
  const ans = m * (m + 1);
  return fill('calc', `脱式计算（能简算的要简算）：<br><span class="calc-expr">2 + 4 + 6 + … + ${last - 2} + ${last}</span>`, ans,
    `这是连续偶数的等差数列：首项 2，末项 ${last}，项数 ${m}。<br>原式 = (2 + ${last}) × ${m} ÷ 2 = ${last + 2} × ${m} ÷ 2 = ${ans}。`, { type: '脱式计算' });
}
function verticalViz(a, b) {
  return `<div class="vertical-wrap"><div class="vertical-calc" role="img" aria-label="竖式：${a} 乘 ${b}"><span class="vc-a">${a}</span><span class="vc-op">×</span><span class="vc-b">${b}</span><span class="vc-line"></span></div></div>`;
}
function vCalcVertOne(diff) {
  const a = diff === 1 ? rnd(112, 498) : diff === 2 ? rnd(205, 798) : rnd(405, 998);
  const b = rnd(2, 9);
  const ans = a * b;
  const h = Math.floor(a / 100), t = Math.floor(a / 10) % 10, o = a % 10;
  return fill('calc', `用竖式计算：${a} × ${b} =（ ）。`, ans,
    `把 ${a} 的每一位分别乘 ${b}，再把积相加：<br>${a} × ${b} = ${h} × 100 × ${b} + ${t} × 10 × ${b} + ${o} × ${b} = ${h * 100 * b} + ${t * 10 * b} + ${o * b} = ${ans}。`, { type: '竖式计算', visual: verticalViz(a, b) });
}
function vCalcVertTwo(diff) {
  let a = diff === 1 ? rnd(23, 68) : diff === 2 ? rnd(45, 89) : rnd(62, 99);
  let b = diff === 1 ? rnd(12, 39) : diff === 2 ? rnd(23, 59) : rnd(45, 89);
  if (b % 10 === 0) b += 3;
  if (a % 10 === 0) a += 3;
  const ans = a * b;
  const tens = Math.floor(b / 10) * 10, ones = b % 10;
  return fill('calc', `用竖式计算：${a} × ${b} =（ ）。`, ans,
    `先分别算 ${a} × ${tens} 和 ${a} × ${ones}，再把两个积相加：<br>${a} × ${b} = ${a} × ${tens} + ${a} × ${ones} = ${a * tens} + ${a * ones} = ${ans}。`, { type: '竖式计算', visual: verticalViz(a, b) });
}
function vCalcVertThree(diff) {
  const a = diff === 2 ? rnd(112, 598) : rnd(205, 798);
  let b = diff === 2 ? rnd(23, 59) : rnd(36, 89);
  if (b % 10 === 0) b += 3;
  const ans = a * b;
  const tens = Math.floor(b / 10) * 10, ones = b % 10;
  return fill('calc', `用竖式计算：${a} × ${b} =（ ）。`, ans,
    `先分别算 ${a} × ${tens} 和 ${a} × ${ones}，再把两个积相加：<br>${a} × ${b} = ${a} × ${tens} + ${a} × ${ones} = ${a * tens} + ${a * ones} = ${ans}。`, { type: '竖式计算', visual: verticalViz(a, b) });
}
function vCalcVertZero(diff) {
  if (diff === 2 || Math.random() < 0.5) {
    const x = rnd(12, 48), y = rnd(2, 9);
    const a = x * 10, b = y * 10;
    const p = x * y;
    const ans = a * b;
    return fill('calc', `用竖式计算：${a} × ${b} =（ ）。`, ans,
      `先算 0 前面的数：${x} × ${y} = ${p}，再在积的末尾添上 2 个 0，得 ${ans}。`, { type: '竖式计算', visual: verticalViz(a, b) });
  }
  const a = rnd(23, 89);
  const x = rnd(12, 48);
  const b = x * 10;
  const p = a * x;
  const ans = a * b;
  return fill('calc', `用竖式计算：${a} × ${b} =（ ）。`, ans,
    `先算 ${b} 前面的数：${a} × ${x} = ${p}，再在积的末尾添上 1 个 0，得 ${ans}。`, { type: '竖式计算', visual: verticalViz(a, b) });
}

function vCalcTwoBrackets(diff) {
  const sum = diff === 1 ? 100 : pick(diff === 2 ? [100, 200, 300] : [200, 300, 400, 500]);
  const a = rnd(15, sum - 15), b = sum - a;
  const diffVal = diff === 1 ? rnd(5, 20) : diff === 2 ? rnd(8, 30) : rnd(12, 45);
  const c = rnd(12, 60), d = c + diffVal;
  const expr = `(${a} + ${b}) × (${d} - ${c})`;
  const ans = sum * diffVal;
  return fill('calc', `脱式计算（能简算的要简算）：<br><span class="calc-expr">${expr}</span>`, ans,
    `两个括号分别先算：${a} + ${b} = ${sum}，${d} - ${c} = ${diffVal}；<br>原式 = ${sum} × ${diffVal} = ${ans}。`, { type: '脱式计算' });
}
function vCalcMixedMulDiv(diff) {
  const a = pick([12, 15, 25, 36, 45, 125]);
  const b = diff === 1 ? rnd(4, 12) : rnd(6, 16);
  const d = diff === 1 ? rnd(3, 8) : rnd(4, 9);
  const p = a * b;
  const useAdd = Math.random() < 0.5;
  if (useAdd) {
    const q = rnd(5, diff === 1 ? 20 : 40);
    const c = d * q;
    const ans = p + q;
    return fill('calc', `脱式计算（能简算的要简算）：<br><span class="calc-expr">${a} × ${b} + ${c} ÷ ${d}</span>`, ans,
      `先算乘法和除法：${a} × ${b} = ${p}，${c} ÷ ${d} = ${q}；<br>再算加法：${p} + ${q} = ${ans}。`, { type: '脱式计算' });
  }
  const q = rnd(3, Math.max(3, Math.min(20, p - 1)));
  const c = d * q;
  const ans = p - q;
  return fill('calc', `脱式计算（能简算的要简算）：<br><span class="calc-expr">${a} × ${b} - ${c} ÷ ${d}</span>`, ans,
    `先算乘法和除法：${a} × ${b} = ${p}，${c} ÷ ${d} = ${q}；<br>再算减法：${p} - ${q} = ${ans}。`, { type: '脱式计算' });
}
function vCalcTwoProducts(diff) {
  const combos = diff === 1 ? [[25, 4], [5, 20], [50, 2], [15, 6], [12, 5]] : [[25, 4], [125, 8], [5, 20], [50, 2], [15, 6], [12, 5], [25, 8]];
  const [p1, p2] = shuffle(combos).slice(0, 2);
  const [a, b] = p1, [c, d] = p2;
  const x = a * b, y = c * d;
  const useAdd = x === y ? true : Math.random() < 0.5;
  if (useAdd) {
    const ans = x + y;
    return fill('calc', `脱式计算（能简算的要简算）：<br><span class="calc-expr">${a} × ${b} + ${c} × ${d}</span>`, ans,
      `先分别算出两个积：${a} × ${b} = ${x}，${c} × ${d} = ${y}；<br>再相加：${x} + ${y} = ${ans}。`, { type: '脱式计算' });
  }
  const high = x > y ? [a, b, x] : [c, d, y];
  const low = x > y ? [c, d, y] : [a, b, x];
  const ans = high[2] - low[2];
  return fill('calc', `脱式计算（能简算的要简算）：<br><span class="calc-expr">${high[0]} × ${high[1]} - ${low[0]} × ${low[1]}</span>`, ans,
    `先分别算出两个积：${high[0]} × ${high[1]} = ${high[2]}，${low[0]} × ${low[1]} = ${low[2]}；<br>再相减：${high[2]} - ${low[2]} = ${ans}。`, { type: '脱式计算' });
}
function vCalcBracketDist(diff) {
  const m = pick([12, 15, 24, 25, 36, 45, 125]);
  const base = diff === 1 ? 100 : pick([100, 200]);
  const c = rnd(2, 9);
  const plus = Math.random() < 0.65 || base <= c;
  if (plus) {
    const ans = m * (base + c);
    return fill('calc', `脱式计算（能简算的要简算）：<br><span class="calc-expr">${m} × (${base} + ${c})</span>`, ans,
      `用乘法分配律：<br>原式 = ${m} × ${base} + ${m} × ${c} = ${m * base} + ${m * c} = ${ans}。`, { type: '脱式计算' });
  }
  const ans = m * (base - c);
  return fill('calc', `脱式计算（能简算的要简算）：<br><span class="calc-expr">${m} × (${base} - ${c})</span>`, ans,
    `用乘法分配律：<br>原式 = ${m} × ${base} - ${m} × ${c} = ${m * base} - ${m * c} = ${ans}。`, { type: '脱式计算' });
}
function vCalcVertReverse(diff) {
  let a = diff === 2 ? rnd(23, 59) : rnd(36, 89);
  let b = diff === 2 ? rnd(112, 598) : rnd(205, 798);
  if (a % 10 === 0) a += 3;
  if (b % 10 === 0) b += 3;
  const ans = a * b;
  const tens = Math.floor(a / 10) * 10, ones = a % 10;
  return fill('calc', `用竖式计算：${a} × ${b} =（ ）。`, ans,
    `交换两个因数的位置，按 ${b} × ${a} 来算：<br>${b} × ${a} = ${b} × ${tens} + ${b} × ${ones} = ${b * tens} + ${b * ones} = ${ans}。`, { type: '竖式计算', visual: verticalViz(a, b) });
}
function vCalcVertWord(diff) {
  const a = diff === 1 ? rnd(12, 39) : diff === 2 ? rnd(23, 69) : rnd(45, 98);
  let b = diff === 1 ? rnd(12, 39) : diff === 2 ? rnd(16, 59) : rnd(36, 89);
  if (b % 10 === 0) b += 3;
  const ans = a * b;
  const ctx = pick([
    { q: `学校礼堂有 ${a} 排座位，每排有 ${b} 个座位。一共有多少个座位？`, u: '个' },
    { q: `每箱牛奶有 ${a} 瓶，买 ${b} 箱一共有多少瓶？`, u: '瓶' },
    { q: `一本书每页有 ${a} 行，每行有 ${b} 个字。这一页一共有多少个字？`, u: '个' },
  ]);
  const tens = Math.floor(b / 10) * 10, ones = b % 10;
  return fill('calc', `用竖式计算：${ctx.q}`, ans,
    `列式：${a} × ${b}。先算 ${a} × ${tens} = ${a * tens}，再算 ${a} × ${ones} = ${a * ones}，最后相加：${a * tens} + ${a * ones} = ${ans}（${ctx.u}）。`, { type: '竖式计算', visual: verticalViz(a, b), answerText: `${ans} ${ctx.u}` });
}

/* =========================================================
   SECTION B: 解决问题 — 应用题专项 (inspired by PDF 2)
   ========================================================= */
function fmtMaybe(n) {
  return Number.isInteger(n) ? String(n) : String(Math.round(n * 100) / 100);
}
function routeLineSVG(cities, segs) {
  const W = 660, H = 150, left = 60, right = 40, y = 92;
  const gap = (W - left - right) / (cities.length - 1);
  let s = `<svg viewBox="0 0 ${W} ${H}" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="路线图：${escapeAttr(cities.join('到'))}">`;
  s += `<rect x="0" y="0" width="${W}" height="${H}" fill="#FFFDF7"/>`;
  s += `<line x1="${left}" y1="${y}" x2="${W - right}" y2="${y}" stroke="#1F2A44" stroke-width="3" stroke-linecap="round"/>`;
  cities.forEach((c, i) => {
    const x = left + gap * i;
    s += `<circle cx="${x}" cy="${y}" r="6" fill="#FF6B4A" stroke="#1F2A44" stroke-width="2.5"/>`;
    s += `<text x="${x}" y="${y - 18}" text-anchor="middle" font-family="PingFang SC, Microsoft YaHei, sans-serif" font-size="15" font-weight="800" fill="#1F2A44">${escapeHtml(c)}</text>`;
  });
  segs.forEach((d, i) => {
    const x = left + gap * (i + 0.5);
    s += `<text x="${x}" y="${y + 29}" text-anchor="middle" font-family="PingFang SC, Microsoft YaHei, sans-serif" font-size="13" font-weight="700" fill="#5A6680">${d} 千米</text>`;
  });
  return s + '</svg>';
}
function vWordTeam() {
  const teams = rnd(12, 32), per = rnd(18, 28);
  const ans = teams * per;
  return fill('word', `2025 年广东省足球超级联赛有 ${teams} 支球队参加，每队 ${per} 名运动员。一共有多少名运动员？`, ans,
    `求几个相同加数的和，用乘法：${teams} × ${per} = ${ans}（名）。`, { type: '解决问题', answerText: `${ans} 名` });
}
function vWordDouble() {
  const rows = rnd(15, 36), per = rnd(12, 24);
  const last = rows * per, ans = last * 2;
  return fill('word', `“少先队林”里去年种了 ${rows} 排，每排 ${per} 棵树。今年和去年种的树一样多。现在一共有多少棵树？`, ans,
    `去年种了 ${rows} × ${per} = ${last}（棵）；今年同样多，现在一共 ${last} × 2 = ${ans}（棵）。`, { type: '解决问题', answerText: `${ans} 棵` });
}
function vWordSeatsBudget() {
  const people = rnd(380, 560), price = rnd(15, 22), rows = rnd(18, 26), perRow = rnd(22, 30), budget = 10000;
  const seats = rows * perRow, cost = people * price;
  const enoughSeats = seats >= people, enoughMoney = cost <= budget;
  const options = ['够，座位和钱都够', '不够，座位不够', '不够，钱不够', '不够，座位和钱都不够'];
  const correct = enoughSeats && enoughMoney ? options[0] : !enoughSeats && enoughMoney ? options[1] : enoughSeats && !enoughMoney ? options[2] : options[3];
  return mc('word', `光明小学的 ${people} 名师生去看电影，团体票每张 ${price} 元。电影院共有 ${rows} 排座位，每排可坐 ${perRow} 人。估一估，买票带 ${budget} 元够吗？`, correct,
    options.filter((x) => x !== correct),
    `座位：${rows} × ${perRow} = ${seats}（个），${seats} ${enoughSeats ? '≥' : '<'} ${people}，座位${enoughSeats ? '够' : '不够'}；<br>票钱：${people} × ${price} = ${cost}（元），${cost} ${enoughMoney ? '≤' : '>'} ${budget}，钱${enoughMoney ? '够' : '不够'}。`, { type: '估算题' });
}
function vWordSpeech(diff) {
  const speed = rnd(180, 240);
  const capacity = speed * 15;
  const gapAbs = diff === 1 ? pick([150, 200, 250]) : diff === 2 ? pick([60, 90, 120]) : pick([30, 45, 60]);
  const words = capacity + pick([-1, 1]) * gapAbs;
  const enough = words <= capacity;
  const correct = enough ? '够' : '不够';
  return mc('word', `笑笑演讲时的平均语速为每分钟 ${speed} 字。在“元旦演讲比赛”中，她准备了 ${words} 字稿子，15 分钟够吗？`, correct,
    ['够', '不够', '刚好讲完', '无法确定'].filter((x) => x !== correct),
    `15 分钟能讲 ${speed} × 15 = ${capacity}（字）。稿子有 ${words} 字，${capacity} ${enough ? '≥' : '<'} ${words}，所以${enough ? '够' : '不够'}。`, { type: '估算题' });
}
function vWordRope() {
  const per = rnd(28, 40), count = rnd(260, 420);
  const totalCm = per * count;
  let preparedM = pick([80, 90, 100, 110, 120, 130]);
  if (preparedM * 100 === totalCm) preparedM += 10;
  const enough = preparedM * 100 >= totalCm;
  const totalM = totalCm / 100;
  return mc('word', `编织一个中国结大约需要 ${per} 厘米的红绳，要做 ${count} 个这样的中国结。估一估，准备 ${preparedM} 米的红绳够吗？`, enough ? '够' : '不够',
    ['够', '不够', '刚好用完', '无法确定'].filter((x) => x !== (enough ? '够' : '不够')),
    `一共需要 ${per} × ${count} = ${totalCm}（厘米）= ${fmtMaybe(totalM)}（米）；准备了 ${preparedM} 米 = ${preparedM * 100} 厘米。${preparedM * 100} ${enough ? '≥' : '<'} ${totalCm}，所以${enough ? '够' : '不够'}。`, { type: '估算题' });
}
function vWordDistributive() {
  const a = rnd(3, 8), b = rnd(5, 12), p = rnd(12, 25);
  const total = (a + b) * p;
  const correct = '同意，因为两种物品单价相同，可以先算总件数，再乘单价';
  return mc('word', `在校园跳蚤市场上，奇思卖出 ${a} 套漫画书，每套 ${p} 元；还卖出 ${b} 个玩具模型，每个 ${p} 元。他快速算出（${a}+${b}）×${p}=${a + b}×${p}=${total}（元）。你同意他的算法吗？为什么？`, correct,
    ['不同意，因为“套”和“个”不能相加', '不同意，应该用套数 × 单价 + 个数 才对', '不同意，应该用套数 × 个数 × 单价'],
    `同意。${a} 套漫画书的总价是 ${a} × ${p} 元，${b} 个玩具模型的总价是 ${b} × ${p} 元，合起来是 ${a} × ${p} + ${b} × ${p} = (${a} + ${b}) × ${p} = ${total}（元）。这是乘法分配律。`, { type: '说理题' });
}
function vWordMeetingTime() {
  const v1 = rnd(35, 55), v2 = rnd(56, 75), t = rnd(1, 4);
  const dist = (v1 + v2) * t;
  return fill('word', `公园（王阿姨所在地）距天桥（张叔叔所在地）${dist} 千米。两人约定同时开车出发，王阿姨每小时行 ${v1} 千米，张叔叔每小时行 ${v2} 千米。出发后（ ）小时相遇。`, t,
    `两人相向而行，速度和是 ${v1} + ${v2} = ${v1 + v2}（千米/时）；相遇时间 = 路程 ÷ 速度和 = ${dist} ÷ ${v1 + v2} = ${t}（小时）。`, { type: '行程题', answerText: `${t} 小时` });
}
function vWordMeetingPlace() {
  const v1 = rnd(35, 55), v2 = rnd(56, 75);
  const dist = (v1 + v2) * rnd(1, 3);
  return mc('word', `公园（王阿姨所在地）距天桥（张叔叔所在地）${dist} 千米。两人同时开车出发，王阿姨每小时行 ${v1} 千米，张叔叔每小时行 ${v2} 千米。相遇地点会（ ）。`, '离公园更近',
    ['离天桥更近', '正好在两地中间', '无法确定'],
    `王阿姨的速度慢，相同时间内走的路程少；谁走的路程少，相遇地点就离谁的出发地更近，所以相遇地点离公园更近。`, { type: '行程题' });
}
function makeRouteSegments(requireFirstBigger) {
  let s1, s2, s3, s4, guard = 0;
  do {
    s1 = rnd(240, 340); s2 = rnd(360, 470); s3 = rnd(250, 350); s4 = rnd(220, 320);
    guard++;
  } while (requireFirstBigger && (s1 + s2) <= (s3 + s4) && guard < 100);
  if (requireFirstBigger && (s1 + s2) <= (s3 + s4)) s2 += 200;
  return [s1, s2, s3, s4];
}
const ROUTE_CITIES = ['北京', '秦皇岛', '沈阳', '长春', '哈尔滨'];
function vWordRouteTotal() {
  const segs = makeRouteSegments(false);
  const total = segs.reduce((a, b) => a + b, 0);
  const chart = routeLineSVG(ROUTE_CITIES, segs);
  return fill('word', `寒假期间，阳阳一家从北京自驾去哈尔滨旅游。观察下面的路线图，从北京到哈尔滨一共要行驶多少千米？`, total,
    `把四段路程加起来：${segs.join(' + ')} = ${total}（千米）。`, { type: '行程题', visual: chart, answerText: `${total} 千米` });
}
function vWordRouteDiff() {
  const segs = makeRouteSegments(true);
  const [s1, s2, s3, s4] = segs;
  const first = s1 + s2, second = s3 + s4;
  const ans = first - second;
  const chart = routeLineSVG(ROUTE_CITIES, segs);
  return fill('word', `观察下面的路线图。从北京到沈阳的路程，比从长春到哈尔滨的路程多多少千米？`, ans,
    `从北京到沈阳：${s1} + ${s2} = ${first}（千米）；从长春到哈尔滨：${s3} + ${s4} = ${second}（千米）；相差 ${first} - ${second} = ${ans}（千米）。`, { type: '行程题', visual: chart, answerText: `${ans} 千米` });
}
function vWordSelfDrive() {
  const v = pick([78, 80, 82, 85, 88, 90]);
  const can = Math.random() < 0.5;
  const dist = can ? v * rnd(8, 10) + rnd(0, Math.floor(v * 0.4)) : v * rnd(12, 14) + rnd(0, Math.floor(v * 0.5));
  const maxDrive = 11;
  const maxDist = v * maxDrive;
  const canArrive = dist <= maxDist;
  const correct = canArrive ? '能' : '不能';
  return mc('word', `寒假期间，阳阳一家上午 9 时距民宿约 ${dist} 千米，爸爸开车的速度是 ${v} 千米/时。他们预约了当天晚上 9 时入住，中途在服务区休息 60 分钟。估一估，他们能在预约之前到达民宿吗？`, correct,
    ['能', '不能', '无法确定', '刚好到达'].filter((x) => x !== correct),
    `从上午 9 时到晚上 9 时共 12 小时，休息 60 分钟，最多开 11 小时。${v} × 11 = ${maxDist}（千米）。${dist} ${canArrive ? '≤' : '>'} ${maxDist}，所以${canArrive ? '能' : '不能'}在预约前到达。`, { type: '估算题' });
}
function vWordNumberOrder() {
  const vals = [];
  let guard = 0;
  while (vals.length < 4 && guard++ < 200) {
    const v = rnd(65, 110) * 10;
    if (!vals.includes(v)) vals.push(v);
  }
  const asc = [...vals].sort((a, b) => a - b);
  const fmt = (arr) => arr.map((x) => `${x}万`).join(' < ');
  const correct = fmt(asc);
  const wrongs = [fmt([...asc].reverse()), fmt([asc[0], asc[2], asc[1], asc[3]]), fmt([asc[1], asc[0], asc[3], asc[2]])];
  return mc('word', '在数线上表示下面各数，并按从小到大的顺序排列。下面排列正确的是（ ）。', correct, wrongs,
    '先比较“万”前面的数：位数多的数更大；位数相同时，从最高位开始比较。所以从小到大是：' + correct + '。', { type: '操作题' });
}
function vWordApproxRange() {
  const target = rnd(4, 20);
  const wantMax = Math.random() < 0.5;
  const ans = wantMax ? target * 10000 + 4999 : target * 10000 - 5000;
  return fill('word', `一则报道中的数据是“约 ${target} 万”，这个数是通过四舍五入到万位得到的。实际数据${wantMax ? '最大' : '最小'}可能是（ ）。`, ans,
    wantMax
      ? `“四舍”时千位最大是 4，后面各位都取 9，所以最大是 ${target * 10000} + 4999 = ${ans}。`
      : `“五入”时千位最小是 5，后面各位都取 0，所以最小是 ${target * 10000} - 5000 = ${ans}。`, { type: '操作题' });
}

function vWordThreeFactor(diff) {
  const a = diff === 1 ? rnd(10, 18) : rnd(12, 24);
  const b = rnd(4, 8);
  const c = diff === 1 ? rnd(8, 16) : diff === 2 ? rnd(12, 24) : rnd(18, 36);
  const ans = a * b * c;
  const item = pick([{ n: '铅笔', u: '支', box: '盒', carton: '箱' }, { n: '鸡蛋', u: '个', box: '盒', carton: '箱' }]);
  return fill('word', `每盒${item.n}有 ${a} ${item.u}，每${item.carton}有 ${b} ${item.box}，学校买了 ${c} ${item.carton}，一共有多少${item.u}${item.n}？`, ans,
    `先算每${item.carton}有多少${item.u}：${a} × ${b} = ${a * b}（${item.u}）；再算 ${c} ${item.carton}：${a * b} × ${c} = ${ans}（${item.u}）。`, { type: '解决问题', answerText: `${ans} ${item.u}` });
}
function vWordBoxesEnough() {
  const students = rnd(35, 58), perBox = rnd(10, 16), boxes = rnd(3, 6);
  const total = perBox * boxes;
  const enough = total >= students;
  return mc('word', `班级有 ${students} 名同学，每人一瓶矿泉水。每箱有 ${perBox} 瓶，买 ${boxes} 箱够吗？`, enough ? '够' : '不够',
    ['够', '不够', '刚好用完', '无法确定'].filter((x) => x !== (enough ? '够' : '不够')),
    `${boxes} 箱一共有 ${perBox} × ${boxes} = ${total}（瓶）。${total} ${enough ? '≥' : '<'} ${students}，所以${enough ? '够' : '不够'}。`, { type: '估算题' });
}
function vWordTwoCars(diff) {
  const v1 = rnd(65, 92), v2 = rnd(42, 60), t = diff === 1 ? rnd(2, 3) : rnd(2, 5);
  const sameDir = Math.random() < 0.5;
  if (sameDir) {
    const ans = (v1 - v2) * t;
    return fill('word', `甲车每小时行 ${v1} 千米，乙车每小时行 ${v2} 千米。两车同时从同一地点同向出发，${t} 小时后两车相距多少千米？`, ans,
      `同向而行，每小时两车相差 ${v1} − ${v2} = ${v1 - v2}（千米）；${t} 小时相差 ${v1 - v2} × ${t} = ${ans}（千米）。`, { type: '行程题', answerText: `${ans} 千米` });
  }
  const ans = (v1 + v2) * t;
  return fill('word', `甲车每小时行 ${v1} 千米，乙车每小时行 ${v2} 千米。两车同时从同一地点相背而行，${t} 小时后两车相距多少千米？`, ans,
    `相背而行，每小时两车一共行 ${v1} + ${v2} = ${v1 + v2}（千米）；${t} 小时一共行 ${v1 + v2} × ${t} = ${ans}（千米）。`, { type: '行程题', answerText: `${ans} 千米` });
}
function vWordExplainSteps() {
  const cases = [
    {
      prompt: '小明计算 25 × 32 × 125 时，写成 25 × (4 × 8) × 125 = (25 × 4) × (8 × 125) = 100 × 1000 = 100000。他的做法对吗？为什么？',
      correct: '对，因为他把 32 拆成 4 × 8，再用乘法结合律和交换律凑成整百、整千',
      wrongs: ['不对，因为 32 不能拆成 4 × 8', '不对，因为 25 × 32 × 125 应该按从左往右的顺序算，不能交换位置', '不对，因为 100 × 1000 应该等于 10000'],
      why: '对。32 = 4 × 8，所以原式 = 25 × (4 × 8) × 125 = (25 × 4) × (8 × 125) = 100 × 1000 = 100000。他运用了乘法结合律和交换律，使计算更简便。',
    },
    {
      prompt: '小明计算 25 × 44 时，写成 25 × (4 × 11) = (25 × 4) × 11 = 100 × 11 = 1100。他的做法对吗？为什么？',
      correct: '对，因为他把 44 拆成 4 × 11，再用乘法结合律：25 × 4 = 100',
      wrongs: ['不对，因为 44 不能拆成 4 × 11', '不对，因为 25 × 44 只能列竖式，不能拆数', '不对，因为 25 × 4 = 100，再乘 11 应该等于 1011'],
      why: '对。44 = 4 × 11，所以 25 × 44 = 25 × (4 × 11) = (25 × 4) × 11 = 100 × 11 = 1100。把 4 和 25 结合成 100，计算更简便。',
    },
    {
      prompt: '小明计算 125 × 88 时，写成 125 × (8 × 11) = (125 × 8) × 11 = 1000 × 11 = 11000。他的做法对吗？为什么？',
      correct: '对，因为他把 88 拆成 8 × 11，再用乘法结合律：125 × 8 = 1000',
      wrongs: ['不对，因为 88 不能拆成 8 × 11', '不对，因为 125 × 88 应该按从左往右算', '不对，因为 1000 × 11 应该等于 1100'],
      why: '对。88 = 8 × 11，所以 125 × 88 = 125 × (8 × 11) = (125 × 8) × 11 = 1000 × 11 = 11000。把 8 和 125 结合成 1000，计算更简便。',
    },
  ];
  const c = pick(cases);
  return mc('word', c.prompt, c.correct, c.wrongs, c.why, { type: '说理题' });
}

/* =========================================================
   EXAM-DERIVED VARIANTS (2025–2026 / 2026–2027 北京期末卷)
   ========================================================= */
function countReadZeros(n) {
  const groups = [];
  let x = n;
  while (x > 0) { groups.unshift(x % 10000); x = Math.floor(x / 10000); }
  let zeros = 0, prevNonZero = false, pendingZeroGroup = false;
  for (const g of groups) {
    if (g === 0) { if (prevNonZero) pendingZeroGroup = true; continue; }
    if (prevNonZero) {
      if (pendingZeroGroup) { zeros += 1; pendingZeroGroup = false; }
      else if (g < 1000) zeros += 1;
    }
    const digits = [Math.floor(g / 1000), Math.floor(g / 100) % 10, Math.floor(g / 10) % 10, g % 10];
    let seen = false, zeroRun = false;
    for (const d of digits) {
      if (d === 0) { if (seen) zeroRun = true; }
      else { if (seen && zeroRun) { zeros += 1; zeroRun = false; } seen = true; }
    }
    prevNonZero = true;
  }
  return zeros;
}
function vU1ReadZero() {
  const target = Math.random() < 0.5 ? 0 : 1;
  const targetText = target === 0 ? '一个“零”也不读' : '只读出一个“零”';
  let good = null;
  const bad = [];
  for (let attempt = 0; attempt < 6000 && (!good || bad.length < 3); attempt++) {
    const n = rnd(1000000, 999999999);
    if (n === good || bad.includes(n)) continue;
    const z = countReadZeros(n);
    if (z === target) { if (!good) good = n; }
    else if (bad.length < 3) bad.push(n);
  }
  if (!good) good = target === 0 ? 305000 : 305008;
  while (bad.length < 3) bad.push(rnd(1000000, 999999999));
  return mc('u1', `下面各数中，${targetText}的数是（ ）。`, String(good), bad.map(String),
    `把每个数从右往左每四位分级后再读：${good} ${targetText}，其余各数读出的零不是这个数量。`);
}
function vU1Beads(diff) {
  const n = diff === 2 ? rnd(10, 22) : rnd(10, 34);
  const wantMin = Math.random() < 0.5;
  const digits = Array(9).fill(0);
  let remain = n;
  if (wantMin) {
    digits[0] = 1; remain -= 1;
    for (let i = 8; i >= 0 && remain > 0; i--) {
      const add = Math.min(9 - digits[i], remain);
      digits[i] += add; remain -= add;
    }
  } else {
    for (let i = 0; i < 9 && remain > 0; i++) {
      const add = Math.min(9 - digits[i], remain);
      digits[i] += add; remain -= add;
    }
  }
  const ans = Number(digits.join(''));
  const why = wantMin
    ? `要最小，最高位（亿位）先放 1 颗，剩下的珠子尽量放在低位：个位、十位……每位最多放 9 颗，得到 ${ans}。`
    : `要最大，把珠子尽量放在高位，从亿位开始每位最多放 9 颗，得到 ${ans}。`;
  return fill('u1', `用 ${n} 颗珠子在计数器上表示一个${wantMin ? '最小' : '最大'}的九位数，这个数是（ ）。`, ans, why);
}
function vU2Overlap() {
  const x = rnd(20, 70);
  return fill('u2', `两个长方形叠放，∠1 和 ∠2 组成一个直角，∠2 和 ∠3 也组成一个直角。如果 ∠1 = ${x}°，那么 ∠3 =（ ）°。`, x,
    `因为 ∠1 + ∠2 = 90°，∠2 + ∠3 = 90°，所以 ∠1 = ∠3（同角的余角相等），∠3 = ${x}°。`, { answerText: `${x}°` });
}
function vU3Pattern(diff) {
  const mode = pick(['six', '37037', '12345679']);
  if (mode === 'six') {
    const n = diff === 1 ? 4 : diff === 2 ? 5 : 6;
    const ans = '4'.repeat(n) + '2'.repeat(n);
    const prompt = `观察规律，直接写出得数：<br>6 × 7 = 42<br>66 × 67 = 4422<br>666 × 667 = 444222<br>照这样，${'6'.repeat(n)} × ${'6'.repeat(n - 1)}7 =（ ）。`;
    const wrongs = ['4'.repeat(n - 1) + '2'.repeat(n), '4'.repeat(n) + '2'.repeat(n - 1), '4'.repeat(n + 1) + '2'.repeat(n)];
    return mc('u3', prompt, ans, wrongs, `第一个因数有 ${n} 个 6，积就有 ${n} 个 4 和 ${n} 个 2，4 在前、2 在后，所以是 ${ans}。`, { type: '找规律' });
  }
  if (mode === '37037') {
    const k = diff === 1 ? pick([4, 5]) : diff === 2 ? pick([5, 6, 7]) : pick([7, 8, 9]);
    const ans = String(k).repeat(6);
    const wrongs = shuffle([1, 2, 3, 4, 5, 6, 7, 8, 9].filter((d) => d !== k)).slice(0, 3).map((d) => String(d).repeat(6));
    const prompt = `观察规律，直接写出得数：<br>37037 × 3 = 111111<br>37037 × 6 = 222222<br>37037 × 9 = 333333<br>照这样，37037 × ${3 * k} =（ ）。`;
    return mc('u3', prompt, ans, wrongs, `37037 × 3 = 111111，乘数是 3 的 ${k} 倍，积就是 ${k} 个 1 组成的六位数，即 ${ans}。`, { type: '找规律' });
  }
  const k = diff === 1 ? pick([4, 5]) : diff === 2 ? pick([5, 6, 7]) : pick([7, 8, 9]);
  const ans = String(k).repeat(9);
  const wrongs = shuffle([1, 2, 3, 4, 5, 6, 7, 8, 9].filter((d) => d !== k)).slice(0, 3).map((d) => String(d).repeat(9));
  const prompt = `观察规律，直接写出得数：<br>12345679 × 9 = 111111111<br>12345679 × 18 = 222222222<br>12345679 × 27 = 333333333<br>照这样，12345679 × ${9 * k} =（ ）。`;
  return mc('u3', prompt, ans, wrongs, `12345679 × 9 = 111111111，乘数是 9 的 ${k} 倍，积就是 ${k} 个 1 组成的九位数，即 ${ans}。`, { type: '找规律' });
}
function vU3VerticalMeaning(diff) {
  const a = diff === 1 ? rnd(112, 398) : rnd(112, 798);
  let b = rnd(12, 49);
  if (b % 10 === 0) b += 3;
  const t = Math.floor(b / 10);
  const part = a * t;
  return mc('u3', `计算 ${a} × ${b} 时，竖式中用 ${b} 十位上的 ${t} 去乘 ${a}，得到 ${part}。这里的 ${part} 实际表示（ ）。`, `${part} 个十`,
    [`${part} 个一`, `${part} 个百`, `${part * 10} 个十`],
    `十位上的 ${t} 表示 ${t} 个十，${a} × ${t} = ${part}，所以 ${part} 表示 ${part} 个十，也就是 ${part * 10}。`);
}
function vU4ModelChoice() {
  const qty = rnd(10, 26), price = rnd(8, 22), m1 = rnd(15, 30), m2 = rnd(8, 15);
  const correct = `图书馆购进 ${qty} 本书，每本 ${price} 元，一共花了多少钱？`;
  const wrongs = [
    `城城带了 ${m1} 元，买了一个 ${m2} 元的文具盒，还剩多少钱？`,
    `东东买手套花了 ${m1} 元，买衣服花的钱是手套的 ${price} 倍，买衣服花了多少钱？`,
    `思思买圆规花了 ${m1} 元，买作业本花了 ${m2} 元，一共花了多少钱？`,
  ];
  return mc('u4', '下面问题中，可以借助“总价 = 单价 × 数量”这个数量关系解决的是（ ）。', correct, wrongs,
    `只有“每本 ${price} 元（单价）× ${qty} 本（数量）”求的是一共花的钱（总价）。其余问题分别用减法、倍数关系或加法解决。`);
}
function vWordInfoChoice() {
  const speed = pick([55, 60, 65, 70, 75, 80]);
  const hours = rnd(2, 4);
  const total = speed * hours + rnd(30, 110);
  const depart = pick(['早上 8:00', '上午 9:00', '下午 2:00']);
  const correct = `${total} 千米、${speed} 千米/时、${hours} 小时`;
  const wrongs = [
    `${total} 千米、${speed} 千米/时、${hours} 小时、出发时间`,
    `${speed} 千米/时、${hours} 小时`,
    `${total} 千米、${hours} 小时`,
  ];
  return mc('word', `甲、乙两地相距 ${total} 千米，张阿姨${depart}坐车从甲地出发去乙地，汽车每小时行驶 ${speed} 千米，已经行驶了 ${hours} 小时，距乙地还有多少千米？解决这个问题需要用到的信息是（ ）。`, correct, wrongs,
    `求“距乙地还有多少千米”，用总路程减去已经行驶的路程：${total} − ${speed} × ${hours} = ${total - speed * hours}（千米）。出发时间是用不到的信息。`, { type: '行程题' });
}

function vWordBestBuy() {
  const A = rnd(40, 55);
  let B = rnd(38, 50);
  const need = 20;
  const costA = 16 * A; // 20 boxes = 4 groups of "buy 4 get 1", so pay for 16 boxes
  let costB = need * B;
  if (costA === costB) { B += 2; costB = need * B; }
  const best = Math.min(costA, costB);
  const cheaper = costA < costB ? '甲店' : '乙店';
  return fill('word', `甲店每箱牛奶 ${A} 元，买 4 箱送 1 箱；乙店每箱牛奶 ${B} 元，没有赠送。要买 20 箱，去哪家店更便宜？在便宜的店买需要多少元？`, best,
    `甲店：20 箱里有 4 组“买 4 送 1”，只需付 16 箱的钱：16 × ${A} = ${costA}（元）；乙店：20 × ${B} = ${costB}（元）。${costA} ${costA < costB ? '<' : '>'} ${costB}，所以${cheaper}更便宜，需要 ${best} 元。`, { type: '估算题', answerText: `${best} 元` });
}

/* ---------- variant registry ---------- */
const VARIANTS = {
  u1: [
    { levels: [1, 2, 3], fn: vU1Compose },
    { levels: [1, 2, 3], fn: vU1Rewrite },
    { levels: [2, 3], fn: vU1Approx },
    { levels: [1, 2, 3], fn: vU1Compare },
    { levels: [1, 2, 3], fn: vU1PlaceChoice },
    { levels: [1, 2], fn: vU1UnitRelation },
    { levels: [3], fn: vU1RoundExtreme },
    { levels: [1, 2, 3], fn: vU1CardNumbers },
    { levels: [1, 2, 3], fn: vU1Convert },
    { levels: [1, 2, 3], fn: vU1ReadZero },
    { levels: [2, 3], fn: vU1Beads },
  ],
  u2: [
    { levels: [1, 2, 3], fn: vU2Class },
    { levels: [1, 2, 3], fn: vU2Calc },
    { levels: [1, 2], fn: vU2Units },
    { levels: [2, 3], fn: vU2Clock },
    { levels: [3], fn: vU2Triangle },
    { levels: [2, 3], fn: vU2Magnify },
    { levels: [1, 2, 3], fn: vU2Protractor },
    { levels: [2, 3], fn: vU2Statement },
    { levels: [2, 3], fn: vU2Overlap },
  ],
  u3: [
    { levels: [1, 2, 3], fn: vU3Mult },
    { levels: [2, 3], fn: vU3Zero },
    { levels: [1, 2, 3], fn: vU3Estimate },
    { levels: [2, 3], fn: vU3Change },
    { levels: [1, 2, 3], fn: vU3Word },
    { levels: [2, 3], fn: vU3Digits },
    { levels: [3], fn: vU3MaxFill },
    { levels: [2, 3], fn: vU3LargestProduct },
    { levels: [1, 2, 3], fn: vU3TextCalc },
    { levels: [2, 3], fn: vU3Pattern },
    { levels: [1, 2, 3], fn: vU3VerticalMeaning },
  ],
  u4: [
    { levels: [1, 2, 3], fn: vU4Add },
    { levels: [1, 2, 3], fn: vU4Price },
    { levels: [2, 3], fn: vU4PriceChange },
    { levels: [1, 2, 3], fn: vU4Speed },
    { levels: [2, 3], fn: vU4SpeedTime },
    { levels: [2, 3], fn: vU4Duration },
    { levels: [3], fn: vU4RoundTrip },
    { levels: [3], fn: vU4TwoStep },
    { levels: [1, 2, 3], fn: vU4UnitPrice },
    { levels: [1, 2, 3], fn: vU4Enough },
    { levels: [1, 2, 3], fn: vU4ModelChoice },
  ],
  u5: [
    { levels: [1, 2, 3], fn: vU5Parallel },
    { levels: [1, 2, 3], fn: vU5Quad },
    { levels: [1, 2, 3], fn: vU5PerimPara },
    { levels: [2, 3], fn: vU5PerimTrap },
    { levels: [1, 2, 3], fn: vU5Count },
    { levels: [2, 3], fn: vU5Distance },
    { levels: [1, 2, 3], fn: vU5Shortest },
    { levels: [2, 3], fn: vU5Statement },
  ],
  u6: [
    { levels: [1, 2, 3], fn: vU6SingleMax },
    { levels: [1, 2, 3], fn: vU6SingleDiff },
    { levels: [1, 2, 3], fn: vU6SingleTotal },
    { levels: [1, 2], fn: vU6Grid },
    { levels: [2, 3], fn: vU6DoubleCompare },
    { levels: [2, 3], fn: vU6DoubleSum },
    { levels: [2, 3], fn: vU6DoubleDiff },
    { levels: [3], fn: vU6DoubleTotal },
    { levels: [1, 2, 3], fn: vU6Treasure },
    { levels: [1, 2, 3], fn: vU6SingleMin },
    { levels: [2, 3], fn: vU6DoubleMoreCat },
  ],
  u7: [
    { levels: [1, 2, 3], fn: vU7BatchBooks },
    { levels: [1, 2, 3], fn: vU7ChartCost },
    { levels: [2, 3], fn: vU7AngleSumDiff },
    { levels: [2, 3], fn: vU7ParaPerimeterReverse },
    { levels: [1, 2, 3], fn: vU7TwoLegRoute },
    { levels: [2, 3], fn: vU7ChickenValue },
    { levels: [2, 3], fn: vU7TripSeats },
    { levels: [1, 2, 3], fn: vU7ClockRotation },
    { levels: [2, 3], fn: vU7AreaIncrease },
    { levels: [2, 3], fn: vU7TicketPlan },
  ],
  u8: [
    { levels: [1, 2, 3], fn: vU8Chicken },
    { levels: [2, 3], fn: vU8ChickenDiff },
    { levels: [1, 2, 3], fn: vU8Wheels },
    { levels: [1, 2, 3], fn: vU8Score },
  ],
};
Object.keys(VARIANTS).forEach((uid) => {
  VARIANTS[uid].forEach((v, i) => { v.id = `${uid}-${i}`; });
});

function generateQuestion(unitId, diff, ctx) {
  if (!ctx) ctx = { used: new Map() };
  const all = VARIANTS[unitId];
  let pool = all.filter((v) => v.levels.includes(diff));
  if (!pool.length) pool = all;
  let v;
  if (ctx.used) {
    const counts = pool.map((x) => ctx.used.get(x.id) || 0);
    const min = Math.min(...counts);
    const least = pool.filter((x) => (ctx.used.get(x.id) || 0) === min);
    v = pick(least);
    ctx.used.set(v.id, (ctx.used.get(v.id) || 0) + 1);
  } else {
    v = pick(pool);
  }
  return v.fn(diff, ctx);
}

/* ---------- new section registries & builders ---------- */
const CALC_TUO = [
  { levels: [1, 2, 3], fn: vCalcBracket },
  { levels: [1, 2, 3], fn: vCalcAddGroup },
  { levels: [1, 2, 3], fn: vCalcDistribute },
  { levels: [1, 2, 3], fn: vCalcAssociate },
  { levels: [1, 2, 3], fn: vCalcAssociate25 },
  { levels: [1, 2, 3], fn: vCalcDecompose },
  { levels: [1, 2, 3], fn: vCalcSubtract },
  { levels: [2, 3], fn: vCalcSeries },
  { levels: [1, 2, 3], fn: vCalcTwoBrackets },
  { levels: [2, 3], fn: vCalcMixedMulDiv },
  { levels: [1, 2, 3], fn: vCalcTwoProducts },
  { levels: [1, 2, 3], fn: vCalcBracketDist },
];
const CALC_SHU = [
  { levels: [1, 2, 3], fn: vCalcVertOne },
  { levels: [1, 2, 3], fn: vCalcVertTwo },
  { levels: [2, 3], fn: vCalcVertThree },
  { levels: [2, 3], fn: vCalcVertZero },
  { levels: [2, 3], fn: vCalcVertReverse },
  { levels: [1, 2, 3], fn: vCalcVertWord },
];
[...CALC_TUO, ...CALC_SHU].forEach((v, i) => { v.id = `calc-${i}`; });

const WORD_VARIANTS = {
  mul: [
    { levels: [1, 2, 3], fn: vWordTeam },
    { levels: [1, 2, 3], fn: vWordDouble },
    { levels: [1, 2, 3], fn: vWordThreeFactor },
  ],
  enough: [
    { levels: [1, 2, 3], fn: vWordSeatsBudget },
    { levels: [1, 2, 3], fn: vWordSpeech },
    { levels: [1, 2, 3], fn: vWordRope },
    { levels: [1, 2, 3], fn: vWordBoxesEnough },
    { levels: [2, 3], fn: vWordBestBuy },
  ],
  travel: [
    { levels: [2, 3], fn: vWordMeetingTime },
    { levels: [1, 2, 3], fn: vWordMeetingPlace },
    { levels: [1, 2, 3], fn: vWordRouteTotal },
    { levels: [2, 3], fn: vWordRouteDiff },
    { levels: [2, 3], fn: vWordSelfDrive },
    { levels: [2, 3], fn: vWordTwoCars },
    { levels: [2, 3], fn: vWordInfoChoice },
  ],
  reason: [
    { levels: [1, 2, 3], fn: vWordDistributive },
    { levels: [1, 2, 3], fn: vWordNumberOrder },
    { levels: [1, 2, 3], fn: vWordApproxRange },
    { levels: [1, 2, 3], fn: vWordExplainSteps },
  ],
};
Object.keys(WORD_VARIANTS).forEach((topic) => {
  WORD_VARIANTS[topic].forEach((v, i) => { v.id = `word-${topic}-${i}`; });
});

function pickVariantFrom(list, diff, ctx) {
  let pool = list.filter((v) => v.levels.includes(diff));
  if (!pool.length) pool = list;
  const counts = pool.map((v) => ctx.used.get(v.id) || 0);
  const min = Math.min(...counts);
  const least = pool.filter((v) => (ctx.used.get(v.id) || 0) === min);
  const v = pick(least);
  ctx.used.set(v.id, (ctx.used.get(v.id) || 0) + 1);
  return v;
}
function makeCalcQuestions(settings) {
  const count = settings.count, diff = settings.diff;
  let modes = [];
  if (settings.mode === 'mix') {
    for (let i = 0; i < count; i++) modes.push(i % 2 === 0 ? 'tuo' : 'shu');
    modes = shuffle(modes);
  } else {
    modes = Array(count).fill(settings.mode);
  }
  const ctx = { used: new Map() };
  const seen = new Set();
  const questions = [];
  for (const mode of modes) {
    let q = null;
    for (let attempt = 0; attempt < 70; attempt++) {
      const list = mode === 'tuo' ? CALC_TUO : CALC_SHU;
      const v = pickVariantFrom(list, diff, ctx);
      const cand = v.fn(diff, ctx);
      q = cand;
      const key = questionKey(cand);
      if (!seen.has(key)) { seen.add(key); break; }
    }
    questions.push(q);
  }
  return questions;
}
function makeWordQuestions(settings) {
  const topics = [...settings.topics];
  if (!topics.length) return [];
  const count = settings.count, diff = settings.diff;
  const bag = [];
  while (bag.length < count) bag.push(...shuffle(topics));
  const picked = bag.slice(0, count);
  const ctx = { used: new Map() };
  const seen = new Set();
  const questions = [];
  for (const topic of picked) {
    let q = null;
    for (let attempt = 0; attempt < 70; attempt++) {
      const v = pickVariantFrom(WORD_VARIANTS[topic], diff, ctx);
      const cand = v.fn(diff, ctx);
      q = cand;
      const key = questionKey(cand);
      if (!seen.has(key)) { seen.add(key); break; }
    }
    questions.push(q);
  }
  return questions;
}

/* =========================================================
   UI: scope map, settings, test, grading, wrongbook
   ========================================================= */

function hydrateMascots() {
  $$('[data-mascot]').forEach((el) => { el.innerHTML = MASCOT_SVG; });
}

/* ---------- view switching ---------- */
function switchView(view, scroll = true) {
  state.view = view;
  $$('.view').forEach((v) => v.classList.toggle('hidden', v.id !== `view-${view}`));
  $$('.nav-btn').forEach((b) => {
    const active = b.dataset.view === view || (['calc', 'word'].includes(view) && b.dataset.view === 'scope');
    b.classList.toggle('active', active);
  });
  if (view === 'wrong') renderWrongbook();
  if (view === 'history') renderHistory();
  if (scroll) window.scrollTo({ top: 0, behavior: 'smooth' });
}

/* ---------- scope map ---------- */
function renderUnits() {
  const grid = $('#unitGrid');
  const unitCards = UNITS.map((u, i) => `
    <button class="unit-card ${u.special ? 'special' : ''}" type="button" data-unit="${u.id}"
      style="--accent:${u.color};--soft:${u.soft};--i:${i}" aria-label="${escapeAttr(u.label + ' ' + u.name + '，查看重点')}">
      <span class="unit-num">${u.num}</span>
      <span class="unit-mark" aria-hidden="true">${u.mark}</span>
      <span class="unit-domain">${u.domain}</span>
      <span class="unit-name">${u.name}</span>
      <span class="unit-chips">${u.chips.map((c) => `<span class="chip">${c}</span>`).join('')}</span>
      <span class="unit-more"><span>查看重点</span><span class="arrow" aria-hidden="true">→</span></span>
    </button>
  `).join('');
  const moduleCards = SPECIAL_MODULES.map((m, i) => `
    <button class="unit-card special span-2" type="button" data-module="${m.id}"
      style="--accent:${m.color};--soft:${m.soft};--i:${UNITS.length + i}" aria-label="${escapeAttr(m.name + '，查看专项说明')}">
      <span class="unit-num">${m.num}</span>
      <span class="unit-mark" aria-hidden="true">${m.mark}</span>
      <span class="unit-domain">${m.domain}</span>
      <span class="unit-name">${m.name}</span>
      <span class="unit-chips">${m.chips.map((c) => `<span class="chip">${c}</span>`).join('')}</span>
      <span class="unit-more"><span>查看专项</span><span class="arrow" aria-hidden="true">→</span></span>
    </button>
  `).join('');
  grid.innerHTML = unitCards + moduleCards;
}

function openModal(html) {
  const overlay = $('#modalOverlay');
  $('#modalContent').innerHTML = html;
  overlay.classList.add('open');
  overlay.setAttribute('aria-hidden', 'false');
  document.body.classList.add('modal-open');
  setTimeout(() => { const close = $('#modalClose'); if (close) close.focus(); }, 40);
}
function closeModal() {
  const overlay = $('#modalOverlay');
  overlay.classList.remove('open');
  overlay.setAttribute('aria-hidden', 'true');
  document.body.classList.remove('modal-open');
  state.confirmCallback = null;
}
function openUnitModal(unitId) {
  const u = UNIT_BY_ID[unitId];
  const d = UNIT_DETAILS[unitId];
  if (!u || !d) return;
  const html = `
    <div class="modal-unit-head" style="--accent:${u.color};--soft:${u.soft}">
      <div class="modal-unit-num">${u.num}</div>
      <div>
        <span class="domain-pill">${u.domain}</span>
        <h2>${u.label} · ${u.name}</h2>
        <p>${d.intro}</p>
      </div>
    </div>
    ${d.note ? `<div class="note-box"><b>新教材提示：</b>${d.note}</div>` : ''}
    <div class="modal-grid" style="--accent:${u.color};--soft:${u.soft}">
      <div class="modal-block">
        <h3>学什么</h3>
        <ul>${d.learn.map((x) => `<li>${x}</li>`).join('')}</ul>
      </div>
      <div class="modal-block">
        <h3>必须会</h3>
        <ul class="check-list">${d.must.map((x) => `<li>${x}</li>`).join('')}</ul>
      </div>
    </div>
    <div class="mistake-box" style="--accent:${u.color}">
      <h3>易错提醒</h3>
      <ul>${d.mistakes.map((x) => `<li>${x}</li>`).join('')}</ul>
    </div>
    <div class="example-box" style="--accent:${u.color}">
      <div class="example-eyebrow">经典例题 · 先想一想再看答案</div>
      <p class="example-q">${d.example.q}</p>
      <details class="example-details">
        <summary>看答案和解析</summary>
        <p><b>答案：</b>${d.example.a}</p>
        <p>${d.example.why}</p>
      </details>
    </div>
    <div class="modal-actions">
      <button class="btn btn-primary" type="button" data-action="practice-unit" data-unit="${u.id}">只练这个单元 →</button>
      <button class="btn btn-ghost" type="button" data-action="close-modal">先看看别的</button>
    </div>
  `;
  openModal(html);
}
function openModuleModal(moduleId) {
  const m = MODULE_BY_ID[moduleId];
  if (!m) return;
  const html = `
    <div class="modal-unit-head" style="--accent:${m.color};--soft:${m.soft}">
      <div class="modal-unit-num">${m.mark}</div>
      <div>
        <span class="domain-pill">${m.domain}</span>
        <h2>${m.name}</h2>
        <p>${m.intro}</p>
      </div>
    </div>
    <div class="modal-grid" style="--accent:${m.color};--soft:${m.soft}">
      <div class="modal-block">
        <h3>学什么</h3>
        <ul>${m.learn.map((x) => `<li>${x}</li>`).join('')}</ul>
      </div>
      <div class="modal-block">
        <h3>必须会</h3>
        <ul class="check-list">${m.must.map((x) => `<li>${x}</li>`).join('')}</ul>
      </div>
    </div>
    <div class="mistake-box" style="--accent:${m.color}">
      <h3>易错提醒</h3>
      <ul>${m.mistakes.map((x) => `<li>${x}</li>`).join('')}</ul>
    </div>
    <div class="example-box" style="--accent:${m.color}">
      <div class="example-eyebrow">经典例题 · 先想一想再看答案</div>
      <p class="example-q">${m.example.q}</p>
      <details class="example-details">
        <summary>看答案和解析</summary>
        <p><b>答案：</b>${m.example.a}</p>
        <p>${m.example.why}</p>
      </details>
    </div>
    <div class="modal-actions">
      <button class="btn btn-primary" type="button" data-action="open-drill" data-drill="${m.id}">${m.button}</button>
      <button class="btn btn-ghost" type="button" data-action="close-modal">先看看别的</button>
    </div>
  `;
  openModal(html);
}

function openConfirm({ title, message, confirmText = '确定', onConfirm }) {
  state.confirmCallback = onConfirm;
  openModal(`
    <div class="confirm-box">
      <h2>${title}</h2>
      <p>${message}</p>
      <div class="modal-actions">
        <button class="btn btn-primary" type="button" data-action="confirm-yes">${confirmText}</button>
        <button class="btn btn-ghost" type="button" data-action="close-modal">取消</button>
      </div>
    </div>
  `);
}

/* ---------- settings ---------- */
function renderUnitChecks() {
  const box = $('#unitChecks');
  box.innerHTML = UNITS.map((u) => `
    <label class="unit-check" style="--accent:${u.color};--soft:${u.soft}">
      <input type="checkbox" value="${u.id}" ${state.selectedUnits.has(u.id) ? 'checked' : ''}>
      <span class="box" aria-hidden="true">✓</span>
      <span class="dot" aria-hidden="true"></span>
      <span class="uc-name">${u.label} · ${u.name}</span>
    </label>
  `).join('');
}
function syncSettingsUI() {
  $$('#unitChecks input').forEach((cb) => { cb.checked = state.selectedUnits.has(cb.value); });
  $$('#countSeg button').forEach((b) => b.classList.toggle('active', Number(b.dataset.count) === state.count));
  $$('#diffSeg button').forEach((b) => b.classList.toggle('active', Number(b.dataset.diff) === state.difficulty));
  $('#selectedCount').textContent = `${state.selectedUnits.size} / ${UNITS.length} 个单元`;
  const hints = {
    1: '基础：以概念、直接计算和一步问题为主，适合第一次练。',
    2: '进阶：混合计算、两步问题和读图题，推荐日常练习。',
    3: '挑战：综合题、估算、经过时间和较复杂的数量关系。',
  };
  $('#diffHint').textContent = hints[state.difficulty];
}
function setSelectedUnits(ids) {
  state.selectedUnits = new Set(ids.filter((id) => UNIT_BY_ID[id]));
  syncSettingsUI();
  savePrefs();
}

/* ---------- stats / wrongbook ---------- */
function renderStats() {
  $('#heroTotal').textContent = stats.total || 0;
  $('#heroBest').textContent = stats.tests ? `${stats.best} 分` : '—';
  $('#heroWrong').textContent = wrongbook.length;
  $('#wbTests').textContent = stats.tests || 0;
  $('#wbRate').textContent = stats.total ? `${Math.round((stats.correct / stats.total) * 100)}%` : '—';
  $('#wbCount').textContent = wrongbook.length;
  const badge = $('#navWrongCount');
  badge.textContent = wrongbook.length > 99 ? '99+' : String(wrongbook.length);
  badge.classList.toggle('zero', wrongbook.length === 0);
  const hb = $('#navHistoryCount');
  if (hb) {
    hb.textContent = paperHistory.length > 99 ? '99+' : String(paperHistory.length);
    hb.classList.toggle('zero', paperHistory.length === 0);
  }
}

function renderWrongbook() {
  renderStats();
  const wrap = $('#wrongbookContent');
  if (!wrap) return;
  if (!wrongbook.length) {
    wrap.innerHTML = `
      <div class="empty-state">
        <div class="empty-mascot" data-mascot></div>
        <h3>错题本还是空的</h3>
        <p>先去生成一套随机卷吧。做错的题目会自动收进来，下次做对还会自动消失。</p>
        <button class="btn btn-primary" type="button" data-action="start-random">去生成一套随机卷 →</button>
      </div>
    `;
    hydrateMascots();
    return;
  }
  const wrongUnits = [...new Set(wrongbook.map((e) => e.unitId))].filter((id) => UNIT_BY_ID[id]);
  wrap.innerHTML = `
    <div class="wb-top">
      <div class="wrong-hint">做对的题会自动从错题本里消失，说明你真正掌握了它。</div>
      <div class="result-actions">
        <button class="btn btn-primary btn-sm" type="button" data-action="practice-wrong">按错题范围再出一套</button>
        <button class="btn btn-ghost btn-sm" type="button" data-action="clear-wrong">清空错题本</button>
      </div>
    </div>
    <div class="wrong-list">
      ${wrongbook.map(wrongItemHTML).join('')}
    </div>
  `;
}
function wrongItemHTML(e) {
  const u = getTagMeta(e.unitId);
  return `
    <article class="wrong-item" style="--accent:${u.color};--soft:${u.soft}">
      <div class="q-head">
        <span class="q-tag">${u.label} · ${u.name}</span>
        <span class="q-type">${escapeHtml(e.type || '练习题')}</span>
        <span class="wrong-time">${fmtDate(e.timestamp)}</span>
      </div>
      <div class="q-prompt">${e.prompt}</div>
      ${e.visual ? `<div class="q-visual">${e.visual}</div>` : ''}
      <div class="wrong-answer-row">
        <div class="wrong-ans bad"><small>你的答案</small><b>${escapeHtml(e.userAnswerText)}</b></div>
        <div class="wrong-ans ok"><small>正确答案</small><b>${escapeHtml(e.answerText)}</b></div>
      </div>
      <div class="feedback bad">
        <span class="fb-icon">!</span>
        <div><strong>解析</strong><p>${e.explanation}</p></div>
      </div>
    </article>
  `;
}
function addWrong(q, ans) {
  const key = questionKey(q);
  const entry = {
    key,
    unitId: q.unitId,
    kind: q.kind,
    type: q.type,
    prompt: q.prompt,
    visual: q.visual || null,
    options: q.options || null,
    answerText: q.answerText,
    explanation: q.explanation,
    userAnswerText: answerDisplay(q, ans),
    timestamp: Date.now(),
  };
  const idx = wrongbook.findIndex((e) => e.key === key);
  if (idx >= 0) wrongbook.splice(idx, 1, entry);
  else wrongbook.unshift(entry);
  if (wrongbook.length > 60) wrongbook.length = 60;
}
function removeWrong(q) {
  const key = questionKey(q);
  wrongbook = wrongbook.filter((e) => e.key !== key);
}

/* ---------- test generation ---------- */
/* ---------- history / submitted paper archive ---------- */
function buildHistoryEntry(test) {
  const meta = test.meta || {
    kind: 'main', kindLabel: '随机出卷', title: '随机练习卷', detail: `${test.questions.length} 题`,
  };
  const questions = test.questions.map((q) => {
    const copy = {
      unitId: q.unitId,
      kind: q.kind,
      type: q.type,
      prompt: q.prompt,
      visual: q.visual || null,
      answerText: q.answerText,
      explanation: q.explanation,
      answer: q.answer,
    };
    if (q.kind === 'choice') copy.options = [...q.options];
    return copy;
  });
  const answers = test.questions.map((q, i) => {
    const a = test.answers[i];
    if (a === null || a === undefined || String(a).trim() === '') return null;
    return q.kind === 'choice' ? Number(a) : a;
  });
  return {
    id: `h_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
    createdAt: Date.now(),
    kind: meta.kind,
    kindLabel: test.retry ? `${meta.kindLabel} · 错题重练` : meta.kindLabel,
    title: test.retry ? `${meta.title}（错题重练）` : meta.title,
    detail: meta.detail,
    score: test.score,
    correct: test.correct,
    total: test.questions.length,
    elapsed: test.elapsed || 0,
    questions,
    answers,
  };
}
function addHistoryEntry(test) {
  const entry = buildHistoryEntry(test);
  paperHistory.unshift(entry);
  while (paperHistory.length > HISTORY_LIMIT) paperHistory.pop();
  saveHistory();
  renderStats();
  return entry;
}
function historyKindMeta(kind) {
  if (kind === 'calc') return TAG_META.calc;
  if (kind === 'word') return TAG_META.word;
  return { color: '#1FA79F', soft: '#D9F5F1' };
}
function historyItemHTML(e) {
  const hm = historyKindMeta(e.kind);
  const wrong = (e.total || 0) - (e.correct || 0);
  return `
    <article class="history-item" style="--accent:${hm.color};--soft:${hm.soft}">
      <div class="history-main">
        <div class="history-topline">
          <span class="history-kind">${escapeHtml(e.kindLabel || '练习')}</span>
          <span class="history-date">${fmtDate(e.createdAt)}</span>
        </div>
        <h3 class="history-title">${escapeHtml(e.title || '练习卷')}</h3>
        <p class="history-detail">${escapeHtml(e.detail || '')} · 用时 ${fmtTime(e.elapsed || 0)}${wrong ? ` · 错 ${wrong} 题` : ' · 全部正确'}</p>
      </div>
      <div class="history-score"><b>${e.score}</b><small>分 · 答对 ${e.correct}/${e.total}</small></div>
      <div class="history-actions">
        <button class="btn btn-teal btn-sm" type="button" data-action="view-history" data-id="${escapeAttr(e.id)}">查看试卷</button>
        <button class="btn btn-ghost btn-sm" type="button" data-action="delete-history" data-id="${escapeAttr(e.id)}">删除</button>
      </div>
    </article>
  `;
}
function renderHistory() {
  const wrap = $('#historyContent');
  if (!wrap) return;
  const count = paperHistory.length;
  const avgEl = $('#histAvg'), bestEl = $('#histBest'), countEl = $('#histCount');
  if (countEl) countEl.textContent = count;
  if (avgEl) avgEl.textContent = count ? `${Math.round(paperHistory.reduce((s, e) => s + (Number(e.score) || 0), 0) / count)} 分` : '—';
  if (bestEl) bestEl.textContent = count ? `${Math.max(...paperHistory.map((e) => Number(e.score) || 0))} 分` : '—';
  if (!count) {
    wrap.innerHTML = `
      <div class="empty-state">
        <div class="empty-mascot" data-mascot></div>
        <h3>还没有历史试卷</h3>
        <p>每次交卷后，成绩、用时和逐题作答都会自动保存在这里。先去做一套卷子吧。</p>
        <button class="btn btn-primary" type="button" data-action="start-random">去生成一套随机卷 →</button>
      </div>
    `;
    hydrateMascots();
    return;
  }
  wrap.innerHTML = `
    <div class="history-top">
      <div class="history-note">最多保留最近 ${HISTORY_LIMIT} 套试卷；点“查看试卷”可以回看整张卷子和解析。</div>
      <div class="result-actions">
        <button class="btn btn-ghost btn-sm" type="button" data-action="clear-history">清空历史试卷</button>
      </div>
    </div>
    <div class="history-list">${paperHistory.map(historyItemHTML).join('')}</div>
  `;
}
function openHistoryDetail(entry) {
  const test = { questions: entry.questions, answers: entry.answers || [], submitted: true };
  const qhtml = entry.questions.map((q, i) => questionHTML(q, i, test)).join('');
  openModal(`
    <div class="history-detail-modal">
      <div class="history-detail-head">
        <span class="domain-pill">${escapeHtml(entry.kindLabel || '练习')}</span>
        <h2>${escapeHtml(entry.title || '练习卷')}</h2>
        <p>${fmtDate(entry.createdAt)} · ${escapeHtml(entry.detail || '')} · 用时 ${fmtTime(entry.elapsed || 0)}</p>
        <div class="history-detail-score"><b>${entry.score}</b> 分 · 答对 ${entry.correct} / ${entry.total} 题</div>
      </div>
      <div class="questions">${qhtml}</div>
    </div>
  `);
}

function generateTest() {
  const selected = UNITS.map((u) => u.id).filter((id) => state.selectedUnits.has(id));
  if (!selected.length) {
    toast('至少选一个单元，才能出卷哦～');
    return;
  }
  const ctx = { used: new Map() };
  const n = state.count, diff = state.difficulty;
  const bag = [];
  while (bag.length < n) bag.push(...shuffle(selected));
  const picked = bag.slice(0, n);
  const seen = new Set();
  const questions = [];
  for (const uid of picked) {
    let q = null;
    for (let attempt = 0; attempt < 70; attempt++) {
      const cand = generateQuestion(uid, diff, ctx);
      q = cand;
      const key = questionKey(cand);
      if (!seen.has(key)) { seen.add(key); break; }
    }
    questions.push(q);
  }
  const diffName = { 1: '基础', 2: '进阶', 3: '挑战' }[diff];
  state.test = {
    questions,
    answers: questions.map(() => null),
    submitted: false,
    startedAt: Date.now(),
    elapsed: 0,
    retry: false,
    meta: {
      kind: 'main',
      kindLabel: '随机出卷',
      title: '随机练习卷',
      detail: `${n} 题 · ${diffName}难度 · ${selected.length} 个单元`,
    },
  };
  $('#resultPanel').classList.add('hidden');
  $('#resultPanel').innerHTML = '';
  renderTest();
  startTimer();
  setTimeout(() => {
    if (state.view === 'practice') {
      const paper = $('#paper');
      if (paper && !paper.classList.contains('hidden')) paper.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  }, 80);
}
function startTimer() {
  stopTimer();
  const t = state.test;
  if (!t) return;
  t.startedAt = Date.now();
  t.elapsed = 0;
  updateTimerDisplay();
  state.timerId = setInterval(() => {
    if (!state.test || state.test.submitted) return;
    state.test.elapsed = Math.floor((Date.now() - state.test.startedAt) / 1000);
    updateTimerDisplay();
  }, 1000);
}
function stopTimer() {
  if (state.timerId) { clearInterval(state.timerId); state.timerId = null; }
}
function updateTimerDisplay() {
  const el = $('#timerText');
  if (el && state.test) el.textContent = fmtTime(state.test.elapsed || 0);
}

/* ---------- render test ---------- */
function renderTest() {
  const t = state.test;
  const empty = $('#emptyState'), paper = $('#paper');
  if (!t) {
    empty.classList.remove('hidden');
    paper.classList.add('hidden');
    return;
  }
  empty.classList.add('hidden');
  paper.classList.remove('hidden');
  const diffName = { 1: '基础', 2: '进阶', 3: '挑战' }[state.difficulty];
  $('#paperMeta').textContent = `共 ${t.questions.length} 题 · 满分 100 分 · ${diffName}`;
  $('#retryPill').classList.toggle('hidden', !t.retry);
  $('#timerBox').classList.toggle('stopped', t.submitted);
  updateTimerDisplay();
  const qBox = $('#questions');
  qBox.innerHTML = t.questions.map((q, i) => questionHTML(q, i, t)).join('');
  const submitBar = $('#submitBar');
  submitBar.classList.toggle('hidden', t.submitted);
  updateProgress();
}
function questionHTML(q, i, t) {
  const u = getTagMeta(q.unitId);
  const ans = t.answers[i];
  const submitted = t.submitted;
  const hasAns = ans !== null && ans !== undefined && String(ans).trim() !== '';
  const picked = hasAns ? Number(ans) : -1;
  const correct = submitted && isCorrect(q, ans);
  let answerArea = '';
  let feedback = '';
  if (q.kind === 'choice') {
    const letters = ['A', 'B', 'C', 'D'];
    answerArea = `<div class="options" role="radiogroup" aria-label="第 ${i + 1} 题选项">${q.options.map((opt, oi) => {
      let cls = 'option-btn';
      if (!submitted && picked === oi) cls += ' selected';
      if (submitted) {
        if (oi === q.answer) cls += ' correct';
        else if (picked === oi) cls += ' wrong-pick';
      }
      const mark = submitted && oi === q.answer ? '<span class="opt-mark">✓ 正确</span>' : (submitted && picked === oi ? '<span class="opt-mark">✕ 你的选择</span>' : '');
      return `<button class="${cls}" type="button" data-option="${oi}" ${submitted ? 'disabled' : ''} aria-pressed="${picked === oi}"><span class="option-letter">${letters[oi]}</span><span class="opt-text">${escapeHtml(opt)}</span>${mark}</button>`;
    }).join('')}</div>`;
  } else {
    let cls = 'answer-input';
    if (submitted) cls += correct ? ' correct' : ' wrong';
    answerArea = `<div class="fill-row"><span class="fill-label">答案</span><input class="${cls}" type="text" inputmode="decimal" autocomplete="off" spellcheck="false" placeholder="填数字" value="${escapeAttr(ans ?? '')}" aria-label="第 ${i + 1} 题答案" ${submitted ? 'disabled' : ''}><span class="fill-label">${q.answerText && /[°厘千克元分米本个只人页天小时分钟]/.test(q.answerText) ? '' : ''}</span></div>`;
  }
  if (submitted) {
    if (correct) {
      feedback = `<div class="feedback ok"><span class="fb-icon">✓</span><div><strong>答对了！</strong><p>${q.explanation}</p></div></div>`;
    } else {
      const blank = ans === null || ans === undefined || String(ans).trim() === '';
      feedback = `<div class="feedback bad"><span class="fb-icon">✕</span><div><strong>${blank ? '这题空着啦' : '再想一想'}</strong><p>正确答案：<b>${escapeHtml(q.answerText)}</b></p><p>${q.explanation}</p></div></div>`;
    }
  }
  return `
    <article class="question-card ${submitted ? (correct ? 'is-correct' : 'is-wrong') : ''}" data-q="${i}">
      <div class="q-head">
        <span class="q-num">${i + 1}</span>
        <span class="q-tag" style="--tag-soft:${u.soft}">${u.label} · ${u.name}</span>
        <span class="q-type">${escapeHtml(q.type)}</span>
      </div>
      <div class="q-prompt">${q.prompt}</div>
      ${q.visual ? `<div class="q-visual">${q.visual}</div>` : ''}
      ${answerArea}
      ${feedback}
    </article>
  `;
}
function updateProgress() {
  const t = state.test;
  if (!t) return;
  const done = t.answers.filter((a) => a !== null && a !== undefined && String(a).trim() !== '').length;
  const total = t.questions.length;
  const pt = $('#progressText'), pf = $('#progressFill');
  if (pt) pt.textContent = `已作答 ${done} / ${total}`;
  if (pf) pf.style.width = `${total ? (done / total) * 100 : 0}%`;
}

/* ---------- submit / result ---------- */
function submitTest() {
  const t = state.test;
  if (!t || t.submitted) return;
  const unanswered = t.answers.filter((a) => a === null || a === undefined || String(a).trim() === '').length;
  if (unanswered > 0) {
    openConfirm({
      title: '还有题目没写完',
      message: `还有 ${unanswered} 道题没有作答。确定现在交卷吗？空着的题会按错误处理。`,
      confirmText: '确定交卷',
      onConfirm: doSubmit,
    });
    return;
  }
  doSubmit();
}
function doSubmit() {
  const t = state.test;
  if (!t || t.submitted) return;
  stopTimer();
  t.elapsed = Math.floor((Date.now() - t.startedAt) / 1000);
  t.submitted = true;
  let correctCount = 0;
  t.questions.forEach((q, i) => {
    const ok = isCorrect(q, t.answers[i]);
    if (ok) { correctCount++; removeWrong(q); }
    else addWrong(q, t.answers[i]);
  });
  t.correct = correctCount;
  t.score = Math.round((correctCount / t.questions.length) * 100);
  stats.tests = (stats.tests || 0) + 1;
  stats.correct = (stats.correct || 0) + correctCount;
  stats.total = (stats.total || 0) + t.questions.length;
  stats.best = Math.max(stats.best || 0, t.score);
  saveStats();
  saveWrongbook();
  addHistoryEntry(t);
  renderStats();
  const y = window.scrollY;
  renderTest();
  window.scrollTo(0, y);
  renderResult();
  if (t.score >= 85) launchConfetti();
  setTimeout(() => {
    const rp = $('#resultPanel');
    if (rp) rp.scrollIntoView({ behavior: 'smooth', block: 'center' });
  }, 80);
}
function resultCopy(score) {
  if (score === 100) return { title: '满分！你就是数学小达人！', sub: '全部答对，太厉害了！' };
  if (score >= 85) return { title: '太厉害了，闯关成功！', sub: '只差一点点就满分，看看错题再收个尾。' };
  if (score >= 70) return { title: '很不错，再细心一点就更好！', sub: '大部分都掌握了，把错题弄懂就是赚到。' };
  if (score >= 60) return { title: '基础不错，把错题弄懂就更棒！', sub: '先看解析，再重做错题，进步会很快。' };
  return { title: '别灰心，看看解析，再来一次！', sub: '错题已经收进错题本，弄懂它们就是新本领。' };
}
function renderResult() {
  const t = state.test;
  const panel = $('#resultPanel');
  if (!t || !t.submitted) {
    panel.innerHTML = '';
    panel.classList.add('hidden');
    return;
  }
  const wrongCount = t.questions.length - (t.correct || 0);
  const copy = resultCopy(t.score || 0);
  panel.innerHTML = `
    <div class="result-card">
      <div class="result-doodle" aria-hidden="true"></div>
      <div class="score-ring" style="--pct:${t.score || 0}" aria-label="得分 ${t.score} 分">
        <div><span class="score-num">${t.score}</span><small>分</small></div>
      </div>
      <div class="result-info">
        <span class="eyebrow">本次成绩 · ${t.retry ? '错题重练' : '随机练习'}</span>
        <h2>${copy.title}</h2>
        <p>${copy.sub}　答对 ${t.correct} / ${t.questions.length} 题 · 用时 ${fmtTime(t.elapsed || 0)}${wrongCount ? ` · 还有 ${wrongCount} 道错题` : ' · 全部掌握'}</p>
        <div class="result-actions">
          <button class="btn btn-primary btn-sm" type="button" data-action="new-test">再来一套</button>
          ${wrongCount ? `<button class="btn btn-sun btn-sm" type="button" data-action="retry-wrong">错题重做（${wrongCount} 题）</button>` : ''}
          <button class="btn btn-ghost btn-sm" type="button" data-action="go-wrong">看错题本</button>
          <button class="btn btn-ghost btn-sm" type="button" data-action="go-scope">回到范围地图</button>
        </div>
      </div>
    </div>
  `;
  panel.classList.remove('hidden');
}
function retryWrong() {
  const t = state.test;
  if (!t || !t.submitted) return;
  const wrongQs = t.questions.filter((q, i) => !isCorrect(q, t.answers[i]));
  if (!wrongQs.length) { toast('这次没有错题，太棒了！'); return; }
  state.test = {
    questions: wrongQs,
    answers: wrongQs.map(() => null),
    submitted: false,
    startedAt: Date.now(),
    elapsed: 0,
    retry: true,
    meta: t.meta,
  };
  $('#resultPanel').classList.add('hidden');
  $('#resultPanel').innerHTML = '';
  renderTest();
  startTimer();
  toast(`只练刚才做错的 ${wrongQs.length} 道题，加油！`);
  setTimeout(() => { const p = $('#paper'); if (p) p.scrollIntoView({ behavior: 'smooth', block: 'start' }); }, 60);
}

/* ---------- confetti / toast ---------- */
function launchConfetti() {
  const layer = $('#confetti');
  if (!layer) return;
  layer.innerHTML = '';
  const colors = ['#FF6B4A', '#1FA79F', '#FFC83D', '#6DBE72', '#66B9E8', '#A28FEA', '#FF8FB1'];
  for (let i = 0; i < 54; i++) {
    const s = document.createElement('span');
    s.className = 'confetti-piece' + (Math.random() < 0.35 ? ' round' : '');
    s.style.left = `${Math.random() * 100}vw`;
    s.style.background = pick(colors);
    s.style.animationDelay = `${Math.random() * 0.55}s`;
    s.style.animationDuration = `${2.3 + Math.random() * 1.3}s`;
    s.style.transform = `rotate(${rnd(0, 360)}deg)`;
    layer.appendChild(s);
  }
  setTimeout(() => { layer.innerHTML = ''; }, 4200);
}
let toastTimer = null;
function toast(message) {
  const el = $('#toast');
  if (!el) return;
  el.textContent = message;
  el.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => el.classList.remove('show'), 2400);
}

/* ---------- event wiring ---------- */
function bindEvents() {
  // top-level view navigation
  $$('[data-view]').forEach((el) => {
    el.addEventListener('click', () => switchView(el.dataset.view));
  });
  $('#heroScope').addEventListener('click', () => {
    const el = $('#scopeMap');
    if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
  });
  $('#heroStart').addEventListener('click', () => {
    switchView('practice');
    if (!state.test || state.test.submitted) generateTest();
    else setTimeout(() => { const p = $('#paper'); if (p) p.scrollIntoView({ behavior: 'smooth', block: 'start' }); }, 80);
  });
  $('#emptyGenerateBtn').addEventListener('click', generateTest);
  $('#btnGenerate').addEventListener('click', generateTest);
  $('#btnSubmit').addEventListener('click', submitTest);

  // unit cards + special module cards
  $('#unitGrid').addEventListener('click', (e) => {
    const moduleCard = e.target.closest('.unit-card[data-module]');
    if (moduleCard) { openModuleModal(moduleCard.dataset.module); return; }
    const card = e.target.closest('.unit-card[data-unit]');
    if (card) openUnitModal(card.dataset.unit);
  });

  // unit checkboxes
  $('#unitChecks').addEventListener('change', (e) => {
    const cb = e.target.closest('input[type="checkbox"]');
    if (!cb) return;
    if (cb.checked) state.selectedUnits.add(cb.value);
    else state.selectedUnits.delete(cb.value);
    syncSettingsUI();
    savePrefs();
  });

  // quick picks / select all / clear
  $$('.quick-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      const map = {
        number: ['u1', 'u3', 'u4'],
        shape: ['u2', 'u5'],
        data: ['u6'],
        review: ['u7', 'u8'],
      };
      setSelectedUnits(map[btn.dataset.quick] || []);
      toast(`已选择：${btn.textContent}`);
    });
  });

  // count / difficulty segmented controls
  $('#countSeg').addEventListener('click', (e) => {
    const btn = e.target.closest('button[data-count]');
    if (!btn) return;
    state.count = Number(btn.dataset.count);
    syncSettingsUI();
    savePrefs();
  });
  $('#diffSeg').addEventListener('click', (e) => {
    const btn = e.target.closest('button[data-diff]');
    if (!btn) return;
    state.difficulty = Number(btn.dataset.diff);
    syncSettingsUI();
    savePrefs();
  });

  // question interactions (delegation)
  $('#questions').addEventListener('click', (e) => {
    const t = state.test;
    if (!t || t.submitted) return;
    const btn = e.target.closest('.option-btn');
    if (!btn) return;
    const card = btn.closest('.question-card');
    const qi = Number(card.dataset.q);
    t.answers[qi] = Number(btn.dataset.option);
    $$('.option-btn', card).forEach((b) => {
      const on = Number(b.dataset.option) === t.answers[qi];
      b.classList.toggle('selected', on);
      b.setAttribute('aria-pressed', String(on));
    });
    updateProgress();
  });
  $('#questions').addEventListener('input', (e) => {
    const t = state.test;
    if (!t || t.submitted) return;
    const input = e.target.closest('.answer-input');
    if (!input) return;
    const card = input.closest('.question-card');
    const qi = Number(card.dataset.q);
    t.answers[qi] = input.value;
    updateProgress();
  });

  // modal close
  $('#modalClose').addEventListener('click', closeModal);
  $('#modalOverlay').addEventListener('click', (e) => { if (e.target === $('#modalOverlay')) closeModal(); });
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && $('#modalOverlay').classList.contains('open')) closeModal();
  });

  // global data-action delegation
  document.addEventListener('click', (e) => {
    const el = e.target.closest('[data-action]');
    if (!el) return;
    const action = el.dataset.action;
    if (action === 'print') { window.print(); return; }
    if (action === 'close-modal') { closeModal(); return; }
    if (action === 'practice-unit') {
      const id = el.dataset.unit;
      closeModal();
      if (id) {
        setSelectedUnits([id]);
        switchView('practice');
        generateTest();
      }
      return;
    }
    if (action === 'open-drill') {
      const id = el.dataset.drill;
      closeModal();
      if (id === 'calc' || id === 'word') switchView(id);
      return;
    }
    if (action === 'confirm-yes') {
      const cb = state.confirmCallback;
      closeModal();
      if (typeof cb === 'function') cb();
      return;
    }
    if (action === 'select-all') { setSelectedUnits(UNITS.map((u) => u.id)); return; }
    if (action === 'clear-all') { setSelectedUnits([]); return; }
    if (action === 'new-test') {
      if (state.view !== 'practice') switchView('practice');
      generateTest();
      return;
    }
    if (action === 'retry-wrong') { retryWrong(); return; }
    if (action === 'go-wrong') { switchView('wrong'); return; }
    if (action === 'go-scope') { switchView('scope'); return; }
    if (action === 'start-random') {
      switchView('practice');
      generateTest();
      return;
    }
    if (action === 'practice-wrong') {
      const ids = [...new Set(wrongbook.map((e) => e.unitId))].filter((id) => UNIT_BY_ID[id]);
      if (ids.length) {
        setSelectedUnits(ids);
        switchView('practice');
        generateTest();
        return;
      }
      if (wrongbook.some((e) => e.unitId === 'calc') && RUNNERS.calc) {
        switchView('calc');
        RUNNERS.calc.generate();
        return;
      }
      if (wrongbook.some((e) => e.unitId === 'word') && RUNNERS.word) {
        switchView('word');
        RUNNERS.word.generate();
        return;
      }
      toast('错题本还是空的，先做一套卷吧。');
      return;
    }
    if (action === 'view-history') {
      const entry = paperHistory.find((x) => x.id === el.dataset.id);
      if (entry) openHistoryDetail(entry);
      return;
    }
    if (action === 'delete-history') {
      const id = el.dataset.id;
      openConfirm({
        title: '删除这套试卷？',
        message: '删除后这套试卷的成绩和逐题作答将无法恢复。',
        confirmText: '确定删除',
        onConfirm: () => {
          paperHistory = paperHistory.filter((x) => x.id !== id);
          saveHistory();
          renderStats();
          renderHistory();
          toast('已删除这套历史试卷');
        },
      });
      return;
    }
    if (action === 'clear-history') {
      openConfirm({
        title: '清空历史试卷？',
        message: '清空后所有已保存的试卷成绩和逐题作答都会删除，累计练习统计和错题本不受影响。',
        confirmText: '确定清空',
        onConfirm: () => {
          paperHistory = [];
          saveHistory();
          renderStats();
          renderHistory();
          toast('历史试卷已清空');
        },
      });
      return;
    }
    if (action === 'clear-wrong') {
      openConfirm({
        title: '清空错题本？',
        message: '清空后，错题本里的题目和解析都会删除，但累计练习统计会保留。',
        confirmText: '确定清空',
        onConfirm: () => {
          wrongbook = [];
          saveWrongbook();
          renderStats();
          renderWrongbook();
          toast('错题本已清空');
        },
      });
      return;
    }
  });
}

/* =========================================================
   Generic drill runner for the two new sections
   ========================================================= */
const RUNNERS = {};
const WORD_TOPIC_KEYS = ['mul', 'enough', 'travel', 'reason'];

function createRunner(config) {
  const root = $(config.root);
  const q = (role) => root.querySelector(`[data-role="${role}"]`);
  const el = {
    result: q('result'), empty: q('empty'), paper: q('paper'), paperTitle: q('paper-title'),
    meta: q('meta'), retryPill: q('retry-pill'), timerBox: q('timer-box'), timerText: q('timer-text'),
    questions: q('questions'), submitBar: q('submit-bar'), progressText: q('progress-text'), progressFill: q('progress-fill'),
  };

  const runner = {
    kind: config.kind, root, el, config, test: null, timerId: null,
    settings: config.initialSettings(),

    generate() {
      const questions = config.buildQuestions(this.settings);
      if (!questions || !questions.length) return;
      const diffName = { 1: '基础', 2: '进阶', 3: '挑战' }[this.settings.diff];
      const detail = config.detail ? config.detail(this.settings) : `${questions.length} 题`;
      this.test = {
        questions,
        answers: questions.map(() => null),
        submitted: false,
        startedAt: Date.now(),
        elapsed: 0,
        retry: false,
        meta: {
          kind: config.kind,
          kindLabel: config.kindLabel,
          title: config.title(this.settings),
          detail: `${detail} · ${diffName}难度`,
        },
      };
      el.result.classList.add('hidden');
      el.result.innerHTML = '';
      el.retryPill.classList.add('hidden');
      this.renderTest();
      this.startTimer();
      setTimeout(() => {
        if (state.view === config.view && el.paper && !el.paper.classList.contains('hidden')) {
          el.paper.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }
      }, 80);
    },

    renderTest() {
      const t = this.test;
      if (!t) {
        el.empty.classList.remove('hidden');
        el.paper.classList.add('hidden');
        return;
      }
      el.empty.classList.add('hidden');
      el.paper.classList.remove('hidden');
      const diffName = { 1: '基础', 2: '进阶', 3: '挑战' }[this.settings.diff];
      if (el.paperTitle) el.paperTitle.textContent = this.config.title(this.settings);
      el.meta.textContent = `共 ${t.questions.length} 题 · 满分 100 分 · ${diffName}`;
      el.retryPill.classList.toggle('hidden', !t.retry);
      el.timerBox.classList.toggle('stopped', t.submitted);
      this.updateTimer();
      el.questions.innerHTML = t.questions.map((qq, i) => questionHTML(qq, i, t)).join('');
      el.submitBar.classList.toggle('hidden', t.submitted);
      this.updateProgress();
    },

    updateProgress() {
      const t = this.test;
      if (!t) return;
      const done = t.answers.filter((a) => a !== null && a !== undefined && String(a).trim() !== '').length;
      const total = t.questions.length;
      if (el.progressText) el.progressText.textContent = `已作答 ${done} / ${total}`;
      if (el.progressFill) el.progressFill.style.width = `${total ? (done / total) * 100 : 0}%`;
    },

    startTimer() {
      this.stopTimer();
      const t = this.test;
      if (!t) return;
      t.startedAt = Date.now();
      t.elapsed = 0;
      this.updateTimer();
      this.timerId = setInterval(() => {
        if (!this.test || this.test.submitted) return;
        this.test.elapsed = Math.floor((Date.now() - this.test.startedAt) / 1000);
        this.updateTimer();
      }, 1000);
    },

    stopTimer() {
      if (this.timerId) { clearInterval(this.timerId); this.timerId = null; }
    },

    updateTimer() {
      if (this.test) el.timerText.textContent = fmtTime(this.test.elapsed || 0);
    },

    submit() {
      const t = this.test;
      if (!t || t.submitted) return;
      const unanswered = t.answers.filter((a) => a === null || a === undefined || String(a).trim() === '').length;
      if (unanswered > 0) {
        openConfirm({
          title: '还有题目没写完',
          message: `还有 ${unanswered} 道题没有作答。确定现在交卷吗？空着的题会按错误处理。`,
          confirmText: '确定交卷',
          onConfirm: () => runner.doSubmit(),
        });
        return;
      }
      this.doSubmit();
    },

    doSubmit() {
      const t = this.test;
      if (!t || t.submitted) return;
      this.stopTimer();
      t.elapsed = Math.floor((Date.now() - t.startedAt) / 1000);
      t.submitted = true;
      let correctCount = 0;
      t.questions.forEach((qq, i) => {
        const ok = isCorrect(qq, t.answers[i]);
        if (ok) { correctCount++; removeWrong(qq); }
        else addWrong(qq, t.answers[i]);
      });
      t.correct = correctCount;
      t.score = Math.round((correctCount / t.questions.length) * 100);
      stats.tests = (stats.tests || 0) + 1;
      stats.correct = (stats.correct || 0) + correctCount;
      stats.total = (stats.total || 0) + t.questions.length;
      stats.best = Math.max(stats.best || 0, t.score);
      saveStats();
      saveWrongbook();
      addHistoryEntry(t);
      renderStats();
      const y = window.scrollY;
      this.renderTest();
      window.scrollTo(0, y);
      this.renderResult();
      if (t.score >= 85) launchConfetti();
      setTimeout(() => {
        if (el.result && !el.result.classList.contains('hidden')) el.result.scrollIntoView({ behavior: 'smooth', block: 'center' });
      }, 80);
    },

    renderResult() {
      const t = this.test;
      if (!t || !t.submitted) {
        el.result.innerHTML = '';
        el.result.classList.add('hidden');
        return;
      }
      const wrongCount = t.questions.length - (t.correct || 0);
      const copy = resultCopy(t.score || 0);
      el.result.innerHTML = `
        <div class="result-card">
          <div class="result-doodle" aria-hidden="true"></div>
          <div class="score-ring" style="--pct:${t.score || 0}" aria-label="得分 ${t.score} 分">
            <div><span class="score-num">${t.score}</span><small>分</small></div>
          </div>
          <div class="result-info">
            <span class="eyebrow">本次成绩 · ${t.retry ? '错题重练' : (this.config.eyebrow || '专项练习')}</span>
            <h2>${copy.title}</h2>
            <p>${copy.sub}　答对 ${t.correct} / ${t.questions.length} 题 · 用时 ${fmtTime(t.elapsed || 0)}${wrongCount ? ` · 还有 ${wrongCount} 道错题` : ' · 全部掌握'}</p>
            <div class="result-actions">
              <button class="btn btn-primary btn-sm" type="button" data-runner-action="new">再来一套</button>
              ${wrongCount ? `<button class="btn btn-sun btn-sm" type="button" data-runner-action="retry">错题重做（${wrongCount} 题）</button>` : ''}
              <button class="btn btn-ghost btn-sm" type="button" data-runner-action="wrongbook">看错题本</button>
              <button class="btn btn-ghost btn-sm" type="button" data-runner-action="scope">回到范围地图</button>
            </div>
          </div>
        </div>
      `;
      el.result.classList.remove('hidden');
    },

    retryWrong() {
      const t = this.test;
      if (!t || !t.submitted) return;
      const wrongQs = t.questions.filter((qq, i) => !isCorrect(qq, t.answers[i]));
      if (!wrongQs.length) { toast('这次没有错题，太棒了！'); return; }
      this.test = {
        questions: wrongQs,
        answers: wrongQs.map(() => null),
        submitted: false,
        startedAt: Date.now(),
        elapsed: 0,
        retry: true,
        meta: t.meta,
      };
      el.result.classList.add('hidden');
      el.result.innerHTML = '';
      this.renderTest();
      this.startTimer();
      toast(`只练刚才做错的 ${wrongQs.length} 道题，加油！`);
      setTimeout(() => { if (el.paper) el.paper.scrollIntoView({ behavior: 'smooth', block: 'start' }); }, 60);
    },

    sync() { config.sync(this); },
  };

  // Setting controls
  root.addEventListener('click', (e) => {
    const actionEl = e.target.closest('[data-runner-action]');
    if (actionEl) {
      const action = actionEl.dataset.runnerAction;
      if (action === 'print') { window.print(); return; }
      if (action === 'submit') { runner.submit(); return; }
      if (action === 'new') { runner.generate(); return; }
      if (action === 'retry') { runner.retryWrong(); return; }
      if (action === 'wrongbook') { switchView('wrong'); return; }
      if (action === 'scope') { switchView('scope'); return; }
      if (action === 'word-all') { runner.settings.topics = new Set(WORD_TOPIC_KEYS); runner.sync(); return; }
      if (action === 'word-clear') { runner.settings.topics = new Set(); runner.sync(); return; }
    }
    if (e.target.closest('[data-role="generate"], [data-role="empty-generate"]')) { runner.generate(); return; }
    const modeBtn = e.target.closest('[data-calc-mode]');
    if (modeBtn) { runner.settings.mode = modeBtn.dataset.calcMode; runner.sync(); return; }
    const calcCountBtn = e.target.closest('[data-calc-count]');
    if (calcCountBtn) { runner.settings.count = Number(calcCountBtn.dataset.calcCount); runner.sync(); return; }
    const calcDiffBtn = e.target.closest('[data-calc-diff]');
    if (calcDiffBtn) { runner.settings.diff = Number(calcDiffBtn.dataset.calcDiff); runner.sync(); return; }
    const wordCountBtn = e.target.closest('[data-word-count]');
    if (wordCountBtn) { runner.settings.count = Number(wordCountBtn.dataset.wordCount); runner.sync(); return; }
    const wordDiffBtn = e.target.closest('[data-word-diff]');
    if (wordDiffBtn) { runner.settings.diff = Number(wordDiffBtn.dataset.wordDiff); runner.sync(); return; }
  });

  root.addEventListener('change', (e) => {
    const cb = e.target.closest('#wordTopics input[type="checkbox"]');
    if (!cb) return;
    if (cb.checked) runner.settings.topics.add(cb.value);
    else runner.settings.topics.delete(cb.value);
    runner.sync();
  });

  el.questions.addEventListener('click', (e) => {
    const t = runner.test;
    if (!t || t.submitted) return;
    const btn = e.target.closest('.option-btn');
    if (!btn) return;
    const card = btn.closest('.question-card');
    const qi = Number(card.dataset.q);
    t.answers[qi] = Number(btn.dataset.option);
    $$('.option-btn', card).forEach((b) => {
      const on = Number(b.dataset.option) === t.answers[qi];
      b.classList.toggle('selected', on);
      b.setAttribute('aria-pressed', String(on));
    });
    runner.updateProgress();
  });

  el.questions.addEventListener('input', (e) => {
    const t = runner.test;
    if (!t || t.submitted) return;
    const input = e.target.closest('.answer-input');
    if (!input) return;
    const card = input.closest('.question-card');
    t.answers[Number(card.dataset.q)] = input.value;
    runner.updateProgress();
  });

  runner.sync();
  return runner;
}

/* ---------- init ---------- */
function init() {
  // Ensure selected units is never empty due to stale/bad prefs.
  if (!state.selectedUnits.size) state.selectedUnits = new Set(UNITS.map((u) => u.id));
  renderUnits();
  renderUnitChecks();
  syncSettingsUI();
  hydrateMascots();
  bindEvents();

  RUNNERS.calc = createRunner({
    kind: 'calc', view: 'calc', root: '#view-calc', eyebrow: '计算专项', kindLabel: '脱式竖式',
    initialSettings: () => ({ mode: 'mix', count: 12, diff: 2 }),
    buildQuestions: (settings) => makeCalcQuestions(settings),
    title: (settings) => settings.mode === 'tuo' ? '脱式计算练习' : settings.mode === 'shu' ? '竖式计算练习' : '脱式 + 竖式练习',
    detail: (settings) => `${settings.count} 题 · ${{ tuo: '脱式', shu: '竖式', mix: '混合' }[settings.mode]}`,
    sync(r) {
      $$('[data-calc-mode]', r.root).forEach((b) => b.classList.toggle('active', b.dataset.calcMode === r.settings.mode));
      $$('[data-calc-count]', r.root).forEach((b) => b.classList.toggle('active', Number(b.dataset.calcCount) === r.settings.count));
      $$('[data-calc-diff]', r.root).forEach((b) => b.classList.toggle('active', Number(b.dataset.calcDiff) === r.settings.diff));
      const hints = {
        1: '基础：三位数乘一位数、两位数乘两位数，简算以凑整为主。',
        2: '进阶：加入三位数乘两位数、因数末尾有 0 和更多简算。',
        3: '挑战：更大的数、三步简算和等差数列求和。',
      };
      const hint = r.root.querySelector('[data-role="calc-diff-hint"]');
      if (hint) hint.textContent = hints[r.settings.diff];
    },
  });

  RUNNERS.word = createRunner({
    kind: 'word', view: 'word', root: '#view-word', eyebrow: '解决问题', kindLabel: '解决问题',
    initialSettings: () => ({ topics: new Set(WORD_TOPIC_KEYS), count: 6, diff: 2 }),
    buildQuestions(settings) {
      if (!settings.topics.size) { toast('至少选择一种题型，才能出卷哦～'); return []; }
      return makeWordQuestions(settings);
    },
    title: () => '解决问题专项练习',
    detail: (settings) => `${settings.count} 题 · ${settings.topics.size} 类题型`,
    sync(r) {
      $$('#wordTopics input', r.root).forEach((cb) => { cb.checked = r.settings.topics.has(cb.value); });
      $$('[data-word-count]', r.root).forEach((b) => b.classList.toggle('active', Number(b.dataset.wordCount) === r.settings.count));
      $$('[data-word-diff]', r.root).forEach((b) => b.classList.toggle('active', Number(b.dataset.wordDiff) === r.settings.diff));
      const hints = {
        1: '基础：一步乘法、直接够不够判断，数据较小。',
        2: '进阶：两步问题、估算和行程路线，推荐日常练习。',
        3: '挑战：相差较小的估算、综合行程和多步问题。',
      };
      const hint = r.root.querySelector('[data-role="word-diff-hint"]');
      if (hint) hint.textContent = hints[r.settings.diff];
    },
  });

  renderStats();
  switchView('scope', false);
}
init();
