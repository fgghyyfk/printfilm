import { bookPlans } from './bookPlans.ts'
import { bookLessons } from './books.ts'
import type { LessonScene } from './stage.ts'
import { topics } from './subjects.ts'

// 学期编号按一年级上到高三下排列。每个例题同时生成板书与模型，换数时一起更新。
export type Model =
  | { kind: 'sequence', labels: string[], subject: string, title: string, setting?: number, demo?: LessonScene }
  | { kind: 'tiles', cols: number, rows: number, count: number, gold: number, rectangle?: boolean }
  | { kind: 'pie', parts: number, gold: number }
  | { kind: 'bars', values: number[], mean?: boolean, link?: boolean }
  | { kind: 'axis', start: number, end: number }
  | { kind: 'angle', degrees: number, opposite?: boolean }
  | { kind: 'triangle', width: number, height: number, squares?: boolean, proof?: boolean }
  | { kind: 'blocks', x: number, y: number, z: number, diagonal?: boolean }
  | { kind: 'round', radius: number, height: number, cone?: boolean }
  | { kind: 'plot', points: number[][], mark: number[], extra?: number[][] }
  | { kind: 'ellipse', a: number, b: number, angle: number }

function tiles(cols: number, rows: number, count = cols * rows, gold = cols): Model {
  return { kind: 'tiles', cols, rows, count, gold }
}
function pie(parts: number, gold: number): Model { return { kind: 'pie', parts, gold } }
function bars(values: number[], mean = false, link = false): Model { return { kind: 'bars', values, mean, link } }
function axis(start: number, end: number): Model { return { kind: 'axis', start, end } }
function angle(degrees: number, opposite = false): Model { return { kind: 'angle', degrees, opposite } }
function triangle(width: number, height: number, squares = false): Model { return { kind: 'triangle', width, height, squares } }
function blocks(x: number, y: number, z: number, diagonal = false): Model { return { kind: 'blocks', x, y, z, diagonal } }
function round(radius: number, height = 0, cone = false): Model { return { kind: 'round', radius, height, cone } }
function plot(points: number[][], mark: number[], extra?: number[][]): Model { return { kind: 'plot', points, mark, extra } }
function curve(fn: (x: number) => number, from: number, to: number) {
  return Array.from({ length: 81 }, (_, i) => {
    const x = from + (to - from) * i / 80
    return [x, fn(x)]
  })
}
const fmt = (n: number) => +n.toFixed(2)
const rad = (n: number) => n * Math.PI / 180
const example = (model: Model, formula: string, ...steps: [string, string, string]) => ({ model, formula, steps })

function lesson(term: number, title: string, parameter: string, min: number, max: number, initial: number,
  build: (n: number) => ReturnType<typeof example>, subject = '数学') {
  const stage = term <= 12 ? '小学' : term <= 18 ? '初中' : '高中'
  const grade = Math.ceil(term / 2)
  const year = grade <= 9 ? '一二三四五六七八九'[grade - 1] + '年级' : '高' + '一二三'[grade - 10]
  return { subject, term, stage, year, semester: year + (term % 2 ? '上' : '下') + '学期',
    title, parameter, min, max, initial, example: build }
}

