import type { Entry } from './books.ts'
import { type Stage,adjust,axis,segment,result } from './mathLab.ts'
import { bead,interval } from './setLabB.ts'
import { plot } from './functions.ts'
import { sky,gold,cream,green,red,range,pi } from './stage.ts'

function sphere(a:Stage,x:number,y:number,r:number,s:number,note:string){
  const o=a.group(x,y,0,s,note)
  o.add(a.ball(0,0,0,r*.983,0x216a8c))
  for(const j of range(7)){
    const meridian=a.ring(0,0,0,r,sky,0,'经线',.011)
    meridian.rotation.y=j*pi/7
    o.add(meridian)
  }
  for(const j of [-2,-1,0,1,2]){
    const angle=j*pi/6,parallel=a.ring(0,r*Math.sin(angle),0,r*Math.cos(angle),j?sky:cream,0,'纬线',.012)
    parallel.rotation.x=pi/2
    o.add(parallel)
  }
  return o
}
export const membersA:Entry[]=[
  adjust('同一距离的点集 · 限定平面还是允许空间',['距离',1,4,3],['固定中心','平面','空间'],n=>({steps:[
    '给定一个中心，到它的距离都取'+n+'。先固定长度，再换方向。',
    '只允许在一个平面内转动，端点扫出圆周，圆内的点不在集合中。',
    '允许整个圆绕直径旋转，就得到球面。中心和距离相同，所在空间会改变点集。'
  ],demo:a=>{
    const r=n*.471
    a.ball(0,.201,0,.101,cream,0,'中心')
    const o=a.group(0,.201,0,0,'半径')
    o.add(a.rod([0,0,0],[r,0,0],.05,gold),a.ball(r,0,0,.128,gold))
    a.animate(1,t=>o.rotation.z=2*pi*t)
    a.ring(0,.201,0,r,cream,1,'平面内的圆')
    for(const j of range(12)){
      const ring=a.ring(0,.201,0,r,sky,2,'空间中的圆',.018)
      a.animate(2,t=>ring.rotation.y=pi*(j+1)*t/13)
    }
    result(a,'平面内为圆   空间中为球面')
  }})),
  adjust('学生集合 · 年级、学校和时间都是限制',['入学批次',1,3,2],['范围','筛选','成员'],n=>({steps:[
    '用三届学生演示。每行代表一届，蓝衣代表目标学校，黄衣代表另一所学校。',
    '要找目标学校第'+n+'届的学生。只看衣服不够，还要按入学批次选出对应一行。',
    '两个条件都确定，成员才明确。跨届的学生不能因为在同一所学校就入选。'
  ],demo:a=>{
    for(const j of range(3))for(const i of range(5)){
      const x=(i-2)*1.49,y=1.558-j*1.356,ok=i<3&&j===n-1
      const p=a.actor(x,y,i<3?sky:gold,0,'第 '+(j+1)+' 届',.344)
      a.move(p,1,[x,y,ok?.77:-.141])
      if(ok)a.ring(x,y,.665,.633,green,2,'符合两个条件')
    }
    result(a,'同校 且 同届')
  }})),
  ['哪些图形是正方形集合的元素','识别 点一下既有四条等长边，又有四个直角的图形。摆放方向不影响判断。','对照 左边有四个直角但邻边不等，右边四条边都相等却没有直角。','结论 中间的图形旋转后仍是正方形。能判断每个图形是否符合条件，就可以定义集合。',a=>{
    for(const j of range(3)){
      const x=(j-1)*2.793,h=j===0?.624:j===1?.856:.678,w=j===0?1.137:j===1?.856:1.083
      const o=a.group(x,.255,0,0,j===1?'答对了 · 方向改变不影响正方形':'再检查角和边')
      const p=j===2?[[-w,0,0],[0,h,0],[w,0,0],[0,-h,0]]:[[-w,-h,0],[-w,h,0],[w,h,0],[w,-h,0]]
      for(const i of range(4))o.add(a.rod(p[i],p[(i+1)%4],.054,j===1?gold:sky))
      if(j===1)a.animate(1,t=>o.rotation.z=(1-t)*pi/4)
      else a.ring(x-w,.255+(j===0?h:0),.153,.224,red,1,'不满足所有条件')
    }
    a.ring(0,.255,.239,1.303,green,2,'属于集合')
    result(a,'四边相等 且 四角相等')
  }],
  ['四大洋的列举 · 两个位置可以指向同一元素','对象 按四大洋的划分举例。想象把地球展开，太平洋可能分别出现在地图的两边。','合并 将两边合回球面，同一大洋不能重复写两次。','列举 列出太平洋、大西洋、印度洋和北冰洋。交换书写次序不改变集合。',a=>{
    const globe=sphere(a,0,.188,1.599,0,'地球示意')
    a.animate(1,t=>globe.rotation.y=t*pi)
    const names=['太平洋','大西洋','印度洋','北冰洋']
    for(const [j,v] of names.entries()){
      const x=j%2?2.803:-2.803,y=j<2?1.357:-.834
      a.move(a.ball(x,y,0,.196,[sky,green,gold,cream][j],j?2:0,v),2,[x,y+.417])
      a.label(v,[x,y-.159],2,.382)
    }
    a.move(a.ball(2.803,1.357,.082,.187,sky,0,'同一个太平洋'),1,[-2.803,1.357,0],.493)
    result(a,'列出 4 个不同元素')
  }],
  adjust('用整数参数描述奇偶数 · 负奇数也能表示',['整数参数',-3,3,-2],['加倍','相邻','描述'],n=>({steps:[
    '整数参数取'+n+'，它的两倍等于'+2*n+'，一定是偶数。',
    '再加一得到'+(2*n+1)+'，一定是奇数。参数可以是负整数。',
    '当参数遍历整数，偶数的两倍表示法与奇数的两倍加一表示法都不会遗漏。'
  ],demo:a=>{
    const X=axis(a,-6,7,-1.119)
    for(const i of range(7)){
      const k=2*i-6
      a.ball(X(k),1.524,.083,.137,sky,0,'偶数')
      a.move(a.ball(X(k),1.524,.129,.137,gold,1,'奇数'),1,[X(k+1),.367])
    }
    for(const j of range(2))a.ring(X(2*n+j),1.524-1.157*j,.148,.276,cream,2,'当前参数')
    result(a,'k ∈ ℤ   偶数 2k   奇数 2k+1')
  }})),
  ['两个定点等距 · 点集与垂直平分线','定义 取平面内两个不同定点，寻找所有与两点距离相等的位置。','一个方向 在垂直平分线上移动，连接到两端的长度始终相同。','反向 等距点与两个端点组成等腰三角形，底边中线也是高。底边中点本身也等距，所以点集恰好是中垂线。',a=>{
    const y=-.39
    a.rod([-2.793,y,0],[2.793,y,0],.043,cream,0,'线段')
    const point=a.ball(0,-1.314,.116,.166,gold,0,'动点')
    a.animate(1,t=>point.position.y=-1.314+3.307*t)
    for(const d of [-1,1]){
      const x=d*2.793
      a.ball(x,y,0,.157,cream,0,'定点')
      const line=a.box(x/2,y,.019,1,.085,.106,sky,1,'等长')
      a.animate(1,t=>{
        const h=-1.314+3.307*t-y
        line.position.y=y+h/2
        line.scale.x=Math.hypot(x,h)
        line.rotation.z=Math.atan2(h,-x)
      })
    }
    a.rod([0,-1.565,0],[0,2.206,0],.057,green,2,'全部等距点')
    result(a,'{P | PA = PB}   线段 AB 的垂直平分线')
  }],
  ['平方等于九的解集 · 别漏掉另一侧','判断 解集中的元素必须满足原数的平方减九为零。','取值 图象与横轴相交两次，分别在负三和三。','列举 正负三的平方都等于九，解集一共两个元素。',a=>{
    const g=plot(a,[-4.25,4.25,-10,10]),f=(x:number)=>x*x-9
    g.curve(f,-4.25,4.25)
    for(const j of [-1,1]){
      g.trace(f,0,j*3)
      g.mark(j*3,0,1)
      a.move(bead(a,g.X(j*3),g.Y(0),String(j*3),2,green),2,[j*1.177,-1.461])
    }
    result(a,'{−3, 3}')
  }],
  ['亚洲国家集合 · 判断属于还是不属于','范围 题目以亚洲国家为集合。请点击中国和印度中的任意一个。地球模型只用于演示分类。','判断 中国和印度属于这个集合。美国和英国不在这个集合中。','符号 这里检验的是一个国家和一个集合的关系。成员写属于，其他对象写不属于。',a=>{
    const o=sphere(a,0,.332,1.384,0,'地球')
    a.animate(1,t=>o.rotation.y=pi*t)
    for(const [j,v] of ['中国','美国','印度','英国'].entries()){
      const ok=j%2===0,x=(j-1.5)*2.052,y=j<2?1.364:-.632
      const b=a.group(j%2?2.741:-2.741,y,.163,0,ok?'答对了 · '+v+'属于亚洲国家集合':v+'不属于亚洲国家集合')
      b.add(a.ball(0,0,0,.547,cream),a.label(v,[0,0,.588],0,.351,'#122e33'))
      a.move(b,1,[x,-1.294,.287])
      a.ring(x,-1.294,.193,.643,ok?green:red,2,ok?'属于':'不属于')
    }
    result(a,'中国、印度 ∈ A   美国、英国 ∉ A')
  }],
  adjust('九点一在一到十之间 · 还需要检查什么',['候选数的十倍',86,94,91],['区间','自然数','判断'],n=>({steps:[
    '这个集合收一到十之间包含端点的自然数。候选数是'+n/10+'，确实落在范围里。',
    '放大八到十之间的部分。这段里只有八、九、十位于自然数格点。',n===90?'九正好是其中一个自然数，所以属于这个集合。':'候选数没有落在自然数格点上，因此不属于这个集合。'
  ],demo:a=>{
    const X=axis(a,80,100,-.926,10)
    a.label('按十倍标刻度',[0,2.038],0,.357)
    interval(a,X(80),X(100),1.344,true,true,0,sky)
    for(const k of [80,90,100])a.ball(X(k),.348,.065,.166,green,1,'自然数 '+k/10)
    a.move(bead(a,X(n),1.344,String(n/10),0,gold),1,[X(n),.348])
    a.ring(X(n),.348,.144,.428,n===90?green:red,2,'检查是否重合')
    result(a,n/10+(n===90?' ∈ ':' ∉ ')+'{1, 2, …, 10}')
  }})),
  adjust('把开区间改成列举法 · 先限制为整数',['上端点',4,8,6],['区间','筛选','列举'],n=>({steps:[
    '要求大于一且小于'+n+'的所有整数。两个端点都不取。',
    '从二开始，每次向右移动一个整数单位，到'+(n-1)+'为止。',
    '共'+(n-2)+'个数。若把整数换成实数，区间内还有无穷多个其他元素。'
  ],demo:a=>{
    const X=axis(a,0,9,-.934)
    interval(a,X(1),X(n),1.711,false,false,0,sky)
    for(const j of range(n-2)){
      const x=X(j+2)
      a.move(bead(a,x,1.711,String(j+2),1,gold),1,[x,.589])
      a.ring(x,.589,.086,.386,green,2,'选中 '+(j+2))
    }
    result(a,'{'+range(n-2).map(j=>j+2).join(', ')+'}')
  }})),
  ['乘积为零的集合 · 两个因子分别取零','因子 原数减一与原数加二的乘积等于零。','条件 只需有一个因子为零。第一个因子给出一，第二个给出负二。','合并 把两个不同的解都收进集合，不要求它们同时让两个因子为零。',a=>{
    const g=plot(a,[-3,2,-4,4])
    g.curve(x=>x-1,-3,2)
    g.curve(x=>x+2,-3,2,0,gold)
    g.mark(1,0,1,sky);g.mark(-2,0,1,gold)
    g.curve(x=>(x-1)*(x+2),-3,2,2,green)
    result(a,'{−2, 1}')
  }],
  ['从列举找描述 · 只写偶数够吗','观察 观察二、四、六、八、十。它们之间都隔两个单位。','补充 如果只写偶数，零和十二也会进来。要排除多余成员，必须补上取值范围。','等价 用两倍的正整数表示，并要求参数不超过五，就正好得到这五个数。',a=>{
    const X=axis(a,0,12,-1.088)
    for(const j of range(7)){
      const x=X(2*j),ok=j>0&&j<6
      a.move(bead(a,x,1.664,String(j*2),ok?0:1,ok?sky:red),1,[x,.936])
      if(ok)a.move(bead(a,x,.936,String(j),2,gold,'参数'),2,[x,-.257])
      else a.ring(x,.936,.099,.443,red,2,'额外的数')
    }
    result(a,'{2k | k ∈ ℕ⁺，k ≤ 5}')
  }],
  ['自然数的描述法转列举法 · 开端点之间的格点','范围 找出大于三且小于七的自然数。','排除 两个端点都不满足严格不等号。剩下四、五、六。','核验 在相邻两个自然数之间没有别的自然数，所以列出三个元素就完整了。',a=>{
    const X=axis(a,2,8,-.802)
    interval(a,X(3),X(7),1.479,false,false,0,sky)
    for(const k of range(5)){
      const x=X(k+3),ok=k>0&&k<4
      a.move(bead(a,x,1.479,String(k+3),1,ok?green:red),1,[x,ok?.313:1.83])
    }
    segment(a,X(4),X(6),-.173,2,green,'恰好三个格点')
    result(a,'{4, 5, 6}')
  }],
  ['四大发明 · 从自然语言转成列举法','范围 集合的元素也可以是发明名称。先看纸张、印刷字模和指南针分别提示什么。','列举 它们提示造纸术、印刷术、指南针。加上火药，正好列全四项。','核对 每项只记一次，模型是提示，集合中要写的是四项发明的名称。',a=>{
    for(const j of range(5))a.box(-2.543+.076*j,.593-.064*j,.049*j,1.638,2.162,.052,cream,0,'造纸术')
    for(const j of range(4))a.box((j%2-.5)*.71,.873-.717*Math.floor(j/2),0,.641,.642,.441,gold,0,'印刷术')
    a.ring(2.515,.522,.123,.928,sky,0,'指南针')
    const pointer=a.group(2.515,.522,.114,0,'指针')
    pointer.add(a.rod([0,0,0],[0,.772,0],.078,red),a.rod([0,0,0],[0,-.772,0],.078,cream))
    a.animate(0,t=>pointer.rotation.z=pi*(1-t)*.72)
    for(const [j,v] of ['造纸术','印刷术','指南针','火药'].entries()){
      const x=(j-1.5)*2.009
      a.label(v,[x,-1.139],1,.385)
      a.move(a.ball(x,-.813,0,.099,green,1,'一项'),2,[x,-1.599])
    }
    result(a,'四个不同元素')
  }],
  ['从数集走向一般集合 · 康托尔的配对思想','问题 怎样比较两群不同对象的数量？先把一排小球和一排圆环一个对一个配成对。','方法 配对不依赖颜色和形状。两边都没有遗漏，也不重复使用同一对象，就能说两组一样多。','延伸 康托尔研究无限集合时也使用一一对应。比较自然数与偶数，需要说明每一项如何对应，只画前几对还不够。',a=>{
    for(const j of range(6)){
      const x=(j-2.5)*1.317
      a.ball(x,1.617,0,.245,sky,0,'不同对象')
      a.ring(-x,-.513,0,.351,gold,0,'另一组')
      a.move(a.ball(x,1.617,.059,.178,cream,1,'配对'),1,[x,-.513])
      a.rod([x,1.233,0],[x,-.147,0],.034,green,2,'一一对应')
    }
    result(a,'n ↔ 2n   n = 0, 1, 2, …')
  }],
]
