import type {Entry} from './books.ts'
import {adjust,result} from './mathLab.ts'
import {blue,cream,gold,green,navy,pi,range,red,sky} from './stage.ts'
import {guessCount} from './countTeens.ts'

function swap([x,y]:number[]):Entry{
  const total=x+y
  return adjust('交换加数 · '+x+'加'+y+'与'+y+'加'+x,['和是多少',10,18,total],['看两排','换位置','算两遍'],n=>({
    steps:['上面'+x+'颗，下面'+y+'颗，先算'+x+'加'+y+'。','两排交换位置，没有增加也没有拿走，你填了'+n+'。',(n===total?'答对了':'再数一次')+'，'+x+'加'+y+'和'+y+'加'+x+'都等于'+total+'。'],
    demo:a=>{
      for(const j of [0,1]){
        const d=j?-1:1
        for(const i of range(j?y:x)){
          const p=(i-4)*.879
          const bead=a.ball(p,.93+d*.769,0,.326,j?gold:sky,0,j?'第二个加数':'第一个加数')
          a.animate(1,t=>bead.position.set(p,.93+d*.769*Math.cos(pi*t),d*.869*Math.sin(pi*t)))
        }
        a.label(String(j?y:x),[4.091,.93-d*.769,0],2,.488)
      }
      for(const i of range(total))a.box((i-(total-1)/2)*.419,-.787,0,.366,.397,.42,i<y?gold:sky,2,'数出总量')
      guessCount(a,n,total)
      result(a,x+' + '+y+' = '+y+' + '+x+' = '+total)
    }
  }))
}
function link(k:number):Entry{
  const list=[5,9,2,8,7,4,6,10],x=list[k],y=list[k+1],sum=x+y
  return adjust('相邻接龙 · 第'+(k+1)+'对',['两数的和',10,18,sum],['找相邻','往下合','查位置'],n=>({
    steps:['从左向右数，找到第'+(k+1)+'个数'+x+'和紧挨它的'+y+'。','两个数都连向中间的空位，你填了'+n+'。',(n===sum?'答对了':'再加一次')+'，'+x+'加'+y+'等于'+sum+(k===6?'，最后一对算完了。':'，下一对要从'+y+'开始。')],
    demo:a=>{
      const px=(j:number)=>(j-3.5)*1.141
      list.forEach((v,j)=>{
        const chosen=j===k||j===k+1
        a.drum(px(j),2.192,0,.378,.141,chosen?gold:blue,0,'第'+(j+1)+'个数').rotation.x=pi/2
        a.label(String(v),[px(j),2.192,.149],0,.477,chosen?'#163e4d':'#ffffff')
        if(!chosen)return
        const dest=px(k+.5)
        const rod=a.rod([px(j),1.744,0],[dest,1.037,0],.039,green,1,'两个数要相邻')
        a.animate(1,t=>rod.scale.y=t)
        for(const i of range(v)){
          const dot=a.ball(px(j),1.752,0,.154,j===k?sky:gold,1,'第'+(i+1)+'颗')
          a.move(dot,1,[(i-4.5)*.611,j===k?.321:-.487,0],.24)
        }
      })
      a.label(String(sum),[px(k+.5),.914,0],2,.451)
      guessCount(a,n,sum)
      result(a,x+' + '+y+' = '+sum)
    }
  }))
}

