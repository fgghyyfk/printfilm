import { type Stage } from './mathLab.ts'
import { sky,gold,cream,navy,wood,blue,pi } from './stage.ts'

// 人物以髋部为原点。躯干、上臂、前臂和膝关节各自转动，双脚着地时由腿长反推髋高。
export function pupil(a:Stage,x:number,shirt=sky,size=1){
  const skin=0xffbd8a
  const body=a.group(x,-.43,0,0,'跟着口令做动作')
  a.size(body,size)
  const chest=a.group(0,0,0)
  const head=a.group(0,1.57,0)
  body.add(chest)
  chest.add(a.drum(0,.59,0,.454,1.04,shirt),a.ball(0,.97,0,.468,shirt),head)
  const hair=a.ball(0,.199,-.086,.609,wood)
  hair.scale.y=.86
  head.add(a.ball(0,0,0,.593,skin),hair)
  const mouth=a.ball(0,-.21,.541,.092,navy)
  mouth.scale.set(1.39,.32,.43)
  head.add(mouth)
  const limbs=[-1,1].map(d=>{
    const eye=a.ball(d*.219,.024,.548,.066,navy)
    head.add(eye,a.ball(d*.566,-.05,0,.113,skin),a.ball(d*.23,.048,.603,.017,cream))
    const upper=a.group(d*.459,.983,0)
    const fore=a.group(0,-.574,0)
    const hand=a.group(0,-.543,0)
    chest.add(upper)
    upper.add(a.ball(0,0,0,.174,shirt),a.drum(0,-.256,0,.166,.5,shirt),a.ball(0,-.574,0,.123,skin),fore)
    fore.add(a.drum(0,-.274,0,.119,.56,skin),hand)
    hand.add(a.ball(0,0,0,.162,skin),a.ball(-d*.144,-.016,.058,.068,skin))
    for(const i of [-1,0,1])hand.add(a.ball(i*.094,-.135,.012,.064,skin))
    const thigh=a.group(d*.223,.022,0)
    const shin=a.group(0,-.578,0)
    body.add(thigh)
    thigh.add(a.drum(0,-.26,0,.194,.611,blue),a.ball(0,-.578,0,.164,blue),shin)
    const shoe=a.group(0,-.578,0)
    shin.add(a.drum(0,-.287,0,.148,.577,blue),shoe)
    shoe.add(a.box(0,-.086,.065,.367,.162,.532,cream),a.ball(0,0,.038,.171,navy))
    return {d,eye,upper,fore,hand,thigh,shin,shoe}
  })
  function pose(knee=0,lean=0,jump=0){
    body.position.y=-1.76+size*(1.156*Math.cos(knee)+.145)+jump
    chest.rotation.x=lean
    for(const {d,upper,fore,thigh,shin,shoe} of limbs){
      thigh.rotation.x=-knee
      shin.rotation.x=2*knee
      shoe.rotation.x=-knee
      upper.rotation.set(-.08,0,d*.19)
      fore.rotation.set(-.14,0,0)
    }
  }
  pose()
  return {body,head,mouth,limbs,pose}
}
export function floorMark(a:Stage,x:number,y:number,r:number,s:number,name:string,c=gold){
  const ring=a.ring(x,y,.14,r,c,s,name)
  ring.rotation.x=pi*.42
  return ring
}
