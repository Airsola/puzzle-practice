// The shell renders the question text, hints, explanations and action buttons.
const ink = '#24334b';
const colors = {
  red: ['#f87671', '#9f373c', '红'],
  gold: ['#ffcc66', '#835526', '黄'],
  blue: ['#76afff', '#335e94', '蓝'],
  green: ['#77d8a7', '#256448', '绿'],
  purple: ['#bf9bfa', '#684699', '紫'],
};

const icon = (art) => '<svg viewBox="0 0 48 48" aria-hidden="true" focusable="false">' + art + '</svg>';
const mark = (label, art) => ({ label, art });
const number = (value) => mark(String(value), '<span class="patterns__number">' + value + '</span>');
const missing = mark('空格', '<span class="patterns__blank">?</span>');
const numberPair = (first, second) => mark(first + '和' + second, '<span class="patterns__number">' + first + '，' + second + '</span>');

function lantern(color, leaf) {
  const [fill, stroke, name] = colors[color];
  return mark(name + (leaf ? '色菱形灯笼' : '色圆灯笼'), icon(
    '<path d="M24 4v7m0 25v8m-5-2h10" stroke="' + stroke + '" stroke-width="3" stroke-linecap="round"/>' +
    (leaf
      ? '<path d="M24 10 40 24 24 38 8 24Z" fill="' + fill + '" stroke="' + stroke + '" stroke-width="2"/><path d="M24 13v22" stroke="' + stroke + '" stroke-width="2"/>'
      : '<ellipse cx="24" cy="24" rx="16" ry="14" fill="' + fill + '" stroke="' + stroke + '" stroke-width="2"/><ellipse cx="24" cy="24" rx="7" ry="14" fill="none" stroke="' + stroke + '" stroke-width="2"/>')
  ));
}

const bun = mark('面包', icon('<path d="M7 33v-9c0-9 8-15 17-15s17 6 17 15v9a5 5 0 0 1-5 5H12a5 5 0 0 1-5-5Z" fill="#fbb56b" stroke="#945126" stroke-width="2"/><path d="m17 18 3 3m7-5 3 3m4 5 2 2" stroke="#945126" stroke-width="2" stroke-linecap="round"/>'));
const pear = mark('梨子', icon('<path d="M24 14c-7 0-7 8-12 13-8 9 0 15 12 15s20-6 12-15c-5-5-5-13-12-13Z" fill="#b9e47b" stroke="#4c6a39" stroke-width="2"/><path d="M24 15c0-6 3-9 7-12" fill="none" stroke="#4c6a39" stroke-width="3" stroke-linecap="round"/>'));
const milk = mark('牛奶', icon('<path d="m12 19 5-12h15l5 12v22H12Z" fill="#fff" stroke="#4269a5" stroke-width="2"/><path d="M13 21h22v11H13zm5-13h13l4 10H14z" fill="#8bbaff"/><path d="M30 8v10" stroke="#4269a5" stroke-width="2"/>'));
const berry = mark('草莓', icon('<path d="M9 18c0-7 10-9 15-4 5-5 15-3 15 4 0 12-11 22-15 22S9 30 9 18Z" fill="#f87671" stroke="#9f373c" stroke-width="2"/><path d="m15 10 9 4 9-4M24 14V7" stroke="#256448" stroke-width="3" stroke-linecap="round"/><path d="M17 21h1m12-1h1m-7 8h1" stroke="#9f373c" stroke-width="3" stroke-linecap="round"/>'));

function steps(count) {
  return mark(count + '级台阶', icon(Array.from({ length: count }, (_, column) =>
    Array.from({ length: column + 1 }, (_, row) =>
      '<rect x="' + (5 + column * 8) + '" y="' + (37 - row * 8) + '" width="8" height="8" rx="1" fill="#a5c9ff" stroke="#335e94" stroke-width="1.25"/>'
    ).join('')
  ).join('')));
}

