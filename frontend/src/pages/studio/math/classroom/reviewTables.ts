import type {Entry} from './books.ts'
import {adjust,result,type Stage} from './mathLab.ts'
import {blue,cream,gold,green,navy,range,red,sky} from './stage.ts'
import {frame} from './placePictures.ts'
import {choices} from './reviewDigits.ts'

// 每行从左到右，1 是原表已给出的数，0 是需要补的格。
const given=['1111111111','0101010101','0101010101','1011101010','0101010101',
             '1001000011','0011110110','0101000101','1011001011','1010101000']
const x=(col:number)=>-4.281+col*.433
const y=(row:number)=>2.38-row*.433

function counter(a:Stage,total:number,s:number){
  for(const i of range(total)){
    const bead=a.ball(.581+i%10*.394,1.194,0,.166,i<10?sky:gold,s,'第'+(i+1)+'颗')
    a.move(bead,s,[.581+i%10*.394,.777-Math.floor(i/10)*.662,0])
  }
  const line=a.box(2.354,-.348,0,3.964,.071,.152,green,2,'从十开始分')
  a.animate(2,t=>line.scale.x=t)
}

function neighbor(before:boolean):Entry{
  const answer=before?13:15
  return adjust('十四的'+(before?'前一个数':'后一个数'),['填几',10,19,answer],['定位','移动一格','检查'],n=>({
    steps:['先在这列连续的数里找到十四。','你选了'+n+'，从十四往'+(before?'左退':'右走')+'一格。',(n===answer?'答对了':'再数一遍')+'，十四'+(before?'减一是十三':'加一是十五')+'。'],
    demo:a=>{
      for(const i of range(10)){
        const u=(i-4.5)*.866
        a.box(u,.42,0,.831,.854,.543,i===4?gold:navy,0,'从十数到十九').userData.controlFraction=i/9
        a.label(String(10+i),[u,.42,.323],0,.485,i===4?'#104059':'#ffffff').userData.controlFraction=i/9
      }
      const car=a.size(a.cart(-.433,1.246,sky,0,'停在十四的小车'),.473)
      a.move(car,1,[(answer-14.5)*.866,1.246,0],.239)
      a.ring((answer-14.5)*.866,.42,.404,.52,green,2,'相邻的数')
      choices(a,n,answer,10,19)
      result(a,'14 '+(before?'− 1 = 13':'+ 1 = 15'))
    }
  }))
}

function rowLesson(r:number):Entry{
  const start=r+1
  return adjust('从一到十九 · 数表第'+start+'行',['点选第几列',1,10,Math.max(1,given[r].indexOf('0')+1)],['定行','选列','读数'],c=>{
    const v=r+c
    return {
      steps:['从上面找到第'+start+'行，这行最左边是'+start+'。','从左边点第'+c+'列，从第一列只需走'+(c-1)+'格。','这一格是'+v+'，'+(given[r][c-1]==='0'?'空格补好了。':'可以用这个数检查旁边的空格。')],
      demo:a=>{
        for(const j of range(10))for(const i of range(10)){
          const known=given[j][i]==='1',selected=j===r&&i===c-1
          const cell=a.box(x(i),y(j),0,.394,.394,.179,selected?gold:j===r?green:known?blue:navy,0,'第'+(j+1)+'行第'+(i+1)+'列')
          if(j===r){
            cell.userData.controlFraction=i/9
            const digit=a.label(String(j+i+1),[x(i),y(j),.194],known?0:2,.301,'#0e3244')
            digit.userData.controlFraction=i/9
          }
        }
        const mark=a.ring(x(0),y(r),.245,.246,cream,0,'向右数列',.029)
        a.move(mark,1,[x(c-1),y(r),.245])
        const bar=a.box(x(0),y(r)-.248,.091,Math.max(.16,.433*(c-1)),.055,.111,gold,1,'横着走过的距离')
        a.animate(1,t=>{bar.position.x=x(0)+.433*(c-1)*t/2;bar.scale.x=t})
        a.label('第 '+start+' 行',[2.345,2.179],0,.456)
        a.label('第 '+c+' 列',[2.345,1.515],1,.456)
        counter(a,v,2)
        a.label(v+' = '+Math.floor(v/10)+' 个十 + '+(v%10)+' 个一',[2.345,-1.051],2,.384)
        result(a,start+' + '+(c-1)+' = '+v)
      }
    }
  })
}

