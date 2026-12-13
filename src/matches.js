import * as THREE from 'three';

function puzzle(id, title, difficulty, start, moves, solution, hints, explanation, guide = '') {
  return {
    id: 'mt-' + id, title, difficulty, start, moves, solution, hints,
    prompt: guide + '移动恰好 ' + moves + ' 根火柴，让等式成立。可转动火柴，等号固定。',
    answer: '参考答案：' + solution.replaceAll('-', '−') + '。' + explanation,
  };
}

function squarePuzzle(id, title, difficulty, start, moves, target, remove, add, hints, explanation) {
  return {
    id: 'mt-' + id, title, difficulty, start, moves, target, hints,
    solution: [...start.filter(edge => !remove.includes(edge)), ...add],
    prompt: '移动恰好 ' + moves + ' 根火柴，拼出恰好 ' + target + ' 个正方形。每根火柴都要成为正方形的边，大、小正方形都算。',
    answer: '参考答案：' + explanation,
  };
}

export const questions = [
  puzzle('switch-sides', '左右换位', 'low', '1+3=6', 1, '1+5=6',
    ['只改变一个数字就够了。', '观察 3 的右上竖棒：同一高度的左侧有空位。'],
    '把 3 的右上竖棒移到它的左上，3 就变成了 5。', '先看 3 的上半边。点一下火柴，再点虚线空位。'),
  puzzle('fix-one-plus-one', '一加一等于几', 'low', '1+1=3', 1, '1+1=2',
    ['前面的 1＋1 已经告诉了你正确的结果。', '只在结果 3 里面移动一根棒。'],
    '把结果 3 的右下竖棒移到左下，3 就变成 2。', '先算左边，再看结果的下半边。'),
  puzzle('upper-slide', '上半边换位', 'low', '1+2=5', 1, '1+2=3',
    ['先算 1 加 2，只修等号右边。', '看看 5 的上半边。把左边的竖棒平移到右边。'],
    '5 和 3 的下半边一样。只把 5 的左上竖棒移到右上，就拼出了 3。', '这次只看结果的上半边。'),
  puzzle('lower-slide', '下半边换位', 'low', '5-2=2', 1, '5-2=3',
    ['从 5 倒数两步。右边的 2 应该变成几？', '这次不动上半边，试着把结果左下的竖棒移到右下。'],
    '结果的 2 把左下竖棒移到右下，就变成了 3。', '这次试试减法，只看等号右边。'),
  puzzle('same-shapes', '两个相同的数', 'low', '2+3=3', 1, '2+3=5',
    ['两个 3 长得一样，该改哪一个？先算左边。', '只动等号后面的 3，把右上竖棒移到左上。'],
    '左边的 3 不动。右边的 3 把右上竖棒移到左上，就变成了 5。'),
  squarePuzzle('close-a-square', '补一个正方形', 'low', ['h00', 'h01', 'v00', 'h10'], 1, 1,
    ['h10'], ['v10'],
    ['找一找，哪里已经有正方形的三条边？', '最左上格缺右边，可以借用它右侧的横棒。'],
    '把顶行右侧伸出去的横棒转成竖棒，补在左上格的右边，得到 1 个正方形。'),
  squarePuzzle('middle-wall', '一根隔墙', 'low', ['h00', 'h10', 'h01', 'h11', 'v00', 'v20', 'v30'], 1, 2,
    ['v30'], ['v10'],
    ['找一找，有哪根棒离长方形很远？', '把那根竖棒放到长方形正中间，隔出两间小屋。'],
    '把最右边单独的竖棒平移到长方形中间。它既是左边小屋的右墙，也是右边小屋的左墙。'),
  puzzle('bend-in', '竖棒躺下来', 'low', '3+3=0', 1, '3+3=6',
    ['3 加 3 是几？看看 0 的中间缺什么。', '把 0 的右上竖棒转个方向，放到中间。'],
    '右上竖棒在中间横放，0 就变成了 6。', '横棒和竖棒可以互换方向。'),
  puzzle('zero-becomes-six', '零变成六', 'low', '0+3=9', 1, '6+3=9',
    ['等号右边的 9 可以不动。', '只移动第一个 0 里的一根竖棒，让它变成另一个数字。'],
    '把第一个 0 的右上竖棒移到中间横放，0 就变成 6。'),
  puzzle('empty-middle', '中间空出来', 'low', '6-6=9', 1, '6-6=0',
    ['有 6 颗糖，吃掉 6 颗，还剩几颗？', '0 的中间是空的。把 9 的中间横棒移到左下。'],
    '把 9 的中间横棒竖放在左下，围成一个 0。'),
  puzzle('cross-corner', '斜着搬家', 'low', '4+5=6', 1, '4+5=9',
    ['算出得数，再看 6 和 9 的哪两个角不同。', '把 6 左下角的竖棒送到右上角。'],
    '不必转动火柴。把左下竖棒斜着移到右上，6 就变成了 9。'),
  squarePuzzle('two-corners', '只碰一个角', 'low', ['h00', 'h01', 'v00', 'v10', 'h11', 'h12', 'v21', 'h20'], 1, 2,
    ['h20'], ['v11'],
    ['左上角的小方格已经完整，先不要拆它。', '下排中间的方格少了左边。用右上角多出的横棒补上。'],
    '把上排最右边的横棒竖放到下排中间格的左边。两个小正方形只在一个角相碰。'),
  squarePuzzle('large-frame', '围个大方框', 'low', ['h00', 'h10', 'h02', 'h12', 'v00', 'v01', 'v20', 'h11'], 1, 1,
    ['h11'], ['v21'],
    ['有 8 根棒，都要用上。试试每条边用两根。', '沿外框走一圈。右边下半段缺了一根，里面有一根横棒。'],
    '把里面的横棒竖放到外框右下方。四边各有两根，正好围成一个大正方形。'),
  puzzle('plus-gift', '加号送一根', 'low', '5+1=5', 1, '6-1=5',
    ['如果把加号换成减号，几减 1 等于 5？', '取走加号的竖棒，补到第一个 5 的左下。'],
    '加号少一根变成减号，第一个 5 多一根变成 6。', '试试从加号拿一根。'),
  puzzle('change-sign', '加减互换', 'low', '5+7=2', 1, '9-7=2',
    ['运算符也是用火柴拼出来的。', '取走加号的竖棒，再看看 5 的哪一边缺了一根。'],
    '取下加号的竖棒，补到 5 的右上方，得到 9 − 7 = 2。'),
  puzzle('hat-to-plus', '帽子送给减号', 'low', '7-2=3', 1, '1+2=3',
    ['这次反过来，想让减号变成加号，得借一根。', '拿走 7 的帽子，剩下的是 1。把帽子竖起来放在哪儿？'],
    '把 7 的顶部横棒竖放到减号中间。7 变成 1，减号变成加号。'),
  puzzle('right-to-sign', '从右边借', 'low', '5-1=8', 1, '5+1=6',
    ['5 减 1 不对，试试 5 加 1。', '结果要变成 6。8 的右上竖棒可以送给减号。'],
    '把 8 的右上竖棒移到减号中间。右边留下 6，左边变成 5 加 1。'),
  puzzle('left-gift', '左边少一根', 'low', '9+3=6', 1, '5+3=8',
    ['试着把结果 6 补满。几加 3 等于 8？', '第一个数 9 去掉右上竖棒，就能变成 5。'],
    '把 9 的右上竖棒平移到 6 的右上。左边少一根，右边多一根。'),
  puzzle('share-with-nine', '借给九一根', 'low', '0+1=8', 1, '8+1=9',
    ['让左边的 0 和右边的 8 一起变化。', '结果 8 少一根可以变成 9；把那根送给最左边的 0。'],
    '把结果 8 的左下竖棒移到最左边 0 的中间，得到 8＋1＝9。'),
  puzzle('hat-from-eight', '给一戴帽子', 'low', '1+2=8', 1, '7+2=9',
    ['给 1 戴一顶横帽子，它会变成几？', '7 加 2 等于 9。看看 8 比 9 多了哪根棒。'],
    '把 8 的左下竖棒横放到 1 的顶部，同时拼出 7 和 9。'),
  puzzle('zero-twins', '让它们一样', 'low', '8-5=0', 1, '9-9=0',
    ['想让结果是 0，减号两边的数要有什么关系？', '让 8 少一根，5 多一根，两个数都变成 9。'],
    '把 8 的左下竖棒移到 5 的右上，两边就一样了。'),
  puzzle('borrow-a-stick', '借一根', 'low', '8+6=5', 1, '0+6=6',
    ['左边的数字可以借一根给右边。', '8 去掉中间横棒后仍是数字；结果 5 的左下方有空位。'],
    '把 8 的中间横棒转成竖棒，补到结果 5 的左下方。'),
  puzzle('two-slides', '上下各搬一次', 'medium', '1+1=5', 2, '1+1=2',
    ['只改结果。先把 5 变成 3，再把 3 变成 2。', '先移动左上竖棒到右上，再移动右下竖棒到左下。'],
    '第一步换上半边，第二步换下半边。两次平移就能把 5 拼成 2。', '分两步来，先看上半边，再看下半边。'),
  puzzle('parallel-twins', '同一招用两遍', 'medium', '2+2=6', 2, '3+3=6',
    ['哪两个一样的数相加等于 6？', '想想怎样把一个 2 变成 3，再对另一个 2 做同样的事。'],
    '把两个 2 的左下竖棒各移到自己的右下，就得到两个 3。'),
  squarePuzzle('two-walls', '分出三间房', 'medium', ['h00', 'h10', 'h20', 'h01', 'h11', 'h21', 'v00', 'v30', 'h02', 'h22'], 2, 3,
    ['h02', 'h22'], ['v10', 'v20'],
    ['上面的大长方形可以分成三个小方格。', '把最下面的两根横棒竖起来，做两道隔墙。'],
    '把底下两根横棒分别竖放在上排两个分界处。每道隔墙都由相邻两间房共用。'),
  puzzle('swap-four', '把两根一起送走', 'medium', '1-4=3', 2, '4-1=3',
    ['左右两个数字换个位置，结果就对了。', '4 比 1 多一横一竖，试着把它们都送给 1。'],
    '把 4 的左上竖棒和中间横棒移到 1 的相同位置，两个数字就交换了。'),
  puzzle('hat-and-turn', '先改符号再转弯', 'medium', '1+1=0', 2, '7-1=6',
    ['先用加号的一根棒给第一个 1 戴帽子。', '现在是 7 减 1，只要把 0 变成 6。'],
    '把加号竖棒横放到第一个 1 顶部，再将 0 的右上竖棒横放到中间。'),
  puzzle('make-five-six', '五加一等于六', 'medium', '0+1=5', 2, '5+1=6',
    ['中间的 1 和加号都不用动。', '最左边的 0 要变成 5，结果 5 要变成 6。'],
    '从最左边 0 取下右上和左下两根竖棒，一根横放在中间使它变成 5，另一根补到结果 5 的左下使它变成 6。'),
  puzzle('seven-and-nine', '七和九', 'medium', '0+7=3', 2, '2+7=9',
    ['中间的 7 不用动。', '让最左边的 0 变成 2，同时让结果 3 变成 9。'],
    '从最左边 0 取下右下和左上两根竖棒，一根横放在中间使它变成 2，另一根补到结果 3 的左上使它变成 9。'),
  puzzle('three-five-eight', '三五得八', 'medium', '0+5=6', 2, '3+5=8',
    ['中间的 5 不用动。', '把最左边的 0 变成 3，并把结果 6 补成 8。'],
    '从最左边 0 取下左上和左下两根竖棒，一根横放在中间使它变成 3，另一根补到结果 6 的右上使它变成 8。'),
  puzzle('make-zero', '凑出零', 'medium', '9-5=2', 2, '5-5=0',
    ['两个相同的数相减会怎样？', '把最左边的 9 变成 5。结果 2 的中间横棒也要移走。'],
    '取下 9 的右上竖棒和结果 2 的中间横棒，补到结果的左上和右下，拼出 0。'),
  puzzle('complete-eight', '补全八', 'medium', '8+1=3', 2, '9-1=8',
    ['中间的 1 可以保持不变。', '让加号变减号，让左侧的 8 变成 9；两根棒都交给结果。'],
    '把 8 的左下竖棒和加号的竖棒移到 3 的左上和左下，拼出 8。'),
  squarePuzzle('nested-squares', '大方格和小方格', 'medium',
    ['h00', 'h01', 'v00', 'v10', 'h10', 'h11', 'v20', 'h12', 'v11', 'v21'], 2, 2,
    ['h01', 'v10'], ['v01', 'h02'],
    ['大小不同的正方形可以同时存在，也可以共用边。', '保留右下的小方格，补齐左下方的大正方形外框。'],
    '把左上小方格的下边移到左下格的下边，再把左上小方格的右边移到左下格的左边。完成后有 1 个大正方形和右下方的 1 个小正方形。'),
  puzzle('twins', '一对双胞胎', 'medium', '8-6+8=5', 2, '0+6+0=6',
    ['两个 8 可以做同样的变化。', '各取走一个 8 的中间横棒：一根补给减号，另一根补给结果。'],
    '两个 8 各去掉中间横棒变成 0；两根棒转成竖棒，分别补成加号和结果 6。'),
  puzzle('three-friends', '一步加两步', 'high', '2-5=1', 3, '3-2=1',
    ['结果 1 可以不动。试试让前两个数变成相邻的数。', '把 2 变成 3 需要一步，把 5 变成 2 需要两步。'],
    '第一个 2 的左下竖棒移到右下。再把 5 的左上竖棒移到右上、右下竖棒移到左下。'),
  puzzle('build-four', '一根留下，一根送走', 'high', '1-2=3', 3, '1+3=4',
    ['先看结果。把 3 改成 4，会多出一根棒，可以送给谁？', '把结果的顶棒和底棒拿走，一根补在左上，一根送给减号。最后只要改中间的 2。'],
    '把结果 3 的顶棒竖放到它的左上，底棒竖放到减号中间，得到 1 加 2 等于 4。再把 2 的左下竖棒移到右下，等式就成立了。'),
  squarePuzzle('three-roofs', '给小屋盖屋顶', 'high', ['v00', 'v10', 'v20', 'v30', 'h01', 'h11', 'h21', 'h02', 'h12', 'h22'], 3, 3,
    ['h02', 'h12', 'h22'], ['h00', 'h10', 'h20'],
    ['找一排已经有四面竖墙的房子。', '保留中间一排横棒作地板，把最下排的三根搬到最上排。'],
    '把最底下三根横棒分别平移到最上面，封住三个开口，得到并排的三个小正方形。'),
  squarePuzzle('checkerboard-squares', '分出三个方格', 'high',
    ['h00', 'h01', 'v00', 'v10', 'h10', 'h11', 'v20', 'h02', 'v01', 'v11', 'h12', 'v21'], 3, 3,
    ['h00', 'v00', 'h12'], ['h21', 'v31', 'h22'],
    ['最初除了 4 个小正方形，还有 1 个大正方形。试试只保留斜着相邻的小正方形。', '保留上排中间和下排最左的两个方格；把 3 根棒用来补出下排最右的方格。'],
    '取下左上格的上边和左边，以及下排中间格的下边；用这三根棒补齐下排最右格的上边、右边和下边。最后留下上中、左下、右下共 3 个正方形。'),
  puzzle('three-minus-zero', '三减零', 'high', '0+0=7', 3, '3-0=3',
    ['中间的 0 可以保持不变。', '把加号变成减号；最左边和结果都要变成 3。'],
    '取下最左边 0 的左上、左下竖棒和加号竖棒，横放到最左边 0 的中间以及结果 7 的中间、底部，得到 3－0＝3。'),
  puzzle('three-plus-two', '三加二', 'high', '0+2=4', 3, '3+2=5',
    ['加号和中间的 2 不用动。', '让最左边的 0 变成 3，让结果 4 变成 5。'],
    '从最左边 0 取下左上、左下竖棒，再取下结果 4 的右上竖棒；把三根横放到最左边 0 的中间和结果的顶部、底部，得到 3＋2＝5。'),
  puzzle('four-five-nine', '四五得九', 'high', '0+5=4', 3, '4+5=9',
    ['中间的 5 和加号都不用动。', '最左边的 0 要变成 4，结果 4 要变成 9。'],
    '从最左边 0 取下顶部、底部和左下三根棒；一根横放在它的中间使它变成 4，另外两根补到结果 4 的顶部和底部使它变成 9。'),
  puzzle('seven-two-nine', '七加二等于九', 'high', '1+5=8', 3, '7+2=9',
    ['加号不动，但三个数字都要变。', '最左边 1 补成 7，中间 5 变成 2，结果 8 变成 9。'],
    '从中间 5 取下左上、右下竖棒，再从结果 8 取下左下竖棒；把三根分别补到最左边 1 的顶部和中间数字的右上、左下，得到 7＋2＝9。'),
  puzzle('borrow-from-tens', '从十位借棒', 'high', '55-34=33', 3, '39+34=73',
    ['中间的 34 不动；先想办法把结果的十位变成 7。', '结果十位移出的两根横棒，一根转成加号的竖棒，另一根补到 55 的个位。'],
    '把结果十位 3 的中间和底部横棒转成竖棒，一根把减号变成加号，一根补到 55 的个位 5 的右上使它变成 9；最后把十位 5 的左上竖棒移到它的右上使它变成 3。'),
  puzzle('two-pluses', '两次相加', 'high', '6+6-6=8', 3, '0+2+6=8',
    ['可以保留最后一个 6 和结果 8。', '让减号变加号；前两个 6 可以分别变成 0 和 2。'],
    '把第一个 6 的中间横棒移到它的右上变成 0；把第二个 6 的左上竖棒移到它的右上、右下竖棒移到减号中间，得到 2 和加号。'),
  puzzle('top-off', '给两个一加帽', 'high', '1+1=10', 3, '7+7=14',
    ['保持进位结果的十位，用同样的方法改变两个 1。', '给两个 1 各补一根顶端横棒，棒来自结果 0 的顶部和底部。'],
    '把结果 0 的顶端和底端横棒移到两个 1 顶端，拼成两个 7；最后把 0 的左下竖棒转成中间横棒，拼出 4。'),
];

