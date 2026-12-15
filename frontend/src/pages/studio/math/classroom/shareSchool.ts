import type {Entry} from './books.ts'
import {adjust,result} from './mathLab.ts'
import {sky,green,gold,wood,cream,red,navy,range,pi} from './stage.ts'
import {item} from './matchPictures.ts'
import {flower} from './storiesFive.ts'

export const shareSchool:Entry[]=[
  adjust('向同学介绍我自己',['举例一家几口',2,6,4],['报名字','说人数','介绍爱好'],n=>({
    steps:['轮到我了，先向大家问好，告诉大家我叫小红。','比如我家有'+n+'口人，数的时候要把自己算进去。','最后说一件喜欢做的事，比如打球。换成你自己的例子说说看。'],demo:a=>{
      const girl=a.actor(-3.487,.549,red,0,'介绍自己',1.193)
      a.move(girl,0,[-2.91,.549,0],.216)
      for(const i of range(n)){
        const x=.976+(i-(n-1)/2)*1.027
        const g=a.actor(x,1.307,i?sky:red,1,i?'一位家人':'我自己',i?.647:.458)
        a.move(g,1,[x,1.014,.141],.488)
      }
      const ball=item(a,'球',-2.715,-.902,2)
      a.move(ball,2,[3.127,-.902,0],1.221)
      a.animate(2,t=>ball.rotation.z=-t*2*pi)
      result(a,'名字　家里有 '+n+' 口人　爱好')
    }
  })),
  adjust('先听同学说完再回答',['选一听完，二插话',1,2,1],['听问题','等一等','再回答'],n=>({
    steps:['左边同学正在问，桌上有几本书。','你选了'+(n===1?'等他说完再回答':'问题没说完就插话')+'，看两个说话标记会不会同时出现。',(n===1?'答对了':'先听完再开口')+'，轮流说话。桌上有两本书。'],demo:a=>{
      for(const d of [-1,1]){
        const g=a.actor(2.904*d,.224,d<0?green:sky,0,d<0?'提问':'回答',1.181)
        g.rotation.y=-d*.794
        const mark=a.group(2.106*d,1.923,0,d<0?0:n===2?1:2,d<0?'正在提问':'正在回答')
        for(const k of [-1,0,1])mark.add(a.rod([.122*k,.107,0],[.336*k,.648-.094*Math.abs(k),0],.071,d<0?gold:sky))
        if(d<0)a.animate(2,t=>mark.scale.setScalar(Math.max(0,1-2*t)))
        else if(n===1)a.animate(2,t=>mark.scale.setScalar(Math.max(0,2*t-1)))
      }
      a.box(0,-.477,0,3.669,.251,1.387,wood,0,'课桌')
      for(const d of [-1,1]){
        const b=a.book(.832*d,-.16,0,gold,0,'一本书')
        a.size(b,.604)
        a.move(b,1,[.836*d,.024,.041],.392)
        a.animate(1,t=>b.rotation.x=.822*t)
        a.ring(.832*d,.097,.681,.718,green,2,'两本书中的一本',.037)
      }
      result(a,'一人说完，另一人接着说')
    }
  })),
  adjust('说一说我喜欢的校园一角',['选操场、教室或花圃',1,3,2],['我来说','说位置','同伴复述'],n=>{
    const name=['操场','教室','花圃'][n-1],place=['左边','中间','右边'][n-1]
    return {steps:['我喜欢'+name+'，因为我能在那里'+['打球','读书','观察花朵'][n-1]+'。','在这张示意图上，'+name+'在'+place+'。','请同桌复述地点和位置，再看指示圈有没有落在'+name+'上。'],demo:a=>{
      a.box(-2.906,1.16,-.451,2.474,1.763,.176,green,0,'操场')
      a.ring(-2.906,1.16,-.249,.557,cream,0,'球场中圈')
      item(a,'球',-3.63,.851,0)
      a.box(0,1.16,-.318,2.316,1.583,.459,cream,0,'教室')
      a.box(0,1.119,-.04,1.941,1.116,.154,navy,0,'黑板')
      a.box(0,.647,.091,.331,.051,.073,cream,0,'粉笔')
      a.box(2.906,.375,0,2.569,.472,.721,wood,0,'花圃')
      for(const i of [-1,0,1]){
        a.drum(2.906+i*.879,.856,0,.051,.611,green,0,'花茎')
        a.size(flower(a,2.906+i*.879,1.276,red,0),.833)
      }
      for(const d of [-1,1]){
        const g=a.actor(d*1.153,-.993,d<0?sky:red,0,d<0?'说一说':'听完复述',.565)
        g.rotation.y=-d*.913
        const token=a.ball(d*1.153,-.471,.478,.149,gold,d<0?1:2,'指出位置')
        a.move(token,d<0?1:2,[(n-2)*2.906+d*.239,1.16,.503],.191)
      }
      a.ring((n-2)*2.906,1.16,.559,1.301,gold,2,name,.049)
      result(a,name+'在图的'+place)
    }}
  })
]
