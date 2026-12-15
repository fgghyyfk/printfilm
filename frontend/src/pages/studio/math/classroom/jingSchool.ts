import type { Entry } from './books.ts'
import { type LessonScene,sky,red,gold,cream,blue,wood,navy,pi,range } from './stage.ts'
import { word } from './pepPeople.ts'
import { bag,pencil,paired } from './englishThree.ts'

type Stage=Parameters<LessonScene>[0]
export function tool(a:Stage,type:string,x:number,y:number,s:number){
  if(type==='pencil')return pencil(a,x,y,s)
  if(type==='schoolbag')return bag(a,x,y,s)
  const obj=a.group(x,y,.24,s,type)
  switch(type){
    case 'pen':{
      const tip=a.solid(new a.T.ConeGeometry(.15,.41,6),gold,[0,-1,0],0)
      tip.rotation.z=pi
      obj.add(a.drum(0,0,0,.16,1.64,blue),a.drum(0,.83,0,.19,.68,navy),tip,a.box(.15,.74,.16,.045,.59,.061,gold))
      obj.rotation.z=-.22;break
    }
    case 'ruler':
      obj.add(a.box(0,0,0,2.98,.65,.12,gold))
      for(const i of range(21))obj.add(a.box(.138*(i-10),.2,.07,.022,i%5?.11:.24,.03,navy))
      break
    case 'eraser':
      obj.add(a.box(0,0,0,1.43,.71,.81,cream),a.box(-.13,0,0,.84,.74,.84,red))
      obj.rotation.x=.27;break
    case 'sharpener':
      obj.add(a.box(0,0,0,1.23,1.14,.96,sky),a.box(0,.42,0,1.27,.36,.99,blue))
      obj.add(a.drum(0,.61,0,.22,.03,navy),a.ring(0,0,.49,.31,cream))
      obj.add(a.drum(0,0,.48,.26,.06,navy));obj.children.at(-1)!.rotation.x=pi/2
      obj.rotation.x=.32;break
    case 'pencil box':
      obj.add(a.box(0,0,0,3.18,1.32,.71,sky),a.box(0,.61,0,3.27,.31,.77,blue),a.box(0,.39,.39,.54,.31,.06,gold))
      break
    case 'crayon':{
      const end=a.solid(new a.T.ConeGeometry(.23,.39,12),red,[0,-.83,0],0)
      end.rotation.z=pi
      obj.add(a.drum(0,0,0,.23,1.29,red),end,a.drum(0,.06,0,.24,.86,gold))
      obj.rotation.z=-.23;break
    }
    default:throw Error(type)
  }
  return obj
}
function write(kind:string):LessonScene{
  return a=>{
    const p=tool(a,kind,-2.87,.49,0)
    const y=kind==='crayon'?-.49:-.69
    const c=kind==='crayon'?red:kind==='pen'?blue:navy
    const w=kind==='crayon'?.13:.041
    a.box(0,-.42,-.16,7.78,2.46,.14,cream,0,'paper')
    const stroke=a.rod([-3.16,y,.02],[0,y,.02],w,c,1,'line')
    const second=a.rod([0,y,.02],[3.16,y+(kind==='pen'?.72:0),.02],w,c,2,'line')
    a.animate(1,t=>{
      stroke.position.x=-3.16+1.58*t;stroke.scale.y=t
      p.position.x=-2.87+3.16*t
    })
    a.animate(2,t=>{
      second.position.x=1.58*t;second.scale.y=t
      p.position.x+=3.16*t
      if(kind==='pen'){p.position.y=.49+.72*t;second.position.y=y+.36*t}
    })
    if(kind==='pencil')a.ring(3.16,y,.52,.29,gold,2,'pencil tip')
    if(kind==='crayon')a.label('red',[0,.17,.41],2,.66,'#c94336')
  }
}
export function sharpen(a:Stage){
  const item=tool(a,'sharpener',0,-.69,0)
  a.size(item,1.44)
  const p=pencil(a,0,2,1)
  a.animate(1,t=>{p.position.y=2-.71*t;p.rotation.z=0;p.rotation.y=6*pi*t})
  for(const i of range(5)){
    const shaving=a.solid(new a.T.TorusGeometry(.26,.071,8,24,3.82),wood,[0,.24,0],2,'wood')
    a.move(shaving,2,[1.37+.5*i,-1.19+.57*(i%2)],.39)
  }
}
export function erase(a:Stage){
  a.box(0,-.28,-.41,7.57,2.44,.11,cream,0,'paper')
  const rubber=tool(a,'eraser',-2.71,.66,0)
  for(const i of range(2)){
    const line=a.rod([-2.82,.24-i*.89,0],[2.82,.24-i*.89,0],.055,navy,0,'line')
    a.animate(i+1,t=>{
      line.scale.y=1-t;line.position.x=(i?-1:1)*2.82*t
      if(!i||t>0)rubber.position.set((i?-1:1)*(-2.82+t*5.64),.24-i*.89,.64)
    })
  }
}
function show(kind:string,other:string,reverse=false):LessonScene{
  return a=>{
    const main=a.size(tool(a,kind,-1.92,0,0),kind==='schoolbag'?1.32:1.09)
    a.animate(0,t=>main.rotation.y=(1-t)*1.41)
    const obj=tool(a,other,2.22,0,1)
    if(kind==='schoolbag'&&other==='pencil box')a.size(obj,.51)
    if(reverse)a.move(main,2,[.11,-.19,.72],.39)
    else a.animate(2,t=>{
      obj.position.set(2.22-4.14*t,1.78*Math.sin(t*pi)+.21*t,-.62*t)
      if(kind==='pencil box')obj.rotation.z=pi/2*t
    })
    if(reverse)a.ring(.12,-.29,1.01,1.41,gold,2,kind)
  }
}
function lend(kind:string,dialog:'ask'|'yes'|'sorry'|'thanks'|'you'|'give'|'mine'):LessonScene{
  return a=>{
    const [left,right]=paired(a)
    const obj=a.size(tool(a,kind,-1.81,-.39,0),.64)
    const no=dialog==='sorry'
    if(no){
      a.animate(1,t=>right.rotation.y=-.72+.59*Math.sin(4*pi*t))
      a.path([[1.21,.26,.13],[1.94,1.03,.13]],red,2,.069,'no')
      a.path([[1.21,1.03,.13],[1.94,.26,.13]],red,2,.069,'no')
    }else if(dialog==='mine'){
      a.move(obj,1,[-2.77,-.36,1.09])
      a.ring(-2.77,-.36,1.31,.97,gold,2,'my')
    }else{
      a.move(obj,dialog==='give'||dialog==='ask'?2:1,[1.91,-.32,.63],.87)
      if(dialog==='yes'||dialog==='ask')a.animate(1,t=>left.rotation.z=-.21*Math.sin(pi*t))
      if(dialog==='thanks'||dialog==='give')a.animate(2,t=>right.rotation.z=.28*Math.sin(pi*t))
      const d=dialog==='you'||dialog==='thanks'?1:-1
      a.ring(d*2.86,.71,.79,.72,gold,dialog==='give'?1:2,d>0?'you':'me')
    }
  }
}
export const school:Entry[]=[
  word('pencil','铅笔','观察细长的笔杆。读第一个音时两唇先合拢。','a pencil','看笔尖留下灰色的线。说一支铅笔，前面加一个小词。','I write with a pencil.','指出画线的工具。说用铅笔写字，工具跟在介词后。',write('pencil')),
  word('sharpener','卷笔刀','看小盒上方的圆孔。这个词的第一拍要重读。','a pencil sharpener','铅笔的笔尖对准孔口，两个词连在一起说明用途。','I use a sharpener.','木屑卷起来了。说说你用的是什么工具。',sharpen),
  word('pencil box','文具盒','先看带盖的小盒。英语里用两个词表示文具盒。','my pencil box','右边的铅笔可以放进这个盒子里。','My pencil is in the box.','铅笔横过来收进盒子。留意表示在里面的词。',show('pencil box','pencil')),
  word('schoolbag','书包','找找提手和两根背带。这个词里的学校和包连着写。','a schoolbag','文具盒拿来了，想想它可以装在哪里。','I put it in my schoolbag.','文具盒收进书包。句子里的它指刚才的文具盒。',show('schoolbag','pencil box')),
  word('eraser','橡皮','橡皮放在纸上。读这个词，第二拍用力。','an eraser','看第一条线消失。这个词以元音开头，前面用哪个小词？','I use my eraser.','再擦掉第二条线。试着说我用自己的橡皮。',erase),
  word('crayon','蜡笔','粗粗的彩色笔，笔头和铅笔不同。','a red crayon','红色的线出现了，先说颜色再说文具。','My crayon is red.','说完整的句子，红色移到了最后。',write('crayon')),
  word('pen','钢笔','观察有笔夹的钢笔。这个词只有一拍。','a blue pen','钢笔画出蓝线。说说笔的颜色。','I have a pen.','看蓝线拐了一个弯。现在介绍这件文具。',write('pen')),
  word('ruler','直尺','观察直尺一侧细密的刻度，听开头的长元音。','my ruler','铅笔和直尺放在一起，画直线可以用什么？','Look at the ruler.','圈住了横着的直尺，跟着用英语请同伴看。',show('ruler','pencil',true)),
  word('look','看','这是请别人注意的口令。先看左边的书包。','Look at this!','右边出现新文具，想让别人看某物，要在看后加个小词。','Look at my schoolbag.','书包移到了中间。用一句话提醒朋友看你的书包。',show('schoolbag','eraser',true)),
  word('have','有','表示拥有时，先说人，再说有什么。','I have a pen.','小朋友手里多了一支钢笔。','I have a ruler too.','又多了一把尺子。表示也的词放在最后。',a=>{
    a.actor(0,0,sky,0,'me',1.43)
    a.move(tool(a,'pen',-3.53,.71,1),1,[-1.09,-.38])
    a.move(tool(a,'ruler',3.39,.64,2),2,[2.03,-.39])
  }),
  word('a','一个','观察单独的一支铅笔。这个小词在短语里常常轻读。','a pencil','一支铅笔，可以直接把这个词放在前面。','A pencil and an eraser.','又来一块橡皮。留意橡皮前的小词和铅笔前不同。',a=>{
    a.move(pencil(a,-.28,.18,0),1,[-1.83,.18],.39)
    a.label('a',[-1.83,1.92],1,.7)
    tool(a,'eraser',1.83,.18,2);a.label('an',[1.83,1.92],2,.7)
  }),
  word('new','新的','看看刚收到的文具盒。读时注意末尾圆唇。','a new pencil box','表示新的词放在文具盒前面。','This is my new pencil box.','介绍自己的新文具盒，先说我的，再说新的。',show('pencil box','ruler',true)),
  word('it','它','指刚说过的一样物品时，可以用这个小词。','I have a ruler.','先把直尺说出来。再想想下一句的它指什么。','It is long.','它很长。金圈标出的就是前面提过的直尺。',show('ruler','eraser',true)),
  word("it's",'它是的缩写','听两个词连成一拍，结尾有短促的气流声。','It is a pen.','一支钢笔。先听完整的两个词。',"It's a pen.",'再说缩写的形式。看着圈里的钢笔，意思没有变。',show('pen','pencil',true)),
  word('nice','好看的','这里用来夸别人的东西好看。','a nice schoolbag','朋友展示书包，想想这个形容词放在哪里。','It is very nice!','书包被圈出来了。加一个表示非常的词来夸夸它。',show('schoolbag','crayon',true)),
  word('can','可以','向别人借东西，先问能不能。','Can I use it?','朋友点头了。问我可以吗，把表示可以的词放在最前面。','Yes, you can.','铅笔借过来了。听听肯定回答里可以放在哪里。',lend('pencil','ask')),
  word('use','使用','这个词说的是动作，结尾发音时喉咙有振动。','use a ruler','把用的东西放在动词后面。','I use a ruler to draw.','铅笔沿着尺边移动，说说用尺子来做什么。',a=>{
    a.box(0,0,-.37,6.62,3.02,.11,cream,0,'paper')
    a.size(tool(a,'ruler',0,-.61,1),1.49)
    const p=pencil(a,-1.62,1.19,2)
    a.move(p,2,[2.39,1.19])
    a.path([[-1.98,0,.24],[2.05,0,.24]],navy,2,.044,'line')
  }),
  word('find','找到','先看看桌面，铅笔藏在哪里？',"I can't find it.",'笔被遮住了。说找不到时，留意动词前面表示不能的词。','I can find it now!','书包移开，找到铅笔了。说说前后哪一个词变了。',a=>{
    a.box(0,-1.46,0,7.44,.16,2.59,wood,0,'desk')
    const p=pencil(a,0,-.01,1);p.position.z=-.79
    const b=a.size(bag(a,0,.11,0),1.47);a.move(b,2,[2.33,.11])
    a.ring(0,0,.5,1.34,gold,2,'pencil')
  }),
  word('my','我的','说自己的物品，先说我的。','my eraser','橡皮移到左边同学胸前，跟他一起说。','This is my eraser.','这是谁的橡皮？用左边同学的身份介绍。',lend('eraser','mine')),
  word('sure','当然','同伴想借文具。愿意时可以这样回应。','Sure, here you are.','边答应边把钢笔递给朋友。','Sure, you can.','金圈里的同学同意了。再试试另一种肯定答复。',lend('pen','yes')),
  word('you','你或你们','看右边的同学，左边说话的人正在对他说话。','for you','尺子送到了对方手里，这里指收东西的人。','This is for you.','金圈标出听话的人。面对一组同学也能用同一个词。',lend('ruler','you')),
  word('sorry','抱歉','有人想借蜡笔，先看看右边的同学有没有。','I am sorry.','他摇头了。不能帮忙时可以先表示抱歉。',"Sorry, I don't have one.",'再听他解释没有蜡笔。最后一个词代替前面说过的东西。',lend('crayon','sorry')),
  word("don't",'不或没有','这是两个词的缩写，表示否定。',"I don't have a pen.",'右边的小朋友摇头，表示自己没有钢笔。',"I don't have one.",'再次回答时可以把钢笔换成代词，否定仍放在有的前面。',lend('pen','sorry')),
  word('Here you are.','给你','听这句话时，先看看东西在谁手上。','A ruler, please.','右边的同学想要一把尺子，左边准备递过去。','Sure, here you are.','把尺子递给对方时说给你。这句话可以和表示同意的词连用。',lend('ruler','give')),
  word('Thank you!','谢谢你','别人愿意帮忙时，记得说声谢谢。','Thank you, Sam.','借到橡皮了。道谢后面可以带上对方的名字。','Thanks for the eraser.','看收下橡皮的同学。道谢时也可以说清楚为什么感谢。',lend('eraser','thanks')),
  word("You're welcome.",'不用谢','这是回应感谢的说法。看看谁借出了文具。','Thank you very much.','右边接过铅笔，向左边的同学道谢。','You are welcome.','换金圈里的同学回应。听开头两个词完整读出来的形式。',lend('pencil','yes')),
]
