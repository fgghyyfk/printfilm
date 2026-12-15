import type {Entry} from './books.ts'
import {adjust,result,type Stage} from './mathLab.ts'
import {cream,gold,green,navy,pi,range,red,sky,wood} from './stage.ts'

function check(a:Stage,n:number,count:number){
  const x=(j:number)=>(j-4.5)*.762
  for(const j of range(10)){
    a.ring(x(j),-1.58,.342,.201,cream,1,'第'+(j+1)+'个位置',.027)
    if(j<n)a.ball(x(j),-1.58,.342,.131,gold,1,'你数的第'+(j+1)+'件')
    if(j<count){
      const block=a.box(x(j),-1.881,.361,.31,.074,.076,green,2,'按实际件数核对')
      a.animate(2,t=>block.visible=t*count>j)
    }
  }
}
function follow(k:number):Entry{
  const name=['长方体','正方体','圆柱'][k]
  return adjust('隔板两边搭积木 · '+name+'第几步放',['第几步',1,3,k+1],['听口令','跟着搭','比一比'],n=>({
    steps:['左边先搭好，右边只听口令，想一想'+name+'是第几步放的。','先平放长方体，再放正方体，最后立上圆柱，你选了第'+n+'步。',(n===k+1?'答对了':'对照两边的顺序')+'，'+name+'在第'+(k+1)+'步放，位置在'+['最下面','中间','最上面'][k]+'。'],
    demo:a=>{
      const panel=a.box(0,.62,0,.176,3.412,1.822,wood,0,'挡住另一边的隔板')
      panel.rotation.y=-.443
      a.animate(2,t=>panel.scale.y=1-t)
      for(const d of [-1,1]){
        const g=a.group(2.368*d,.53,0,0,d<0?'给口令':'跟着搭')
        g.rotation.set(.192,-.312,0)
        const parts=[a.box(0,-1.131,0,2.201,.476,1.423,sky),a.box(0,-.33,0,1.126,1.126,1.126,gold),a.drum(0,.827,0,.444,1.188,green)]
        g.add(...parts)
        if(d>0)parts.forEach((part,i)=>{
          const y=part.position.y
          a.animate(1,t=>{
            const f=Math.max(0,Math.min(1,3*t-i))
            part.visible=f>0
            part.position.y=y+.688*(1-f)
          })
        })
        const y=[-.591,.203,1.357][k]
        a.ring(2.368*d,y,.721,k===0?1.253:.87,cream,2,name,.039)
      }
      const dot=a.ball(-1.207+(n-1)*1.207,-1.592,0,.145,red,1,'你选的步骤')
      a.move(dot,2,[(k-1)*1.207,-1.592,0],.278)
      for(const j of range(3))a.ring((j-1)*1.207,-1.592,0,.243,cream,1,'第'+(j+1)+'步',.021)
      result(a,'第 '+(k+1)+' 步　'+name)
    }
  }))
}

const tall=adjust('把十件积木都用上 · 两块板立起来',['用了几件',1,10,10],['搭底座','一层层搭','检查'],n=>({
  steps:['两块薄板分开立着，再横放第三块板，把它们连在一起。','接着放方块、圆柱和长方体，三根细条围成三角形，托住小球，你数到'+n+'件。',(n===10?'答对了':'从底层再查一遍')+'，三块板、三根细条加上四件不同的积木，共十件。'],
  demo:a=>{
    const tower=a.group(0,.211,0,0,'从侧面看支撑位置')
    const parts=[
      a.box(-.481,-1.101,0,.197,1.058,1.121,sky),a.box(.481,-1.101,0,.197,1.058,1.121,sky),
      a.box(0,-.481,0,1.559,.182,1.167,sky),a.box(0,.023,0,.826,.826,.826,gold),
      a.drum(0,.611,0,.749,.35,green),a.box(0,.997,0,1.335,.422,1.021,wood),
      a.box(0,1.551,-.241,.152,.686,.152,cream),
      a.box(-.221,1.551,.155,.152,.686,.152,cream),a.box(.221,1.551,.155,.152,.686,.152,cream),
      a.ball(0,1.894+Math.sqrt(.418**2-.165**2),0,.418,red)
    ]
    tower.add(...parts)
    parts.forEach((piece,i)=>{
      const y=piece.position.y
      a.animate(i<3?0:1,t=>{
        const u=Math.max(0,Math.min(1,t*(i<3?3:7)-(i<3?i:i-3)))
        piece.visible=u>0
        piece.position.y=y+.479*(1-u*u)
      })
    })
    a.animate(2,t=>tower.rotation.set(.158,-.654-.921*t,0))
    check(a,n,10)
    result(a,'3 + 3 + 4 = 10')
  }
}))

