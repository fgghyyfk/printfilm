import type {Entry} from './books.ts'
import {type Stage,adjust,result,segment} from './mathLab.ts'
import {fragment} from './numberRoutes.ts'
import {green,gold,sky,red,cream,navy,wood,range} from './stage.ts'
import {paper} from './writtenLab.ts'

const known=[0,1,2,3,4,5,6,7,8,9,10,11,13,15,18,19,22,27,30,33,36,44,45,50,54,55,60,63,66,72,80,81,88,90,99]
const blanks=range(100).filter(i=>!known.includes(i))
function fill(a:Stage,v:number){
  const row=Math.floor(v/10),col=v%10
  for(const i of range(100)){
    const x=-4.377+.439*(i%10),y=2.384-.44*Math.floor(i/10)
    const given=known.includes(i)
    a.box(x,y,-.326,.419,.418,.18,given?sky:navy,0,given?'已知数'+i:'空格')
    if(given)a.label(String(i),[x,y,-.19],0,.225,'#183147')
    if(i===v){
      const slab=a.box(x,y,0,.407,.408,.188,gold,2,'填入'+v)
      a.animate(2,t=>slab.rotation.y=(1-t)*Math.PI/2)
      a.label(String(v),[x,y,.223],2,.258,'#163448')
    }
  }
  const x=-4.377+.439*col,y=2.384-.44*row
  const pin=a.ring(x,2.384,.26,.254,green,0,'沿着这一列向下',.03)
  a.move(pin,1,[x,y,.26])
  segment(a,-4.585,-.238,y-.21,1,red,'这一行的十位相同')
  a.label('第 '+(row+1)+' 行',[2.261,2.145],0,.48)
  a.label('第 '+(col+1)+' 列',[2.261,.236],1,.48)
  for(const j of range(row))a.drum(.638+.398*j,1.174,0,.153,.824,red,0,'一个十')
  for(const j of range(col))a.ball(.638+.398*j,-.526,0,.172,green,1,'一个一')
  a.label(10*row+' + '+col+' = '+v,[2.261,-1.551],2,.463)
}
function grids(a:Stage,n:number){
  for(const j of [0,1]){
    const x0=(j-.5)*4.509
    for(const i of range(100)){
      const x=x0+(i%10-4.5)*.382,y=2.065-Math.floor(i/10)*.383
      const cell=a.box(x,y,0,.361,.361,.157,i===n-1?gold:i%10===0?sky:navy,j,'这一格写'+(i+1-j))
      if(i===n-1){
        a.move(cell,2,[x,y,.495])
        a.ring(x,y,.56,.275,cream,2,'同一格',.031)
      }
    }
    a.label(j?'从 0 开始':'从 1 开始',[x0,2.538],j,.372)
    a.label('第 '+n+' 格是 '+(n-j),[x0,-1.997],2,.468)
  }
}
function pick(columns:boolean):Entry{
  return adjust(columns?'第一列与第九行 · 换一对数求差':'第三行与第五行 · 分别求和与差',['配对序号',1,100,columns?96:21],['定第一个数','再选一个','计算'],n=>{
    const x=Math.floor((n-1)/10)*(columns?10:1)+(columns?0:20),y=(n-1)%10+(columns?80:40)
    const d=Math.abs(y-x),plus=x+y
    return {steps:[(columns?'在第一列':'在第三行')+'选'+x+'。',(columns?'在第九行':'在第五行')+'选'+y+'。',(!columns?'和是'+plus+'，':'')+(x===y?'两数相等，差是零。':Math.max(x,y)+'减'+Math.min(x,y)+'得'+d+'。')],demo:a=>{
      for(const j of [0,1]){
        const v=j?y:x,h=j?-.279:1.594
        for(const k of range(10)){
          const num=j?y-y%10+k:columns?k*10:20+k
          const u=(k-4.5)*.845
          a.box(u,h,-.15,.802,.787,.216,num===v?gold:sky,j,'选项'+num)
          a.label(String(num),[u,h,.03],j,.355,'#163648')
          if(v===num){
            const ring=a.ring(u,h,.239,.47,green,j,'选中'+v,.04)
            a.move(ring,j,[u,h,.239],.438)
          }
        }
        const bar=segment(a,-4.163,-4.163+v*.082,h-.757,2,j?green:gold,'长度表示'+v)
        if(!v)bar.visible=false
        a.ball(-4.163+v*.082,h-.757,.17,.12,cream,2,'终点')
      }
      result(a,(columns?'':'和 '+plus+'    ')+'差 '+d)
    }}
  })
}
function count(a:Stage,v:number,before=false){
  const tens=Math.floor(v/10),ones=v%10
  a.box(0,-1.244,0,4.416,.408,1.04,wood,0,'计数器')
  for(const j of [0,1]){
    const x=j?1.051:-1.051
    a.drum(x,.671,0,.056,3.493,cream,0,j?'个位':'十位')
    a.label(j?'个':'十',[x,-1.278,.646],0,.482)
    const n=j?ones:tens
    for(const i of range(n)){
      const bead=a.drum(x,-.823+i*.337,0,.487,.285,j?sky:gold,j,j?'一个一':'一个十')
      a.move(bead,j,[x,-.823+i*.337,0],.562)
      if(before&&j&&i===n-1)a.animate(2,t=>bead.scale.setScalar(1-t))
      if(!before){
        const group=a.group(j?3.59:-3.59,-.823+i*.337,0,2,j?'一根散棒':'十根一排')
        for(const k of range(j?1:10))group.add(a.drum(j?0:(k-4.5)*.164,0,0,.069,.277,j?sky:gold))
        a.move(group,2,[group.position.x,group.position.y],.309)
      }
    }
  }
  result(a,before?v+' − 1 = '+(v-1):v+' = '+10*tens+' + '+ones)
}
export const reviewTable:Entry[]=[
  fragment(14,0,true),fragment(57,1,true),fragment(76,3,true),
  adjust('补百数表 · 找到没有印数的格子',['第几个空格',1,blanks.length,1],['先定行','再定列','交点'],n=>{
    const v=blanks[n-1]
    return {steps:['看第'+n+'个空格，这一行从'+(v-v%10)+'开始。','从最上面一行向下看，所在列的个位都是'+v%10+'。','把十位和个位合起来，填入'+v+'。'],demo:a=>fill(a,v)}
  }),
  adjust('两张百数表对照 · 同一个位置差多少',['第几格',1,100,100],['从一数','从零数','叠看位置'],n=>({
    steps:['第一张表从一开始，第'+n+'格写'+n+'。','第二张从零开始，同一格写'+(n-1)+'。','同一个位置，第二张比第一张小一。'],demo:a=>grids(a,n)
  })),
  pick(false),pick(true),
  adjust('计数器和小棒 · 两个十和五个一',['再添几个一',1,9,5],['十位','个位','用小棒检查'],n=>({
    steps:['十位两颗珠，每颗代表十。','个位放'+n+'颗，每颗只代表一。','两排各十根，再添'+n+'根，合起来是'+(20+n)+'。'],demo:a=>count(a,20+n)
  })),
  adjust('读五十四 · 谁代表几十',['十位上的数',3,8,5],['看十位','看个位','合起来'],n=>({
    steps:['十位是'+n+'，表示'+n+'个十。','个位四颗，表示四个一。','按位读作'+(10*n+4)+'，右边四根是散棒。'],demo:a=>count(a,10*n+4)
  })),
  adjust('两位上都是九 · 比这个数小一',['两个相同的数字',1,9,9],['先拨十位','再拨个位','减一'],n=>({
    steps:['十位上放'+n+'颗。','个位也放'+n+'颗，得到'+11*n+'。','从个位拿掉一颗，剩下'+(11*n-1)+'。'],demo:a=>count(a,11*n,true)
  })),
  ['竖式知识图 · 两个数都不进位','读题 二十五加三十三，数位要对齐。','个位 五个一和三个一合成八个一。','十位 两个十和三个十合成五个十，得五十八。',a=>paper(a,25,33)],
  ['小棒知识图 · 满十从哪里来','看原数 四十七有四捆七根，再加二十五。','看散棒 七根加五根共十二根。','看整捆 捆好十根放上面，连同原来的六捆共七捆，还剩两根，得七十二。',a=>paper(a,47,25)]
]