const route=adjust('从一走到十九 · 换一条路',['先向右走几格',0,9,4],['选路线','再向下','到出口'],n=>({
  steps:['从左上角的一出发，先向右走'+n+'格，到'+(n+1)+'。','从这里一直向下走九格，到'+(n+10)+'。','再向右走'+(9-n)+'格，到右下角的十九。横竖一共十八步，加起点是十九格。'],
  demo:a=>{
    for(const j of range(10))for(const i of range(10)){
      const cell=a.box(x(i),y(j),0,.388,.388,.19,navy,0,'这一格是'+(i+j+1))
      if(!j)cell.userData.controlFraction=i/9
    }
    for(const t of range(19)){
      const c=t<=n?t:Math.max(n,t-9),r=t-c,s=t<=n?0:t<=n+9?1:2
      const g=a.box(x(c),y(r),.165,.376,.376,.138,[gold,sky,green][s],s,'第'+(t+1)+'格')
      const digit=a.label(String(t+1),[x(c),y(r),.293],s,.295,'#173541')
      if(!r)g.userData.controlFraction=digit.userData.controlFraction=c/9
      const index=[t,t-n,t-n-9][s],length=[n,9,9-n][s]
      a.animate(s,u=>g.visible=digit.visible=u*length>=index)
    }
    a.label('先向右 '+n+' 格',[2.384,1.854],0,.47)
    a.label('再向下 9 格',[2.384,.564],1,.47)
    a.label('再向右 '+(9-n)+' 格',[2.384,-.772],2,.47)
    const exit=a.ring(x(9),y(9),.352,.282,gold,2,'十九，出口',.039)
    a.animate(2,t=>exit.scale.set(t,t,1))
    result(a,'1 + '+n+' + 9 + '+(9-n)+' = 19')
  }
}))

const diagonal=adjust('同一个数在表里出现几次',['查找哪个数',1,19,11],['找一个','沿斜线','数格子'],n=>{
  const count=10-Math.abs(n-10)
  return {
    steps:['先找出数表里写着'+n+'的第一格。','往左一格少一，再往下一格多一，合起来不变。','一共有'+count+'格写着'+n+'，十所在的斜线最长。'],
    demo:a=>{
      let hits=0
      for(const j of range(10))for(const i of range(10)){
        const value=i+j+1,selected=value===n
        const cell=a.box(x(i),y(j),0,.39,.39,.183,selected?red:navy,0,'找出所有的'+value)
        cell.userData.controlFraction=(value-1)/18
        if(selected){
          const index=hits++
          const label=a.label(String(n),[x(i),y(j),.375],index?1:0,.301)
          a.animate(1,t=>{cell.position.z=.21*Math.max(0,Math.min(1,t*count-index));label.visible=t*count>=index})
          a.ball(.576+index*.393,-1.476,0,.136,gold,2,'相同的第'+(index+1)+'格')
        }
      }
      frame(a,2.389,n,1)
      result(a,n+'　共 '+count+' 格')
    }
  }
})
const decompose=adjust('第九行第七格 · 一共几个一和几个十',['个位上有几个一',0,9,5],['定位','拆成两份','写数'],n=>({
  steps:['从九开始向右走六格，到十五。','十五里面先拿出一个十，你猜还剩'+n+'个一。',(n===5?'答对了':'重新数一数')+'，一个十和五个一组成十五。'],
  demo:a=>{
    for(const i of range(10)){
      const p=(i-4.5)*.839
      a.box(p,2.081,0,.763,.681,.278,i===6?gold:navy,0,'第'+(i+1)+'列')
      a.label(String(i+9),[p,2.081,.221],0,.444,i===6?'#16374a':'#ffffff')
    }
    for(const i of range(15)){
      const bead=a.ball((i-7)*.529,.992,0,.216,i<10?sky:gold,1,'一个一')
      a.move(bead,1,[i<10?-4.116+i*.485:1.299+(i-10)*.612,.487,0])
    }
    a.box(-1.934,.105,0,4.839,.088,.19,green,2,'十个一')
    a.label('1 个十',[-1.934,-.371],2,.402)
    a.label('5 个一',[2.515,-.371],2,.402)
    choices(a,n,5,0,9)
    result(a,'15 = 10 + 5')
  }
}))

