import type { Entry } from './books.ts'
import { type LessonScene,sky,green,gold,red,cream,blue,wood,violet,range,pi } from './stage.ts'
import { cup,flower } from './englishThree.ts'
import { word } from './pepPeople.ts'

type Stage=Parameters<LessonScene>[0]
export const orange=0xff8d29
function harvest(kind:string):LessonScene{
  return a=>{
    const apple=kind==='apple'
    for(const i of [0,1,2]){
      const x=(i-1)*2.62
      const g=apple?a.fruit(x,1.61,i):a.group(x,1.61,0,i,kind)
      if(kind==='orange'){
        g.add(a.ball(0,0,0,.46,orange),a.ball(.11,.45,0,.13,green))
      }else if(kind==='grape'){
        for(const j of range(3))for(const k of range(3-j))g.add(a.ball(.29*(k-1+j*.5),.23-.26*j,.04*k,.17,violet))
        g.add(a.rod([0,.2,0],[.09,.62,0],.046,wood))
      }else if(kind==='banana'){
        const arc=a.solid(new a.T.TorusGeometry(.52,.144,12,36,2.25),gold,[0,.27,0],0)
        arc.rotation.z=-pi/2-1.125
        g.add(arc,a.ball(-.46,.05,0,.092,wood),a.drum(.46,.14,0,.08,.23,green))
      }
      a.size(g,1.61)
      a.move(g,i,[x,-.17],.23)
    }
    a.drum(0,-1.19,0,3.84,.19,cream,0,'plate')
  }
}
function sunny(a:Stage,x:number,y:number,s:number){
  const sun=a.group(x,y,-.83,s,'sun')
  sun.add(a.ball(0,0,0,.51,gold))
  for(const j of range(8)){
    const u=j*pi/4
    sun.add(a.rod([.61*Math.cos(u),.61*Math.sin(u),0],[.88*Math.cos(u),.88*Math.sin(u),0],.043,gold))
  }
  a.animate(s,t=>sun.rotation.z=pi*t)
  return sun
}
function field(a:Stage,x:number,y:number,s:number){
  a.box(x,y,0,3.17,.24,1.18,wood,s,'soil')
  for(const i of range(14)){
    const blade=a.group(x-1.43+i*.22,y+.11,.28*Math.sin(i),s,'grass')
    blade.add(a.solid(new a.T.ConeGeometry(.15,.95,5),green,[0,.46,0],0))
    a.animate(s,t=>blade.scale.y=.14+t*(.87+.23*Math.cos(i)))
    a.animate(2,t=>blade.rotation.z=.18*Math.sin(i)+.34*Math.sin(8*t))
  }
}
function place(farm:boolean):LessonScene{
  return a=>{
    a.building(-2.41,-.67,farm?red:blue,0,farm?'farm':'school')
    if(farm){
      a.tree(1.92,-1.4,1,1.42)
      for(const i of range(3))a.move(a.fruit(.97+i,1.51+.28*(i%2),2),2,[.97+i,-1.04],.29)
    }else{
      field(a,1.99,-1.48,1)
      for(const i of [0,1,2])a.move(flower(a,.96+i,-.72,2,[red,sky,violet][i]),2,[.96+i,.45+.57*(i%2)])
    }
  }
}
function grow(mode:string):LessonScene{
  return a=>{
    const plant=mode==='plant'||mode==='new'
    const wet=mode==='water'
    const seed=a.ball(0,plant?1.36:-1.16,.36,.22,cream,0,'seed')
    a.box(0,-1.54,0,4.94,.44,1.43,wood,0,'soil')
    if(plant)a.move(seed,0,[0,-1.29])
    if(!wet)sunny(a,2.63,1.44,mode==='sun'?0:1)
    const stalk=flower(a,0,.45,0,red)
    a.animate(0,t=>{
      const k=plant?0:.43*t
      stalk.position.y=-1.26+k*1.72;stalk.scale.setScalar(k)
    })
    if(mode==='new'){
      for(const d of [-1,1]){
        const leaf=a.ball(0,-1.21,.18,.21,green,2,'new leaf')
        a.animate(2,t=>{
          leaf.position.set(.34*d*t,-1.21+.77*t,.18)
          leaf.scale.set(2.16*t,t,t);leaf.rotation.z=d*.53
        })
      }
    }
    const pour=mode==='need'?2:1
    const can=cup(a,-2.61,1.26,wet?0:pour,blue,'water')
    a.animate(pour,t=>can.rotation.z=-.94*Math.sin(t*pi))
    for(const i of range(9)){
      const drop=a.ball(-1.91,1.47,.41,.09,sky,pour,'water')
      a.animate(pour,t=>{
        const u=Math.min(1,Math.max(0,1.81*t-i*.096))
        drop.position.set(-1.91+1.63*u,1.47-2.71*u*u,.41)
        drop.visible=t>0&&u>0&&u<1
      })
    }
    a.animate(2,t=>{
      const k=(plant?0:.43)+(plant?1.4:.97)*t
      stalk.position.y=-1.26+k*1.72;stalk.scale.setScalar(k)
    })
  }
}
function delivery(who:string):LessonScene{
  return a=>{
    a.tree(0,-1.77,0,1.53)
    for(const d of [-1,1]){
      a.actor(2.99*d,-.41,d===1?red:sky,0,who==='them'?'them':'us',1.18)
      const apple=a.fruit(.71*d,.83)
      a.move(apple,who==='give'?1:2,[2.37*d,-.49,.48],.83)
      const ring=a.ring(2.99*d,-1.82,0,.75,gold,who==='give'?2:1,who)
      ring.rotation.x=1.32
    }
    if(who==='them')a.move(a.actor(0,-1.15,gold,1,'I',.56),1,[-1.11,-1.15,.63])
  }
}
export const gardenWords:Entry[]=[
  word('apple','苹果','看红苹果落到盘子里。读单词时第一拍张大嘴。','two apples','又来了一个，数两个苹果，注意复数的词尾。','I like apples.','三个苹果摆好。表示喜欢苹果这类水果，用复数。',harvest('apple')),
  word('banana','香蕉','弯弯的黄香蕉。拍三下手，第二拍读得重。','two bananas','数一数现在有几根香蕉。','I have three bananas.','第三根落下来，说说你有几根香蕉。',harvest('banana')),
  word('farm','农场','看红屋顶的房子。这是一座种水果的农场。','on the farm','果树长在农场里。留意英语里地点前面的小词。','We grow apples on the farm.','苹果成熟了。用英语告诉朋友在农场种什么。',place(true)),
  word('air','空气','我们周围有空气。空气看不见，怎样知道它在动？','moving air','蓝线表示流动的空气，风吹到草地上。','Plants need air.','看看草叶的摆动。植物和我们一样也需要空气。',a=>{
    field(a,1.64,-1.16,0)
    for(const i of range(3))a.path(range(13).map(j=>[-3.74+j*.51,.07+.57*i+.18*Math.sin(j),.6]),sky,1,.027,'wind')
    a.label('air',[-2.42,-.73],2,.66)
  }),
  word('orange','橙子','圆圆的橙子。这里说的是一种水果。','two oranges','第二个落下。听橙子的复数，末尾多了一拍。','I see three oranges.','数一数盘子里的橙子，再说一遍完整的句子。',harvest('orange')),
  word('grape','葡萄','紫色小球连成一串，每一颗都是一粒葡萄。','two bunches of grapes','数成串的葡萄，用串作单位。看看现在几串。','I like grapes.','说喜欢葡萄，注意最后的两个辅音要连起来读。',harvest('grape')),
  word('school','学校','看蓝屋顶的学校。读开头两个辅音时，中间不要插入元音。','at school','草地在校园里。说在学校，地点放在后面。','Our school has a garden.','草地上开花了。试着介绍学校里的花园。',place(false)),
  word('garden','花园','先看花园里的草地，注意单词的第一拍。','a flower garden','草地上开出了花。把花放在花园前面说明种了什么。','We have a tree in the garden.','再找一找树，介绍它在花园里的位置。',a=>{
    field(a,-1.61,-1.39,0)
    for(const i of [0,1,2])flower(a,-2.61+i,.59+.41*(i%2),1,[red,violet,gold][i])
    a.tree(1.92,-1.37,2,1.38)
  }),
  word('need','需要','看小小的植物。想一想它长大需要什么。','need sunlight','先有了阳光。把所需要的东西放在动词后面。','Plants need water too.','再给它水，看看变化。植物也需要水。',grow('need')),
  word('water','水和浇水','蓝色杯子里装的是水。这里说的是一种东西。','Water the plant.','水倒下来。放在指令的开头，这个词变成了浇水的动作。','I water my plant.','花慢慢长大。说说你怎样照料自己的植物。',grow('water')),
  word('flower','花','看看花心周围展开的花瓣。读到开头两个辅音时要连贯。','two flowers','花有高有低。数两朵花，注意末尾的声音。','These flowers are red.','第三朵也开了。三朵花颜色相同，试着描述它们。',a=>{
    for(const i of range(3))a.move(flower(a,(i-1)*2.38,-.88,i,red),i,[(i-1)*2.38,.58+.71*(i%2)])
  }),
  word('grass','草','一片草从土壤里钻出来，听词尾连续的气流。','green grass','两片草地都是绿色的。这里把草看作一个整体。','The grass moves in the wind.','风吹过来，草叶开始摆动。读读这句观察记录。',a=>{
    field(a,-1.62,-.88,0);field(a,1.62,-.88,1)
    a.path([[-3.23,.88],[-2.42,1.18],[-1.16,.86],[1.81,1.41],[3.08,.94]],sky,2,.039,'wind')
  }),
  word('plant','种植和植物','种子落进土里。这个词可以表示种植的动作。','Plant a seed.','跟着说种下一粒种子。种好以后需要照料它。','Look at my plant.','花长大了。放在我的后面，这个词指植物。',grow('plant')),
  word('new','新的','今天刚种下一粒种子。这个词表示新出现的。','a new plant','听一听，表示新的词放在植物前面。','I have a new plant.','观察新生的植物，向朋友说说你的新发现。',grow('new')),
  word('tree','树','从粗粗的树干找到上面的树冠，读开头时发音要连起来。','a tall tree','右边出现一棵高树，听高的放在什么位置。','I see two trees.','指着两棵树，从左往右数，听末尾复数的变化。',a=>{
    a.tree(-1.81,-1.42,0,.88);a.tree(1.72,-1.42,1,1.47)
    for(const d of [-1,1])a.ring(1.78*d,-1.47,-.46,.72,gold,2,'tree').rotation.x=1.32
  }),
  word('sun','太阳和阳光','太阳出来了，留意单词中间的短元音。','in the sun','小朋友站在阳光下。这里指太阳照下来的光。','The sun is up.','太阳升高了。说天上的太阳，前面要加定冠词。',a=>{
    const sun=sunny(a,-2.68,.17,0)
    a.actor(1.48,-.34,sky,1,'child',1.19)
    a.move(sun,2,[.12,1.8],.31)
  }),
  word('give','给','看看树上结的苹果。等一等，谁会收到它们？','give us apples','苹果从树上来到手边。先说给谁，再说给什么。','Trees give us fruit.','两个小朋友都收到果实。连起来说树给我们带来什么。',delivery('give')),
  word('us','我们','假设你是蓝衣服的小朋友。你和同伴合起来就是我们。','give us','金圈指的是收到东西的我们。这个词跟在给的后面。','The tree gives us apples.','苹果送到了。现在说出谁给了我们什么。',delivery('us')),
  word('them','他们或它们','两边站着两个小朋友。想一想在别人眼里，怎样称呼他们？','give them','黄衣服的人说话，金圈里是他提到的两位小朋友。','The tree gives them apples.','苹果送到了他们手里。这个词也可以指前面说到的多个物品。',delivery('them')),
]
