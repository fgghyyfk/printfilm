import type {Entry} from './books.ts'
import {type Stage,adjust,result,segment} from './mathLab.ts'
import {red,sky,gold,navy,green,cream,range,pi} from './stage.ts'
import {flower} from './storiesFive.ts'

function reflect(name:string,ask:string,tryIt:string,scene:(a:Stage)=>void):Entry{
  return adjust('回想这一学期 · '+name,['我给自己几朵花',0,3,2],['想一想','试一试','给自己建议'],n=>({
    steps:[ask,tryIt,'你选了'+n+'朵红花。'+(n===3?'说说做得好的地方。':'想一个下次可以试的小办法。')],demo:a=>{
      scene(a)
      for(const i of range(3)){
        const p=(i-1)*1.463
        a.ring(p,-1.264,.053,.613,cream,2,'第'+(i+1)+'个位置',.025)
        if(i<n){
          const f=flower(a,p,-1.264,red,2)
          a.animate(2,t=>f.rotation.z=t*pi*.502)
        }
      }
      result(a,'我给自己 '+n+' 朵红花')
    }
  }))
}
export const mathReflection:Entry[]=[
  reflect('学数学的乐趣','有没有一个规律让你觉得好玩？','小火车按红、黄、蓝的顺序开来，猜猜下一节的颜色。',a=>{
    for(const i of range(7)){
      const p=(i-3)*1.22
      const train=a.size(a.cart(p,1.161,[red,gold,sky][i%3],i===6?1:0,'第'+(i+1)+'辆'),.556)
      if(i===6)a.move(train,1,[p,1.161,.649],.586)
    }
    segment(a,-4.186,-.672,.323,1,green,'三辆一组')
  }),
  reflect('在生活中提问','餐桌摆好了，每个人都有杯子吗？','把四个杯子移到五个人面前，问问还需要几个。',a=>{
    for(const i of range(5)){
      const p=(i-2)*1.493
      a.actor(p,1.627,sky,0,'一位同学',.699)
      if(i===4)continue
      const cup=a.group(-3.864+i*.722,.298,0,0,'一个杯子')
      cup.add(a.drum(0,0,0,.198,.404,cream),a.ring(.181,0,0,.133,cream))
      a.move(cup,1,[p,.332,.219],.423)
    }
    a.ring(2.986,.332,.041,.292,gold,1,'这里还缺一个杯子')
  }),
  reflect('遇到难题再试一次','九加五一下子算不出来怎么办？','先从五里拿一个给九，十和四合起来是十四。',a=>{
    for(const i of range(14)){
      const p=(i%10-4.5)*.85
      const ball=a.ball(i<9?p:(i-11)*.857,i<9?1.808:.465,0,.303,i<9?sky:gold,0,'第'+(i+1)+'颗')
      if(i===9)a.move(ball,1,[p,1.808,0],.488)
    }
    segment(a,-4.18,4.18,1.284,1,green,'第一排满十')
  }),
  reflect('先独立想办法','不用提示，试试怎么把六分成两部分。','先自己摆，再看示例。这里分成二和四，还能怎么分？',a=>{
    for(const i of range(6)){
      const p=(i-2.5)*1.073
      a.move(a.fruit(p,1.173,0),1,[p+(i<2?-1.018:.803),1.173,.361],.219)
    }
    a.drum(-1.218,1.14,.185,.048,2.116,cream,1,'把两部分隔开')
  }),
  reflect('说清楚哪里没听懂','十一里有两个一，你想问老师什么？','指着十位的一问，为什么这里的一要用十根小棒来摆？',a=>{
    for(const i of range(11)){
      const p=i===10?2.039:-3.521+i*.409
      a.drum(p,1.028,0,.143,1.221,i===10?gold:sky,0,i===10?'一个一':'十根中的一根')
    }
    for(const x of [-1.681,2.039])a.label('1',[x,2.113],0,.572)
    segment(a,-3.78,.403,.132,1,green,'这十根表示一个十')
    a.ring(-1.681,2.113,.089,.437,gold,1,'想提问的数位')
  }),
  reflect('检查并改错','数球时把中间一个数了两次，怎么发现？','拿一个球放一个坑。五个球都放完了，第六个坑是空的。',a=>{
    for(const i of range(6)){
      const p=(i-2.5)*1.247
      a.ring(p,.519,.246,.402,cream,0,'第'+(i+1)+'个坑',.037)
      if(i<5)a.move(a.ball((i-2)*1.387,1.992,0,.312,green,0,'第'+(i+1)+'个球'),1,[p,.519,0])
    }
    a.rod([2.829,.188,.28],[3.432,.833,.28],.047,red,1,'多计了一次')
  }),
  reflect('向同学解释','怎么让同学看懂三加四？','先说清两部分各有几块，再把两排接成一排，并说出总数。',a=>{
    for(const i of range(7)){
      const p=(i-3)*1.042
      a.move(a.box(p,i<3?1.835:.529,0,.847,.819,.893,i<3?gold:sky,0,i<3?'三块':'四块'),1,[p,1.222,0])
    }
    segment(a,-3.68,3.68,.527,1,green,'一共七块')
  }),
  reflect('倾听不同的方法','同样八支笔，同伴说可以五支一组再加三支。','先摆成四和四，再按同伴说的移一支，看看总数变了吗？',a=>{
    for(const i of range(8)){
      const p=(i%4-1.5)*1.268
      const pen=a.group(p,i<4?1.889:.359,0,0,'一支笔')
      pen.add(a.drum(0,0,0,.112,.833,sky),a.solid(new a.T.ConeGeometry(.112,.266,8),gold,[0,.543,0],0))
      a.move(pen,1,[(i<5?i-2:i-6)*1.268,i<5?1.889:.359,.217],.244)
    }
    a.ring(2.536,1.889,.092,.594,green,1,'移过来的笔')
  }),
  reflect('与同伴分工合作','两个人怎样一起搭一座桥？','一人放好两个桥墩，另一人把桥面架稳，再一起检查。',a=>{
    a.actor(-3.534,.938,gold,0,'我放桥墩',.83)
    a.actor(3.534,.938,sky,0,'我架桥面',.83)
    for(const d of [-1,1])a.move(a.drum(d*2.361,.564,0,.419,1.243,cream,0,'圆柱桥墩'),0,[1.519*d,.564,0])
    a.move(a.box(0,2.426,0,4.371,.337,1.162,navy,1,'长方体桥面'),1,[0,1.354,0])
  })
]