function arithmetic(page:number,[x,y]:number[]):Entry{
  const sum=x+y,minus=y<0,expr=x+(minus?'−':'+')+Math.abs(y)
  const need=10-x
  const reason=minus?'从'+x+'里拿走'+(-y)+'个':x>=10?'先保留一个十，个位再添'+y+'个':x===9?'从'+y+'里拿一个和九凑十':'从'+y+'里拿'+need+'个和'+x+'凑十'
  return adjust((page===92?'自己选方法':page===99?'加减混合口算':'整理口算')+' · '+expr,['算出多少',0,20,sum],['观察','动手算','核对'],n=>({
    steps:['先摆'+x+'个，再看符号，要'+(minus?'减掉':'加上')+Math.abs(y)+'个。',reason+'，你算得'+n+'。',(n===sum?'答对了':'再对一遍')+'，'+x+(minus?'减':'加')+Math.abs(y)+'等于'+sum+'。'],
    demo:a=>{
      const col=(i:number)=>-4.045+.884*(i%10),height=(i:number)=>i<10?1.638:.245
      for(const i of range(20)){
        const px=col(i),h=height(i)
        a.box(px,h,-.304,.811,1.002,.134,page===101?blue:navy,0,'第'+(i+1)+'格')
        if(i>=Math.max(x,sum))continue
        const insert=i>=x,remove=i>=sum
        const intro=insert&&x<10
        const u=intro?col(i-x):px,v=intro?.245:h
        const c=remove?red:insert?gold:sky
        const token=page===92?a.drum(u,v,0,.119,.817,c,0,'一根棒'):page===99?a.ball(u,v,0,.296,c,0,'一颗珠'):a.box(u,v,0,.584,.584,.483,c,0,'一个方块')
        if(remove)a.move(token,1,[col(i-sum),-.803,0],.149)
        if(insert)a.move(token,1,[px,h,0],.338)
      }
      const len=Math.min(10,sum)*.884
      const bar=a.box(-4.487+len/2,.93,0,len,.073,.17,green,2,'上排留下的数量')
      a.animate(2,t=>bar.scale.x=t)
      if(sum>10)a.box(-4.487+.442*(sum-10),-.479,0,.884*(sum-10),.081,.17,green,2,'超过十的部分')
      guessCount(a,n,sum)
      result(a,expr+' = '+sum)
    }
  }))
}

function column(index:number):Entry{
  const x=9-index,need=10-x
  const last=index===8
  return adjust('阶梯表第'+(index+1)+'列 · '+x+'加几',[last?'试填第二个加数':'第二个加数',last?1:need,9,9],['找列','凑十','读得数'],n=>({
    steps:last?['最后一列只有一格，和是十，第一个加数是一。','试填'+n+'，一加'+n+'得到'+(1+n)+'。',(n===9?'答对了':'还没有凑满十')+'，1加9等于10。']
      :['从左数第'+(index+1)+'列，第一个加数固定是'+x+'，最上面从加'+need+'开始。','这一格加'+n+'，先移'+need+'个凑十，还剩'+(n-need)+'个。',x+'加'+n+'等于'+(x+n)+'，往下每行的和都多一。'],
    demo:a=>{
      for(const c of range(9))for(const r of range(9-c)){
        const px=-4.219+.437*c,h=2.261-.437*r
        const active=c===index&&(last||r===n-need)
        const cell=a.box(px,h,0,.394,.394,.21,active?gold:c===index?green:blue,0,(9-c)+'+'+(1+c+r)+'='+(10+r))
        a.animate(0,t=>cell.position.z=c===index?t*.292:0)
        if(active)a.ring(px,h,.506,.268,cream,1,'选中的式子',.032)
      }
      for(const i of range(x+n)){
        const added=i>=x,j=added?i-x:i,px=.391+.451*j
        const g=a.ball(px,added?.166:1.17,0,.193,added?gold:sky,0,added?'第二个加数':'第一个加数')
        if(added)a.move(g,1,[.391+.451*(i%10),i<10?1.17:.166,0],.171)
      }
      a.label(x+' + '+n,[2.232,2.044],0,.52)
      if(last&&n<9)for(let i=n+1;i<10;i++)a.move(a.ball(.391+.451*i,.166,0,.193,green,2,'还要补一颗'),2,[.391+.451*i,1.17,0])
      const band=a.box(2.417,.718,0,4.493,.086,.138,green,2,'一个十')
      a.animate(2,t=>band.scale.x=t)
      a.label(last?'还差 '+(9-n):'10 + '+(n-need),[2.219,-.742],2,.511)
      result(a,last?'1 + 9 = 10':x+' + '+n+' = '+(x+n))
    }
  }))
}

