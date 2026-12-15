import type { Entry } from './books.ts'
import { adjust,result,segment,signed } from './mathLab.ts'
import { plot } from './functions.ts'
import { region } from './zeroProfileB.ts'
import { endPoint } from './setLabB.ts'
import { sky,gold,green,red,cream } from './stage.ts'

export function classify(d:number,c:number){
  if(c>0)return d>0?['全体实数','空集']:['空集','全体实数']
  if(c===0)return d>0?['除顶点横坐标外的全体实数','顶点横坐标这一个数']:['空集','全体实数']
  return d>0?['两根外侧，不含根','两根中间，包含两根']:['两根中间，不含根','两根外侧，包含两根']
}
export const classifyRootsB:Entry[]=[
  ...[false,true].map(neg=>adjust(neg?'三根切成四段 · 严格取负值':'三根切成四段 · 哪些位置非负',['观察的整数',-4,3,1],['整理根','定符号','端点'],n=>{
    const f=(u:number)=>(u-1)*(u-2)*(u+3)
    return {steps:['把输入减一、减二、加三的三个结果相乘。零点按从小到大排成负三、一、二。','代入'+n+'得到'+f(n)+'。从右端开始是正值，每经过一个单根符号反转。',neg?'严格为负时，三个根都不取。选择小于负三以及一和二之间的部分。':'非负要保留三个根。选择从负三到一的闭区间，以及不小于二的所有数。'],demo:a=>{
      const g=plot(a,[-4.2,3.4,-31,18])
      g.curve(f,-4,3);g.trace(f,-4,n)
      const c=neg?red:green
      for(const [l,r] of neg?[[-4,-3],[1,2]]:[[-3,1],[2,3]]){
        region(a,g,f,l,r,2,c,'按符号取区间')
        segment(a,g.X(l),g.X(r),-1.34,2,c,'投影到输入轴')
      }
      for(const x of [-3,1,2])endPoint(a,g.X(x),-1.34,!neg,2,c)
      result(a,neg?'(−∞, −3) ∪ (1, 2)':'[−3, 1] ∪ [2, +∞)')
    }}
  })),
  ...[false,true].map(neg=>adjust(neg?'平方因子不变号 · 负值在哪里':'平方因子会等于零 · 非负区域连起来',['观察位置的两倍',-6,3,0],['分解','重数','解集'],n=>{
    const x=n/2,f=(u:number)=>(u+2)*u*u
    return {steps:['输入加二再乘输入的平方。负二是单根，零是二重根。','输入'+x+'，输出'+f(x)+'。经过负二时变号，经过零时两侧均为正。',neg?'只有负二左侧为负，负二自己等于零，要去掉。':'从负二开始一直非负，零处也要包含，不能挖掉零。'],demo:a=>{
      const g=plot(a,[-3.5,2,-10,9]);g.curve(f,-3,1.5)
      g.trace(f,-3,x)
      for(const u of [-2,0])g.mark(u,0,1,gold)
      segment(a,g.X(-2),g.X(neg?-3.5:2),-1.39,2,neg?red:green,'所求范围')
      endPoint(a,g.X(-2),-1.39,!neg,2,neg?red:green)
      if(!neg)endPoint(a,g.X(0),-1.39,true,2,gold)
      result(a,neg?'x < −2':'x ≥ −2')
    }}
  })),
  ...[1,-1].flatMap(d=>[-1,0,1].map(c=>adjust('开口向'+(d>0?'上':'下')+' · '+['两根分区','接触一点','没有交点'][c+1],['平移对称轴',-2,2,0],['分类','正值','非正'],h=>{
    const f=(x:number)=>d*((x-h)**2+c),[positive,nonPositive]=classify(d,c)
    return {steps:['开口向'+(d>0?'上':'下')+'，对称轴横坐标是'+h+'。判别式为'+(-4*c)+'，'+['有两个不同实根。','与横轴相切。','没有实根。'][c+1],'严格大于零的解集是'+positive+'。','小于等于零要取补集，得到'+nonPositive+'。'],demo:a=>{
      const g=plot(a,[-5,5,-6,6])
      g.curve(f,h-2.15,h+2.15,0,sky)
      a.rod(g.point(h,-5),g.point(h,5),.018,cream,0,'对称轴')
      const roots=c>0?[]:c===0?[h]:[h-1,h+1]
      const div=[h-2.15,...roots,h+2.15]
      for(const [i,l] of div.slice(0,-1).entries()){
        const r=div[i+1],up=f((l+r)/2)>0,s=up?1:2
        region(a,g,f,l,r,s,up?green:red,up?'正值':'负值')
        segment(a,g.X(l),g.X(r),up?-1.21:-1.66,s,up?green:red,'相应区间')
      }
      for(const root of roots){
        g.mark(root,0,0,gold)
        if(c<0||d>0)endPoint(a,g.X(root),-1.21,false,1,green)
        endPoint(a,g.X(root),-1.66,true,2,gold)
      }
      if(c>=0){
        const y=d<0?-1.21:-1.66
        if(c>0||d<0)a.label('∅',[0,y],d<0?1:2,.38)
        a.ring(g.X(h),g.Y(d*c),.16,.157,gold,1,'最低或最高点')
        g.trace(f,h-2,h+2,2,cream)
      }else g.trace(f,h-1,h+1,2,gold)
      result(a,'a '+(d>0?'>':'<')+' 0      Δ '+(c===0?'=':c>0?'<':'>')+' 0     轴 x = '+signed(h))
    }}
  })))
]