const SEGMENTS = {
  0: 'abcdef', 1: 'bc', 2: 'abdeg', 3: 'abcdg', 4: 'bcfg',
  5: 'acdfg', 6: 'acdefg', 7: 'abc', 8: 'abcdefg', 9: 'abcdfg',
  '+': 'hv', '-': 'h', '=': 'ij',
};
const DIGIT_FOR = new Map(Object.entries(SEGMENTS).slice(0, 10).map(([digit, mask]) => [mask, digit]));
const METRICS = {
  a: [0, 14, 32, 0, '顶部横棒'], b: [20, 35, 31, 90, '右上竖棒'],
  c: [20, 77, 31, 90, '右下竖棒'], d: [0, 98, 32, 0, '底部横棒'],
  e: [-20, 77, 31, 90, '左下竖棒'], f: [-20, 35, 31, 90, '左上竖棒'],
  g: [0, 56, 32, 0, '中间横棒'], h: [0, 56, 29, 0, '横棒'],
  v: [0, 56, 29, 90, '竖棒'], i: [0, 50, 27, 0, '上方横棒'],
  j: [0, 62, 27, 0, '下方横棒'],
};
const HEIGHT = 112;
const isDigit = glyph => glyph >= '0' && glyph <= '9';
const glyphWidth = glyph => isDigit(glyph) ? 55 : 43;
const slotId = (index, part) => index + ':' + part;
const GRID = { cols: 3, rows: 2, cell: 44, left: 17, top: 12 };
const edgeId = (direction, column, row) => direction + column + row;