const courses = [
  lesson(1, '数一数，分一分', '黄色方块', 1, 9, 4, n => example(tiles(5, 2, 10, n), `${10-n} + ${n} = 10`,
    '每排有 5 个方块，两排一共几个？', `数出 ${n} 个黄色方块，剩下的都是蓝色。`, `10 可以分成 ${10-n} 和 ${n}。换个数再试试。`)),
  lesson(1, '凑十法', '第二个加数', 3, 9, 5, n => example(tiles(10, 2, 8+n, n), `8 + ${n} = 10 + ${n-2} = ${8+n}`,
    '第一排先摆 8 个，还差几个就满 10 个？', `把 ${n} 拆成 2 和 ${n-2}，先拿 2 个补满第一排。`, `再数第二排的 ${n-2} 个，合起来是 ${8+n}。`)),
  lesson(1, '认识立体图形', '横排个数', 1, 4, 2, n => example(blocks(n, 2, 2), `一共 ${4*n} 个小正方体`,
    '转动模型，看看正面、侧面和上面。', `每层有两排，每排 ${n} 个。`, n===2 ? '长、宽、高一样，拼成了一个大正方体。' : '三条边不全一样长，拼成了长方体。')),
  lesson(2, '破十法退位减法', '减数', 4, 9, 7, n => example(tiles(10, 2, 13-n, 3), `13 − ${n} = ${10-n} + 3 = ${13-n}`,
    '把 13 拆成 10 和 3，先留下黄色的 3 个。', `从 10 里面拿走 ${n} 个，蓝色还剩 ${10-n} 个。`, '把刚才留下的 3 个加回来。')),
  lesson(2, '十位和个位', '个位', 1, 9, 6, n => example(tiles(10, 3, 20+n, n), `2 个十和 ${n} 个一是 ${20+n}`,
    '一排凑满 10 个就记作一个十。', `两排是 20，还有 ${n} 个没凑满一排。`, '十位写 2，个位写剩下的个数。')),
  lesson(2, '两位数加一位数', '加数', 1, 9, 6, n => example(tiles(10, 4, 26+n, n), `26 + ${n} = ${26+n}`,
    '先找出 2 个十和 6 个一。', `把黄色方块接上去，个位一共有 ${6+n} 个一。`, n>=4 ? '满十就进一，十位变成 3。' : '还不够十，十位不变。')),
  lesson(3, '乘法与连加', '每排个数', 2, 9, 5, n => example(tiles(n, 3), `${n} + ${n} + ${n} = ${n} × 3 = ${3*n}`,
    `一排有 ${n} 个，三排一样多。`, '把三排的个数加起来。', `3 个 ${n} 相加，可以用乘法算。`)),
  lesson(3, '平均分与除法', '组数', 2, 6, 4, n => example(tiles(3, n), `${3*n} ÷ ${n} = 3`,
    `把 ${3*n} 个方块平均分给 ${n} 人。`, '每人拿一排，每排必须一样多。', '数一数黄色这一排，每人得到 3 个。')),
  lesson(3, '厘米与米', '米数', 1, 5, 2, n => example(tiles(10,n), `${n} 米 = ${100*n} 厘米`,
    '每块代表 10 厘米。', '一排 10 块拼成 100 厘米，正好 1 米。', `${n} 排共有 ${n} 个 100 厘米。`)),
  lesson(4, '有余数的除法', '方块总数', 9, 23, 14, n => example(tiles(4,Math.ceil(n/4),n,n%4), `${n} ÷ 4 = ${Math.floor(n/4)} 余 ${n%4}`,
    '每 4 个摆一排，能摆满几排？', `摆满 ${Math.floor(n/4)} 排后，剩下 ${n%4} 个。`, '余数要比 4 小，否则还能再摆一排。')),
  lesson(4, '倍的认识', '倍数', 2, 6, 3, n => example(bars([2,2*n]), `2 × ${n} = ${2*n}`,
    '小柱有 2 格，把它当作一份。', `大柱里放得下 ${n} 份。`, `大柱的高度是小柱的 ${n} 倍。`)),
  lesson(4, '百位与千位', '百位', 1, 9, 5, n => example(tiles(10, 2, 10+n, n), `1000 + ${100*n} = ${1000+100*n}`,
    '每块表示一百。', '十个一百合起来就是一千。', `再加 ${n} 个一百，十位、个位用 0 占位。`)),
  lesson(5, '几分之几', '取出份数', 1, 8, 3, n => example(pie(8,n), `${n} 个 1/8 = ${n}/8`,
    '把整个圆平均分成 8 份。', `每份都是八分之一，数出黄色的 ${n} 份。`, '分母表示平均分的份数，分子表示取出的份数。')),
  lesson(5, '观察物体', '积木高度', 1, 4, 3, n => example(blocks(3,n,2), `正面 ${3*n} 格，侧面 ${2*n} 格`,
    '从正面看，一排能看见 3 格。', '转到侧面，一排只能看见 2 格。', '从上往下看，底下的积木会被遮住。')),
  lesson(5, '多位数乘一位数', '乘数', 2, 6, 4, n => example(tiles(12,n), `12 × ${n} = ${10*n} + ${2*n} = ${12*n}`,
    '每排 12 个，想成 10 个和 2 个。', `${n} 排先数整十的部分，再数剩下的部分。`, '把两部分的积相加。')),
  lesson(6, '长方形的面积', '长', 2, 9, 5, n => example(tiles(n, 3), `${n} × 3 = ${3*n} 平方厘米`,
    '每个小正方形的面积是 1 平方厘米。', `每排 ${n} 个，一共有 3 排。`, '长乘宽就能算出铺满它的方格数。')),
  lesson(6, '长方形的周长', '长', 3, 8, 6, n => example(tiles(n,3), `(${n} + 3) × 2 = ${2*n+6} 厘米`,
    '每格边长 1 厘米，只沿最外面走一圈。', `两条长边各 ${n} 厘米，两条宽边各 3 厘米。`, '一长一宽算一组，一共有两组。')),
  lesson(6, '收集与整理数据', '第三组人数', 1, 9, 7, n => example(bars([4,6,n]), `4 + 6 + ${n} = ${10+n} 人`,
    '把每位同学只记入一组。', '柱子的高低表示人数多少。', '把三组人数相加，核对有没有漏记。')),
  lesson(7, '角的度量', '角度（°）', 10, 180, 65, n => example(angle(n), `${n}° · ${n<90?'锐角':n===90?'直角':n<180?'钝角':'平角'}`,
    '让角的一条边对准水平向右的零刻度。', '从这条边起逆时针转，看两条边张开多大。', '与 90° 和 180° 比一比，判断角的类型。')),
  lesson(7, '条形统计图', '周三本数', 1, 12, 9, n => example(bars([5,8,n]), `周三与周一相差 ${Math.abs(n-5)} 本`,
    '从左到右是周一、周二、周三的借书量。', '三根柱子从同一条基线量起。', '用较大的数减去较小的数，就得到相差的本数。')),
  lesson(7, '积的变化规律', '扩大倍数', 2, 6, 3, n => example(bars([24,24*n]), `12 × ${2*n} = 24 × ${n} = ${24*n}`,
    '先算 12 × 2，得到 24。', `第一个因数不变，第二个因数变成原来的 ${n} 倍。`, '比较两根柱子，积也扩大了相同倍数。')),
  lesson(8, '平均数', '第三个数', 1, 10, 8, n => example(bars([4,6,n],true), `(4 + 6 + ${n}) ÷ 3 ${(10+n)%3?'≈':'='} ${fmt((10+n)/3)}`,
    '想象把三根柱子拆开，合在一起。', '把总数平均分成 3 份。', '横线就是每一份的高度，高出的部分恰好补上不足。')),
  lesson(8, '小数的意义', '十分之一的个数', 1, 9, 4, n => example(tiles(10,1,10,n), `${n}/10 = 0.${n}`,
    '把一整条看成 1，平均分成 10 份。', '每份是 0.1。', `黄色有 ${n} 份，十分位就写 ${n}。`)),
  lesson(8, '乘法分配律', '排数', 2, 7, 4, n => example(tiles(5,n,5*n,5), `5 × (${n-1} + 1) = ${5*(n-1)} + 5 = ${5*n}`,
    '每排 5 个，先把最后一排单独拿出来。', '两部分分别乘 5，再把积相加。', '合起来算或拆开算，方块总数相同。')),
  lesson(9, '三角形的面积', '底边', 2, 8, 6, n => example(triangle(n,4), `${n} × 4 ÷ 2 = ${2*n}`,
    '沿着长方形的对角线切开。', '两个直角三角形完全一样，每个占长方形的一半。', '底乘对应的高，再除以 2。')),
  lesson(9, '用数对确定位置', '列号', 1, 7, 4, n => example(plot([[n,0],[n,3]],[n,3],[[0,3],[n,3]]), `第 ${n} 列，第 3 行 → (${n}, 3)`,
    '从左到右数列，从下到上数行。', `先走到第 ${n} 列，再往上找到第 3 行。`, '数对的第一个数表示列，第二个数表示行。')),
  lesson(9, '可能性的大小', '黄色格数', 1, 7, 5, n => example(pie(8,n), `黄 ${n} 格，蓝 ${8-n} 格`,
    '转盘分成 8 个一样大的格，指针落在每格的机会相同。', '比较两种颜色各占几格。', n===4?'两种颜色的可能性一样大。':`落在${n>4?'黄色':'蓝色'}的可能性更大，但一次的结果仍不确定。`)),
  lesson(10, '长方体的体积', '层数', 1, 5, 3, n => example(blocks(4,n,3), `4 × 3 × ${n} = ${12*n} 立方厘米`,
    '每块都是棱长 1 厘米的小正方体。', '底层有 3 排，每排 4 块，一层就是 12 块。', `把 ${n} 层叠起来，体积就是底面积乘高。`)),
  lesson(10, '分数的基本性质', '扩大倍数', 2, 6, 3, n => example(pie(2*n,n), `1/2 = ${n}/${2*n}`,
    '先想象一块圆饼对半分。', `把每一半再平均分成 ${n} 份。`, '分子和分母同乘一个非零数，分数大小不变。')),
  lesson(10, '折线统计图', '第四天气温', 14, 26, 23, n => example(bars([16,21,19,n],false,true), `第 4 天比前一天${n===19?'不变':(n>19?'升高':'降低')+Math.abs(n-19)+'℃'}`,
    '按日期先后标出每天的气温。', '依次连接相邻两天的数据点。', '看最后一段的方向，再算两天气温相差多少。')),
  lesson(11, '圆的周长', '半径', 1, 6, 3, n => example(round(n), `C = 2π × ${n} = ${2*n}π`,
    '从圆心到圆周的线段是半径。', `经过圆心的直径长 ${2*n}，等于两倍半径。`, '圆周长与直径的比是圆周率 π。')),
  lesson(11, '百分数', '涂色格数', 1, 100, 35, n => example(tiles(10,10,100,n), `${n}/100 = ${n}%`,
    '整块方阵有 100 格。', '每一格占整体的 1%。', `黄色占 ${n}%，蓝色占 ${100-n}%。`)),
  lesson(11, '比与按比分配', '黄块份数', 1, 6, 3, n => example(tiles(4,n+2,4*(n+2),4*n), `黄与蓝的比为 ${4*n}∶8 = ${n}∶2`,
    '一排 4 块，代表一份。', `黄色 ${n} 份，蓝色 2 份。`, '比的前项和后项同时除以 4，比值不变。')),
  lesson(12, '圆柱的体积', '高', 1, 7, 5, n => example(round(2,n), `V = π × 2² × ${n} = ${4*n}π`,
    '圆柱的底面半径为 2，底面积是 4π。', `沿高叠起 ${n} 层，每层厚度为 1。`, '圆柱体积等于底面积乘高。')),
  lesson(12, '圆锥与圆柱', '高', 1, 6, 4, n => example(round(3,n,true), `V锥 = 9π × ${n} ÷ 3 = ${3*n}π`,
    '观察外框和圆锥，它们的底面相同，高也相同。', `先算出外框圆柱的体积 ${9*n}π。`, '等底等高时，圆锥体积是圆柱的三分之一。')),
  lesson(12, '负数与温度', '气温（℃）', -8, 8, -3, n => example(axis(0,n), `${n}℃，距零点 ${Math.abs(n)} 格`,
    '把 0℃ 当作温度的分界。', '零上往右，零下往左，每格 1℃。', n===0?'现在恰好在零点。':`现在是零${n>0?'上':'下'} ${Math.abs(n)}℃。`)),

  lesson(13, '数轴与绝对值', '有理数', -8, 8, -5, n => example(axis(0,n), `|${n}| = ${Math.abs(n)}`,
    '以原点为起点，向右为正方向。', '数一数标记点和原点相隔几格。', '绝对值表示到原点的距离，不能是负数。')),
  lesson(13, '有理数加法', '加数', -5, 9, 5, n => example(axis(-3,n-3), `−3 + (${n}) = ${n-3}`,
    '把起点放在 −3。', n===0?'加零时位置不变。':`向${n>0?'右':'左'}移动 ${Math.abs(n)} 格。`, '终点对应的数就是和。')),
  lesson(13, '一元一次方程', '等式右边', 4, 10, 8, n => example(axis(n,n-3), `x + 3 = ${n}  →  x = ${n-3}`,
    '一个数向右走 3 格到达标记的起点。', '两边同时减 3，相当于从已知数往左退 3 格。', `代回检查，${n-3} + 3 = ${n}。`)),
  lesson(14, '相交线与对顶角', '夹角（°）', 20, 160, 60, n => example(angle(n,true), `对顶角 = 180° − ${180-n}° = ${n}°`,
    '两条直线相交，形成两对对顶角。', `相邻两个角组成平角，邻角是 ${180-n}°。`, '对面的角与原角有相同的补角，所以相等。')),
  lesson(14, '平面直角坐标系', '横坐标', -6, 6, -3, n => example(plot([[n,0],[n,3]],[n,3],[[0,3],[n,3]]), `P(${n}, 3)`,
    '先在 x 轴上找到横坐标。', '沿着竖直方向向上移动 3 个单位。', n===0?'横坐标是 0，点在 y 轴上。':`点在第${n>0?'一':'二'}象限。`)),
  lesson(14, '算术平方根', '正方形边长', 1, 8, 5, n => example(tiles(n,n), `√${n*n} = ${n}`,
    '数出正方形一共有多少个单位格。', '面积等于边长的平方。', '从面积反求边长时，取非负的平方根。')),
  lesson(15, '全等三角形', '直角边', 2, 8, 5, n => example(triangle(n,3), `两条直角边分别为 ${n} 和 3`,
    '沿对角线把长方形分成两个三角形。', '两组直角边分别相等，夹角都是 90°。', '根据边角边判定，两三角形全等。')),
  lesson(15, '轴对称与坐标', '到对称轴的距离', 1, 6, 4, n => example(plot([[-n,2],[n,2]],[n,2],[[0,-1],[0,4]]), `(−${n}, 2) ↔ (${n}, 2)`,
    '用 y 轴做对称轴。', '两个点的连线被对称轴垂直平分。', '横坐标互为相反数，纵坐标不变。')),
  lesson(15, '提公因式法', '公共因数', 2, 7, 4, n => example(tiles(n,5,5*n,2*n), `${n} × 3 + ${n} × 2 = ${n} × (3 + 2)`,
    '蓝色占 3 排，黄色占 2 排。', `每排都有 ${n} 格，它是两项的公因数。`, '把公因数提到括号外，括号里留下两项各自的因数。')),
  lesson(16, '勾股定理', '直角边 a', 2, 6, 3, n => example(triangle(n,4,true), `c² = ${n}² + 4² = ${n*n+16}`,
    '在直角三角形的三条边外分别作正方形。', `两块小正方形面积分别是 ${n*n} 和 16。`, '它们的面积之和等于斜边上正方形的面积。')),
  lesson(16, '一次函数的斜率', '斜率 k', 1, 4, 2, n => example(plot([[-2,1-2*n],[2,1+2*n]],[1,1+n],[[0,1],[1,1],[1,1+n]]), `y = ${n}x + 1`,
    '直线经过纵轴上的点 (0, 1)。', `向右走 1 格，向上走 ${n} 格。`, '纵向变化量除以横向变化量就是斜率。')),
  lesson(16, '数据的极差', '最后一个数', 1, 12, 10, n => example(bars([3,6,7,n]), `极差 = ${Math.max(7,n)} − ${Math.min(3,n)} = ${Math.max(7,n)-Math.min(3,n)}`,
    '从四根柱子中找出最高和最低的。', '用最大值减去最小值。', '极差只看两端，不能反映中间各数的分布。')),
  lesson(17, '二次函数的顶点', '水平位移 h', -3, 3, 2, n => example(plot(curve(x=>(x-n)**2,n-2.5,n+2.5),[n,0],[[n,0],[n,6]]), `y = (x − (${n}))²`,
    '从 y = x² 出发，保持开口形状。', `对称轴移到 x = ${n}。`, `当 x = ${n} 时平方项为零，顶点为 (${n}, 0)。`)),
  lesson(17, '反比例函数', '横坐标 x', 1, 6, 3, n => example(plot(curve(x=>6/x,1,6),[n,6/n],[[0,6/n],[n,6/n],[n,0]]), `x = ${n}，y = 6/${n}`,
    '只看 y = 6/x 在第一象限的一段。', '沿着曲线移动点，观察它向两轴作出的垂线。', '矩形宽和高的乘积始终是 6。')),
  lesson(17, '圆心角与弧长', '圆心角（°）', 15, 180, 90, n => example(angle(n), `弧长 = ${n}/360 × 6π`,
    '设圆的半径为 3，整圆周长为 6π。', '圆心角占一周的几分之几，对应弧就占圆周的几分之几。', '把整圆周长乘这个比例。')),
  lesson(18, '相似三角形', '放大倍数', 2, 5, 2, n => example(plot([[0,0],[3*n,0],[3*n,2*n],[0,0]],[3*n,2*n],[[0,0],[3,0],[3,2],[0,0]]), `相似比 ${n}∶1，面积比 ${n*n}∶1`,
    '两个直角三角形还共用一个锐角，因此相似。', '对应边按同一倍数放大。', '底和高各乘一次放大倍数，所以面积比是相似比的平方。')),
  lesson(18, '锐角三角函数', '对边', 1, 6, 3, n => example(triangle(4,n), `tan α = ${n}/4 = ${n/4}`,
    '取左下方的锐角为 α。', '找到对面的竖直边和相邻的水平直角边。', '对边除以邻边就是这个锐角的正切。')),
  lesson(18, '古典概率', '有利结果数', 1, 6, 2, n => example(pie(6,n), `P(黄色) = ${n}/6`,
    '转盘的六个区域大小相同，假设每格等可能。', '数出所有落在黄色区域的结果。', '用有利结果数除以全部等可能结果数。')),

  lesson(19, '指数函数', '指数 x', -2, 3, 2, n => example(plot(curve(x=>2**x,-3,3),[n,2**n]), `2^(${n}) = ${2**n}`,
    '图像经过 (0, 1)，函数值始终为正。', '横坐标每增加 1，函数值就乘 2。', '向左每退一格，函数值就除以 2。')),
  lesson(19, '对数与指数互逆', '指数', -2, 3, 2, n => example(plot(curve(x=>Math.log2(x),0.2,8),[2**n,n]), `log₂ ${2**n} = ${n}`,
    '对数问的是底数要乘方到几次。', `2 的 ${n} 次方等于 ${2**n}。`, '把幂当作横坐标，指数当作纵坐标。')),
  lesson(19, '单位圆与正弦', '转角（°）', 0, 360, 60, n => example(angle(n), `sin ${n}° ≈ ${fmt(Math.sin(rad(n)))}`,
    '从单位圆的最右端开始逆时针旋转。', '观察终点在竖直方向的有向高度。', '单位圆上终点的纵坐标就是正弦值。')),
  lesson(20, '平面向量加法', '第二段高度', 1, 6, 3, n => example(plot([[0,0],[4,0],[4,n]],[4,n],[[0,0],[4,n]]), `(4, 0) + (0, ${n}) = (4, ${n})`,
    '先沿 x 轴正方向走 4 个单位。', '把第二个向量的起点接到第一个向量的终点。', '从最初起点指向最终位置，就是向量和。')),
  lesson(20, '复数的模', '虚部 b', -5, 5, 4, n => example(plot([[0,0],[3,n]],[3,n],[[0,0],[3,0],[3,n]]), `|3 + (${n})i| = √${9+n*n}`,
    '横轴为实轴，纵轴为虚轴。', `复数对应的点是 (3, ${n})。`, '模是点到原点的距离，用两坐标的平方和开方求出。')),
  lesson(20, '空间几何体的对角线', '高', 1, 6, 4, n => example(blocks(3,n,4,true), `d = √(3² + 4² + ${n}²) = √${25+n*n}`,
    '从底面一个顶点连到对面的顶点。', '用勾股定理求出底面对角线长 5。', '底面对角线与高垂直，再用一次勾股定理。')),
  lesson(21, '椭圆的焦点', '参数角（°）', 0, 360, 50, n => example({kind:'ellipse',a:5,b:3,angle:n}, `PF₁ + PF₂ = 10，x ≈ ${fmt(5*Math.cos(rad(n)))}`,
    '半长轴为 5，半短轴为 3，两焦点离中心均为 4。', '移动椭圆上的点 P，观察两条焦半径此消彼长。', '到两个焦点的距离之和始终等于长轴长。')),
  lesson(21, '直线与圆的位置关系', '圆心到直线的距离', 0, 5, 2, n => example(plot(Array.from({length:81},(_,i)=>[3*Math.cos(i*Math.PI/40),3*Math.sin(i*Math.PI/40)]),[0,n],[[-4,n],[4,n]]), `d = ${n}，r = 3，${n<3?'相交':n===3?'相切':'相离'}`,
    '圆心取原点，半径固定为 3。', '水平直线到圆心的距离等于纵截距的绝对值。', '距离小于、等于、大于半径时分别有两个、一个、零个交点。')),
  lesson(21, '空间向量的模', '竖直分量', 1, 6, 3, n => example(blocks(2,n,3,true), `|(2, 3, ${n})| = √${13+n*n}`,
    '从同一顶点出发，沿三条互相垂直的方向分解。', '水平面内的投影长度平方为 2² + 3²。', '再加竖直分量的平方，最后开平方。')),
  lesson(22, '等差数列', '公差 d', 1, 5, 2, n => example(bars([2,2+n,2+2*n,2+3*n,2+4*n]), `a₅ = 2 + 4 × ${n} = ${2+4*n}`,
    '首项是 2，从左向右依次看各项。', '相邻两项的差不变。', '从第一项到第五项经过四次相加。')),
  lesson(22, '导数与切线', '切点横坐标', -2, 2, 1, n => example(plot(curve(x=>x*x,-2.5,2.5),[n,n*n],[[n-1,n*n-2*n],[n+1,n*n+2*n]]), `f′(${n}) = 2 × (${n}) = ${2*n}`,
    '在曲线 y = x² 上选一个点。', '割线另一端无限靠近这个点，斜率的极限为 2x。', '切线斜率就是函数在该点的导数。')),
  lesson(22, '离散型随机变量的期望', '获奖格数', 1, 9, 4, n => example(pie(10,n), `E(X) = 10 × ${n}/10 = ${n}`,
    '十格等可能，黄色得 10 分，蓝色得 0 分。', '将两种得分分别乘各自的概率。', '相加得到期望，它反映大量重复试验中的平均得分。')),
  lesson(23, '复习 · 函数零点', '常数 k', 1, 4, 2, n => example(plot(curve(x=>x*x-n,-2.5,2.5),[Math.sqrt(n),0],[[-Math.sqrt(n),0],[Math.sqrt(n),0]]), `x² − ${n} = 0，x = ±√${n}`,
    '把抛物线 y = x² 向下平移 k 个单位。', '寻找图像与横轴的两个交点。', '交点的横坐标就是方程的两个实根。')),
  lesson(23, '复习 · 等比数列求和', '项数', 2, 6, 4, n => example(bars(Array.from({length:n},(_,i)=>2**i)), `S = 2^${n} − 1 = ${2**n-1}`,
    '从 1 开始，每一项是上一项的两倍。', '把和式乘 2，每项都变成后一项。', '两式相减，中间各项抵消，只剩下一尾一首的差。')),
  lesson(23, '复习 · 三角函数周期', '角频率 ω', 1, 4, 2, n => example(plot(curve(x=>Math.sin(n*x),0,2*Math.PI),[Math.PI/(2*n),1]), `y = sin(${n}x)，T = 2π/${n}`,
    '横轴从 0 到 2π，找出相邻两个同向过零点。', '观察区间里有几次完整的起伏。', '自变量增加 2π/ω 时，相位刚好增加 2π。')),
  lesson(24, '综合 · 矩形面积最值', '矩形长', 1, 9, 4, n => example(tiles(n,10-n), `S = ${n} × ${10-n} = ${n*(10-n)}`,
    '周长固定为 20，长与宽的和就是 10。', '面积写成 x(10 − x)，配方得 25 − (x − 5)²。', '当长宽都等于 5 时，面积最大，为 25。')),
  lesson(24, '综合 · 切线与截距', '切点横坐标', -2, 2, 2, n => example(plot(curve(x=>x*x,-2.5,2.5),[n,n*n],[[0,-n*n],[n || 2,n*n]]), `y = ${2*n}x − ${n*n}`,
    '在 y = x² 上取点 (t, t²)。', '切线斜率为 2t，代入点斜式得到 y − t² = 2t(x − t)。', '令 x 为 0，得到纵截距 −t²。')),
  lesson(24, '综合 · 独立事件', '第一次有利结果数', 1, 5, 3, n => example({kind:'tiles',cols:6,rows:6,count:36,gold:n*2,rectangle:true}, `P = ${n}/6 × 2/6 = ${2*n}/36`,
    '独立掷两次公平骰子，36 个有序数对等可能。', `第一次点数不超过 ${n}，第二次不超过 2。`, '同时满足两个条件的概率等于各自概率的乘积。')),
]