function addition(r:number):Entry{
  return adjust('横竖看加法表 · '+r+'加几',['点选第二个加数',0,10,10-r],['看行头','找交点','相加'],c=>({
    steps:['左边这一行的数是'+r+'，它是第一个加数。','上面找'+c+'这一列，行和列相交的格子写'+r+'加'+c+'。',r+'加'+c+'等于'+(r+c)+'，'+(!r||!c?'一个数加零还是本身。':r+c===10?'这一格在凑十的斜线上。':'横着往右或竖着往下，和都多一。')],
    demo:a=>{
      for(const j of range(11))for(const i of range(11)){
        const selected=j===r&&i===c
        const tile=a.box(x(i),y(j),0,.391,.391,.168,selected?gold:j===r?sky:i===c?green:navy,0,'第一个数是'+r+'，选第二个数'+i)
        tile.userData.controlFraction=i/10
        if(i===0)a.label(String(j),[x(-1),y(j),.126],0,.319)
        if(!j)a.label(String(i),[x(i),y(-1),.126],0,.319).userData.controlFraction=i/10
        if(selected){
          const tag=a.label(String(r+c),[x(i),y(j),.229],2,.303,'#16374a')
          tag.userData.controlFraction=i/10
        }
      }
      const mark=a.ring(x(c),y(-1),.276,.244,gold,1,'沿这一列往下',.032)
      a.move(mark,1,[x(c),y(r),.276])
      for(const i of range(r+c)){
        const first=i<r
        const dot=a.ball(.667+(first?i:i-r)*.405,first?1.713:.771,0,.167,first?sky:green,first?0:1,'第'+(i+1)+'个')
        a.move(dot,2,[.667+i%10*.405,.069-Math.floor(i/10)*.629,0],.377)
      }
      for(const i of range(10))a.ring(.667+i*.405,.069,-.202,.186,cream,2,'十格盘',.024)
      a.label(r+' + '+c,[2.462,2.312],1,.492)
      a.label('和是 '+(r+c),[2.462,-1.336],2,.508)
      result(a,r+' + '+c+' = '+(r+c))
    }
  }))
}

function pattern(k:number):Entry{
  const name=['红线分开的三个区域','交换加数的镜像格','两数相同的斜线'][k]
  return adjust('加法表 · '+name,[k?'选第一个加数':'选一个和',0,k?10:20,k?4:10],['找数','看位置','归纳'],n=>{
    const b=k===1?7:n,goal=k?n+b:n
    const region=n<=5?'不超过五':n<=10?'比五大，不超过十':'超过十'
    return {
      steps:[k===0?'两道红线分别画在和为五和十的格子旁。':k===1?'找到'+n+'加七，再换成七加'+n+'。':'看左上到右下这条斜线，两边的数总是一样。',
        k===0?'把得数是'+n+'的格子连起来。':k===1?(n===7?'两个七交换后仍在同一个格子。':'交换后，行号变成列号，列号变成行号。'):'选到'+n+'加'+n+'，向右下走一格，两个加数各多一。',
        k===0?'这些格子的和'+region+'，都在同一片。':n+'加'+b+'等于'+goal+'，'+(k===1?'交换加数，和不变。':'每次多二，得数都是双数。')],
      demo:a=>{
        let count=0
        for(const j of range(11))for(const i of range(11)){
          const sum=i+j,focus=k===0?sum===goal:k===1?(j===n&&i===7||i===n&&j===7):i===n&&j===n
          const color=k===0?(sum<=5?blue:sum<=10?sky:green):i===j?sky:navy
          const cell=a.box(x(i),y(j),0,.396,.396,.137,focus?gold:color,0,'行头'+j+'，列头'+i)
          cell.userData.controlFraction=k?j/10:sum/20
          if(k===0&&(sum===5||sum===10)){
            a.box(x(i)+.211,y(j),.112,.04,.446,.041,red,0,'区域边界')
            a.box(x(i),y(j)-.212,.112,.445,.041,.042,red,0,'区域边界')
          }
          if(focus){
            const index=count++
            a.animate(1,t=>cell.position.z=.417*Math.min(1,Math.max(0,t*count-index)))
            a.label(String(sum),[x(i),y(j),.551],1,.313,'#143d46')
          }
        }
        if(k===2){
          for(const i of range(10)){
            const u=.609+i*.392
            a.ring(u,.674,0,.161,cream,1,'上排位置',.021)
            const slot=a.ring(u,.674,0,.161,cream,2,'下排位置',.021)
            a.move(slot,2,[u,-.067,0])
            if(i>=n)continue
            a.ball(u,.674,.104,.139,sky,1,'上排的第'+(i+1)+'个')
            a.move(a.ball(u,.674,.104,.139,gold,2,'下排的第'+(i+1)+'个'),2,[u,-.067,.104])
          }
          a.label('两排各 '+n+' 个',[2.351,-1.019],2,.467)
        }else{
          counter(a,goal,2)
          if(k===1){
            const arc=a.ring(x(7),y(n),.615,.253,cream,1,'交换两个加数',.033)
            a.move(arc,1,[x(n),y(7),.615],.259)
          }
        }
        a.label(k?n+' + '+b:'和是 '+n,[2.347,1.981],0,.547)
        if(k===1)a.label(b+' + '+n,[2.347,1.382],1,.431)
        result(a,k?n+' + '+b+' = '+goal:'和 '+n+'　共 '+count+' 格')
      }
    }
  })
}
export const reviewTables:Entry[]=[
  neighbor(true),neighbor(false),...range(10).map(rowLesson),route,diagonal,decompose,
  ...range(11).map(addition),...range(3).map(pattern)
]
