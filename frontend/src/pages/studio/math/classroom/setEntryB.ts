import type { Entry } from './books.ts'
import { type Stage,adjust,result,axis } from './mathLab.ts'
import { endPoint } from './setLabB.ts'
import { plot } from './functions.ts'
import { sky,gold,green,red,cream,navy,wood,range,pi } from './stage.ts'

export const firstPack=['♠J','♥Q','♣K','♦J','♠Q','♥K']
export const secondPack=['♣J','♦K','♣Q','♥J','♠K']
const suit=(s:string)=>({'♠':'黑桃','♣':'梅花','♥':'红桃','♦':'方块'}[s[0]]+s[1])

function card(a:Stage,face:string,x:number,y:number,step:number){
  const o=a.group(x,y,0,step,suit(face))
  const color='♦♥'.includes(face[0])?red:navy
  const front=a.box(0,0,0,.99,1.34,.096,cream)
  const ink=color===red?'#ba2635':'#122337'
  o.add(front,a.label(face[0],[0,.08,.104],0,.66,ink),a.label(face[1],[.23,-.39,.104],0,.32,ink))
  o.add(a.box(0,0,-.062,.88,1.23,.052,sky))
  a.animate(step,t=>{o.rotation.y=pi*(1-t)})
  return o
}
function rack(a:Stage,y:number,s:number){
  a.box(0,y-.77,-.12,7.81,.096,.58,wood,s,'牌架')
}
export const setEntryB:Entry[]=[
  adjust('消失的牌 · 先记花色再记点数',['从左起选第几张',1,6,3],['选牌','换牌','辨认'],n=>{
    const face=firstPack[n-1],other=secondPack.find(s=>s[1]===face[1])!
    return {steps:['在上排六张牌中选第'+n+'张，记住'+suit(face)+'。花色和点数要一起看。','翻开下排，寻找点数相同的牌，例如'+suit(other)+'。','点数一样，花色却不同。下排找不到刚才那张'+suit(face)+'。'],demo:a=>{
      rack(a,1.35,0);rack(a,-.52,1)
      firstPack.forEach((v,i)=>card(a,v,(i-2.5)*1.24,1.35,0))
      secondPack.forEach((v,i)=>card(a,v,(i-2)*1.24,-.52,1))
      const x=(n-3.5)*1.24
      a.ring(x,1.41,.22,.391,gold,0,'你选中的牌')
      for(const [i,v] of secondPack.entries())if(v[1]===face[1]){
        a.move(a.ring(x,1.41,.24,.395,red,2,'只有点数相同'),2,[(i-2)*1.24,-.46,.24])
      }
      result(a,face+' 不在第二组')
    }}
  }),
  adjust('逐张核验 · 真的只拿走了一张吗',['核验到第几张',1,6,6],['两组','逐张','交集'],n=>({
    steps:['上排六张，下排五张。只比较数量，很容易以为拿走了一张。','从左到右核验前'+n+'张。每张都要同时匹配花色和点数。',n===6?'没有一张完全相同。两组的交集是空集，所以无论选哪张都会消失。':'已查的牌没有重复。把滑块移到六才完成全部核验。'],
    demo:a=>{
      for(const [i,f] of firstPack.entries()){
        const x=(i-2.5)*1.27
        card(a,f,x,1.44,0)
        if(i<n)a.move(a.ball(x,1.44,.33,.127,green,1,'已比对 '+suit(f)),1,[x,.53,.24])
      }
      secondPack.forEach((v,i)=>card(a,v,(i-2)*1.27,-.46,0))
      a.ring(0,-1.55,0,.313,n===6?green:gold,2,'当前共同牌数为零')
      result(a,n===6?'A ∩ B = ∅':'已检查 '+n+' / 6')
    }
  })),
  adjust('图书归架 · 分类标准决定放在哪一格',['待归架的书号',1,6,4],['规则','归架','判断'],n=>{
    const math=n%2===0,name=math?'数学':'语文'
    return {steps:['把这六本书按学科分架。模拟书目中，奇数号是语文书，偶数号是数学书。','第'+n+'号属于'+name+'，放进'+(math?'右':'左')+'边书架。','分类标准明确，给定书号就可以判断它是否属于数学书集合。换成按厚度分类，结果可能不同。'],demo:a=>{
      for(const d of [-1,1]){
        a.box(d*2,-1.16,0,3.35,.18,1.14,wood,0,'书架底板')
        for(const k of [-1,1])a.box(2*d+1.61*k,-.16,0,.11,2,1.14,wood,0,'挡板')
        a.label(d===1?'数学':'语文',[d*2,-1.57],0,.37)
      }
      for(const i of range(6)){
        const x=(i-2.5)*1.18,h=1.02+.17*(i%3)
        const book=a.group(x,1.67,0,0,'书号 '+(i+1))
        book.add(a.box(0,0,0,.52,h,.81,i%2?sky:green),a.box(0,h*.23,.418,.52,.08,.03,cream),a.label(String(i+1),[0,-.16,.45],0,.34,'#0f3040'))
        a.move(book,i===n-1?1:2,[(i%2?2:-2)+.66*(Math.floor(i/2)-1),-1.05+h/2,0])
      }
      result(a,'第 '+n+' 号书 ∈ '+name+'书集合')
    }}
  }),
  adjust('整数分成三类 · 零放在哪里',['选取整数',-4,4,0],['整数','分流','归类'],n=>({
    steps:['只看整数。用零作分界，左边是负整数，右边是正整数。','零本身既不为正也不为负，单独成为一类。','选中的'+n+'归入'+(n<0?'负整数':n>0?'正整数':'零这一类')+'。这三类没有重叠，也没有漏掉整数。'],
    demo:a=>{
      const X=axis(a,-4,4,-.91)
      for(const i of range(9)){
        const v=i-4,c=v<0?sky:v>0?green:gold
        const y=v===0?1.7:.72
        a.move(a.ball(X(v),-.62,.15,.166,c,0,'整数 '+v),1,[X(v),y,.15])
        if(n===v)a.ring(X(v),y,.25,.283,cream,2,'选中的整数')
      }
      result(a,'负整数    0    正整数')
    }
  })),
  adjust('属于和不属于 · 谁写在符号左边',['抽取的编号',1,7,3],['集合','元素','记号'],n=>{
    const included=n%2===1
    return {steps:['把一、三、五、七放到圆圈内，用大写字母表示这个集合。','小球编号为'+n+'。观察它落在圈内还是圈外。','这个数'+(included?'属于':'不属于')+'集合。写关系时，元素写在左边，集合写在右边。'],demo:a=>{
      a.ring(0,.3,0,1.71,cream,0,'集合 A')
      for(const i of [1,3,5,7])if(i!==n)a.ball((i-4)*.407,.23,0,.174,green,0,'元素 '+i)
      const x=included?(n-4)*.407:n===2?-2.64:n===4?2.36:3.29
      a.move(a.ball(-3.45,1.68,0,.213,gold,1,'编号 '+n),1,[x,.23,.18],.26)
      a.ring(x,.23,.24,.33,included?green:red,2,'判断结果')
      a.label(String(n),[x,.23,.49],2,.305,'#193339')
      result(a,n+(included?' ∈ ':' ∉ ')+'{1, 3, 5, 7}')
    }}
  }),
  adjust('小于十的自然数 · 零和半数怎样判',['候选数（每格半个单位）',0,22,1],['范围','整数','边界'],n=>{
    const x=n/2,ok=n%2===0&&x<10
    return {steps:['这里自然数从零开始。小于十意味着十不能入选。','候选为'+x+'。'+(n%2?'它不是整数。':x>=10?'虽然是自然数，却没有小于十。':'它在零到九的十个整数之中。'),'所以'+x+(ok?'属于':'不属于')+'这个集合。半个单位的刻度只用来安排候选数。'],demo:a=>{
      const X=axis(a,0,11,-.86)
      for(const i of range(10))a.ball(X(i),.57,0,.144,sky,0,'自然数 '+i)
      endPoint(a,X(10),.57,false,0,red)
      a.move(a.ball(X(x),1.86,.21,.11,gold,1,'候选数'),1,[X(x),.57,.21])
      a.ring(X(x),.57,.28,.242,ok?green:red,2,'归属判断')
      result(a,x+(ok?' ∈ ':' ∉ ')+'{0, 1, …, 9}')
    }}
  }),
  adjust('元素要使方程成立 · 正负一都要留吗',['候选整数',-2,2,-1],['条件','验算','列举'],x=>({
    steps:['要判断一个数是否在解集中，就看它的平方是否等于一。','代入'+x+'，平方为'+x*x+'，等式'+(x*x===1?'成立。':'不成立。'),'平方等于一的数有两个，负一和一都属于解集，零不属于。'],
    demo:a=>{
      const g=plot(a,[-2.5,2.5,-.5,4.6])
      g.curve(t=>t*t,-2,2)
      g.curve(()=>1,-2,2,0,cream,'目标一')
      g.trace(t=>t*t,-2,x,1)
      for(const d of [-1,1])a.ring(g.X(d),g.Y(1),.19,.183,green,2,'方程的解')
      result(a,'B = {−1, 1}')
    }
  })),
  adjust('到定点距离相同 · 是圆周还是圆面',['离圆心的距离',1,6,4],['定长','扫过','判断'],r=>({
    steps:['把满足到圆心距离为四的所有平面点收集起来。','定长杆绕圆心转一周，末端扫出圆周。圆内的点距离较短，不能一起填入。','候选点距离为'+r+'，位于'+(r===4?'圆上，属于':r<4?'圆内，不属于':'圆外，不属于')+'这个点集。'],
    demo:a=>{
      a.ball(0,.27,0,.113,cream,0,'圆心')
      const arm=a.group(0,.27,0,0,'半径四')
      arm.add(a.rod([0,0,0],[1.76,0,0],.034,sky),a.ball(1.76,0,0,.104,sky))
      a.animate(1,t=>{arm.rotation.z=t*2*pi})
      a.ring(0,.27,0,1.76,sky,1,'点集的轨迹')
      a.move(a.ball(0,.27,.19,.139,r===4?green:red,2,'实测距离 '+r),2,[-r*.44,.27,.19])
      result(a,'OP = '+r+(r===4?'    P ∈ C':'    P ∉ C'))
    }
  })),
  adjust('两边永远差一 · 空集里放什么',['代入整数',-3,4,-2],['两边','比较','消去'],n=>({
    steps:['试解未知数加一等于未知数加二。代入'+n+'，两边分别是'+(n+1)+'和'+(n+2)+'。','数轴上无论怎么移动，两个点总相差一。','两边减去相同的未知数，只剩一等于二，矛盾。解集为空集，不含任何元素。'],
    demo:a=>{
      const X=axis(a,-4,7,-.83)
      for(const d of [1,2]){
        const y=d===1?.44:1.46,c=d===1?sky:gold
        a.move(a.ball(X(n+d),y,.1,.156,c,0,'加'+d),2,[X(d),y,.1])
      }
      a.rod([X(n+1),.04,0],[X(n+2),.04,0],.05,cream,1,'相差一')
      a.ring(X(1),.44,.23,.236,red,2,'一不等于二')
      result(a,'x + 1 = x + 2    解集 ∅')
    }
  })),
  adjust('身高分组 · 不低于是否包括恰好相等',['身高（厘米）',170,180,175],['标准','量身','等号'],n=>({
    steps:['把高个子改为身高不低于一百七十五厘米，判断标准就明确了。','模拟身高为'+n+'厘米，与门槛相比相差'+Math.abs(175-n)+'厘米。','这名同学'+(n>=175?'入选。':'不入选。')+'恰好等于一百七十五也符合。'],
    demo:a=>{
      const y=(v:number)=>-1.39+.301*(v-169)
      for(const i of [170,175,180])a.label(String(i),[-1.76,y(i)],0,.364)
      a.rod([-1.18,y(170),0],[-1.18,y(180),0],.033,cream,0,'从一百七十开始的局部刻度')
      a.rod([-1.39,y(175),0],[2.1,y(175),0],.031,gold,0,'标准线')
      a.move(a.ball(.33,y(170),.16,.128,sky,1,'身高 '+n),1,[.33,y(n),.16])
      a.ring(.33,y(n),.22,.246,n>=175?green:red,2,'是否入选')
      result(a,n+(n>=175?' ≥ ':' < ')+'175 cm')
    }
  })),
  adjust('不等式有无穷多解 · 还能构成集合吗',['实数取样',0,7,3],['移项','验点','确定'],n=>({
    steps:['未知数减二大于一，两边同加二得到未知数大于三。','取'+n+'，减二后为'+(n-2)+'，所以'+(n>3?'属于':'不属于')+'解集。','虽然解有无限多个，每个实数都能确定是否满足条件，因此仍能组成集合。'],
    demo:a=>{
      const X=axis(a,0,8,-.8)
      endPoint(a,X(3),.67,false,0)
      a.move(a.ball(X(n),1.82,.23,.142,n>3?green:red,1,'所试实数'),1,[X(n),.67,.23])
      a.path([[X(3)+.12,.67],[X(8),.67],[X(8)-.2,.83]],sky,2,.046,'向正无穷延伸')
      result(a,'{x ∈ ℝ | x > 3} = (3, +∞)')
    }
  })),
]
