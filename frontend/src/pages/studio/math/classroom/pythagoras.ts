import type { Kit, Motion } from './experiments.ts'

export function proofExample(a:number) {
  const area=a*a+16
  return {
    model:{kind:'triangle' as const, width:a, height:4, proof:true},
    formula:'c² = '+a+'² + 4² = '+area,
    steps:[
      '两条直角边长'+a+'和4，蓝色面积是'+a*a+'，绿色是16。它们加起来，恰好等于黄色面积吗？',
      '用四块一样的直角三角形围出黄色。四条斜边一样长，相邻的两个锐角合起来是直角，所以中间是正方形。',
      '平移三块，外框没变，四块三角形的总面积也没变。剩下的黄色换成了蓝色和绿色，所以斜边的平方等于'+a*a+'加16，也就是'+area+'。'
    ]
  }
}

const ease=(x:number)=>{
  const t=Math.min(1,Math.max(0,x))
  return t*t*(3-2*t)
}

// 每块按直角顶点、长 a 的边端点、长 4 的边端点排列。先移右上，再移右下、左上。
export function placements(a:number,t:number){
  const s=a+4
  const x=s-4*ease(3*t),y=s-a*ease(3*t)
  const up=4*ease(3*t-1),right=a*ease(3*t-2)
  return [
    [[0,0],[a,0],[0,4]],[[s,up],[s,a+up],[a,up]],
    [[x,y],[x-a,y],[x,y-4]],[[right,s],[right,4],[4+right,s]],
  ]
}