function gridSlots(edges) {
  const { cols, rows, cell, left, top } = GRID;
  const occupied = new Set(edges);
  const slots = [];
  for (let row = 0; row <= rows; row++) {
    for (let column = 0; column <= cols; column++) {
      for (const [part, vertical] of [['h', false], ['v', true]]) {
        if (vertical ? row === rows : column === cols) continue;
        const id = edgeId(part, column, row);
        const x = left + cell * (column + (vertical ? 0 : 0.5));
        const y = top + cell * (row + (vertical ? 0.5 : 0));
        slots.push({ id, part, x, y, length: cell - 5, angle: vertical ? 90 : 0,
          label: '第 ' + (row + 1) + ' 行第 ' + (column + 1) + ' 个交点' + (vertical ? '向下' : '向右'),
          occupied: occupied.has(id), fixed: false, hitX: x, hitY: y,
          hitWidth: vertical ? 17 : cell - 5, hitHeight: vertical ? cell - 5 : 17,
        });
      }
    }
  }
  return slots;
}

function checkSquares(question, occupied) {
  const covered = new Set();
  let count = 0;
  for (let side = 1; side <= Math.min(GRID.cols, GRID.rows); side++) {
    for (let row = 0; row <= GRID.rows - side; row++) {
      for (let column = 0; column <= GRID.cols - side; column++) {
        const perimeter = [];
        for (let index = 0; index < side; index++) {
          perimeter.push(edgeId('h', column + index, row), edgeId('h', column + index, row + side),
            edgeId('v', column, row + index), edgeId('v', column + side, row + index));
        }
        if (perimeter.every(id => occupied.has(id))) {
          count++;
          for (const id of perimeter) covered.add(id);
        }
      }
    }
  }
  if (count !== question.target) return invalid('现在有 ' + count + ' 个完整的正方形；目标是 ' + question.target + ' 个。');
  if (covered.size !== occupied.size) return invalid('正方形的数量对了，但还有火柴不在正方形的边上。');
  return { correct: true, message: '正确！拼出了 ' + count + ' 个正方形。' };
}