function arrow(direction) {
  const labels = ['上', '右', '下', '左'];
  return mark('朝' + labels[direction] + '的箭头', icon(
    '<circle cx="24" cy="24" r="20" fill="#e0d2fa" stroke="#684699" stroke-width="2"/>' +
    '<path transform="rotate(' + (90 * direction) + ' 24 24)" d="m24 11 10 12h-6v13h-8V23h-6Z" fill="#684699"/>'
  ));
}

function tile(shape, color) {
  const [fill, stroke, name] = colors[color];
  const [label, drawing] = {
    circle: ['圆形', '<circle cx="24" cy="24" r="15"'],
    square: ['方形', '<rect x="10" y="10" width="28" height="28" rx="5"'],
    triangle: ['三角形', '<path d="M24 8 41 38H7Z" stroke-linejoin="round"'],
    star: ['星形', '<path d="m24 7 5 11 12 2-9 8 2 12-10-6-10 6 2-12-9-8 12-2Z" stroke-linejoin="round"'],
  }[shape];
  return mark(name + '色' + label, icon(drawing + ' fill="' + fill + '" stroke="' + stroke + '" stroke-width="2.5"/>'));
}

const tree = mark('松树', icon('<path d="M24 5 12 21h6L8 34h32L30 21h6Z" fill="#77d8a7" stroke="#256448" stroke-width="2" stroke-linejoin="round"/><path d="M24 34v9" stroke="#795337" stroke-width="4" stroke-linecap="round"/>'));
const cottage = mark('小屋', icon('<path d="M11 22h26v18H11Z" fill="#ffdd9a" stroke="#835526" stroke-width="2"/><path d="M6 23 24 8l18 15Z" fill="#f87671" stroke="#9f373c" stroke-width="2" stroke-linejoin="round"/><path d="M20 40V28h8v12" fill="#835526"/>'));
const fir = mark('路灯', icon('<path d="M24 42V22m-6 20h12" stroke="#335e94" stroke-width="3" stroke-linecap="round"/><path d="m13 21 6-13h10l6 13Z" fill="#ffcc66" stroke="#835526" stroke-width="2" stroke-linejoin="round"/>'));
const bridge = mark('小桥', icon('<path d="M6 34c4-20 32-20 36 0h-7c-4-11-18-11-22 0Z" fill="#c99b7a" stroke="#754c3e" stroke-width="2"/><path d="M7 40q4-4 8 0t8 0 8 0 8 0" fill="none" stroke="#335e94" stroke-width="2" stroke-linecap="round"/>'));
const fish = mark('小鱼', icon('<path d="M8 24c9-15 21-12 27-5l8-5v20l-8-5c-6 7-18 10-27-5Z" fill="#76afff" stroke="#335e94" stroke-width="2" stroke-linejoin="round"/><circle cx="19" cy="22" r="2" fill="' + ink + '"/>'));
const shell = mark('贝壳', icon('<path d="M18 39C-3 30 3 10 14 14c3-9 17-9 20 0 11-4 17 16-4 25Z" fill="#f9b2c6" stroke="#9f375d" stroke-width="2"/><path d="m14 15 8 19m12-19-8 19M24 10v24" fill="none" stroke="#9f375d" stroke-width="2" stroke-linecap="round"/>'));
const crab = mark('螃蟹', icon('<path d="m7 18 5 6m29-6-5 6M12 30l-5 6m29-6 5 6" stroke="#9f373c" stroke-width="2.5" stroke-linecap="round"/><ellipse cx="24" cy="28" rx="14" ry="9" fill="#f87671" stroke="#9f373c" stroke-width="2"/><path d="M19 20v-5m10 5v-5" stroke="#9f373c" stroke-width="3" stroke-linecap="round"/>'));
const weed = mark('海草', icon('<path d="M23 41c6-15-12-19-7-33 12 3 12 12 12 16 3-8 7-11 13-13 0 11-7 19-13 23l-2 7Z" fill="#77d8a7" stroke="#256448" stroke-width="2" stroke-linejoin="round"/><path d="M21 41C9 34 7 28 7 19c9 3 12 8 14 15" fill="#b9e47b" stroke="#256448" stroke-width="2"/>'));

