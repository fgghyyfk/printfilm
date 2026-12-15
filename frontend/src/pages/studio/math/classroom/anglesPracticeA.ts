import type { Entry } from './books.ts'
import { type Stage,adjust,result } from './mathLab.ts'
import { sky,gold,green,red,cream,range,pi } from './stage.ts'

import { circle,arm,arc,point,cx,cy,r,rad } from './trigonometry.ts'
import { turns,end,normal,region } from './directedA.ts'

function locate(a:Stage,d:number){
  circle(a);turns(a,d)
  const u=normal(d)
  if(u)arc(a,0,rad(u),r,2,green)
  end(a,d)
  const [x,y]=point(rad(d))
  a.rod([cx,cy,.24],[x,y,.24],.032,green,2,'化简后的终边')
}

export const anglesPracticeA:Entry[]=[
  adjust('锐角的逆命题 · 第一象限里有哪些角',['整圈数',-2,2,1],['范围','计圈','判断'],k=>({
    steps:['锐角大于零度又小于九十度，所以一定是第一象限角。','在三十度上加'+k+'个整圈，得到'+(360*k+30)+'度，终边仍在第一象限。',k===0?'这次没有增加整圈，仍然是锐角。拖到别的圈数再判断。':'这个角不在零度到九十度之间。终边在第一象限，角却可以不是锐角。'],
    demo:a=>{
      circle(a);arc(a,0,pi/2,r,0,sky);arm(a,pi/6,pi/6,0,cream)
      turns(a,k*360+30);end(a,30)
      a.label(k*360+30+'°',[2.3,1],1,.56)
      result(a,k===0?'30° 是锐角':'同一终边，超出锐角范围')
    }
  })),
  adjust('星期循环 · 整周和余数',['天数（从周三算起）',-14,100,100],['定位','拨动','余数'],n=>{
    const d=(n%7+7)%7,w='三四五六日一二'
    return {steps:['把每周七天排成环，起点是星期三。往后顺时针，往前逆时针。','沿环移动'+n+'天。每七步回到原位，先剥离'+Math.floor(n/7)+'个整周。','余下向后数'+d+'天，落在星期'+w[d]+'。正负整周都不改变星期。'],demo:a=>{
      a.ring(0,.2,0,1.58,sky,0,'七天一周')
      for(const i of range(7)){
        const t=2*pi*i/7
        a.ball(1.58*Math.sin(t),.2+1.58*Math.cos(t),0,.15,i?cream:green,0,'星期'+w[i])
        a.label('周'+w[i],[2.31*Math.sin(t),.2+1.93*Math.cos(t)],0,.33)
      }
      const hand=a.group(0,.2,.2,1,'有方向的天数')
      hand.add(a.rod([0,0,0],[0,1.58,0],.06,gold),a.ball(0,1.58,0,.18,gold))
      a.animate(1,u=>hand.rotation.z=-2*pi*u*n/7)
      a.ring(1.58*Math.sin(2*pi*d/7),.2+1.58*Math.cos(2*pi*d/7),.36,.26,green,2,'星期'+w[d])
      result(a,n+' = 7 × ('+Math.floor(n/7)+') + '+d)
    }}
  }),
  adjust('跨周找象限 · 整圈只影响转动过程',['角的编号',1,4,3],['读角','去圈','判定'],n=>{
    const d=[420,-75,855,-510][n-1],u=normal(d)
    return {steps:['始边放在横轴正半轴，要画的角是'+d+'度。','去掉带符号的整圈，原角等于'+(d-u)/360+'乘三百六十度，再加'+u+'度。','绿色弧从零沿正方向走到相同终边，落在'+region(u)+'。'],demo:a=>{
      locate(a,d);a.label(d+'°',[2.4,1.26],0,.56)
      result(a,d+'° → '+u+'°')
    }}
  }),
  adjust('角分的进位与借位 · 把终边归入一周',['度分题号',1,3,1],['读数','通分','还原'],n=>{
    const m=[-54*60-18,395*60+8,-1190*60-30][n-1],v=(m%21600+21600)%21600
    const f=(x:number)=>(x<0?'负':'')+Math.floor(Math.abs(x)/60)+'度'+Math.abs(x)%60+'分'
    return {steps:['从'+f(m)+'出发，负号作用在整个度分数上。','一度有六十分，所以原角是'+m+'分，每圈二万一千六百分。','化到一圈以内得到'+v+'分，即'+f(v)+'，指向'+region(v/60)+'。'],demo:a=>{
      locate(a,m/60);a.label(f(m),[2.3,1],0,.39)
      result(a,v+'′ → '+f(v))
    }}
  }),
  adjust('截取同终边角 · 负两圈到正一圈',['角的组别',1,2,1],['化简','起点','枚举'],n=>{
    const d=n===1?1303.3:-225,u=normal(d),set=[-2,-1,0].map(k=>Number((u+360*k).toFixed(1)))
    return {steps:['把'+(n===1?'一千三百零三度十八分':'负二百二十五度')+'化到一周内，得到'+set[2]+'度。','在负七百二十度到三百六十度的左闭右开区间里，最小的一个是'+set[0]+'度。','每次增加三百六十度，还得到'+set[1]+'度和'+set[2]+'度。再加一圈就越界了。'],demo:a=>{
      circle(a);turns(a,d,0,sky)
      set.forEach((v,i)=>{
        const y=1.54-1.15*i,s=i?2:1
        a.rod([1.16,y,0],[4,y,0],.024,cream,s,'限定区间')
        const x=1.16+2.84*(v+720)/1080
        a.move(a.ball(1.16,y,0,.136,gold,s,v+'°'),s,[x,y],.24)
        a.label(v+'°',[2.59,y-.39],s,.39)
      })
      result(a,'β = '+set[2]+'° + k × 360°')
    }}
  }),
  adjust('多圈转动与终边定位 · 只保留非负代表',['跨圈题号',1,4,2],['方向','加减','定位'],n=>{
    const d=[-265,-1000,-843-1/6,3900][n-1],u=normal(d)
    return {steps:['从'+(n===3?'负八百四十三度十分':d+'度')+'开始，观察转动方向。','要回到一圈的范围，给角度加上'+Math.round((u-d)/360)+'个整圈。','代表角是'+(n===3?'二百三十六度五十分':u+'度')+'，所以在'+region(u)+'。'],demo:a=>{
      locate(a,d)
      for(const i of range(Math.abs(Math.round((u-d)/360))))a.ring(1.4+i%4*.66,1.67-Math.floor(i/4)*.68,0,.21,d<0?green:red,1,'补偿一个整圈')
      result(a,n===3?'236°50′':u+'°')
    }}
  }),
  adjust('两周内的角集 · 端点是否入选',['终边编号',1,8,8],['代表','减周','边界'],n=>{
    const d=[60,-75,-824.5,475,90,270,180,0][n-1],v=normal(d)
    return {steps:['把'+d+'度化成非负且小于三百六十度的角，得到'+v+'度。','减一圈得到'+(v-360)+'度。两条半径重合，两个转角不同。',v?'区间包含负三百六十度，排除正三百六十度。这里刚好留下两个角。':'负三百六十度在区间里，正三百六十度被排除，零度在区间里。'],demo:a=>{
      circle(a);turns(a,v,0,sky);turns(a,v-360)
      a.rod([1,.5,0],[4.1,.5,0],.04,cream,0,'左闭右开')
      a.ball(1,.5,0,.11,green,0,'左端入选');a.ring(4.1,.5,0,.126,red,0,'右端排除')
      for(const k of [v-360,v])a.ball(2.55+1.55*k/360,.5,.26,.15,gold,2,k+' 度')
      result(a,'{ '+(v-360)+'°, '+v+'° }')
    }}
  }),
  adjust('象限角的开区间 · 换用弧度表示',['象限',1,4,3],['两端','内部','重复'],n=>{
    const t=(n-1)*pi/2
    return {steps:['看第'+n+'象限。第一周内的界线分别在'+(n-1)*90+'度和'+n*90+'度。','只取两条轴之间的方向，两端的空圈表示轴上的角不能取。','每个端点都加同一个整数倍的二倍圆周率，就得到弧度制下全部区间。'],demo:a=>{
      circle(a)
      for(const v of [t,t+pi/2]){
        const [x,y]=point(v)
        a.ring(x,y,.12,.13,red,0,'不含坐标轴')
      }
      arc(a,t+.08,t+pi/2-.08,r,1,gold);arm(a,t+.05,t+pi/2-.05,1,gold)
      arm(a,t+pi/4,t+pi/4+2*pi,2,green);end(a,45+90*(n-1))
      result(a,'('+['0','π/2','π','3π/2'][n-1]+', '+['π/2','π','3π/2','2π'][n-1]+') + 2kπ')
    }}
  })
]
