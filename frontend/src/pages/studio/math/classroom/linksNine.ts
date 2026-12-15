import type {Entry} from './books.ts'
import {type Stage,adjust,result} from './mathLab.ts'
import {cream,gold,green,red,navy,sky,wood,range,pi} from './stage.ts'
import {item} from './matchPictures.ts'

function guess(a:Stage,n:number){
  for(const i of range(n))a.ball((i-(n-1)/2)*.603,-1.459,0,.15,gold,1,'我的选择是'+n)
}
function cards(sum:number,first:number):Entry{
  const seal=sum===6
  const table=seal?[2,4,1,3,6,5,8,3,7]:sum===8?[2,6,1,9,4,3,7,2,5,4,8,1]:[6,1,7,8,3,2,4,1,9,4,5,3]
  const answer=sum-first
  const I=table.indexOf(first),J=table.lastIndexOf(answer)
  const X=(i:number)=>(seal?.378:-3.762)+(i%(seal?3:4))*1.276
  const Y=(i:number)=>1.899-Math.floor(i/(seal?3:4))*1.076
  return adjust((seal?'海狮挑卡':'数字表圈数')+' · 用'+first+'凑'+sum,['再找一个数',1,sum-1,answer],['定一张','找搭档','验总数'],n=>({
    steps:['先选数字'+first+'，再找一张，合起来要得'+sum+'。','你选了'+n+'，'+(n===first&&table.lastIndexOf(n)===I?'这一张不能圈两次。':first+'和'+n+'合成'+(first+n)+'。'),(answer===n?'答对了':'按点数重新配')+'，'+first+'和'+answer+'合成'+sum+'。'+(answer===first?'两个数相同，要选两个不同的位置。':'')],demo:a=>{
      if(seal)a.size(item(a,'海狮',-2.513,.686,0),2.186)
      for(const [i,value] of table.entries()){
        const x=X(i),y=Y(i)
        const tile=a.box(x,y,0,1.034,.865,.238,i===I?gold:navy,0,'这张卡是'+value)
        a.label(String(value),[x,y,.217],0,.539,i===I?'#132934':'#fff5cf')
        if(i===table.lastIndexOf(n)){
          a.animate(1,t=>tile.position.z=.142*Math.sin(pi*t))
          a.ring(x,y,.278,.523,n===answer?green:red,1,'选中的第二张卡',.044)
        }
      }
      if(!seal)for(const i of range(sum)){
        const x=1.733+i%3*.786,y=1.8-Math.floor(i/3)*1.008
        const g=a.ball(x,y,0,.249,i<first?sky:green,2,'合起来第'+(i+1)+'个')
        a.animate(2,t=>g.visible=t*sum>i)
      }
      const line=a.rod([X(I),Y(I),.313],[X(J),Y(J),.313],.045,green,2,'正确的一组')
      a.animate(2,t=>line.scale.y=t)
      a.ring(X(J),Y(J),.341,.458,green,2,'另一张应选'+answer,.031)
      guess(a,n)
      result(a,first+' + '+answer+' = '+sum)
    }
  }))
}
function sunflower(x:number,y:number,missing:number):Entry{
  const answer=[x+y,x,y][missing]
  return adjust('向日葵 · '+[x+y,x,y].map((v,i)=>missing===i?'□':v).join('、'),['空白处填几',1,9,answer],['看花心','看叶片','合起来'],n=>({
    steps:['花心是总数，左右两片叶子各表示一份。','你选了'+n+'，'+(missing?'看看空叶子要配几个点。':'把两片叶子上的点合起来。'),(n===answer?'答对了':'重新数一遍')+'，'+x+'和'+y+'合成'+(x+y)+'，空白处填'+answer+'。'],demo:a=>{
      a.drum(0,.155,0,.09,2.636,green,0,'花茎')
      const core=a.drum(0,1.387,0,.625,.222,wood,0,'花心是总数')
      core.rotation.x=pi/2
      for(const j of range(13)){
        const q=2*pi*j/13
        const petal=a.ball(.794*Math.sin(q),1.387+.794*Math.cos(q),-.127,.161,gold,0,'花瓣')
        petal.scale.y=1.871
        petal.userData.scale.y=1.871
        petal.rotation.z=-q
      }
      for(const d of [-1,1]){
        const g=a.group(1.266*d,-.286,0,0,d<0?'左边一份':'右边一份')
        const leaf=a.ball(0,0,0,.635,green)
        leaf.scale.set(1.819,.826,.264);leaf.rotation.z=.28*d
        g.add(leaf,a.rod([-1.21*d,-.363,0],[.924*d,.218,0],.043,cream))
      }
      for(const [j,v] of [x+y,x,y].entries()){
        const p=j?(j===1?-1.266:1.266):0,q=j?-.286:1.387
        a.label(String(v),[p,q,.301],j===missing?2:0,.623,j?'#173a33':'#fff6d3')
        if(j===missing)a.ring(p,q,.351,.42,n===answer?green:red,2,'补出的数',.042)
      }
      for(const i of range(x+y)){
        const left=i<x,j=left?i:i-x
        const g=a.ball((left?-1:1)*(2.822+.507*(j%3)),.287+.529*Math.floor(j/3),.246,.185,left?sky:gold,1,'一片叶子对应的一颗珠子')
        a.move(g,2,[1.52*Math.sin((i-(x+y-1)/2)*.363),1.382-1.479*Math.cos((i-(x+y-1)/2)*.363),.423],.277)
      }
      guess(a,n)
      result(a,x+' + '+y+' = '+(x+y))
    }
  }))
}
function chain(k:number):Entry{
  const [l,r,total]=[[6,3,9],[2,5,7],[4,4,8],[3,2,5],[5,4,9]][k]
  const answer=k<3?l:total
  return adjust('相连的分合图 · '+(k<3?'上方第'+(k+1)+'组':'下方第'+(k-2)+'组'),['填入哪个数',1,9,answer],['找连接','先上后下','摆珠验证'],n=>({
    steps:[k<3?'总数是'+total+'，右边是'+r+'，找左边的一份。':'上面三组先填好，再沿着线找到下面的两份。','你填了'+n+'，'+(k<3?'试着把它和'+r+'合起来。':'看看'+l+'和'+r+'合起来得几。'),(n===answer?'答对了':'沿线再查一遍')+'，'+l+'和'+r+'合成'+total+'，这里填'+answer+'。'],demo:a=>{
      const nodes=[[1,9],[4,7],[7,8],[9,6],[11,3],[12,2],[14,5],[15,4],[17,4],[20.5,5],[23.5,9]]
      const points=nodes.map(([p])=>[(p%9-4)*1.009,2.083-Math.floor(p/9)*1.184])
      const branches=[[0,3,4],[1,5,6],[2,7,8],[9,4,5],[10,6,7]]
      for(const [j,[top,left,right]] of branches.entries())for(const end of [left,right]){
        const a0=points[top],b=points[end]
        a.rod([...a0,-.117],[...b,-.117],j===k?.061:.027,j===k?gold:cream,0,'线连着同一组')
      }
      const target=[3,5,7,9,10][k]
      for(const [i,[,v]] of nodes.entries()){
        const [x,y]=points[i]
        a.box(x,y,0,.722,.709,.254,i===target?green:navy,0,'分合图节点')
        a.label(String(v),[x,y,.277],i===target?2:[3,5,7].includes(i)?1:0,.448,i===target?'#14342c':'#ffefd5')
      }
      for(const i of range(total)){
        const from=points[branches[k][i<l?1:2]]
        const g=a.ball(from[0],from[1],.352,.134,i<l?sky:gold,2,'核对两份')
        a.move(g,2,[(i-(total-1)/2)*.571,-.874,.274])
      }
      guess(a,n)
      result(a,l+' + '+r+' = '+total)
    }
  }))
}
export const linksNine:Entry[]=[
  ...[2,1,3].map(i=>cards(6,i)),
  ...[8,9].flatMap(k=>[1,2,3,4].map(i=>cards(k,i))),
  sunflower(1,6,0),sunflower(4,2,0),sunflower(3,5,1),sunflower(3,6,2),sunflower(5,4,1),
  ...range(5).map(chain)
]