function sequence({ subject, term, title, labels, steps }:typeof topics[number], demo?:LessonScene) {
  return lesson(term, title, '讲解步骤', 1, 3, 3, focus => example(
    { kind: 'sequence', labels, subject, title, demo }, labels[focus - 1],
    steps[0], steps[1], steps[2],
  ), subject)
}
const otherSubjects = topics.map(row=>sequence(row))
// 新增课程追加在既有课号之后，已分享的链接继续指向原课。
const additions = [
  lesson(1, '5 以内数的加减', '拿走几个', 1, 5, 2, n => example(tiles(5, 1, 5, n), `5 − ${n} = ${5-n}`,
    '摆出五个小方块，挨个数一数。', `把黄色的 ${n} 个移到一旁。蓝色还剩几个？`, `剩下 ${5-n} 个。再加回刚才移走的，就又有五个了。`)),
  lesson(1, '11 到 20 的组成', '再添几个', 1, 10, 4, n => example(tiles(10, 2, 10+n, n), `10 + ${n} = ${10+n}`,
    '把十个小方块排满一行，记作一个十。', `在下一行添上 ${n} 个，合起来是 ${10+n}。`, n===10?'第二行也满了。两个十就是二十。':`一个十和 ${n} 个一，十位写一，个位写 ${n}。`)),
]
const selected = [...courses, ...otherSubjects, ...additions].map(course=>({
  ...course, bookId:'',edition:'通用选编',volume:'',unitName:'',variation:undefined,
}))
const byBook = bookLessons.map(row=>({
  ...sequence(row,row.build), variation:row.variation,
  ...(row.edition.startsWith('五四制') && row.term>=11 && row.term<=12 ? {stage:'初中'} : {}),
  bookId:row.bookId,edition:row.edition,volume:row.volume,unitName:row.unitName,
}))
export const lessons = [...selected,...byBook].map((course,index)=>({...course,id:String(index+1)}))
// 分册内按照教材目录浏览，未编排的课程排在该分册末尾。
const bookOrder=new Map<string,number>()
for(const {bookId} of lessons)if(!bookOrder.has(bookId))bookOrder.set(bookId,bookOrder.size)
const sectionOrder=new Map(Object.values(bookPlans).flatMap(rows=>
  rows.flatMap(([, , ,ids])=>ids).map((id,i)=>[String(id),i] as const)))
