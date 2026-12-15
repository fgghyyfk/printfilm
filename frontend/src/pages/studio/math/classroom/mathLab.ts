import type { Entry } from './books.ts'
import { type LessonScene,sky,gold,cream,red,range } from './stage.ts'

export type Stage=Parameters<LessonScene>[0]
type Settings=NonNullable<Entry[5]>
// 默认讲稿和滑块讲稿由同一次计算产生，保证切换参数后算式与场景一致。
export function adjust(title:string,control:Settings['control'],labels:[string,string,string],calculate:Settings['calculate']):Entry{
  const {steps,demo}=calculate(control[3])
  return [title,labels[0]+' '+steps[0],labels[1]+' '+steps[1],labels[2]+' '+steps[2],demo,{control,calculate}]
}
export const signed=(n:number)=>n<0?'−'+Math.abs(n):String(n)
export function result(a:Stage,text:string){
  a.label(text,[0,-2.24,.03],2,Math.min(.64,13/text.length),'#ffe18f')
}
export function axis(a:Stage,min:number,max:number,y=0,unit=1){
  const x=(v:number)=>7.6*((v-min)/(max-min)-.5)
  a.rod([-4.19,y,0],[4.22,y,0],.032,cream,0,'正方向向右')
  for(const d of [-1,1])a.rod([4.22,y,0],[3.95,y+.16*d,0],.035,cream,0,'正方向')
  for(const j of range(Math.floor((max-min)/unit)+1)){
    const v=min+j*unit
    a.rod([x(v),y,0],[x(v),y+(v?.2:.34),0],.029,v?sky:gold,0,v?signed(v):'原点')
    a.label(signed(v),[x(v),y-.43],0,Math.min(.44,7/(max-min)*unit))
  }
  return x
}
export function segment(a:Stage,x:number,end:number,y:number,s:number,color:number,note:string){
  const bar=a.box(x,y,0,Math.abs(end-x),.17,.22,color,s,note)
  a.animate(s,t=>{bar.scale.x=t;bar.position.x=x+(end-x)*t/2})
  return bar
}
export function chip(a:Stage,x:number,y:number,sign:number,s:number){
  const g=a.group(x,y,.14,s,sign>0?'正一':'负一')
  const token=a.drum(0,0,0,.265,.15,sign>0?sky:red)
  token.rotation.x=Math.PI/2
  g.add(token,a.box(0,0,.095,.34,.064,.04,cream))
  if(sign>0)g.add(a.box(0,0,.095,.064,.34,.04,cream))
  return g
}