const strip = (theme, caption, items) => ({ kind: 'strip', theme, caption, items });
const grid = (theme, caption, rows, options = {}) => ({ kind: 'grid', theme, caption, rows, ...options });
const nums = (...entries) => entries.map((entry) => entry === '?' ? missing : number(entry));
const redLantern = lantern('red', false);
const yellowLantern = lantern('gold', true);
const blueLantern = lantern('blue', false);
const greenLantern = lantern('green', true);
const blueCircle = tile('circle', 'blue');
const yellowCircle = tile('circle', 'gold');
const redCircle = tile('circle', 'red');
const redSquare = tile('square', 'red');
const blueSquare = tile('square', 'blue');
const yellowSquare = tile('square', 'gold');
const purpleStar = tile('star', 'purple');
const greenTriangle = tile('triangle', 'green');
const blueTriangle = tile('triangle', 'blue');
const purpleCircle = tile('circle', 'purple');
const blackCircle = mark('深色圆形', icon('<circle cx="24" cy="24" r="15" fill="#344052" stroke="#17202c" stroke-width="2.5"/>'));
const whiteTriangle = mark('浅色三角形', icon('<path d="M24 8 41 38H7Z" fill="#fffdf8" stroke="#59616c" stroke-width="2.5" stroke-linejoin="round"/>'));
const blackSquare = mark('深色方形', icon('<rect x="10" y="10" width="28" height="28" rx="5" fill="#344052" stroke="#17202c" stroke-width="2.5"/>'));
const whiteCircle = mark('浅色圆形', icon('<circle cx="24" cy="24" r="15" fill="#fffdf8" stroke="#59616c" stroke-width="2.5"/>'));
const blackTriangle = mark('深色三角形', icon('<path d="M24 8 41 38H7Z" fill="#344052" stroke="#17202c" stroke-width="2.5" stroke-linejoin="round"/>'));
const whiteSquare = mark('浅色方形', icon('<rect x="10" y="10" width="28" height="28" rx="5" fill="#fffdf8" stroke="#59616c" stroke-width="2.5"/>'));

function dots(rows) {
  const circles = [];
  for (let row = 0; row < rows; row++) for (let column = 0; column <= row; column++) {
    const x = 24 + (column - row / 2) * 10;
    circles.push('<circle cx="' + x + '" cy="' + (10 + row * 10) + '" r="3.4" fill="#684699"/>');
  }
  return mark((rows * (rows + 1) / 2) + '个三角点', icon(circles.join('')));
}