function join(k:number):Entry{
  const [cols,rows,layers]=[[1,2,1],[2,2,2],[1,2,1],[1,2,2]][k]
  const count=cols*rows*layers
  const name=['两个方块竖着拼','每层四块搭两层','圆面贴圆面','两块一排搭两层'][k]
  const clue=['一个放在另一个的正上方，正方形的面贴在一起','每层前面两块，后面两块，还要算上第二层','底面一样大的两个圆柱上下正对，两个圆面完整贴合','两个长方体前后并排，再搭同样的一层'][k]
  const shape=['长方体','正方体','圆柱','长方体'][k]
  return adjust('拼一拼 · '+name,['积木有几块',1,10,count],['看材料','对齐','数一数'],n=>({
    steps:['要拼出一个更大的'+shape+'，看清每块积木的形状。',clue+'，你数到'+n+'块。',(n===count?'答对了':'别漏掉后面的积木')+'，'+count+'块拼成了一个'+shape+'，中间没有空隙。'],
    demo:a=>{
      const g=a.group(0,.653,0,0,'转到背后检查拼接')
      const h=[1.16,.92,.815,.673][k],d=k===3?.944:h
      for(const i of range(count)){
        const j=i%cols,v=Math.floor(i/cols)%layers,r=Math.floor(i/(layers*cols))
        const x=(j-(cols-1)/2)*h,y=(r-.5)*h,z=(v-(layers-1)/2)*d
        const c=[sky,gold,green,red][i%4]
        const part=k===2?a.drum(x,y,z,1.041,h,c):a.box(x,y,z,k===3?2.849:h,h,d,c)
        g.add(part)
        a.animate(1,t=>part.position.set(x*(2-t),y*(2-t),z*(2-t)))
      }
      a.animate(2,t=>g.rotation.set(.358,-.616-t*pi,0))
      check(a,n,count)
      result(a,count+' 块　拼成'+shape)
    }
  }))
}
const row=adjust('成长档案 · 正方体排成一条',['正方体个数',2,10,5],['排一排','靠拢','转过来'],n=>({
  steps:['把'+n+'块大小相同的正方体排成一行。','用平平的面相贴，不能只碰到一条边。','用'+n+'个正方体拼成一个长方体，从头看只有一个正方形，转到侧面才能数清。'],
  demo:a=>{
    const g=a.group(0,.41,0,0,'比较端面和侧面')
    for(const i of range(n)){
      const x=(i-(n-1)/2)*.667
      const part=a.box(x,0,0,.667,.667,.667,i%2?green:sky)
      g.add(part)
      a.animate(1,t=>part.position.x=x*(1.316-.316*t))
      a.ball(x,-.763,0,.091,gold,2,'第'+(i+1)+'个方块')
    }
    a.animate(2,t=>g.rotation.y=pi/2*Math.sin(pi*t))
    a.box(0,-1.067,0,n*.667,.064,.102,navy,2,'长边')
    result(a,n+' 个正方体')
  }
}))
export const stackOrders:Entry[]=[...range(3).map(follow),tall,...range(4).map(join),row]
