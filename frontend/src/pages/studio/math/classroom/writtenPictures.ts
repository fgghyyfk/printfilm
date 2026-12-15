import type {Entry} from './books.ts'
import {type Stage,adjust,result} from './mathLab.ts'
import {paper,twoSteps} from './writtenLab.ts'
import {cream,gold,green,red,sky,navy,wood,range,pi} from './stage.ts'

const tens=(x:number)=>Math.floor(x/10)
function trial(a:Stage,x:number,y:number,n:number,cell:number,ok:boolean){
  paper(a,x,y)
  const col=cell%2?-1.46:-2.58,row=[1.26,.37,-.92][Math.floor(cell/2)]
  for(const d of [-1,1]){
    a.box(col+.397*d,row,.095,.035,.782,.06,gold,0,'待填数位')
    a.box(col,row+.389*d,.095,.818,.035,.06,gold,0,'待填数位')
  }
  // 左栏珠串是填入的数字，右栏小棒始终按竖式表示实际的几个十和几个一。
  a.rod([-4.54,-1.55,0],[-4.54,1.98,0],.037,cream,0,'本次试填 '+n)
  for(const i of range(n)){
    const bead=a.drum(-4.54,-1.33+i*.365,0,.189,.244,gold,0,'试填数字里的第'+(i+1)+'个一')
    a.animate(0,t=>bead.position.y=-1.33+i*.365+(1-t)*.49)
  }
  a.label(String(n),[-4.54,2.34],0,.386)
  const units=a.ring(-1.46,.37,.182,.349,green,1,'算出的个位',.028)
  a.move(units,1,[-1.46,-.92,.182])
  const marker=a.group(-3.64,-.977,.15,2,ok?'符合题意':'再试一次')
  if(ok)marker.add(a.rod([-.263,0,0],[-.06,-.208,0],.055,green),a.rod([-.06,-.208,0],[.264,.242,0],.055,green))
  else for(const d of [-1,1])marker.add(a.rod([-.224,.224*d,0],[.224,-.224*d,0],.058,red))
  a.animate(2,t=>marker.scale.setScalar(t))
}
function hole(title:string,cell:number,min:number,initial:number,reason:string,values:(n:number)=>number[],max=9):Entry{
  return adjust('试填竖式 · '+title,[(cell<2?'第一行':'第二行')+(cell%2?'个位':'十位'),min,max,initial],['试填','先算个位','核查'],n=>{
    const [x,y,target]=values(n),z=x+y,u=x%10,v=Math.abs(y%10)
    const ok=z===target
    const detail=y>0?u+'加'+v+'得'+(u+v)+(u+v>=10?'，个位写'+z%10+'，向十位进一。':'，不进位。'):
      (u<v?'不够减，用'+(10+u):'用'+u)+'减'+v+'得'+z%10+'。'
    return {steps:['金框里试填'+n+'，'+reason,detail,(ok?'填对了，':'再试一试，')+x+(y>0?'加':'减')+Math.abs(y)+'得'+z+(ok?'，符合题意。':'，与要求的'+target+'不同。')],demo:a=>trial(a,x,y,n,cell,ok)}
  })
}
function missing(x:number,y:number):Entry{
  const value=x+y,u=x%10,v=Math.abs(y%10),answer=tens(value)
  const expr=x+(y<0?' − ':' + ')+Math.abs(y)
  return adjust('补得数 · '+expr+' = □'+value%10,['猜十位',1,9,answer],['先猜','个位','核十位'],n=>({
    steps:['把得数的十位填成'+n+'，旁边每颗金珠代表你猜的一个十。',
      y>0?u+'加'+v+'得'+(u+v)+(u+v>=10?'，十位还要加一。':'，十位不用再加一。'):
        (u<v?'先拆一个十，'+(10+u):'不必退位，'+u)+'减'+v+'得'+value%10+'。',
      (n===answer?'填对了，':'再试一试，')+'得数有'+answer+'个十和'+value%10+'个一，写成'+value+'。'],
    demo:a=>trial(a,x,y,n,4,n===answer)
  }))
}
function basket(a:Stage,target:number,chick:boolean){
  const pairs=chick?[[6,79],[91,-72],[52,-9],[98,-13],[30,-11],[64,-45],[90,-5],[44,41],[16,27],[19,24],[90,-47]]:
    [[71,19],[42,30],[63,9],[34,49],[23,67],[27,33],[51,32],[28,44],[7,83]]
  const count=pairs.filter(([x,y])=>x+y===target).length
  let next=0
  for(const [i,[x,y]] of pairs.entries()){
    const hit=x+y===target,slot=i%6,row=Math.floor(i/6)
    const u=(slot-(Math.min(6,pairs.length-row*6)-1)/2)*1.484,v=2.082-1.198*row
    const g=a.group(u,v,0,0,(hit?'选对了':'换一个')+' · 得数 '+(x+y))
    if(chick){
      g.add(a.ball(0,0,0,.256,gold),a.ball(.152,.138,0,.201,gold),a.ball(.203,.194,.153,.046,navy))
      g.add(a.ball(-.067,0,.182,.126,cream),a.ball(.342,.118,.024,.068,red))
      for(const d of [-1,1])g.add(a.drum(.081*d,-.254,0,.026,.155,wood))
    }else{
      g.add(a.drum(0,-.12,0,.118,.357,cream),a.solid(new a.T.SphereGeometry(.352,24,12,0,pi*2,0,pi/2),i%2?sky:red,[0,.03,0],0))
      for(const d of [-1,1])g.add(a.ball(d*.137,.183,.237,.057,cream))
    }
    const number=a.label(x+(y<0?'−':'+')+Math.abs(y),[u,v-.482,.24],0,.318)
    if(hit){
      a.ring(u,v,.248,.433,gold,1,'等于'+target,.025)
      const dest=(next++-(count-1)/2)*1.381
      a.move(g,2,[dest,-.764,.22],.266)
      a.move(number,2,[dest,-1.246,.46],.266)
    }
  }
  if(chick){
    const hen=a.group(-3.654,-.914,0,0,'母鸡的号码是'+target)
    hen.add(a.ball(0,0,0,.579,wood),a.ball(.327,.498,0,.367,gold),a.ball(.44,.551,.298,.067,navy))
    hen.add(a.ball(.372,.867,0,.16,red),a.ball(.685,.452,.039,.124,red))
    a.label(String(target),[-3.654,-.914,.671],0,.48)
  }else{
    a.box(0,-1.08,-.42,4.27,1.29,.416,wood,0,'篮子编号 '+target)
    a.label(String(target),[-3.42,-.938],0,.68)
  }
  result(a,'得数是 '+target+' 的有 '+count+' 道')
}
function match(n:number,why:string):Entry{
  const chicks=[85,19,43].includes(n)
  return [(chicks?'小鸡找妈妈':'蘑菇进篮子')+' · '+n+' 号','点选 点选图中的物体，找出所有得数为'+n+'的算式。','口算 '+why,'验算 看金圈标出的位置，'+(chicks?'跟着小鸡去找同号的母鸡。':'检查篮子里每一个蘑菇上的算式。'),a=>basket(a,n,chicks)]
}
function pair(x:number,y:number):Entry{
  return ['同组数先求和再求差 · '+x+' 和 '+y,'读卡 上面是'+x+'，下面是'+y+'，先分清要合并还是比较。','合并 两种颜色合起来是'+(x+y)+'，这就是两个数的和。','比较 每个金珠配一个蓝珠，多出的蓝珠有'+(x-y)+'颗，差是'+(x-y)+'。',a=>{
    for(const [j,count] of [x,y].entries())for(const i of range(count)){
      const side=j?1:-1
      const b=a.ball(side*2.127+(i%10-4.5)*.358,2.033-Math.floor(i/10)*.521,0,.158,j?gold:sky,0,j?'第二个数':'第一个数')
      const pos=i+j*x
      a.actions.push((s,t)=>{
        const tx=(pos%20-9.5)*.368,ty=1.85-Math.floor(pos/20)*.772
        const base=side*2.127+(i%10-4.5)*.358
        const dest=(i%10-4.5)*.786+(j?.173:-.173)
        const h=2.033-Math.floor(i/10)*.521
        b.position.set(s===2?tx+(dest-tx)*t:base+(tx-base)*(s===1?t:0),
          s===2?ty+(h-ty)*t:h+(ty-h)*(s===1?t:0),s===2&&i>=y?.385*t:0)
      })
      if(i>=y)a.ring((i%10-4.5)*.786-.173,2.033-Math.floor(i/10)*.521,.364,.216,green,2,'多出的一颗',.021)
    }
    a.label(x+' + '+y+' = '+(x+y),[-2.23,-2.21],1,.463)
    a.label(x+' − '+y+' = '+(x-y),[2.23,-2.21],2,.463)
  }]
}
export const writtenPictures:Entry[]=[
  hole('43 + 1□ = 61',3,0,8,'个位要凑出十一才能写一。',n=>[43,10+n,61]),
  hole('□3 + 17 = 50',0,1,3,'三个一加七个一，注意十位要接住一个十。',n=>[10*n+3,17,50],7),
  hole('□5 + 2□ = 58',3,0,3,'先把第一行十位放三，试第二行个位。',n=>[35,20+n,58]),
  hole('5□ + □4 = 87',1,0,3,'第二行先写三十四，再试第一行个位。',n=>[50+n,34,87]),
  hole('□7 − 2□ = □2',0,3,6,'个位七减五得二，试换第一行十位，看差的十位怎样变。',n=>[10*n+7,-25,10*(n-2)+2]),
  hole('□□ − 2□ = 68',3,0,4,'把二十和这个数合起来作减数，让被减数也跟着增加。',n=>[88+n,-20-n,68]),
  missing(39,14),missing(60,39),missing(37,12),missing(54,16),missing(35,8),
  missing(57,-24),missing(42,-16),missing(80,-47),
  match(60,'二十七加三十三，个位正好凑十，十位再加一。'),
  match(72,'四十二加三十和六十三加九都得七十二，别漏掉需要进位的另一道。'),
  match(90,'七十一加十九与二十三加六十七，个位都凑成十。'),
  match(83,'三十四加四十九与五十一加三十二，比较哪一道有进位。'),
  match(85,'试试六加七十九，也可以找从九十或九十八往回减的算式。'),
  match(19,'先从九十一减七十二，再看看三十减十一和六十四减四十五。'),
  match(43,'五十二减九等于四十三，十六加二十七也能得到它。'),
  pair(45,27),pair(53,9),pair(62,25),pair(41,37),pair(70,19),pair(44,38),
  ['连减竖式 · 第二次还要退位吗','看顺序 从七十二减二十六再减三十五，先算前面。','第一步 个位十二减六得六，十位六减二得四，还剩四十六。','第二步 四十六减三十五得十一，这一步不用退位。',a=>twoSteps(a,72,-26,-35)],
  ['竖式纠错 · 减去八会变大吗','先估计 四十三减八应该小于四十三。','借十 三个一不够减，拿一个十换成十个一，十三减八得五。','再算十位 十位只剩三个十，结果是三十五。',a=>paper(a,43,-8)],
]
