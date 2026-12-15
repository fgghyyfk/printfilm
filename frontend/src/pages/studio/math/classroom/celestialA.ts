import { type Entry } from './books.ts'
import { adjust,result,segment } from './mathLab.ts'
import { sky,gold,green,red,cream,navy,range,pi } from './stage.ts'
import { circle,arm,arc,point,projections,cx,cy,r,rad } from './trigonometry.ts'
import { roundTrig } from './unitPointA.ts'

export const celestialA:Entry[]=[
  adjust('球面三角形 · 两条经线和一段赤道',['两经线之间的度数',30,120,90],['球面','大圆弧','内角和'],d=>{
    const u=rad(d)/2
    return {steps:['雷吉奥蒙塔努斯的三角学著作后面三卷研究球面三角。取一个球，两条经线在北极相交成'+d+'度。','从北极沿两条经线分别走到赤道，用一段赤道弧封口。三条边都在过球心的平面上，各自属于一个大圆。','两条经线都与赤道垂直。三个内角合计'+(180+d)+'度，超过平面三角形的一百八十度。'],demo:a=>{
      const globe=(lon:number,lat:number)=>{
        const h=1.75*Math.cos(lat),y=1.75*Math.sin(lat),z=h*Math.cos(lon)
        return [-1.22+h*Math.sin(lon),.22+y*Math.cos(.43)-z*Math.sin(.43),y*Math.sin(.43)+z*Math.cos(.43)]
      }
      a.ball(-1.22,.22,0,1.68,navy,0,'球面示意')
      for(const v of [-pi/4,0,pi/4])a.path(range(81).map(i=>globe(i*pi/40,v)),sky,0,.022,v?'纬线':'赤道')
      for(const lon of [-u,u]){
        a.path(range(64).map(i=>globe(lon,pi*i/126)),gold,1,.045,'从赤道到北极')
        const b=a.ball(0,0,0,.119,cream,1,'沿经线运动')
        a.animate(1,t=>b.position.fromArray(globe(lon,pi*(1-t)/2)))
        a.path([globe(lon,.124),globe(lon-Math.sign(lon)*.124,.124),globe(lon-Math.sign(lon)*.124,0)],cream,2,.022,'直角')
      }
      a.path(range(51).map(i=>globe(u*(i/25-1),0)),green,1,.05,'赤道上的一段')
      a.path(range(41).map(i=>globe(u*(i/20-1),1.26)),red,2,.04,'北极的夹角')
      a.label('北极 '+d+'°',[2.42,1.44],0,.45)
      a.label('90° + 90°',[2.42,.08],2,.42)
      result(a,'球面内角和 '+(180+d)+'°')
    }}
  }),
  adjust('半弦到正弦 · 折半的究竟是哪一个角',['整条弦所对的圆心角',10,170,60],['作弦','垂线','比值'],d=>{
    const t=rad(d)/2
    return {steps:['在单位圆上取两点，所对圆心角是'+d+'度，绿色线段是弦。','从圆心向弦作垂线。两个直角三角形全等，所以弦和圆心角一起被平分。','半弦长约为'+roundTrig(Math.sin(t))+'，等于'+d/2+'度的正弦。一般圆中还要除以半径。'],demo:a=>{
      circle(a)
      for(const v of [t,-t])a.rod([cx,cy,0],point(v),.037,cream,0,'半径')
      const [x]=point(t)
      a.rod(point(t),point(-t),.045,green,0,'弦')
      a.move(a.ball(cx,cy,.2,.128,sky,1,'弦的中点'),1,[x,cy])
      arc(a,0,t,.51,1,gold)
      a.rod([x,cy,.24],point(t),.065,gold,2,'上半弦')
      segment(a,1.26,1.26+r*Math.sin(t),.16,2,gold,'拉平的半弦')
      a.label('α/2 = '+d/2+'°',[2.46,1.13],1,.43)
      result(a,'半弦 / 半径 = sin '+d/2+'°')
    }}
  }),
  adjust('同一个直角三角形的六种比值 · 交换分子分母',['选择边的组合',1,3,1],['三边','取比','倒数'],n=>{
    const [u,v]=[[3,5],[4,5],[3,4]][n-1]
    return {steps:['雷蒂库斯用三角形的边来研究函数值。取直角边三和四，斜边五，观察左下角。','选取'+u+'与'+v+'的比，得到'+['正弦','余弦','正切'][n-1]+'，约为'+roundTrig(u/v)+'。','交换分子和分母，得到'+['余割','正割','余切'][n-1]+'，约为'+roundTrig(v/u)+'。这里三条边都不为零。'],demo:a=>{
      const P=[-3.73,-1.17,0],Q=[.27,-1.17,0],R=[.27,1.83,0]
      for(const [i,[p,q]] of [[Q,R],[P,Q],[P,R]].entries()){
        const d=i+3,c=d===u?gold:d===v?green:cream
        a.rod(p,q,.058,c,0,'边长 '+d)
        a.label(String(d),[(p[0]+q[0])/2+(i===0?.23:0),(p[1]+q[1])/2+(i===1?-.31:.26)],0,.4)
        if(d===u||d===v)for(const k of [1,2]){
          const y=1.77-(k-1)*1.91-((d===u)===(k===1)?0:.68)
          const bar=a.rod(p,q,.066,c,k,'比值中的边 '+d)
          a.animate(k,t=>{
            bar.position.set((p[0]+q[0])/2*(1-t)+(1.24+.26*d)*t,(p[1]+q[1])/2*(1-t)+y*t,.15)
            bar.rotation.z=(Math.atan2(q[1]-p[1],q[0]-p[0])-pi/2)*(1-t)-pi/2*t
            bar.scale.y=1-.48*t
          })
        }
      }
      result(a,u+'/'+v+' × '+v+'/'+u+' = 1')
    }}
  }),
  adjust('制一行三角函数表 · 分钟刻度上的正弦',['三十度之后的角分',0,59,30],['定位','放大','记录'],m=>{
    const t=rad(30+m/60)
    return {steps:['韦达的三角表按角分排列。这里自己计算三十度'+m+'分的一行，把一度分成六十份。','左侧看圆上的纵坐标，右侧放大三十度到三十一度之间的变化，沿细刻度寻找输入的角分。','这一行正弦值约为'+Math.sin(t).toFixed(6)+'。改变角分时，比较相邻记录的差。'],demo:a=>{
      circle(a);arm(a,0,t,0,gold);projections(a,t,0)
      const X=(k:number)=>1.11+.05*k,Y=(k:number)=>-.85+148*(Math.sin(rad(30+k/60))-.5)
      for(const k of range(61))a.box(X(k),-1.14,0,.013,k%10?.12:.33,.08,sky,1,k+' 分')
      a.path(range(61).map(k=>[X(k),Y(k),0]),green,1,.039,'放大后的正弦值')
      a.rod([X(m),-1.14,.03],[X(m),Y(m),.03],.027,cream,2,'对应的纵坐标')
      a.move(a.ball(X(0),Y(0),.14,.117,gold,2,m+' 分'),2,[X(m),Y(m)])
      result(a,'sin(30°'+m+'′) ≈ '+Math.sin(t).toFixed(6))
    }}
  })
]