export const directoryLessons=[...lessons].sort((a,b)=>
  bookOrder.get(a.bookId)!-bookOrder.get(b.bookId)! ||
  (sectionOrder.get(a.id)??lessons.length)-(sectionOrder.get(b.id)??lessons.length))
// 五四制沿用独立学期链接，避免小学和初中六年级的课程串到一起。
export const isFiveFour = (l: Lesson) => l.edition.startsWith('五四制')
export const termKey = (l: Lesson) => (isFiveFour(l) ? '54-' : '') + l.term
export const termName = (l: Lesson) => l.stage==='初中' && !isFiveFour(l)
  ? '初'+'一二三'[Math.floor((l.term-13)/2)]+(l.term%2?'上':'下')+'学期'
  : l.semester
export const schoolTerms = [...new Map(directoryLessons.map(l=>[termKey(l),l])).values()]
  .sort((a,b)=>Number(isFiveFour(a))-Number(isFiveFour(b)) || a.term-b.term)

export function searchLessons(query: string) {
  const words = query.trim().toLowerCase().split(/\s+/)
  if (!words[0]) return directoryLessons
  return directoryLessons.filter(l => {
    const { steps, model } = l.example(l.initial)
    const labels = model.kind === 'sequence' ? model.labels : []
    const text = [l.stage, l.semester, termName(l), l.subject, l.edition, l.volume, l.unitName, l.title, l.parameter, ...steps, ...labels].join(' ').toLowerCase()
    return words.every(word => text.includes(word))
  })
}
export type Lesson = typeof lessons[number]