// Both the renderer and the validator use the same legal slot layout.
export function getMatchSlots(layout) {
  if (Array.isArray(layout)) return gridSlots(layout);
  let x = 9;
  return Array.from(layout).flatMap((glyph, index) => {
    const width = glyphWidth(glyph);
    const center = x + width / 2;
    x += width;
    // The two matches of a plus intersect. The hit area for its horizontal
    // match is off-center so the vertical match remains individually tappable.
    const parts = isDigit(glyph) ? 'abcdefg' : glyph === '=' ? 'ij' : 'hv';
    return Array.from(parts, part => {
      const [dx, y, length, angle, label] = METRICS[part];
      return { id: slotId(index, part), index, part, x: center + dx, y, length, angle, label,
        fixed: glyph === '=', occupied: SEGMENTS[glyph].includes(part),
        hitX: center + dx + (part === 'h' ? -9 : 0),
        hitY: y + (part === 'v' ? -4 : 0),
        hitWidth: part === 'h' ? 17 : angle ? 15 : 32,
        hitHeight: part === 'v' ? 37 : angle ? 31 : 18,
      };
    });
  });
}

function matchSet(equation) {
  return new Set(getMatchSlots(equation).filter(slot => slot.occupied).map(slot => slot.id));
}

export function moveMatch(slots, occupied, sourceId, targetId) {
  const source = slots.find(slot => slot.id === sourceId);
  const target = slots.find(slot => slot.id === targetId);
  if (!source || !target || source.fixed || target.fixed || !occupied.has(sourceId) || occupied.has(targetId)) return false;
  occupied.delete(sourceId);
  occupied.add(targetId);
  return true;
}

