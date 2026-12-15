import { type Entry } from './books.ts'
import { adjust,axis,result } from './mathLab.ts'
import { plot } from './functions.ts'
import { sky,gold,green,red,cream,range } from './stage.ts'

export const reciprocalSetB:Entry[]=[
  adjust('把包含写成命题 · 怎样找出反例',['集合甲的最大自然数',1,6,4],['全集','包含','否定'],n=>({
    steps:['把零到六排成一行，甲取不大于'+n+'的数，乙取不大于三的数。','甲包含于乙，等价于对每个元素，只要属于甲就属于乙。把两行对应位置对齐。',n<=3?'甲行的每个位置在乙行都有对应，命题成立。':'四在甲中却不在乙中。一个反例就足以否定全称命题。'],
    demo:a=>{
      for(const i of range(7)){
        const x=i-3
        a.label(String(i),[x,1.82],0,.41)
        if(i<=n)a.ball(x,1.1,0,.23,sky,0,'甲中的 '+i)
        if(i<=3)a.box(x,-.94,0,.43,.42,.42,green,0,'乙中的 '+i)
        if(i<=n){
          a.move(a.ball(x,1.1,.24,.11,gold,1,'检查同一元素'),1,[x,-.94])
          a.ring(x,-.94,.28,.35,i<=3?green:red,2,i<=3?'也属于乙':'不属于乙',.036)
        }
      }
      result(a,n<=3?'A ⊆ B':'4 ∈ A，4 ∉ B')
    }
  })),
  adjust('自然数作分母 · 先检查零再同乘',['试代的自然数',0,6,2],['分母','比较','判定'],n=>({
    steps:['一除以自然数要大于或等于一。自然数包括零，零不能作分母。','取'+n+'。'+(n?'分母为正，同乘它得到一大于或等于'+n+'。':'分式无意义，不能把式子两边同乘零来判断。'),n===1?'一恰好满足等号，是集合中的元素。':'当前输入被排除。分母越大，正倒数越小，只有一符合。'],
    demo:a=>{
      const x=axis(a,0,6,-1)
      a.ring(x(0),-1,.22,.21,red,0,'分母不为零',.032)
      for(const i of range(6)){
        const h=2.34/(i+1)
        a.box(x(i+1),-.73+h/2,0,.38,h,.36,sky,0,'分母 '+(i+1)+' 的倒数')
      }
      a.move(a.ball(x(n),1.94,.24,.128,gold,1,'当前输入'),1,[x(n),n?-.73+2.34/n:-1])
      a.rod([x(0),1.61,.18],[x(6),1.61,.18],.028,green,2,'高度一')
      result(a,n?'1 / '+n+(n===1?' = 1':' < 1'):'1 / 0 无意义')
    }
  })),
  adjust('列举正倒数集合 · 分界值变了会多出谁',['右端单位分数的分母',1,6,1],['分界','相交','列举'],n=>({
    steps:['在横轴上只看正整数。把原来的右端一改为一除以'+n+'，求倒数不小于它的输入。','倒数曲线和水平线在横坐标'+n+'处相交。由于取等号，交点也保留。',n===1?'回到原题，只剩一，集合只有这一个元素。':'从一逐个列到'+n+'，共有'+n+'个元素。再往右都不符合。'],
    demo:a=>{
      const g=plot(a,[0,7.5,0,1.32])
      g.curve(x=>1/x,.8,7.5)
      a.rod(g.point(0,1/n),g.point(7.5,1/n),.026,cream,0,'右端分界')
      g.trace(x=>1/x,.8,n)
      for(const i of range(n))g.mark(i+1,1/(i+1),2,green)
      result(a,'A = { '+range(n).map(i=>i+1).join(', ')+' }')
    }
  }))
]