export const questions = [
  {
    id: 'pattern-lanterns', title: '元宵灯笼串', difficulty: 'low',
    prompt: '灯笼从左往右挂。问号处该挂哪盏灯笼？',
    hints: ['看一看，哪些灯笼长得一模一样？', '把前面的灯笼两盏一组圈起来：圆灯笼后面总接着菱形灯笼。'],
    answer: '黄色菱形灯笼',
    explanation: '每组都是一盏红色圆灯笼、一盏黄色菱形灯笼。问号前已经挂了圆灯笼，接下来挂黄色菱形灯笼。',
    board: strip('peach', '从左往右看', [redLantern, yellowLantern, redLantern, yellowLantern, redLantern, missing]),
    choices: [redLantern, blueLantern, yellowLantern, greenLantern],
  },
  {
    id: 'pattern-picnic', title: '野餐篮里的点心', difficulty: 'low',
    prompt: '小鹿按同样的顺序放点心。第三组中间漏放了什么？',
    hints: ['看看哪几样点心会一起出现。', '每组三样。对比第一组、第二组的中间位置。'],
    answer: '梨子',
    explanation: '每组都是面包、梨子、牛奶。第三组的第 2 个位置也应放梨子。',
    board: strip('lime', '每个小框是一组｜从左往右', [[bun, pear, milk], [bun, pear, milk], [bun, missing, milk]]),
    choices: [milk, pear, berry, bun],
  },
  {
    id: 'pattern-steps', title: '给壁虎搭台阶', difficulty: 'low',
    prompt: '比一比每座台阶的级数。下一座应该是怎样的？',
    hints: ['这里要数台阶的级数，不用数所有小方块。', '从左往右，一级、两级、三级；每座比上一座多一级。'],
    answer: '4级台阶',
    explanation: '级数依次是 1、2、3。每座多一级，所以接下来是 3＋1＝4 级。',
    board: strip('sky', '第 1 座 → 第 4 座', [steps(1), steps(2), steps(3), missing]),
    choices: [steps(4), steps(2), steps(5), steps(3)],
  },
  {
    id: 'pattern-spinner', title: '操场上的转盘', difficulty: 'low',
    prompt: '同一个转盘每次往同一边转同样多。第三次转动后，箭头朝哪边？',
    hints: ['用手比一比箭头从朝上到朝右，转了多少。', '箭头每次顺时针转四分之一圈；朝下后，再向同一边转一下。'],
    answer: '朝左的箭头',
    explanation: '箭头像钟表一样顺时针每次转四分之一圈：上、右、下、左。',
    board: strip('lilac', '从开始到第三次转动', [arrow(0), arrow(1), arrow(2), missing]),
    choices: [arrow(1), arrow(2), arrow(0), arrow(3)],
  },
  {
    id: 'pattern-rabbit-jumps', title: '小兔等步跳', difficulty: 'low',
    prompt: '小兔每次都向前跳同样多格。下一次会落在几号格？',
    hints: ['比较相邻两个数，每次增加了多少？', '7－4、10－7、13－10都等于3，所以还要加3。'],
    answer: '16', explanation: '小兔每次跳3格：4、7、10、13，所以下一次落在13＋3＝16号格。',
    board: { ...strip('lime', '每道弧线都跳同样远', nums(4, 7, 10, 13, '?')), stepping: true },
    choices: nums(16, 15, 17, 14),
  },
  {
    id: 'pattern-odd-groups', title: '圆形方形轮流来', difficulty: 'low',
    prompt: '每组图形比上一组多1个，形状在圆形和方形之间轮换。下一组是什么？',
    hints: ['先只数每组有几个，再只看形状。', '数量是1、2、3、4、5，下一组有6个；圆、方轮换，下一组用方形。'],
    answer: '6个方形', explanation: '数量每次多1，1到5后面是6；奇数组用圆形，偶数组用方形，所以是6个方形。',
    board: strip('sky', '数量增加，形状轮换', [mark('1个圆形', blueCircle.art), mark('2个方形', blueSquare.art), mark('3个圆形', redCircle.art), mark('4个方形', redSquare.art), mark('5个圆形', purpleCircle.art), missing]),
    choices: [mark('6个方形', blueSquare.art), mark('6个圆形', blueCircle.art), mark('5个方形', yellowSquare.art), mark('7个圆形', redCircle.art)],
  },
  {
    id: 'pattern-hundred-window', title: '百数表隐身窗', difficulty: 'low',
    prompt: '这是百数表的一小块：向右加1，向下加10。问号处是什么数？',
    hints: ['看问号左右两边：34、问号、36。', '也可以从25向下加10，或从45向上减10。'],
    answer: '35', explanation: '百数表中向右加1，所以34后面、36前面是35；向下检查，25＋10也等于35。',
    board: grid('peach', '百数表的一小块', [nums(24,25,26), nums(34,'?',36), nums(44,45,46)]),
    choices: nums(35, 33, 45, 25),
  },
  {
    id: 'pattern-find-mistake', title: '修好双色图案', difficulty: 'low',
    prompt: '颜色应当深浅轮流，形状应当按圆、三角、方重复。第6块应该换成什么？',
    hints: ['第6块的形状“方形”已经对了，检查颜色。', '第1、3、5块是深色，第2、4、6块应该是浅色。'],
    answer: '浅色方形', explanation: '形状是圆、三角、方循环，第6块是方形；颜色深、浅轮流，第6块应是浅色，所以换成浅色方形。',
    board: { ...strip('lilac', '找出最后一块的错误', [blackCircle, whiteTriangle, blackSquare, whiteCircle, blackTriangle, blackSquare]), labels: true },
    choices: [whiteSquare, whiteTriangle, blackCircle, whiteCircle],
  },
  {
    id: 'pattern-submarine', title: '两艘潜水艇的编号', difficulty: 'medium',
    prompt: '两艘潜水艇轮流报自己的号码。它们各自的号码有规律，问号处报几？',
    hints: ['把上排和下排分开看，不要把两艘潜水艇的号码比在一起。', '看看下排：12、10、8。每次少多少？'],
    answer: '6',
    explanation: '上排每次加 2，得到 3、5、7、9；下排每次减 2，得到 12、10、8、6。要找的是下排的 8－2＝6。',
    board: grid('sky', '按列报数：甲先报，乙接着报', [nums(3, 5, 7, 9), nums(12, 10, 8, '?')], { rowLabels: ['艇甲', '艇乙'] }),
    choices: nums(4, 6, 10, 11),
  },
  {
    id: 'pattern-reflection', title: '小河两边的风景', difficulty: 'medium',
    prompt: '两边从河岸往外数，同样远的位置摆着同样的东西。问号处是什么？',
    hints: ['河在中间，先看看问号在河的哪一边。', '从河岸向右数，问号排第 2。再从河岸向左数第 2 个。'],
    answer: '小屋',
    explanation: '沿河岸向左数是松树、小屋、路灯，向右也应是松树、小屋、路灯。问号是右边第 2 个，所以填小屋。',
    board: strip('sky', '两边都从河岸向外数', [fir, cottage, tree, mark('小河', '<span class="patterns__river">河</span>'), tree, missing, fir]),
    choices: [bridge, fir, tree, cottage],
  },
  {
    id: 'pattern-badges', title: '社团徽章工坊', difficulty: 'medium',
    prompt: '徽章的颜色和形状各有自己的规律。问号处是哪枚徽章？',
    hints: ['先只看颜色，再只看形状。试着分别念出来。', '颜色每三枚重复一次，形状在圆形和方形之间轮换。'],
    answer: '蓝色方形',
    explanation: '颜色按红、黄、蓝重复，第 6 枚是蓝色。形状按圆、方交替，第 6 枚是方形。合在一起是蓝色方形。',
    board: { ...strip('lilac', '颜色和形状分开观察', [redCircle, yellowSquare, blueCircle, redSquare, yellowCircle, missing]), labels: true },
    choices: [blueSquare, blueCircle, redSquare, yellowSquare],
  },
  {
    id: 'pattern-alternating-steps', title: '两种脚步轮流走', difficulty: 'medium',
    prompt: '小熊按“短一步、长一步”轮流前进。问号处连续两个数是什么？',
    hints: ['把每次增加的数写出来：先加2，再加4。', '＋2、＋4是一组，19后先加4，再加2。'],
    answer: '23和25', explanation: '数列轮流加2、加4：5、7、11、13、17、19、23、25。',
    board: { ...strip('sky', '＋2、＋4轮流重复', nums(5,7,11,13,17,19,'?')), stepping: true },
    choices: [numberPair(23,25), numberPair(21,23), numberPair(23,27), numberPair(22,25)],
  },
  {
    id: 'pattern-two-box-sum', title: '前两箱合起来', difficulty: 'medium',
    prompt: '从第三箱开始，每箱数量都等于前两箱合起来。下一箱有多少？',
    hints: ['检查第三箱：1＋2＝3；第四箱：2＋3＝5。', '最后两箱是5和8，把它们相加。'],
    answer: '13', explanation: '每个数由前两个数相加得到：1＋2＝3，2＋3＝5，3＋5＝8，所以5＋8＝13。',
    board: strip('lime', '相邻两箱合成下一箱', nums(1,2,3,5,8,'?')),
    choices: nums(13,11,12,16),
  },
  {
    id: 'pattern-shared-fences', title: '相连小院的围栏', difficulty: 'medium',
    prompt: '小院横着相连，共用的边只围一次。1个小院用4段，2个用7段，3个用10段；5个用几段？',
    hints: ['新增一个小院时，靠着旧小院的一边可以共用。', '每多一个小院，只要再加3段：4、7、10、13、16。'],
    answer: '16', explanation: '第一个小院用4段，此后每增加一个相连小院只增加3段。5个小院用16段。',
    board: strip('peach', '相邻小院共用一边', nums(4,7,10,13,'?')),
    choices: nums(16,20,13,15),
  },
  {
    id: 'pattern-two-lights', title: '两盏灯一起亮', difficulty: 'medium',
    prompt: '从第1拍开始，A灯在第3、6、9……拍亮，B灯在第4、8、12……拍亮。第一次一起亮是第几拍？',
    hints: ['分别列出两盏灯亮的拍数。', 'A灯：3、6、9、12；B灯：4、8、12。第一个相同数是12。'],
    answer: '12', explanation: 'A灯每3拍亮一次，B灯每4拍亮一次；两列拍数第一次都出现12，所以第12拍一起亮。',
    board: grid('lilac', '两排灯光记录', [nums(3,6,9,12), nums(4,8,12,'?')], { rowLabels: ['A灯','B灯'] }),
    choices: nums(12,7,6,8),
  },
  {
    id: 'pattern-frog', title: '小青蛙越跳越远', difficulty: 'medium',
    prompt: '荷叶上写着小青蛙落下时的格数。每一跳比上一跳多跳一格，下一次落在几号格？',
    hints: ['用后一个数减去前一个数，就知道中间跳了几格。', '前三跳分别跳了 2、3、4 格。第四跳会跳几格？'],
    answer: '15',
    explanation: '跳过的格数是 2、3、4，下一跳是 5 格。从 10 号格跳 5 格，就到了 15 号格。',
    board: { ...strip('lime', '荷叶上的数字是落点', nums(1, 3, 6, 10, '?')), stepping: true },
    choices: nums(13, 14, 16, 15),
  },
  {
    id: 'pattern-double-then-one', title: '翻倍再加一', difficulty: 'high',
    prompt: '每次都先把前一个数翻倍，再加1。问号处是多少？',
    hints: ['按题目给的顺序做两步：先乘2，再加1。', '23先翻倍得46，再加1得47。'],
    answer: '47', explanation: '2×2＋1＝5，5×2＋1＝11，11×2＋1＝23，因此23×2＋1＝47。',
    board: strip('sky', '每次：×2，再＋1', nums(2,5,11,23,'?')),
    choices: nums(47,46,48,25),
  },
  {
    id: 'pattern-row-column-check', title: '横竖两条路', difficulty: 'high',
    prompt: '每行向右都加3，每列向下都加4。问号处是多少？请用横、竖两条路检查。',
    hints: ['沿最后一行看：10、13、问号。', '沿最后一列也能检查：8、12、问号，每次加4。'],
    answer: '16', explanation: '横着算是13＋3＝16，竖着算是12＋4＝16，两条路得到同一个答案。',
    board: grid('lime', '向右＋3｜向下＋4', [nums(2,5,8), nums(6,9,12), nums(10,13,'?')]),
    choices: nums(16,15,17,14),
  },
  {
    id: 'pattern-border-walk', title: '边框绕一圈', difficulty: 'high',
    prompt: '4×4方格的外圈从左上角1开始，顺时针每格编号一次。左下角是几？',
    hints: ['顶边从左到右是1、2、3、4；再沿右边向下。', '右上角和右下角都只数一次，底边从右往左是8、9、10、11。'],
    answer: '10', explanation: '顶边是1到4，右边向下是5到7，底边从右往左是8、9、10、11，所以左下角是10。',
    board: grid('peach', '从左上角1开始顺时针', [nums(1,2,3,4), nums('?',0,0,5), nums('?',0,0,6), nums(10,9,8,7)]),
    choices: nums(10,9,11,12),
  },
  {
    id: 'pattern-triangle-dots', title: '三角点阵长大了', difficulty: 'high',
    prompt: '每幅点阵在下面添一整行。第4幅一共有多少个点？',
    hints: ['前三幅分别有1、3、6个点；每次新增一行。', '第4幅在6个点下面添4个点。'],
    answer: '10个三角点', explanation: '每幅新增一行：1；1＋2＝3；1＋2＋3＝6；第4幅再加4个，共10个点。',
    board: strip('lilac', '每次在下面添一行', [dots(1), dots(2), dots(3), missing]),
    choices: [dots(4), mark('9个三角点', dots(3).art), mark('8个三角点', dots(2).art), mark('12个三角点', dots(4).art)],
  },
  {
    id: 'pattern-orchard-grid', title: '果园装箱表', difficulty: 'high',
    prompt: '每个箱子的果子数都由这一行和这一列的数字决定。问号处的箱子里有多少个果子？',
    hints: ['先看第一个箱子。行头是 2，列头是 3，箱里是 5。', '试试把行头和列头相加，看别的箱子是不是也符合。'],
    answer: '13',
    explanation: '每个箱子的果子数等于行头加列头。例如 4＋6＝10。问号所在行的行头是 8，所在列的列头是 5，所以 8＋5＝13。',
    board: grid('peach', '果子装箱记录', [nums(5, 7, 8), nums(7, 9, 10), nums(11, '?', 14)], { rowLabels: ['2', '4', '8'], columnLabels: ['3', '5', '6'] }),
    choices: nums(12, 13, 14, 15),
  },
  {
    id: 'pattern-machines', title: '数字加工站', difficulty: 'high',
    prompt: '两台机器轮流加工，每台机器一直用自己的同一种算法。问号处的数是多少？',
    hints: ['红机器把 2 变成 4，也把 5 变成 10。想想它做了什么。', '蓝机器把 4 变成 5。问号经过红机器变成了 22，可以倒过来想。'],
    answer: '11',
    explanation: '红机器把数字翻倍，蓝机器加 1。10 进了蓝机器，变成 11；11 进入红机器后翻倍，正好是 22。',
    board: { ...strip('lilac', '每个箭头表示经过一台机器', nums(2, 4, 5, 10, '?', 22)), machines: true },
    choices: nums(20, 12, 11, 21),
  },
  {
    id: 'pattern-seashore', title: '第十八块海边地砖', difficulty: 'high',
    prompt: '地砖按图中的顺序一直铺下去。从左边第一块数起，第 18 块是什么图案？',
    hints: ['四块一组。看看第一组中每种图案排第几。', '铺完 4 组正好是 16 块。再数 2 块，就是新一组的第几块？'],
    answer: '贝壳',
    explanation: '每组都是小鱼、贝壳、螃蟹、海草。16 块刚好铺完四组，第 18 块是第五组第 2 块，也就是贝壳。',
    board: strip('sky', '图中画出前 8 块地砖', [[fish, shell, crab, weed], [fish, shell, crab, weed]]),
    choices: [weed, crab, fish, shell],
  },
  {
    id: 'pattern-shifting-tiles', title: '彩砖排队换位', difficulty: 'high',
    prompt: '每排都用同样的办法由上一排变出来。第四排的第三块砖是什么？',
    hints: ['观察第二排和第三排。每次第一块砖去了哪里？', '把第三排的第一块砖移到最后，另外三块往左挪一格。再数第三块。'],
    answer: '红色方形',
    explanation: '每次把最左边的一块移到最右边。第三排是星形、三角形、圆形、方形；换位后是三角形、圆形、方形、星形。所以第三块是红色方形。',
    board: grid('lime', '从第一排往下观察', [[blueCircle, redSquare, purpleStar, greenTriangle], [redSquare, purpleStar, greenTriangle, blueCircle], [purpleStar, greenTriangle, blueCircle, redSquare], [greenTriangle, blueCircle, missing, purpleStar]], { rowLabels: ['第1排', '第2排', '第3排', '第4排'] }),
    choices: [redSquare, purpleStar, blueCircle, greenTriangle],
  },
];