const countRelocated = (initial, occupied) => [...initial].filter(id => !occupied.has(id)).length;
const invalid = message => ({ correct: false, message });

export function checkBoard(question, occupied) {
  const slots = getMatchSlots(question.start);
  const initial = matchSet(question.start);
  const allowed = new Set(slots.map(slot => slot.id));
  if (occupied.size !== initial.size || [...occupied].some(id => !allowed.has(id)) ||
      slots.some(slot => slot.fixed && !occupied.has(slot.id))) {
    return invalid(Array.isArray(question.start) ? '请保留所有火柴，只能放在网格上的虚线空位。' : '请保留所有火柴，并让等号留在原位。');
  }
  const moved = countRelocated(initial, occupied);
  if (moved !== question.moves) return invalid('需要移动恰好 ' + question.moves + ' 根火柴；现在有 ' + moved + ' 根离开原位。');

  if (Array.isArray(question.start)) return checkSquares(question, occupied);
  let equation = '';
  for (const [index, glyph] of Array.from(question.start).entries()) {
    const active = parts => Array.from(parts).filter(part => occupied.has(slotId(index, part))).join('');
    if (isDigit(glyph)) {
      const digit = DIGIT_FOR.get(active('abcdefg'));
      if (digit === undefined) return invalid('有一组火柴还没有拼成完整的数字。');
      equation += digit;
    } else if (glyph === '=') {
      equation += '=';
    } else {
      const mask = active('hv');
      if (mask !== 'h' && mask !== 'hv') return invalid('运算符只能是加号或减号。');
      equation += mask === 'hv' ? '+' : '-';
    }
  }
  if (/(^|[-+=])0[0-9]/.test(equation)) return invalid('多位数不能以 0 开头。');
  const [left, right] = equation.split('=');
  const terms = left.match(/^[0-9]+|[+-][0-9]+/g);
  const sum = terms.reduce((total, term) => total + Number(term), 0);
  return sum === Number(right)
    ? { correct: true, message: '正确！' + equation.replaceAll('-', '−') + ' 成立。' }
    : invalid('现在的等式还不成立，再试一试。');
}

