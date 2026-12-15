import type {Entry} from './books.ts'
import {type Stage,adjust,result,segment} from './mathLab.ts'
import {gold,green,cream,red,sky,wood,navy,violet,range,pi} from './stage.ts'
import {item} from './matchPictures.ts'
import {flower} from './storiesFive.ts'

function piece(a:Stage,name:string,i:number){
  if(name==='红花'||name==='花串')return a.size(flower(a,0,0,name==='花串'&&i%2?violet:red,0),.515)
  if(name==='香蕉'||name==='松果')return a.size(item(a,name,0,0,0),name==='香蕉'?.467:.599)
  const g=a.group(0,0,0,0,name)
  if(name==='彩旗'){
    const flag=a.solid(new a.T.CylinderGeometry(.282,0,.473,3),i%2?red:gold,[0,0,0],0)
    flag.rotation.y=pi/2
    g.add(flag,a.rod([-.28,.238,0],[.28,.238,0],.021,cream))
  }else if(name==='灯笼'){
    g.add(a.ball(0,0,0,.233,i%3===2?sky:red),a.drum(0,0,0,.109,.484,gold),a.drum(0,-.317,0,.035,.179,gold))
  }else if(name==='蝌蚪'){
    g.add(a.ball(.074,0,0,.134,navy),a.ball(.137,.042,.116,.03,cream),a.rod([0,0,0],[-.168,.064,0],.043,navy),a.rod([-.168,.064,0],[-.301,-.032,0],.026,navy))
    a.animate(0,t=>g.rotation.z=.396*Math.sin(2*pi*t+i))
  }else if(name==='辣椒'||name==='茄子'){
    for(const j of range(6))g.add(a.ball(.037*j-.111,.202-j*.077+.011*j*j*.5,0,name==='茄子'?.073+j*.014:.097-.012*j,name==='茄子'?violet:red))
    g.add(a.drum(-.107,.281,0,.035,.155,green))
  }else if(name==='樱桃'){
    g.add(a.ball(0,-.085,0,.165,red),a.rod([0,0,0],[i%2?-.178:.178,.255,0],.021,green))
  }else{
    g.add(a.ball(0,0,0,.229,name==='番茄'?red:gold))
    if(name==='番茄')for(const d of [-1,1])g.add(a.rod([0,.195,0],[d*.145,.238,0],.049,green))
    else g.add(a.drum(0,0,0,.057,.495,wood))
  }
  return g
}
function estimate(name:string,unit:string,total:number,hint:string):Entry{
  return adjust(name+' · '+hint,['估计有多少',10,20,total],['估一估','凑成十','核对'],n=>({
    steps:[hint+'，先估计有'+n+unit+'。','每排放十'+unit+'，排满一排就是一个十。','一共'+total+unit+'，'+(n===total?'估得正好。':'估'+(n>total?'多':'少')+'了'+Math.abs(n-total)+unit+'。')],demo:a=>{
      for(const i of range(total)){
        const g=piece(a,name,i),k=i%10
        let x=(k-4.5)*.769,y=1.589-Math.floor(i/10)*1.453
        if(name==='灯笼'||name==='彩旗'){
          x=(i-(total-1)/2)*8.314/total
          y=.366+.063*x*x
        }else if(name==='香蕉'){
          x=(Math.floor(i/5)-1.5)*1.971+(i%5-2)*.168
          y=.872-(i%5-2)*.223
        }else if(name==='樱桃'){
          x=(Math.floor(i/2)-2.5)*1.294+(i%2-.5)*.356
          y=.873
        }else if(name==='串珠'&&i<10){
          x=-1.967+1.383*Math.cos(i*pi/5)
          y=.734+1.383*Math.sin(i*pi/5)
        }else if(name==='串珠'){
          x=1.036+i%3*.864;y=i<13?1.314:.19
        }else if(name==='红花'){
          x=(i%9-4)*.827;y=i<9?1.389:.442
        }else if(name!=='花串'){
          x=(i%7-3)*1.06+.19*Math.sin(i*3.7)
          y=2.039-Math.floor(i/7)*1.286+.187*Math.cos(i*2.5)
        }
        g.position.set(x,y,(i%3)*.057)
        g.userData.note='第'+(i+1)+unit+name
        a.move(g,1,[(k-4.5)*.808,i<10?1.649:.08,.135],i%2?.41:-.227)
        const dot=a.ball((i%10-4.5)*.808,i<10?.951:-.595,.092,.093,i<10?green:gold,1,'已点数')
        a.animate(1,t=>dot.visible=t*total>=i+1)
      }
      for(const i of range(n)){
        a.box((i-9.5)*.41,-1.316,0,.343,.273,.25,sky,0,'估计数量中的第'+(i+1)+unit)
      }
      segment(a,-4.1,-4.1+total*.41,-1.665,2,n===total?green:gold,'实际数量')
      a.box(-4.1+total*.41,-1.435,0,.05,.674,.198,cream,2,'和估计的末尾对照')
      result(a,total===20?'2 个十就是 20':'1 个十和 '+(total-10)+' 个一是 '+total)
    }
  }))
}
export const groupByTen:Entry[]=[
  estimate('彩旗','面',13,'从左向右数三角旗'),
  estimate('灯笼','个',15,'红灯笼和蓝灯笼都数'),
  estimate('花串','朵',20,'先看一串再看两串'),
  estimate('番茄','个',15,'先圈十个番茄'),
  estimate('辣椒','个',18,'辣椒分散时从上往下数'),
  estimate('蝌蚪','只',19,'找出游动的小蝌蚪'),
  estimate('樱桃','颗',12,'每对樱桃有两颗'),
  estimate('香蕉','根',20,'每把五根香蕉'),
  estimate('红花','朵',17,'第一排九朵借来一朵'),
  estimate('串珠','颗',16,'一串十颗再添散珠'),
  estimate('茄子','个',17,'估计再数茄子'),
  estimate('松果','个',14,'先估再数松果')
]