const renderMark = ({ art }, caption = '') => art + (caption ? '<span class="patterns__mark-label">' + caption + '</span>' : '');

function describe(board) {
  if (board.machines) {
    return board.items.map((item, index) => (index ? '经过' + (index % 2 ? '红' : '蓝') + '机器到' : '') + item.label).join('，');
  }
  if (board.kind === 'grid') {
    return (board.columnLabels ? '列头：' + board.columnLabels.join('、') + '。' : '') +
      board.rows.map((row, index) => (board.rowLabels ? board.rowLabels[index] + '：' : '') + row.map(({ label }) => label).join('、')).join('；');
  }
  return board.items.map((item) => Array.isArray(item) ? item.map(({ label }) => label).join('、') : item.label).join('；');
}

function renderBoard(board) {
  let content;
  if (board.kind === 'grid') {
    const header = board.columnLabels ? '<tr><td></td>' + board.columnLabels.map((label) => '<th scope="col">' + label + '</th>').join('') + '</tr>' : '';
    const rows = board.rows.map((row, index) => '<tr>' +
      (board.rowLabels ? '<th scope="row">' + board.rowLabels[index] + '</th>' : '') +
      row.map((item) => '<td>' + renderMark(item) + '</td>').join('') + '</tr>').join('');
    content = '<table class="patterns__grid">' + (header ? '<thead>' + header + '</thead>' : '') + '<tbody>' + rows + '</tbody></table>';
  } else if (board.machines) {
    content = '<div class="patterns__machines">' + board.items.map((item, index) =>
      (index ? '<span class="patterns__machine patterns__machine--' + (index % 2 ? 'warm">红' : 'cool">蓝') + '<span>→</span></span>' : '') +
      '<span class="patterns__cell">' + renderMark(item) + '</span>'
    ).join('') + '</div>';
  } else {
    const groups = Array.isArray(board.items[0]);
    content = '<div class="patterns__strip' + (board.stepping ? ' patterns__strip--pond' : '') + '" style="--pattern-columns:' + board.items.length + '">' +
      board.items.map((item) => groups
        ? '<div class="patterns__segment">' + item.map((piece) => '<span class="patterns__cell">' + renderMark(piece) + '</span>').join('') + '</div>'
        : '<span class="patterns__cell">' + renderMark(item, board.labels ? (item === missing ? '空格' : item.label) : '') + '</span>'
      ).join('') + '</div>';
  }
  return '<figure class="patterns__board patterns__board--' + board.theme + '"><figcaption>' + board.caption + '</figcaption>' +
    '<div role="img" aria-label="' + describe(board) + '"><div aria-hidden="true">' + content + '</div></div></figure>';
}