const COLORS = {
  empty: ['#bcb2a1', '#bcb2a1'], fixed: ['#8e6951', '#724b3c'],
  normal: ['#a96934', '#8f3929'], moved: ['#2f7465', '#225347'],
  selected: ['#2466a0', '#153a71'], shadow: '#e2d7c3',
};

function createThreeView(doc, stage, slots, width) {
  const canvas = doc.createElement('canvas');
  const context = canvas.getContext('webgl2', { alpha: true, antialias: true });
  if (!context) return null;
  let renderer;
  try {
    renderer = new THREE.WebGLRenderer({ canvas, context, alpha: true, antialias: true });
  } catch {
    return null;
  }
  const camera = new THREE.OrthographicCamera(0, width, 0, -HEIGHT, 0.1, 100);
  camera.position.z = 30;
  const scene = new THREE.Scene();
  const geometries = new Map();
  const materials = new Map();
  function addCapsule(slot, diameter, length, axisOffset, drop, z, color) {
    const key = diameter + ':' + length;
    if (!geometries.has(key)) geometries.set(key, new THREE.CapsuleGeometry(diameter / 2, length - diameter, 3, 8));
    if (!materials.has(color)) materials.set(color, new THREE.MeshBasicMaterial({ color }));
    const mesh = new THREE.Mesh(geometries.get(key), materials.get(color));
    mesh.rotation.z = slot.angle === 0 ? Math.PI / 2 : 0;
    mesh.position.set(slot.x + (slot.angle ? 0 : axisOffset), -slot.y - drop - (slot.angle ? axisOffset : 0), z);
    scene.add(mesh);
    return mesh;
  }
  const elements = slots.map(slot => {
    const level = slot.part === 'v' ? 4 : 0;
    return {
      guides: [-1, 1].map(side => addCapsule(slot, 1.65, slot.length / 2 - 2, side * slot.length / 4, 0, -2, COLORS.empty[0])),
      shadow: addCapsule(slot, 4.5, slot.length, 0, 1.6, level, COLORS.shadow),
      body: addCapsule(slot, 4, slot.length, 0, 0, level + 1, COLORS.normal[0]),
      tip: addCapsule(slot, 6, 8.2, -slot.length / 2 + 4, 0, level + 2, COLORS.normal[1]),
    };
  });
  canvas.className = 'mt-art';
  canvas.setAttribute('aria-hidden', 'true');
  stage.prepend(canvas);
  const view = doc.defaultView;
  return {
    draw(states) {
      elements.forEach(({ guides, shadow, body, tip }, index) => {
        const state = states[index];
        const shown = state !== 'empty';
        guides.forEach(guide => { guide.visible = !shown; });
        shadow.visible = body.visible = tip.visible = shown;
        if (!shown) return;
        const [wood, head] = COLORS[state];
        if (!materials.has(wood)) materials.set(wood, new THREE.MeshBasicMaterial({ color: wood }));
        if (!materials.has(head)) materials.set(head, new THREE.MeshBasicMaterial({ color: head }));
        body.material = materials.get(wood);
        tip.material = materials.get(head);
      });
      const bounds = stage.getBoundingClientRect();
      renderer.setPixelRatio(Math.min(view?.devicePixelRatio ?? 1, 2));
      renderer.setSize(Math.max(1, Math.round(bounds.width)), Math.max(1, Math.round(bounds.height)), false);
      renderer.render(scene, camera);
    },
    destroy() {
      geometries.forEach(geometry => geometry.dispose());
      materials.forEach(material => material.dispose());
      renderer.dispose();
      renderer.forceContextLoss();
    },
  };
}

