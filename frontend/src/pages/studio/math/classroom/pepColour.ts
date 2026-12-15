import type { Entry } from './books.ts'
import { type LessonScene,sky,cream,wood,range,pi } from './stage.ts'
import { flower,toyBear } from './englishThree.ts'
import { bird } from './recognitionPinyin.ts'
import { word } from './pepPeople.ts'
import { orange } from './pepGarden.ts'

type Stage=Parameters<LessonScene>[0]
const red=0xf42732,blue=0x2260eb,yellow=0xffdf16,pink=0xff8cb4,purple=0x9329d5
const green=0x13bd48,white=0xffffff,black=0x131319
function pigments(x:number,y:number,z:number):LessonScene{
  return a=>{
    for(const [i,c] of [x,y].entries()){
      const paint=a.ball(i?2.24:-2.24,.47,0,.89,c,i,'paint')
      a.animate(2,t=>{paint.position.x=(i?1:-1)*2.24*(1-t);paint.scale.setScalar(1-t*t)})
    }
    const mix=a.ball(0,.47,0,1.33,z,2,'mix')
    a.animate(2,t=>mix.scale.setScalar(t*t))
    a.drum(0,-.93,0,3.47,.23,cream,0,'palette')
  }
}
function petals(c:number,other:number):LessonScene{
  return a=>{
    a.move(a.ball(-2.53,1.84,0,.59,c,0,'paint'),0,[-2.53,.56])
    const main=flower(a,0,.56,1,c)
    a.animate(1,t=>main.rotation.z=.42*(1-t))
    flower(a,2.53,.56,2,other)
    a.ring(0,.56,.91,.91,sky,2,'flower')
  }
}
function duck(a:Stage,sea:boolean){
  const first=bird(a,-2.31,.51,yellow,true)
  const next=bird(a,-3.62,-.52,white,true)
  a.move(first,0,[-.61,.51],.17)
  for(const i of [0,1,2]){
    const y=.04-i*.97
    a.path(range(35).map(j=>[-4.03+.237*j,y+.11*Math.sin(j*.85),-.38]),i===1?sky:blue,sea?0:1,.064,'sea')
  }
  a.animate(1,t=>first.position.x+=2.73*t)
  a.animate(2,t=>{next.visible=t>0;next.position.x=-3.62+2.1*t})
}
function sketch(a:Stage){
  const pencil=a.group(-3,-1.34,.23,0,'pencil')
  pencil.add(a.drum(0,.91,0,.11,1.33,yellow))
  const tip=a.solid(new a.T.ConeGeometry(.11,.28,12),wood,[0,.14,0],0)
  tip.rotation.z=pi;pencil.add(tip)
  pencil.rotation.z=-.38
  const points=[[-3,-1.34],[-1.5,1.16],[0,-1.34],[1.5,1.16],[3,-1.34]]
  for(const i of range(4)){
    const [x,y]=points[i]
    const line=a.rod([x,y,0],[x+1.5,-.18-y,0],.06,i<2?pink:yellow,1,'line')
    a.animate(1,t=>{
      const u=Math.max(0,Math.min(1,t*4-i))
      line.position.set(x+.75*u,y+(-.18-2*y)*u/2,0)
      line.scale.y=u
      if(u>0||!i)pencil.position.set(x+1.5*u,y+(-.18-2*y)*u,.23)
    })
  }
  a.rod([-3,-1.34,0],[3,-1.34,0],.06,cream,2,'two triangles')
}
export const colourWords:Entry[]=[
  word('colour','颜色','看左边的颜料，先猜猜它的颜色。','What colour is it?','指着中间的花提问。表示什么的词放在颜色前。','It is red.','看看圈住的那朵花。回答时直接说出红色。',petals(red,blue)),
  word('orange','橙色','这是红色颜料。加入另一种颜色，猜猜能调出什么颜色。','red and yellow','黄色出现了，听一听这两种颜色的英文。','Red and yellow make orange.','两种颜料调出橙色。这里说的是颜色，同一个词还可以指橙子。',pigments(red,yellow,orange)),
  word('green','绿色','先看蓝色颜料，想一想调出绿色还需要什么。','blue and yellow','右边是黄色。把这两个颜色连起来说。','Blue and yellow make green.','蓝黄颜料调成绿色。用一句话说出结果。',pigments(blue,yellow,green)),
  word('red','红色','看颜料的颜色，读末尾时舌尖短暂停住。','a red flower','红色放在花的前面。试着说一朵红花。','Which flower is red?','和粉花比一比。指向中间的红花回答。',petals(red,pink)),
  word('blue','蓝色','观察蓝色颜料。开头两个辅音连着读。','a blue flower','中间的花和颜料颜色相同。','I like the blue flower.','绿色和蓝色的花，选出你喜欢的那一朵。',petals(blue,green)),
  word('make','调出','调颜色时，这个动词可以表示调出某种颜色。','make pink','白色旁边加上红色，准备调出粉色。','Red and white make pink.','混合以后得到粉色。在动词后面说出结果。',pigments(white,red,pink)),
  word('purple','紫色','想调出紫色，先拿出红色颜料。','red and blue','加入蓝色。用英语说出这两种颜色。','Red and blue make purple.','看混合后的紫色。实际色调还跟颜料种类和用量有关。',pigments(red,blue,purple)),
  word('brown','棕色','看左边的颜料，注意中间的元音有滑动。','a brown bear','这只熊的毛色和颜料很接近，试试把颜色放在熊前面。','The bear is brown.','金圈标出身上的棕色部分，换成完整的句子说说看。',a=>{
    a.ball(-2.62,.32,0,.83,wood,0,'brown')
    a.move(toyBear(a,3.32,0,1),1,[1.29,0])
    a.ring(1.27,.77,1,.29,yellow,2,'brown')
  }),
  word('bear','熊','圆耳朵的玩具熊来了。听开头双唇闭合再放开。','a little bear','右边又来了一只小熊，留意大小。','I see two bears.','从左往右数一数，听熊的复数结尾。',a=>{
    a.size(toyBear(a,-1.49,.14,0),1.31)
    a.move(a.size(toyBear(a,3.31,-.56,1),.79),1,[1.43,-.56],.41)
    for(const i of [0,1])a.label(String(i+1),[i?1.43:-1.49,2.18],2,.61)
  }),
  word('yellow','黄色','明亮的黄色，听清第一拍开头的声音。','a yellow flower','黄花开了。读短语时颜色放在花的前面。','Is the flower yellow?','看蓝圈指的花，先判断颜色，再回答。',petals(yellow,white)),
  word('duck','鸭子','看看鸭子的扁嘴，读到最后收住气流。','a yellow duck','这只黄色的鸭子游向右边。','I see two ducks.','又来一只白鸭子。两只鸭子，词尾的两个辅音连起来读。',a=>duck(a,false)),
  word('sea','海洋','蓝色波浪表示大海。这个词和看见的英语发音一样。','the blue sea','跟着小鸭的方向，看蓝色的海面。','Two ducks are on the sea.','鸭子浮在海面上。说一说数量和位置。',a=>duck(a,true)),
  word('pink','粉色','看粉色颜料。读词尾的鼻音时，舌头后部抬起来。','a pink flower','粉色的花出现了，试着介绍它。','The pink flower is here.','和旁边的紫花区分开，指着粉花说它在这里。',petals(pink,purple)),
  word('draw','画','看看画笔的笔尖，它会留下什么样的线？','draw lines','跟着笔尖，先上再下，画出四条斜线。','I can draw two triangles.','加上底边，两个三角形就画好了。你也能画吗？',sketch),
  word('white','白色','观察白色颜料。末尾的辅音要短。','a white flower','看看白色的花瓣，花心是什么颜色？','I like white flowers.','把白花从黑花旁边找出来。泛指自己喜欢的花时用复数。',petals(white,black)),
  word('black','黑色','黑色颜料出现了。开头双唇一松开，舌尖紧跟着抬起。','a black flower','观察中间的花瓣，颜色词放在名词前。','Is it black or white?','用表示或者的词给出两个选项。看蓝圈里的花作答。',petals(black,white)),
]