let mountCount = 0;

export function mount(container, question, { onCheck, onReveal } = {}) {
  const doc = container.ownerDocument;
  const root = doc.createElement('div');
  root.className = 'patterns';
  const name = 'patterns-choice-' + (++mountCount);
  root.innerHTML = renderBoard(question.board) + '<fieldset class="patterns__choices"><legend>选一个答案</legend>' +
    '<div class="patterns__choice-grid">' + question.choices.map((choice, index) =>
      '<label class="patterns__choice"><input class="patterns__input" type="radio" name="' + name + '" value="' + index + '">' +
      '<span class="patterns__choice-face"><span class="patterns__letter" aria-hidden="true">' + 'ABCD'[index] + '</span>' +
      (choice.art.startsWith('<svg') ? '<span class="patterns__choice-art">' + choice.art + '</span>' : '') +
      '<span>' + choice.label + '</span><span class="patterns__correct-tag" hidden>正确答案</span></span></label>'
    ).join('') + '</div></fieldset>';
  container.replaceChildren(root);

  let destroyed = false;
  let revealed = false;
  return {
    check() {
      if (destroyed) return { correct: false, message: '这道题已关闭。' };
      const selected = root.querySelector('.patterns__input:checked');
      const correct = selected !== null && question.choices[Number(selected.value)].label === question.answer;
      const message = !selected ? '请先选一个答案。' : correct ? '答对了！你找到了规律。' : '还不对，再观察一下规律吧。';
      const result = { correct, message };
      onCheck?.(result);
      return result;
    },
    reveal() {
      if (destroyed || revealed) return;
      const index = question.choices.findIndex(({ label }) => label === question.answer);
      if (index < 0) return;
      const choice = root.querySelectorAll('.patterns__choice')[index];
      choice.classList.add('patterns__choice--correct');
      choice.querySelector('.patterns__correct-tag').hidden = false;
      revealed = true;
      onReveal?.();
    },
    destroy() {
      if (destroyed) return;
      destroyed = true;
      root.remove();
    },
  };
}