// The board remains playable on devices where WebGL is disabled or unavailable.
function createSvgView(doc, stage, slots, width) {
  const make = name => doc.createElementNS('http://www.w3.org/2000/svg', name);
  const svg = make('svg');
  svg.classList.add('mt-art');
  svg.setAttribute('viewBox', '0 0 ' + width + ' ' + HEIGHT);
  svg.setAttribute('aria-hidden', 'true');
  const groups = slots.map(slot => {
    const group = make('g');
    group.setAttribute('transform', 'translate(' + slot.x + ' ' + slot.y + ') rotate(' + slot.angle + ')');
    function line(x1, x2, weight) {
      const node = make('line');
      node.setAttribute('x1', x1);
      node.setAttribute('x2', x2);
      node.setAttribute('stroke-width', weight);
      node.setAttribute('stroke-linecap', 'round');
      group.append(node);
      return node;
    }
    const edge = slot.length / 2 - 2;
    const guide = line(-edge, edge, 1.65);
    guide.setAttribute('stroke-dasharray', (edge - 2) + ' 4');
    guide.setAttribute('stroke', COLORS.empty[0]);
    const body = line(-edge, edge, 4);
    const tip = line(-edge + 1, -edge + 3.2, 6);
    svg.append(group);
    return { guide, body, tip };
  });
  stage.prepend(svg);
  return {
    draw(states) {
      groups.forEach(({ guide, body, tip }, index) => {
        const state = states[index];
        guide.style.display = state === 'empty' ? '' : 'none';
        body.style.display = tip.style.display = state === 'empty' ? 'none' : '';
        body.setAttribute('stroke', COLORS[state][0]);
        tip.setAttribute('stroke', COLORS[state][1]);
      });
    },
    destroy() {},
  };
}