const compare=adjust('比得数 · 两人各出一张牌',['选第几局',1,12,1],['翻牌','摆珠','比一比'],n=>{
  const pairs=[[4,9],[6,5],[9,8],[5,8],[4,7],[8,5],[7,7],[9,4],[9,9],[6,7],[8,7],[9,3],[6,9]]
  const [a,b]=pairs[n-1],[c,d]=pairs[n],left=a+b,right=c+d
  return {
    steps:['第'+n+'局，左边是'+a+'加'+b+'，右边是'+c+'加'+d+'。','左边算得'+left+'，右边算得'+right+'，排齐第一颗，看哪排更长。',left+(left>right?'大于':left<right?'小于':'等于')+right+'，'+(left===right?'两边一样多。':left>right?'左边得数大。':'右边得数大。')],
    demo:s=>{
      for(const [j,[u,v]] of [[a,b],[c,d]].entries()){
        const y=1.842-2.026*j
        s.label(u+' + '+v,[-3.462,y,0],0,.464)
        for(const i of range(u+v)){
          const x=-2.102+i*.367
          s.move(s.ball(-2.102+(i%9)*.367,y-(i<9?0:.433),0,.158,i<u?green:gold,0,'第'+(i+1)+'颗'),1,[x,y,0])
        }
        const line=s.box(-2.286+.1835*(u+v),y-.441,0,.367*(u+v),.077,.132,sky,2,'得数'+(u+v))
        s.animate(2,t=>line.scale.x=t)
      }
      result(s,left+(left>right?' > ':left<right?' < ':' = ')+right)
    }
  }
})

function missing(first:boolean):Entry{
  const x=first?9:8,y=5,answer=10-x
  return adjust(first?'成长档案 · 九加几为什么先拿一':'五加八 · 拆五去补八',['从五里拿几个',1,5,answer],['看缺口','移一移','补满十'],n=>({
    steps:['先看'+x+'个占了多少格，旁边有五个。','从五个中拿'+n+'个，第一排就有'+(x+n)+'个。',(n===answer?'答对了':'再看十格')+'，'+x+'和'+answer+'组成十，还剩'+(y-answer)+'个，合起来是'+(x+y)+'。'],
    demo:a=>{
      for(const j of range(10))a.box((j-4.5)*.788,1.472,-.218,.729,.904,.187,navy,0,'第'+(j+1)+'格')
      for(const j of range(x))a.ball((j-4.5)*.788,1.472,0,.286,sky,0,'原有的珠子')
      for(const j of range(5)){
        const g=a.ball((j-2)*.766,-.344,0,.274,gold,0,'五个中的第'+(j+1)+'个')
        const pos=(qty:number)=>j<qty?Math.min(4.055,(x+j-4.5)*.788):(j-2)*.766
        const h=(qty:number)=>j>=qty?-.344:x+j<10?1.472:2.231
        const trial=(qty:number)=>j<qty&&x+j>=10?1.044+(x+j-10)*.758:pos(qty)
        a.move(g,1,[trial(n),h(n),0],.125)
        a.animate(2,t=>{if(t>0)g.position.set(trial(n)*(1-t)+pos(answer)*t,h(n)*(1-t)+h(answer)*t,0)})
      }
      a.box(0,.868,0,7.81,.062,.118,green,2,'刚好十个')
      result(a,(first?'9 + 5':'5 + 8')+' = 10 + '+(5-answer)+' = '+(x+y))
    }
  }))
}
export const carryPairs:Entry[]=[
  arithmetic(92,[6,8]),arithmetic(92,[7,9]),
  ...[[7,6],[9,6],[8,7],[9,8],[9,5],[9,4],[8,3],[9,2]].map(swap),
  ...range(7).map(link)
]
export const carryRows:Entry[]=[
  ...[[8,5],[4,9],[10,-4],[3,8],[5,7],[6,8],[10,5],[9,-6],[7,4],[9,3],[13,2],[2,8]].map(v=>arithmetic(99,v)),
  ...range(9).map(column),
  ...[[3,9],[6,7],[5,8],[2,9],[3,7],[7,5],[10,4],[8,-3],[6,6],[7,7],[8,8],[9,9]].map(v=>arithmetic(101,v)),
  compare,missing(true),missing(false)
]