export function mount(container, question, { onCheck, onReveal } = {}) {
  const doc = container.ownerDocument;
  const view = doc.defaultView;
  const slots = getMatchSlots(question.start);
  const initial = matchSet(question.start);
  const geometry = Array.isArray(question.start);
  const width = geometry ? 2 * GRID.left + GRID.cols * GRID.cell :
    Array.from(question.start).reduce((sum, glyph) => sum + glyphWidth(glyph), 18);
  let occupied = new Set(initial);
  let selected = null;
  let revealed = false;
  let alive = true;
  let drag = null;
  let suppressClick = false;

  const root = doc.createElement('div');
  root.className = 'mt-board';
  const stage = doc.createElement('div');
  stage.className = 'mt-stage';
  stage.style.aspectRatio = width + ' / ' + HEIGHT;
  stage.style.maxWidth = width * (geometry ? 2.3 : 1.5) + 'px';
  stage.setAttribute('role', 'group');
  root.append(stage);
  const ghost = doc.createElement('span');
  ghost.className = 'mt-ghost';
  ghost.setAttribute('aria-hidden', 'true');
  ghost.hidden = true;
  stage.append(ghost);

  const footer = doc.createElement('div');
  footer.className = 'mt-footer';
  const status = doc.createElement('span');
  status.className = 'mt-status';
  status.setAttribute('role', 'status');
  const counter = doc.createElement('span');
  counter.className = 'mt-count';
  footer.append(status, counter);
  root.append(footer);

  const buttons = new Map();
  for (const slot of slots) {
    if (slot.fixed) continue;
    const button = doc.createElement('button');
    button.type = 'button';
    button.className = 'mt-slot';
    button.dataset.slot = slot.id;
    button.tabIndex = -1;
    button.style.left = (slot.hitX - slot.hitWidth / 2) / width * 100 + '%';
    button.style.top = (slot.hitY - slot.hitHeight / 2) / HEIGHT * 100 + '%';
    button.style.width = slot.hitWidth / width * 100 + '%';
    button.style.height = slot.hitHeight / HEIGHT * 100 + '%';
    buttons.set(slot.id, button);
    stage.append(button);
  }
  const focusable = slots.filter(slot => !slot.fixed);
  buttons.get(focusable.find(slot => slot.occupied).id).tabIndex = 0;
  container.append(root);
  const art = createThreeView(doc, stage, slots, width) ?? createSvgView(doc, stage, slots, width);

  function draw() {
    if (!alive) return;
    art.draw(slots.map(slot => slot.fixed ? 'fixed' : !occupied.has(slot.id) ? 'empty' :
      selected === slot.id ? 'selected' : initial.has(slot.id) ? 'normal' : 'moved'));
  }

  function update() {
    draw();
    stage.setAttribute('aria-label', geometry ? '火柴网格：' + (revealed ? '已展示参考答案' : '目标 ' + question.target + ' 个正方形') :
      '火柴等式：' + (revealed ? question.solution : '起始 ' + question.start));
    for (const slot of focusable) {
      const button = buttons.get(slot.id);
      const filled = occupied.has(slot.id);
      const slotLabel = geometry ? slot.label : '第 ' + (slot.index + 1) + ' 格，' + slot.label;
      button.setAttribute('aria-label', slotLabel + '，' + (filled ? '有火柴' : '空位'));
      if (filled) button.setAttribute('aria-pressed', String(selected === slot.id));
      else button.removeAttribute('aria-pressed');
      button.dataset.state = filled ? (selected === slot.id ? 'selected' : 'filled') : 'empty';
    }
    counter.textContent = countRelocated(initial, occupied) + ' / ' + question.moves + ' 根离开原位';
    status.textContent = revealed ? '已展示参考答案，新增位置用绿色标出。' : selected ?
      '已选中：点击一个虚线空位放下。' : '先点火柴，再点虚线空位；鼠标也可以直接拖动。';
  }

  const idAt = element => element?.closest('.mt-slot')?.dataset.slot;
  function activate(id) {
    if (!buttons.has(id)) return;
    revealed = false;
    if (selected === id) selected = null;
    else if (occupied.has(id)) selected = id;
    else if (selected && moveMatch(slots, occupied, selected, id)) selected = null;
    update();
  }
  function onClick(event) {
    if (suppressClick && event.detail !== 0) {
      suppressClick = false;
      return;
    }
    activate(idAt(event.target));
  }
  function onPointerDown(event) {
    if (event.button !== 0 || !event.isPrimary) return;
    suppressClick = false;
    if (event.pointerType === 'touch') return;
    const id = idAt(event.target);
    if (!buttons.has(id) || !occupied.has(id)) return;
    drag = { id, pointer: event.pointerId, x: event.clientX, y: event.clientY, moved: false };
  }
  function onPointerMove(event) {
    if (drag?.pointer !== event.pointerId) return;
    if (!drag.moved) {
      if (Math.hypot(event.clientX - drag.x, event.clientY - drag.y) < 5) return;
      drag.moved = true;
      stage.setPointerCapture(event.pointerId);
      selected = drag.id;
      revealed = false;
      const source = focusable.find(slot => slot.id === drag.id);
      ghost.style.width = source.length / width * 100 + '%';
      ghost.style.transform = 'translate(-50%, -50%) rotate(' + source.angle + 'deg)';
      ghost.hidden = false;
      update();
    }
    const bounds = stage.getBoundingClientRect();
    ghost.style.left = event.clientX - bounds.left + 'px';
    ghost.style.top = event.clientY - bounds.top + 'px';
  }
  function onPointerUp(event) {
    if (drag?.pointer !== event.pointerId) return;
    const { id, moved } = drag;
    drag = null;
    ghost.hidden = true;
    if (!moved) return;
    suppressClick = true;
    const target = doc.elementFromPoint(event.clientX, event.clientY);
    if (stage.contains(target) && moveMatch(slots, occupied, id, idAt(target))) selected = null;
    update();
  }
  function onPointerCancel(event) {
    if (drag?.pointer !== event.pointerId) return;
    drag = null;
    ghost.hidden = true;
  }
  function onFocus(event) {
    for (const [id, button] of buttons) button.tabIndex = id === idAt(event.target) ? 0 : -1;
  }
  function onKeyDown(event) {
    if (event.key === 'Escape' && selected) {
      selected = null;
      update();
      return;
    }
    const arrows = { ArrowUp: [0, -1], ArrowRight: [1, 0], ArrowDown: [0, 1], ArrowLeft: [-1, 0] };
    const direction = arrows[event.key];
    const current = focusable.find(slot => slot.id === idAt(event.target));
    if (!direction || !current) return;
    event.preventDefault();
    let best = null;
    let bestScore = Infinity;
    for (const slot of focusable) {
      const dx = slot.hitX - current.hitX;
      const dy = slot.hitY - current.hitY;
      const [x, y] = direction;
      const forward = dx * x + dy * y;
      if (forward <= 0) continue;
      const score = forward + 2 * Math.abs(dx * y - dy * x);
      if (score < bestScore) { best = slot; bestScore = score; }
    }
    if (best) buttons.get(best.id).focus();
  }

  const listen = { click: onClick, pointerdown: onPointerDown, pointermove: onPointerMove,
    pointerup: onPointerUp, pointercancel: onPointerCancel, lostpointercapture: onPointerCancel,
    focusin: onFocus, keydown: onKeyDown };
  for (const [type, handler] of Object.entries(listen)) stage.addEventListener(type, handler);
  const observer = view?.ResizeObserver ? new view.ResizeObserver(draw) : null;
  if (observer) observer.observe(stage);
  else view?.addEventListener('resize', draw);
  update();

  return {
    check() {
      const result = checkBoard(question, occupied);
      if (alive) onCheck?.(result);
      return result;
    },
    reveal() {
      if (!alive) return;
      drag = null;
      ghost.hidden = true;
      selected = null;
      occupied = matchSet(question.solution);
      revealed = true;
      update();
      onReveal?.();
    },
    destroy() {
      if (!alive) return;
      alive = false;
      drag = null;
      observer?.disconnect();
      if (!observer) view?.removeEventListener('resize', draw);
      for (const [type, handler] of Object.entries(listen)) stage.removeEventListener(type, handler);
      art.destroy();
      root.remove();
    },
  };
}
