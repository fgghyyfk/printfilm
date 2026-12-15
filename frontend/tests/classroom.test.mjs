import test from 'node:test'
import assert from 'node:assert/strict'
import { lessons, searchLessons } from '../src/pages/studio/math/classroom/curriculum.ts'

test('each semester has distinct interactive lessons and valid examples at every setting', () => {
  assert.equal(new Set(lessons.map(l => l.id)).size, lessons.length)
  assert.equal(new Set(lessons.map(l => l.bookId+'|'+l.title)).size, lessons.length)
  for (let term = 1; term <= 24; term++) {
    const list = lessons.filter(l => l.term === term)
    assert.ok(list.length >= 3, 'term ' + term)
    for (const l of list) {
      assert.ok(l.min <= l.initial && l.initial <= l.max)
      const formulas = new Set()
      for (let n = l.min; n <= l.max; n++) {
        const { steps, formula, model } = l.example(n)
        assert.equal(steps.length, 3)
        assert.ok(steps.every(Boolean) && model.kind && formula)
        assert.doesNotMatch(JSON.stringify([steps, formula, model]), /NaN|Infinity|undefined|null/)
        formulas.add(formula)
      }
      assert.ok(formulas.size > 1, l.title)
    }
  }
})
test('search includes school levels, semester and concepts', () => {
  assert.equal(searchLessons('高中').length, lessons.filter(l => l.term > 18).length)
  assert.ok(searchLessons('八年级下').some(l => l.title.includes('勾股')))
  assert.ok(searchLessons('导数').some(l => l.stage === '高中'))
  assert.deepEqual(searchLessons('不存在的知识点'), [])
})

test('初中目录默认六三制，五四制保留独立的六年级链接',async()=>{
  const {schoolTerms,termKey,termName}=await import('../src/pages/studio/math/classroom/curriculum.ts')
  const middle=schoolTerms.filter(l=>l.stage==='初中')
  assert.deepEqual(middle.slice(0,6).map(termKey),['13','14','15','16','17','18'])
  assert.deepEqual(middle.slice(0,6).map(termName),['初一上学期','初一下学期','初二上学期','初二下学期','初三上学期','初三下学期'])
  assert.deepEqual(middle.slice(6,8).map(termKey),['54-11','54-12'])
  assert.equal(termName(middle[6]),'六年级上学期')
  assert.ok(schoolTerms.some(l=>termKey(l)==='11'&&l.stage==='小学'))
  assert.ok(searchLessons('初二下 勾股定理').some(l=>l.id==='46'))
  assert.ok(searchLessons('八年级下 勾股定理').some(l=>l.id==='46'))
})

test('勾股拼图五档边长，重排始终在框内，前后只改变空白的形状',async()=>{
  const {placements,proofExample}=await import('../src/pages/studio/math/classroom/pythagoras.ts')
  const {readFileSync,statSync}=await import('node:fs')
  const {narration,scriptKey}=await import('../src/pages/studio/math/classroom/narration.ts')
  const voices=JSON.parse(readFileSync(new URL('../src/pages/studio/math/classroom/proofVoices.json',import.meta.url)))
  assert.equal(lessons[45].title,'勾股定理')
  for(let a=2;a<=6;a++){
    const s=a+4
    const [key,second,third]=voices['proof46-'+a]
    assert.equal(scriptKey(narration(lessons[45],proofExample(a).steps)),key)
    const file=new URL('../public/classroom-audio/proof46-'+a+'-'+key+'.mp3',import.meta.url)
    assert.ok(0<second&&second<third&&third<statSync(file).size/6000)
    assert.equal(proofExample(a).formula,'c² = '+a+'² + 4² = '+(a*a+16))
    for(let k=0;k<=30;k++){
      const triangles=placements(a,k/30)
      assert.equal(triangles.length,4)
      for(const t of triangles){
        for(const [x,y] of t)assert.ok(Math.min(x,y)>=-1e-8&&Math.max(x,y)<=s+1e-8)
        const [[x,y],[u,v],[p,q]]=t
        assert.ok(Math.abs(Math.hypot(u-x,v-y)-a)<1e-8)
        assert.ok(Math.abs(Math.hypot(p-x,q-y)-4)<1e-8)
        assert.ok(Math.abs((u-x)*(q-y)-(v-y)*(p-x)-4*a)<1e-8)
      }
      // 任意两块至少有一条分离轴，平移时不能穿过别的三角形。
      for(const [i,t] of triangles.entries())for(const w of triangles.slice(i+1)){
        const separated=(b,c)=>b.some(([x,y],j)=>{
          const [u,v]=b[(j+1)%3]
          return c.every(([p,q])=>(u-x)*(q-y)-(v-y)*(p-x)<=1e-8)
        })
        assert.ok(separated(t,w)||separated(w,t))
      }
    }
    assert.deepEqual(placements(a,1),[
      [[0,0],[a,0],[0,4]],[[s,4],[s,s],[a,4]],
      [[a,4],[0,4],[a,0]],[[a,s],[a,4],[s,s]],
    ])
  }
})

test('the directory includes each subject in its planned semesters', () => {
  const subjects = {
    语文: [1, 24], 数学: [1, 24], 英语: [5, 24], 科学: [1, 12],
    历史: [13, 24], 地理: [13, 16, 19, 24], 生物学: [13, 16, 19, 24],
    物理: [15, 24], 化学: [17, 24], 道德与法治: [1, 18], 思想政治: [19, 24],
    信息科技: [5, 16], 信息技术: [19, 22], 通用技术: [19, 22],
    音乐: [1, 24], 美术: [1, 24], 体育与健康: [1, 24], 劳动: [1, 24], 综合实践活动: [1, 24],
  }
  for (const [subject, ranges] of Object.entries(subjects)) {
    for (let i = 0; i < ranges.length; i += 2) {
      for (let term = ranges[i]; term <= ranges[i + 1]; term++) {
        const group = lessons.filter(l => l.subject === subject && l.term === term)
        assert.ok(group.length >= (subject === '数学' ? 3 : 1), subject + ' ' + term)
        for (const l of group) {
          const { model } = l.example(l.initial)
          if (subject !== '数学') {
            assert.equal(model.labels.length, 3)
            assert.ok(model.labels.every(label => label.trim()))
          }
        }
      }
    }
  }
  assert.ok(searchLessons('初中 化学 水分子').some(l => l.title === '水分子的构成'))
})

test('a new side length updates both the diagram and its calculation', () => {
  const pythagoras = lessons.find(l => l.title === '勾股定理')
  const sample = pythagoras.example(6)
  assert.equal(sample.model.width, 6)
  assert.equal(sample.model.height, 4)
  assert.match(sample.formula, /52$/)
  assert.match(sample.steps[1], /36/)
})

test('interactive catalog only advertises lessons with concrete scenes', async () => {
  const { animatedLessons, animationFor } = await import('../src/pages/studio/math/classroom/animations.ts')
  for (const l of lessons) {
    assert.ok(animatedLessons.includes(l), l.title)
  }
  assert.equal(animationFor(lessons.find(l=>l.id==='209')), 'branch')
  assert.equal(new Set(animatedLessons.map(l=>l.term)).size, 24)
})

test('narration changes with edited steps or example values', async () => {
  const { narration, scriptKey } = await import('../src/pages/studio/math/classroom/narration.ts')
  const lesson = lessons.find(l=>l.title==='凑十法')
  const words = narration(lesson, lesson.example(5).steps)
  assert.notEqual(scriptKey(words), scriptKey(narration(lesson, lesson.example(7).steps)))
  assert.notEqual(scriptKey(words), scriptKey(narration(lesson, ['自定义', ...words.slice(1)])))
})

test('each built-in script has its own matching recording and two valid step transitions', async () => {
  const { readFileSync, statSync } = await import('node:fs')
  const { narration, scriptKey } = await import('../src/pages/studio/math/classroom/narration.ts')
  const manifest = JSON.parse(readFileSync(new URL('../src/pages/studio/math/classroom/voices.json', import.meta.url)))
  for (const l of lessons) {
    const { steps, model } = l.example(l.initial)
    const [digest, second, third] = manifest[l.id]
    assert.equal(digest, scriptKey(narration(l, steps, model.labels)), l.title)
    const file = new URL('../public/classroom-audio/' + l.id + '-' + digest + '.mp3', import.meta.url)
    // The recording script emits 48 kbps CBR MP3.
    assert.ok(0 < second && second < third && third < statSync(file).size / 6000, l.title)
  }
})

test('editions retain separate book references, lesson links and demonstrations', () => {
  const books = searchLessons('数学 必修第一册 集合')
  assert.ok(books.some(l => l.edition === '人教 A 版'))
  assert.ok(books.some(l => l.edition === '人教 B 版'))
  assert.equal(new Set(books.map(l => l.bookId)).size, 2)
  assert.notEqual(searchLessons('三年级上 PEP')[0].bookId, searchLessons('三年级上 精通')[0].bookId)
  assert.equal(lessons[343].title, '11 到 20 的组成')
  for (const l of lessons.filter(l => l.bookId)) {
    assert.ok(l.unitName && l.volume && l.edition)
    assert.equal(typeof l.example(l.initial).model.demo, 'function', l.title)
  }
})

test('grade six respects the primary/secondary boundary of each school system', () => {
  const middle=searchLessons('五四制 初中 六年级 数学')
  const primary=searchLessons('六三制 小学 六年级 数学')
  assert.ok(middle.length && primary.length)
  assert.equal(searchLessons('五四制 小学 六年级').length,0)
})

test('interactive scenes contain geometry and retain finite transforms when scrubbed backwards', async () => {
  const T = await import('three')
  const {plays, animationFor} = await import('../src/pages/studio/math/classroom/animations.ts')
  const {readFileSync}=await import('node:fs')
  const reading=new Map(readFileSync(new URL('../../docs/classroom-reading-one.tsv',import.meta.url),'utf8').trim().split('\n').slice(1)
    .map(line=>line.split('\t')).map(row=>[row[5],row]))
  const {play} = await import('../src/pages/studio/math/classroom/stage.ts')
  for (const l of lessons.filter(lesson=>animationFor(lesson)==='play')) {
    const {model} = l.example(l.initial)
    const demos=[model.demo??plays[l.title]]
    if(l.variation){
      const {control:[,min,max],calculate}=l.variation
      demos.push(calculate(min).demo,calculate(max).demo)
    }
    for(const demo of demos)checkScene(l,model,demo)
  }

  function checkScene(l,model,demo){
    const root = new T.Group()
    const add = (obj,p,phase,note)=>{
      obj.position.set(p[0],p[1],p[2]??0)
      obj.userData = {phase,note,scale:obj.scale.clone()}
      root.add(obj)
      return obj
    }
    const axisLabels=[]
    const kit = {
      add,
      solid:(geo,color,p,s,note)=>add(new T.Mesh(geo),p,s,note),
      label:(text,p,s=0)=>{
        axisLabels.push(text)
        return add(new T.Sprite(),p,s,text)
      },
      path:points=>assert.ok(points.flat().every(Number.isFinite),l.title),
    }
    const motion = play(T,kit,demo,model.labels)
    if(+l.id>=8151&&+l.id<=8161){
      const cells=root.children.filter(o=>o.isMesh&&o.userData.note?.startsWith('第一个数是'))
      assert.equal(cells.length,121)
      assert.deepEqual([...new Set(cells.map(o=>o.userData.controlFraction))],Array.from({length:11},(_,j)=>j/10))
    }
    if(+l.id>=8049&&+l.id<=8056){
      motion(2,1)
      for(const label of root.children.filter(o=>o.isSprite&&o.position.x===4.091)){
        const count=root.children.filter(o=>o.geometry?.type==='SphereGeometry'&&Math.abs(o.position.y-label.position.y)<.001).length
        assert.equal(count,Number(label.userData.note),l.title)
      }
    }
    if(l.id==='7984'){
      const rods=root.children.filter(o=>o.userData.note?.startsWith('小棒'))
      assert.equal(rods.length,10)
      motion(0,1)
      const start=rods.map(o=>o.position.toArray())
      motion(2,1)
      motion(0,1)
      assert.deepEqual(rods.map(o=>o.position.toArray()),start,'倒拖要恢复十根散棒的位置')
    }
    if(['7497','7500','8109'].includes(l.id)){
      const shells=root.children.filter(o=>o.isGroup)
      assert.equal(shells.length,{'7497':8,'7500':8,'8109':10}[l.id])
      if(l.id==='7497')assert.equal(shells.filter(o=>o.userData.note.startsWith('圆贝')).length,3)
      else assert.equal(shells.filter(o=>o.children.some(c=>c.geometry.type==='ConeGeometry')).length,l.id==='7500'?3:5)
    }
    if((+l.id>=7354&&+l.id<=7359)||(+l.id>=7363&&+l.id<=7367)){
      const number=Number(l.title.split(' ').at(-1))
      const tips=root.children.filter(b=>b.userData.note==='起笔和收笔')
      assert.equal(tips.length,number===10?2:1)
      const ink=root.children.filter(b=>b.userData.note?.endsWith('笔')&&b.isMesh)
      const second=ink.filter(b=>b.userData.note==='第 2 笔')
      assert.equal(second.length>0,[4,5].includes(number))
      motion(0,0)
      const initial=tips.map(b=>b.position.clone())
      if(number===10)assert.deepEqual(tips.map(t=>t.visible),[true,false])
      motion(0,1)
      assert.ok(tips[0].position.distanceTo(initial[0])>.01)
      if(number===10){
        const writingZero=ink.some(b=>b.visible&&b.position.x>0)
        assert.deepEqual(tips.map(t=>t.visible),[!writingZero,writingZero])
      }
      motion(1,1)
      if(number===0||number===8)assert.ok(tips[0].position.distanceTo(initial[0])<1e-6)
      if(number===8)assert.ok(initial[0].x>tips[0].parent.position.x&&initial[0].y>1)
      if(number===10){
        assert.ok(tips[0].position.x<tips[1].position.x)
        assert.deepEqual(tips.map(t=>t.visible),[false,true])
      }
      motion(0,0)
      assert.ok(tips.every((b,i)=>b.position.distanceTo(initial[i])<1e-6))
    }
    if(+l.id>=7277&&+l.id<=7280){
      const parts=['长方体','正方体','球','圆柱'].map(kind=>root.children.filter(p=>p.userData.note?.startsWith(kind+' · ')))
      assert.deepEqual(parts.map(group=>group.length),[1,1,4,8])
      motion(1,1)
      for(const [j,group] of parts.entries())assert.ok(group.every(p=>(p.position.x>1)===(j===+l.id-7277)))
    }
    if(+l.id>=7281&&+l.id<=7283){
      const g=root.children.find(p=>p.userData.note==='一层厚的目标阶梯')
      const blocks=g.children
      assert.equal(blocks.filter(b=>b.userData.phase===0).length,[4,5,6][+l.id-7281])
      motion(2,1)
      const grid=blocks.map(p=>[Math.round(p.position.x/1.047+1.5),Math.round(p.position.y/1.047+1)])
      assert.deepEqual(grid,[[0,0],[1,0],[2,0],[3,0],[1,1],[2,1],[2,2]])
    }
    if(+l.id>=7244&&+l.id<=7246){
      const rods=root.children.filter(o=>o.userData.note?.endsWith('根')&&o.userData.phase!==2)
      assert.equal(rods.length,[15,12,11][+l.id-7244])
      assert.ok(rods.every(r=>Math.abs(r.geometry.parameters.height-1.335)<1e-8))
    }
    if(l.id==='3120'||l.id==='3121'){
      const dark=root.children.filter(b=>b.userData.note==='深色天鹅')
      const pale=root.children.filter(b=>b.userData.note==='浅色天鹅')
      assert.deepEqual([dark.length,pale.length],[6,8])
      assert.equal(dark.filter(b=>b.position.x<0).length,2)
      assert.equal(pale.filter(b=>b.position.x<0).length,5)
    }
    if(+l.id>=7037&&+l.id<=7042){
      const blocks=root.children.find(o=>o.userData.note==='转动看底层').children
      const expected=[4,5,4,3,4,5][+l.id-7037]
      assert.equal(blocks.length,expected)
      motion(0,1)
      const base=Math.min(...blocks.map(b=>b.position.y))
      for(const {position:{x,y,z}} of blocks)if(y>base){
        assert.ok(blocks.some(b=>b.position.y===base&&b.position.x===x&&b.position.z===z),'上层必须有支撑')
      }
    }
    if(+l.id>=7043&&+l.id<=7046&&demo===model.demo){
      const board=root.children.find(o=>o.userData.note==='三行三列，空格待填')
      const blocks=board.children.filter(b=>b.userData.note?.endsWith('块'))
      motion(2,1)
      assert.equal(blocks.length,9)
      assert.equal(new Set(blocks.map(b=>[b.position.x,b.position.z].join(','))).size,9)
      assert.ok(blocks.every(b=>b.position.y===0&&Math.abs(b.position.x)<1.1))
      motion(0,0)
      assert.ok(blocks.every(b=>Math.abs(b.position.x)>1.8))
    }
    if(+l.id>=7085&&+l.id<=7089){
      const counts=['长方体','球','正方体','圆柱'].map(k=>root.children.filter(o=>o.userData.note===k+'的复制件').length)
      const all=[3,2,1,4]
      assert.deepEqual(counts,l.id==='7089'?all:all.map((v,i)=>i===+l.id-7085?v:0))
    }
    if(+l.id>=6769&&+l.id<=6775){
      const matches=root.children.filter(o=>o.userData.note?.startsWith('选对了'))
      assert.equal(matches.length,[1,3,3,2,4,3,4][+l.id-6769])
      motion(2,1)
      assert.ok(matches.every(o=>o.position.y<0))
      motion(0,0)
      assert.ok(matches.every(o=>o.position.y>0))
    }
    if(+l.id>=6854&&+l.id<=6856){
      const numbers=axisLabels.filter(v=>/^\d+$/.test(v)).map(Number).sort((x,y)=>x-y)
      assert.deepEqual(numbers,[[14,15,24,25],[47,56,57,58,67],[76,85,86,94,95,96]][+l.id-6854])
      const cells=root.children.filter(o=>o.userData.note?.startsWith('百数表第'))
      const marked=root.children.filter(o=>/^第\d+格$/.test(o.userData.note))
      assert.equal(cells.length,100)
      assert.deepEqual(marked.map(o=>cells.findIndex(c=>c.position.x===o.position.x&&c.position.y===o.position.y)),numbers)
    }
    if(l.id==='6889'){
      const count=key=>root.children.filter(o=>o.userData.note===key).length
      assert.equal(count('一个蛋位'),32)
      assert.equal(count('满盒')*8,count('整盒中的鸡蛋'))
      assert.equal(count('未装满的鸡蛋'),demo===model.demo?6:0)
    }
    if(l.id==='6905'){
      const kinds=['长方形','圆','平行四边形','正方形','三角形']
      assert.deepEqual(kinds.map(k=>root.children.filter(o=>o.userData.note===k).length),[7,5,1,3,6])
    }
    if(l.id==='6712'){
      const count=key=>root.children.filter(o=>o.userData.note===key).length
      assert.deepEqual(['桃','苹果','梨'].map(item=>count('经过的'+item)),[9,7,9])
      assert.deepEqual(['桃','苹果','梨'].map(item=>count('旁边的'+item)),[4,4,5])
      const marked=root.children.filter(o=>o.userData.note?.startsWith('计入'))
      motion(2,1)
      assert.equal(marked.filter(o=>o.scale.x===1).length,25)
      motion(0,0)
      assert.ok(marked.every(o=>o.scale.x===0))
    }
    if(l.id==='6705'||l.id==='6706'){
      const circles=root.children.filter(o=>o.geometry?.type==='CylinderGeometry'&&/^第\d+个圆$/.test(o.userData.note))
      assert.equal(circles.length,100)
      motion(2,1)
      assert.equal(circles.filter(o=>o.position.z>.5).length,l.id==='6705'?26:25)
    }
    if(l.id==='6741'||l.id==='6742'){
      const filled=root.children.filter(o=>o.userData.note==='装入整箱')
      const loose=root.children.filter(o=>o.userData.note==='未装满')
      assert.deepEqual([filled.length,loose.length],l.id==='6741'?[20,9]:[24,5])
    }
    if(+l.id>=6660&&+l.id<=6663){
      const foods=root.children.filter(o=>o.userData.note?.startsWith('选对了')||o.userData.note?.startsWith('再算算'))
      assert.equal(foods.length,7)
      motion(2,1)
      assert.deepEqual(foods.filter(o=>o.position.y<0).map(o=>o.userData.note.split(' · ')[1]),[['桃子','香蕉'],['骨头'],['萝卜','青菜'],['竹笋','竹子']][+l.id-6660])
      motion(0,0)
      assert.ok(foods.every(o=>o.position.y>1))
    }
    if(l.id==='6659'){
      const cage=root.children.find(o=>o.userData.note==='正方体有六个面')
      motion(2,1)
      const centers=cage.children.map(o=>o.position.toArray().map(v=>Math.round(v*100)).join())
      assert.deepEqual(centers.sort(),['37,0,0','-37,0,0','0,37,0','0,-37,0','0,0,37','0,0,-37'].sort())
      assert.equal(root.children.filter(o=>o.userData.note==='余下的正方形').length,9)
      assert.equal(root.children.filter(o=>o.userData.note==='三角形不参加计算').length,5)
    }
    if(+l.id>=6614&&+l.id<=6618){
      const options=root.children.filter(o=>o.userData.note?.startsWith('同类')||o.userData.note?.startsWith('再看看'))
      assert.equal(options.length,4,l.title)
      motion(2,1)
      assert.deepEqual(options.filter(o=>o.position.y>0).map(o=>o.userData.note),Array(3).fill('同类 · '+['长方形','正方形','平行四边形','三角形','圆'][+l.id-6614]))
      motion(0,0)
      assert.ok(options.every(o=>o.position.y===0))
    }
    if(+l.id===6629){
      const missing=root.children.filter(o=>o.userData.note==='补入整砖')
      assert.equal(missing.length,8)
      motion(2,1)
      assert.deepEqual(Object.values(Object.groupBy(missing,o=>o.position.y)).map(row=>row.length).sort(),[2,3,3])
      assert.ok(missing.every(o=>o.position.z===0))
      motion(0,0)
      assert.ok(missing.every(o=>o.position.z>1))
    }
    if(+l.id>=6439&&+l.id<=6455){
      const key='pencil box|schoolbag|sharpener|ruler|crayon|eraser|pen|ball|doll|kite|cat|dog|bike|bus|bus|ruler|doll'.split('|')[+l.id-6439]
      const options=root.children.filter(o=>o.isGroup&&/^(选对了|再听听)/.test(o.userData.note))
      assert.equal(options.length,3,l.title)
      const picked=options.filter(o=>o.userData.note.startsWith('选对了'))
      assert.deepEqual(picked.map(o=>o.userData.note.split(' · ')[1]),[key],l.title)
      motion(2,1)
      assert.deepEqual(options.filter(o=>o.position.y>1),picked,l.title)
      motion(0,0)
      assert.ok(options.every(o=>o.position.y<0),l.title)
    }
    if((+l.id>=6470&&+l.id<=6472)||(+l.id>=6476&&+l.id<=6485)){
      const orders=[
        'juice|tea','milk|water','water|juice',
        'cake','noodles|egg','soup|egg','bread|milk','noodles|potato','fish|rice','chicken|tomatoes with eggs',
        'rice|fish','rice|tomatoes with eggs','bread|milk',
      ]
      const expected=orders[+l.id-(+l.id<6473?6470:6473)].split('|')
      const options=root.children.filter(o=>o.isGroup&&/^(清单内|没有选)/.test(o.userData.note))
      assert.equal(options.length,3,l.title)
      motion(2,1)
      const delivered=options.filter(o=>o.position.y<0).sort((a,b)=>a.position.x-b.position.x)
      assert.deepEqual(delivered.map(o=>o.userData.note.split(' · ')[1]),expected,l.title)
      motion(0,0)
      assert.ok(options.every(o=>o.position.y>0),l.title)
    }
    if(+l.id>=6489&&+l.id<=6514){
      const word='apple bye cat dog egg face good hair ink jigsaw kite listen mouth nose open pen quiet rice sing tea up vegetables water box yes zoo'.split(' ')[+l.id-6489]
      const letter=String.fromCharCode(97+(+l.id-6489))
      assert.equal(model.labels[0],word,l.title)
      const options=root.children.filter(o=>o.isGroup&&/^(补对了|再读一遍)/.test(o.userData.note))
      assert.equal(options.length,2,l.title)
      assert.equal(new Set(options.map(o=>o.userData.note.split(' · ')[1])).size,2,l.title)
      motion(2,1)
      const filled=options.filter(o=>o.position.x>-.25)
      assert.deepEqual(filled.map(o=>o.userData.note.split(' · ')[1]),[letter],l.title)
      assert.ok(filled[0].userData.note.startsWith('补对了'),l.title)
      assert.equal(word.indexOf(letter),word==='box'?2:0)
    }
    if(+l.id>=6577&&+l.id<=6584||l.id==='6595'){
      const correct=l.id==='6595'?'w':String.fromCharCode(97+(+l.id-6577))
      const group=root.children.filter(o=>o.isGroup&&/^(同一对|再观察)/.test(o.userData.note))
      assert.equal(group.length,3,l.title)
      motion(2,1)
      assert.deepEqual(group.filter(o=>o.position.x<-1).map(o=>o.userData.note.split(' · ')[1]),[correct],l.title)
    }
    if(+l.id>=6335&&+l.id<=6361){
      const answers='duck car bear apple house fox grapes egg ink lion juice key octopus monkey nest panda rabbit tiger umbrella seal queen yo-yo zip wheel van box nose'.split(' ')
      const choices=root.children.filter(o=>o.isGroup&&/^(答对了|再听一次)/.test(o.userData.note))
      assert.equal(choices.length,2,l.title)
      assert.deepEqual(choices.filter(o=>o.userData.note.startsWith('答对了')).map(o=>o.userData.note.split(' · ')[1]),[answers[+l.id-6335]],l.title)
    }
    if(+l.id>=6400&&+l.id<=6425){
      assert.equal(axisLabels.slice(0,3).join(''),model.labels[0],l.title)
      if(l.id==='6418')assert.deepEqual(axisLabels.slice(0,3),['qu','i','t'])
    }
    if(l.id==='4684'||l.id==='4685'){
      const [large,small]=root.children.filter(o=>o.isGroup)
      for(const [wheel,count] of [[large,48],[small,20]]){
        assert.equal(wheel.children.filter(o=>o.geometry?.type==='BoxGeometry').length,count)
      }
      for(const u of [1,.37,0,.74]){
        motion(1,u)
        assert.ok(Math.abs(large.rotation.z*48+small.rotation.z*20)<1e-8,'接触处两轮通过相同齿数')
        if(u>0)assert.ok(large.rotation.z>0&&small.rotation.z<0,'外啮合的两轮反向转动')
        else assert.equal(Math.abs(large.rotation.z),0)
      }
    }
    if(l.id==='4682'){
      const [hour,minute]=root.children.filter(o=>o.isGroup)
      motion(1,1)
      const turns=(hour.rotation.z-minute.rotation.z)/(2*Math.PI)
      assert.ok(turns>0&&Math.abs(turns-Math.round(turns))<1e-8,'追及终点恰好相差整圈')
      assert.ok(Math.abs(minute.rotation.z-12*hour.rotation.z)<1e-8,'分针角速度为时针的十二倍')
    }
    if(['3154','3155','3165','3166','3167'].includes(l.id)){
      const [fixed,moving]=root.children
      const bounds=o=>new T.Box3().setFromObject(o)
      for(const phase of [1,2,1,0]){
        motion(phase,1)
        const a=bounds(fixed),b=bounds(moving)
        if(phase===1){
          for(const key of ['min','max'])for(const axis of ['x','y']){
            assert.ok(Math.abs(a[key][axis]-b[key][axis])<1e-5,l.title+' 折叠后两块对齐')
          }
        }
        if(phase===2)assert.ok(a.getCenter(new T.Vector3()).distanceTo(b.getCenter(new T.Vector3()))>1,l.title+' 分开两半')
        if(phase===0)assert.equal(moving.position.length(),0)
      }
    }
    if(l.id==='3197'){
      const left=root.children[0]
      const beads=left.children.filter(o=>o.userData.note.includes('颗'))
      const extra=root.children.find(o=>o.userData.note==='十个一换一个十')
      for(const [phase,count] of [[0,18],[1,10],[2,0],[1,10],[0,18]]){
        motion(phase,1)
        assert.equal([...beads,extra].filter(o=>o.scale.x>0).length,count,'九十九进一与倒拖时的珠数')
      }
    }
    if(l.bookId==='1212001301244'&&/^(字母配对|听音选择)/.test(l.title)){
      const letter=l.title.startsWith('字母配对')
      const options=root.children.filter(o=>o.isGroup&&/^(配对正确|再看字形|选对了|再听听)/.test(o.userData.note))
      assert.equal(options.length,letter?2:3,l.title)
      assert.equal(options.filter(o=>/^(配对正确|选对了)/.test(o.userData.note)).length,1,l.title)
      for(const option of options)assert.ok(option.getObjectByProperty('isMesh',true),l.title)
    }
    if(l.bookId==='1212001301245'&&/^听辨[首尾]音/.test(l.title)){
      const choices=root.children.filter(o=>o.isGroup&&/^(答对了|再听一次)/.test(o.userData.note))
      assert.equal(choices.length,2,l.title)
      assert.equal(choices.filter(o=>o.userData.note.startsWith('答对了')).length,1,l.title)
      for(const [i,option] of choices.entries()){
        assert.ok(option.getObjectByProperty('isMesh',true),l.title)
        assert.equal(option.userData.note.split(' · ')[1],model.labels[i+1])
        assert.equal(Math.sign(option.position.x),i?1:-1)
      }
    }
    if(l.title.startsWith('认读 · ')){
      const row=reading.get(l.id)
      assert.ok(row,l.title)
      assert.ok(axisLabels.includes(row[6]) && axisLabels.includes(row[7]),l.title)
      assert.equal(root.children.filter(o=>o.userData.note?.startsWith(row[3]+' · 第 ')).length,row[8].length,l.title)
    }
    assert.ok(root.getObjectByProperty('isMesh',true),l.title)
    if(l.id==='411'||l.id==='412'){
      const expected=l.id==='411'?[-5,-2,0]:[-3,0,2]
      for(const mark of expected)assert.ok(axisLabels.includes(String(mark)),l.title)
    }
    for(const [step,t] of [[2,1],[0,.3],[1,.5],[2,.8],[1,.25],[0,1]]){
      motion(step,t)
      root.updateMatrixWorld()
      if(l.id==='2918'||l.id==='2919'){
        const panels=root.children.filter(o=>o.userData.note==='侧面纸条')
        const point=(panel,index)=>new T.Vector3().fromBufferAttribute(panel.geometry.attributes.position,index)
        const start=point(panels[0],2),end=point(panels.at(-1),3)
        if(step===2)assert.ok(start.distanceTo(end)<1e-5,'纸模合拢时两侧接缝重合')
        if(step===0)assert.ok(start.distanceTo(end)>1,'倒拖后纸模重新展开')
        for(const panel of panels){
          const length=point(panel,0).distanceTo(point(panel,2))
          assert.ok(Math.abs(length-(l.id==='2918'?1.98:2.31))<1e-5,'卷合过程中母线长度不变')
        }
      }
      root.traverse(o=>assert.ok(o.matrixWorld.elements.every(Number.isFinite),l.title))
    }
  }
})

test('textbook browsing follows the section order while links keep their original IDs',async()=>{
  const {bookPlans}=await import('../src/pages/studio/math/classroom/bookPlans.ts')
  assert.deepEqual(new Set(Object.keys(bookPlans)),new Set(lessons.map(l=>l.bookId).filter(Boolean)))
  for(const [bookId,sections] of Object.entries(bookPlans)){
    const ids=sections.flatMap(row=>row[3])
    assert.equal(ids.length,new Set(ids).size)
    const entries=searchLessons('').filter(l=>l.bookId===bookId)
    assert.deepEqual(entries.map(l=>Number(l.id)),ids)
    for(const [unit,,,group] of sections)for(const id of group){
      assert.equal(lessons[id-1].unitName,unit)
      assert.equal(lessons[id-1].bookId,bookId)
    }
  }
  assert.equal(lessons[369].title,'八加几')
  assert.deepEqual(searchLessons('一年级上 六三制 数学游戏').slice(0,2).map(l=>l.id),['414','345'])
})

test('five-four rational numbers retain their old links in the lower volume',()=>{
  for(const id of [410,411,412,413]){
    const l=lessons[id-1]
    assert.equal(l.id,String(id))
    assert.equal(l.bookId,'1321001602241')
    assert.equal(l.term,12)
    assert.equal(l.stage,'初中')
    assert.equal(l.unitName,id===412?'第七章':'第六章')
  }
  assert.ok(searchLessons('五四制 六年级上 圆锥').some(l=>l.bookId==='1321001601231'))
})

test('each English textbook cue keeps an English model and a separate Chinese explanation',async()=>{
  const {narration}=await import('../src/pages/studio/math/classroom/narration.ts')
  const english=lessons.filter(l=>l.subject==='英语'&&l.bookId)
  for(const l of english){
    const {steps,model}=l.example(l.initial)
    const lines=narration(l,steps,model.labels)
    for(const [i,line] of lines.entries()){
      const parts=line.split('\n')
      assert.equal(parts.length,2)
      assert.equal(parts[0],model.labels[i].replaceAll('·',' '))
      assert.match(parts[0],/[A-Za-z]/)
      assert.match(parts[1],/\p{Script=Han}/u)
    }
    if(l.title==='问答物体的颜色')assert.ok(lines[0].startsWith('What colour is it?\n'))
  }
})

test('the two compulsory math volumes have distinct function chapters and examples',()=>{
  const math=lessons.filter(l=>l.term===19 && l.subject==='数学')
  const a=math.filter(l=>l.bookId==='1421001121191')
  const b=math.filter(l=>l.bookId==='1421001121201')
  assert.ok(a.some(l=>l.unitName==='第三章'&&l.title.includes('幂函数')))
  assert.ok(a.some(l=>l.unitName==='第四章'&&l.title.includes('二分法')))
  assert.ok(a.some(l=>l.unitName==='第五章'&&l.title.includes('弧度')))
  assert.ok(b.some(l=>l.unitName==='第三章'&&l.title.includes('苹果')))
  for(const rows of [a,b]){
    const examples=rows.filter(l=>l.unitName==='第三章')
    assert.ok(examples.some(l=>l.title.includes('奇函数')))
    assert.ok(examples.some(l=>l.title.includes('定义域')))
  }
  assert.equal(lessons[768].title,'负数的三次方')
})

test('the adjustable textbook examples recompute the diagram and spoken steps together',()=>{
  const titles=['幂函数中的立方模型','底数大于一时的单调性','振幅如何改变波峰和波谷','角频率改变周期','初相变化与水平平移']
  for(const title of titles)assert.ok(lessons.find(l=>l.title===title)?.variation,title)
  for(const l of lessons.filter(l=>l.variation)){
    const {control:[label,min,max,initial],calculate}=l.variation
    assert.ok(label && min<=initial && initial<=max)
    const standard=l.example(l.initial)
    for(const n of [min,max]){
      const variant=calculate(n)
      assert.equal(typeof variant.demo,'function',l.title)
      assert.equal(variant.steps.length,3)
      assert.ok(variant.steps.every(Boolean))
      assert.doesNotMatch(variant.steps.join(''),/undefined|NaN|Infinity/)
      if(n!==initial)assert.notDeepEqual(variant.steps,standard.steps,l.title)
    }
  }
})

test('一上写字表逐字对应课号、笔顺规范和立体字形', async()=>{
  const rows=lessons.filter(l=>l.bookId==='1211001101241' && l.title.startsWith('写字 · '))
  assert.equal(rows.length,100)
  const {readFileSync}=await import('node:fs')
  const ledger=readFileSync(new URL('../../docs/classroom-writing-one.tsv',import.meta.url),'utf8').trim().split('\n').slice(1)
  const {glyphs}=JSON.parse(readFileSync(new URL('../src/pages/studio/math/classroom/hanziOne.json',import.meta.url),'utf8'))
  assert.equal(ledger.length,100)
  assert.deepEqual(Object.keys(glyphs).slice(0,100),rows.map(l=>l.title.at(-1)))
  const kinds=[[],['横','提'],['竖','竖钩','弯钩'],['撇'],['捺','点'],['横折','横折钩','横撇','横钩','横折弯钩','竖弯钩','竖弯','撇折','竖折折钩','撇点','竖折','卧钩','斜钩','横折提','竖提']]
  let count=0
  rows.forEach((l,i)=>{
    const [id,unit,,c,code,page]=ledger[i].split('\t')
    assert.deepEqual([l.id,l.unitName,l.title],[id,unit,'写字 · '+c])
    assert.ok(Number(page)>=5)
    const {strokes,medians}=glyphs[c]
    const names=l.example(1).steps[1].replace(/。$/,'').split('、')
    assert.equal(names.length,code.length,c)
    assert.equal(strokes.length,code.length,c)
    assert.equal(medians.length,code.length,c)
    names.forEach((name,j)=>{
      assert.ok(kinds[code[j]].includes(name),c+name)
      assert.match(strokes[j],/^M .*Z$/)
      const points=medians[j]
      assert.ok(points.length>1 && points.flat().every(Number.isFinite))
      const [x,y]=points[0], [u,v]=points.at(-1)
      if(code[j]==='1')assert.ok(u>x,c+name)
      if(code[j]==='2'||code[j]==='4')assert.ok(v<y,c+name)
      if(code[j]==='3')assert.ok(u<x && v<y,c+name)
      count++
    })
  })
  assert.equal(count,429)
})

test('一上两张附表覆盖 32 种笔画和 29 个偏旁，两字对照保留具体笔次',async()=>{
  const {readFileSync}=await import('node:fs')
  const path=new URL('../../docs/classroom-components-one.tsv',import.meta.url)
  const lines=readFileSync(path,'utf8').trim().split('\n').slice(1)
  assert.equal(lines.length,32+29*2)
  const {glyphs}=JSON.parse(readFileSync(new URL('../src/pages/studio/math/classroom/hanziOne.json',import.meta.url),'utf8'))
  const {strokeTable,radicalTable}=await import('../src/pages/studio/math/classroom/writingOne.ts')
  assert.equal(strokeTable.length,32)
  assert.equal(radicalTable.length,29)
  const seen=new Set()
  for(const line of lines){
    const [id,page,name,c,positions,code,pdf]=line.split('\t')
    const l=lessons[id-1]
    assert.equal(l.title,(page==='109'?'笔画':'偏旁')+' · '+name)
    assert.equal(l.bookId,'1211001101241')
    assert.ok(l.example(1).steps[0].includes(c))
    assert.ok(!seen.has(id+c))
    seen.add(id+c)
    assert.ok(Number(pdf)>=5)
    assert.equal(glyphs[c].strokes.length,code.length,c)
    for(const index of positions.split(',').map(Number)){
      assert.ok(glyphs[c].medians[index-1]?.length>1,c)
      if(page==='109'){
        const kind=['','横提','竖','撇','点捺'].findIndex(g=>g.includes(name))
        const digit=['竖钩','弯钩'].includes(name)?2:kind<0?5:kind
        assert.equal(Number(code[index-1]),digit,name)
      }
    }
  }
})

test('倒数和函数在正负两支的交点数和临界高度',()=>{
  const row=lessons.find(l=>l.title==='倒数和函数与水平线的交点')
  assert.equal(row?.bookId,'1421001121191')
  const {calculate,control}=row.variation
  assert.deepEqual(control.slice(1),[-4,4,3])
  for(let h=-4;h<=4;h++){
    const {steps}=calculate(h)
    assert.ok(steps[2].includes(Math.abs(h)>2?'两个交点':Math.abs(h)===2?'一个交点':'没有交点'))
    if(h!==0)assert.ok(steps[0].includes(String(h)))
  }
  assert.deepEqual(calculate(3).steps,row.example(1).steps)
})

test('识字表保留多音字复现，独立认读和写字课分开',async()=>{
  const {readFileSync}=await import('node:fs')
  const lines=readFileSync(new URL('../../docs/classroom-reading-one.tsv',import.meta.url),'utf8').trim().split('\n').slice(1)
  assert.equal(lines.length,284)
  const {glyphs}=JSON.parse(readFileSync(new URL('../src/pages/studio/math/classroom/hanziOne.json',import.meta.url),'utf8'))
  const seen=new Set(), ids=new Set()
  for(const line of lines){
    const [,unit,,c,type,id,sound,word,code,page]=line.split('\t')
    assert.equal(type,seen.has(c)?'多音复现':'生字')
    seen.add(c)
    assert.notEqual(id,'待制作')
    assert.ok(sound && word.includes(c))
    assert.match(code,/^[1-5]+$/)
    const glyph=glyphs[c]
    assert.equal(glyph.strokes.length,code.length,c)
    assert.equal(glyph.medians.length,code.length,c)
    glyph.medians.forEach((line,i)=>{
      const [x,y]=line[0],[u,v]=line.at(-1)
      if(code[i]==='1')assert.ok(u>x,c)
      if(code[i]==='2'||code[i]==='4')assert.ok(v<y,c)
      if(code[i]==='3')assert.ok(u<x && v<y,c)
    })
    assert.ok(+page>0)
    assert.ok(!ids.has(id))
    ids.add(id)
    const l=lessons[id-1]
    assert.equal(l.bookId,'1211001101241')
    assert.equal(l.unitName,unit)
    assert.equal(l.title,'认读 · '+c+(type==='多音复现'?'（'+sound+'）':''))
    assert.ok(l.example(1).steps[1].startsWith(word+'。'))
    assert.ok(l.example(1).steps.some(step=>step.includes(c)))
  }
  assert.equal(seen.size,280)
  assert.equal(ids.size,284)
})

test('语文园地的配对、问答及诗歌按四个单元分开',()=>{
  for(const [i,title] of ['辨字 · 人和天','画中的远近与动静','看课程表找一节课','一粒米从哪里来'].entries()){
    const row=lessons.find(l=>l.title===title)
    assert.equal(row?.unitName,'第'+(i+1)+'单元',title)
    assert.equal(row.bookId,'1211001101241')
  }
})

test('语文园地五至八按单元区分口语、读写和共读',()=>{
  const sections=[
    ['向新同学介绍自己','翻过卡片看正反','萝卜为什么拔出来了'],
    ['路牌上的学校和医院','辨字 · 云和男的书写顺序','花生藏在哪里'],
    ['在图书馆轻声询问','辨字 · 我和心的钩','井水为什么捞不起月亮'],
    ['滚南瓜还是用车运','辨字 · 小和水先写哪里','按日子复述春节童谣'],
  ]
  sections.forEach((titles,i)=>{
    for(const title of titles){
      const matches=lessons.filter(l=>l.bookId==='1211001101241' && l.title===title)
      assert.equal(matches.length,1,title)
      assert.equal(matches[0].unitName,'第'+(i+5)+'单元')
    }
  })
})

test('朝向变化时前后左右随之改变',()=>{
  const row=lessons.find(l=>l.title==='面向东方辨前后左右')
  const {calculate}=row.variation
  assert.deepEqual(calculate(1).steps,row.example(row.initial).steps)
  for(const [n,order] of ['北南西东','东西北南','南北东西','西东南北'].entries()){
    const [,sides,hands]=calculate(n).steps
    assert.ok(sides.includes('前面是'+order[0]+'，后面是'+order[1]))
    assert.ok(hands.includes('左面是'+order[2]+'，右面是'+order[3]))
  }
})

test('一上第57页逐项复习声母、韵母和整体认读音节',()=>{
  const lists={
    声母:'b p m f d t n l g k h j q x zh ch sh r z c s y w',
    韵母:'a o e i u ü ai ei ui ao ou iu ie üe er an en in un ün ang eng ing ong',
    整体认读音节:'zhi chi shi ri zi ci si yi wu yu ye yue yuan yin yun ying',
  }
  for(const [name,values] of Object.entries(lists)){
    const rows=lessons.filter(l=>l.bookId==='1211001101241' && l.title.startsWith(name+'表 · '))
    assert.deepEqual(rows.map(l=>l.title.split(' · ')[1]),values.split(' '))
    for(const row of rows){
      assert.equal(row.unitName,'第4单元')
      const {steps}=row.example(row.initial)
      assert.doesNotMatch(steps.join(''),/[a-z]/i,row.title)
      assert.ok(steps.every(line=>line.length>5),row.title)
    }
  }
})

test('一上阅读十篇及识字八课均能定位到课后活动，保留原来的课号',async()=>{
  const {bookPlans}=await import('../src/pages/studio/math/classroom/bookPlans.ts')
  const plan=bookPlans['1211001101241']
  for(const [name,count] of [['阅读',10],['识字',8]]){
    for(let n=1;n<=count;n++){
      const key=name+n+' · '
      const rows=plan.filter(([,section])=>section.startsWith(key) && /页/.test(section))
      assert.ok(rows.length,key)
      assert.ok(rows.every(row=>row[3].length>0))
    }
  }
  assert.equal(lessons[400].title,'秋天里的变化')
  assert.equal(lessons[1617].title,'从马车到汽车和车厢')
})

test('一上朗读按后一个字的声调辨析一和不',()=>{
  for(const [title,words] of [
    ['一片片和一会儿怎么读',['一片片','一会儿','第二声']],
    ['一群的第一个字怎么读',['一群','第四声']],
    ['不多不行不久的读音',['不多','不行','不久','第四声']],
    ['不用和不去的读音',['不用','不去','第二声']],
  ]){
    const row=lessons.find(l=>l.bookId==='1211001101241'&&l.title===title)
    assert.ok(row,title)
    const script=row.example(row.initial).steps.join('')
    for(const word of words)assert.ok(script.includes(word),word)
  }
})

test('一上拼音十四课的课内活动逐课关联页码',async()=>{
  const {bookPlans}=await import('../src/pages/studio/math/classroom/bookPlans.ts')
  const plan=bookPlans['1211001101241']
  for(const [i,start] of [20,22,24,26,32,34,36,38,40,45,47,49,51,54].entries()){
    const key='拼音'+(i+1)+' · '+start+'–'
    const row=plan.find(([,section])=>section.startsWith(key))
    assert.ok(row,key)
    assert.ok(row[3].length>=2,key)
    assert.equal(row[0],i<4?'第2单元':i<9?'第3单元':'第4单元')
  }
})

test('转身更新座位方位，放入石子改变乌鸦能否喝到水',()=>{
  const seat=lessons.find(l=>l.title==='座位前后左右是谁')
  const crow=lessons.find(l=>l.title==='一颗一颗和渐渐的意思')
  for(const l of [seat,crow])assert.deepEqual(l.variation.calculate(l.variation.control[3]).steps,l.example(l.initial).steps)
  for(const [n,who] of ['小雨','小文','小山','小禾'].entries()){
    assert.ok(seat.variation.calculate(n).steps[1].includes('前面是'+who))
  }
  for(let n=1;n<=6;n++){
    const [,count,result]=crow.variation.calculate(n).steps
    assert.ok(count.startsWith('一二三四五六'[n-1]+'颗'))
    assert.ok(result.includes(n===6?'能喝到':'还够不着'))
  }
})

test('一上拼音书写按课序覆盖单韵母、声母、复合韵母和五个音节词',()=>{
  const targets=[
    'a o e i u ü b p m f d t n l',
    'g k h j q x z c s zh ch sh r y w',
    'ai ei ui 排队 ao ou iu 小牛 ie üe er 写作业 an en in un ün 轮船 ang eng ing ong 明亮',
  ]
  for(const [i,list] of targets.entries()){
    const rows=lessons.filter(l=>l.bookId==='1211001101241' && l.title.startsWith('拼音书写 · ') && l.unitName==='第'+(i+2)+'单元')
    assert.deepEqual(rows.map(l=>l.title.split(' · ')[1]),list.split(' '))
    for(const l of rows){
      const {steps,model}=l.example(l.initial)
      assert.doesNotMatch([...model.labels,...steps].join(''),/[a-zA-Zü]/,l.title)
      assert.equal(typeof model.demo,'function')
    }
  }
})

test('四线格笔画用手写单层字形，标调去除单点但保留双点',async()=>{
  const {penStrokes}=await import('../src/pages/studio/math/classroom/letterStrokes.ts')
  for(const [letters,counts] of [['aoeiuü','211224'],['bpmfdtnl','22322221'],['gkhjqxzcsryw','222222111222']]){
    assert.equal([...letters].map(c=>penStrokes(c).length).join(''),counts)
  }
  for(const [c,low,high] of [['a',0,1],['p',-1,1],['j',-1,2],['l',0,2],['ü',0,2]]){
    const y=penStrokes(c).flatMap(s=>s.points.map(p=>p.at(-1)))
    assert.ok(Math.min(...y)>=low&&Math.max(...y)<=high,c)
    if(low<0)assert.ok(Math.min(...y)<0,c)
    if(high>1)assert.ok(Math.max(...y)>1,c)
  }
  for(const c of 'īíǐì'){
    assert.deepEqual(penStrokes(c).map(s=>s.name),['竖','声调'])
  }
  for(const c of 'ǖǘǚǜ'){
    assert.deepEqual(penStrokes(c).map(s=>s.name),['竖右弯','竖','点','点','声调'])
  }
})

test('一上拼音带调练习按页核对并区别整体认读、两拼和三拼',async()=>{
  const {bookPlans}=await import('../src/pages/studio/math/classroom/bookPlans.ts')
  const {splitSound}=await import('../src/pages/studio/math/classroom/blend.ts')
  const groups=bookPlans['1211001101241'].filter(([,where])=>where.endsWith(' · 带调拼读'))
  assert.deepEqual(groups.map(row=>row[3].length),[18,18,16,9,15,21,6,21,19,11,38,16])
  const sounds=new Set()
  for(const id of groups.flatMap(g=>g[3])){
    const l=lessons[id-1]
    const py=l.title.match(/^带调拼读 · (\S+) /)?.[1]
    assert.ok(py,l.title)
    assert.ok(!sounds.has(py),py)
    sounds.add(py)
    const {tone,parts}=splitSound(py)
    assert.ok(tone>=1&&tone<=4,py)
    assert.ok(parts.length<=3&&parts.every(Boolean),py)
    const script=l.example(l.initial).steps.join('')
    assert.doesNotMatch(script,/[a-zA-Zü]/)
    assert.ok(script.includes('第'+'一二三四'[tone-1]+'声'),l.title)
  }
  for(const [p,expected] of Object.entries({
    zhí:['zhí'],yǔ:['yǔ'],yīn:['yīn'],yuán:['yuán'],zǐ:['zǐ'],yùn:['yùn'],
    lǘ:['l','ǘ'],qū:['q','ǖ'],xué:['x','üé'],qún:['q','ǘn'],lún:['l','ún'],
    guāi:['g','u','āi'],juān:['j','ü','ān'],qióng:['q','i','óng'],tiào:['t','i','ào'],
    wō:['w','ō'],shuā:['sh','u','ā'],chuī:['ch','uī'],jiù:['j','iù'],tīng:['t','īng'],
  }))assert.deepEqual(splitSound(p).parts,expected,p)
})

test('PEP 三上各单元的字母读写按四、四、四、四、五、五分组，双语示范与例词对应',()=>{
  const rows=lessons.filter(l=>l.bookId==='1212001301245'&&l.title.startsWith('字母与发音 · '))
  assert.equal(rows.length,26)
  for(const [i,l] of rows.entries()){
    const letter=String.fromCharCode(i+65)
    assert.equal(l.unitName,'Unit '+(1+[4,8,12,16,21,26].findIndex(end=>i<end)))
    assert.equal(l.title,'字母与发音 · '+letter+letter.toLowerCase())
    const {model}=l.example(l.initial)
    assert.equal(model.labels[0],'Letter·'+letter)
    for(const word of model.labels.slice(1))assert.ok(word.toUpperCase().includes(letter),word)
  }
})

test('拼音十、十一的复韵母跟读四声时保留标调对比',()=>{
  const rows=lessons.filter(l=>l.bookId==='1211001101241'&&l.title.startsWith('复韵母四声 · '))
  assert.deepEqual(rows.map(l=>l.title.split(' · ')[1]),['ai','ei','ui','ao','ou','iu'])
  for(const l of rows){
    const steps=l.example(l.initial).steps
    assert.match(steps[0],/第二声/)
    assert.match(steps[1],/第三声/)
    assert.match(steps[2],/第四声/)
  }
})

test('PEP 三上附录三按单元逐词对应，保留 orange 两义和独立词组',async()=>{
  const words=[
    'name nice ear hand eye mouth arm can share smile listen help say and goodbye toy friend good',
    'mum dad grandma grandpa grandfather grandmother mother father me sister family have big cousin brother baby uncle aunt some small',
    'like dog pet cat fish bird rabbit go zoo fox Miss panda red_panda cute monkey tiger elephant lion animal giraffe tall fast',
    'apple banana farm air orange grape school garden need water flower grass plant new tree sun give us them',
    'colour orange green red blue make purple brown bear yellow duck sea pink draw white black',
    "old five year one two three four ten six seven eight nine o'clock cut eat cake",
  ]
  const {bookPlans}=await import('../src/pages/studio/math/classroom/bookPlans.ts')
  for(const [i,list] of words.entries()){
    const unit='Unit '+(i+1)
    const ids=bookPlans['1212001301245'].filter(([u,page])=>u===unit&&page.startsWith('单元词汇表')).flatMap(row=>row[3])
    const terms=ids.map(id=>{
      const l=lessons[id-1]
      assert.equal(l.unitName,unit)
      const {model,steps}=l.example(l.initial)
      assert.equal(new Set(model.labels).size,3,l.title)
      assert.ok(steps.every(s=>s.length>5),l.title)
      return model.labels[0].replaceAll('·','_')
    })
    assert.deepEqual(terms,list.split(' '))
  }
})

test('PEP 三上按单元编排听辨、项目和阅读，复习与精通版分开',async()=>{
  const {bookPlans}=await import('../src/pages/studio/math/classroom/bookPlans.ts')
  const groups=bookPlans['1212001301245']
  for(let i=1;i<=6;i++){
    const rows=groups.filter(row=>row[0]==='Unit '+i)
    for(const topic of ['项目','阅读','首音听辨','尾音听辨']){
      const ids=rows.filter(row=>row[2].startsWith(topic)).flatMap(row=>row[3])
      if(topic==='尾音听辨')assert.equal(ids.length,i===6?2:0)
      else if(topic==='首音听辨')assert.equal(ids.length,i===5?5:4)
      else assert.ok(ids.length>0,topic)
      for(const id of ids)assert.equal(lessons[id-1].bookId,'1212001301245')
    }
  }
  assert.ok(groups.some(([unit,page])=>unit==='Revision'&&page.includes('74–77')))
  assert.equal(lessons[2070].title.startsWith('复韵母四声'),true)
})

test('精通三上按附录二逐词核对，have 在学习用品和食物中保留两种用法',async()=>{
  const expected=[
    "hello|hi|I|am|I'm|Miss|what|is|what's|your|name|stand up|boy|and|girl|sit down|Mr|dad|Good morning!|Good afternoon!|Good evening!|Goodbye!|Good night!|Bye!",
    "pencil|sharpener|pencil box|schoolbag|eraser|crayon|pen|ruler|look|have|a|new|it|it's|nice|can|use|find|my|sure|you|sorry|don't|Here you are.|Thank you!|You're welcome.",
    "ball|doll|kite|jigsaw|toy|cat|dog|bike|bus|this|mum|gift|for|so|cute|play with|good|friend|she|has|often|share|Happy birthday!",
    "face|hair|eye|ear|nose|mouth|long|short|big|small|tall|let's|OK|his|he|or|her|are",
    "milk|water|tea|juice|cola|apple|banana|orange|grape|lemon|drink|fruit|buy|some|too|tomorrow|like|want|make|say|ice cream|candy|they|bad",
    "cake|bread|rice|noodle|soup|egg|chicken|fish|tomato|potato|food|have|but|hungry|dinner|need|vegetable|tomatoes with eggs|What about ...?",
  ]
  const {bookPlans}=await import('../src/pages/studio/math/classroom/bookPlans.ts')
  const groups=bookPlans['1212001301244']
  const heads=[]
  for(const [i,words] of expected.entries()){
    const ids=groups.filter(([unit,page])=>unit==='Unit '+(i+1)&&page.startsWith('附录二')).flatMap(row=>row[3])
    const terms=ids.map(id=>{
      const l=lessons[id-1]
      assert.equal(l.bookId,'1212001301244')
      const {model,steps}=l.example(l.initial)
      assert.equal(new Set(model.labels).size,3,l.title)
      assert.ok(steps.every(s=>s.length>5),l.title)
      return model.labels[0].replaceAll('·',' ')
    })
    assert.deepEqual(terms,words.split('|'))
    heads.push(...terms)
  }
  assert.equal(new Set(heads).size,133)
  assert.equal(lessons[2248].title,'听辨尾音 · quiz')
})

test('精通三上每课三的大小写配对和补词逐字母覆盖',async()=>{
  const {bookPlans}=await import('../src/pages/studio/math/classroom/bookPlans.ts')
  const rows=bookPlans['1212001301244'].filter(r=>r[1].startsWith('Lesson 3B'))
  assert.deepEqual(rows.map(r=>r[3].length),[4,4,4,4,5,5])
  let index=0
  for(const [unit,,,ids] of rows)for(const id of ids){
    const c=String.fromCharCode(65+index++)
    const l=lessons[id-1]
    assert.equal(l.bookId,'1212001301244')
    assert.ok(l.title.includes(c+c.toLowerCase()),unit)
    const {model}=l.example(l.initial)
    assert.ok(model.labels[1].includes(c.toLowerCase()),l.title)
  }
})

test('精通三上按页定位六组读写、实践、文化和故事，保留两次复习',async()=>{
  const {bookPlans}=await import('../src/pages/studio/math/classroom/bookPlans.ts')
  const rows=bookPlans['1212001301244']
  for(const [i,page] of [8,20,32,48,60,72].entries()){
    const unit=rows.filter(r=>r[0]==='Unit '+(i+1))
    for(const [part,n] of [['Lesson 3A',page],['Fun time A',page+2],['Fun time B',page+3],['Story time',page+4]]){
      const r=unit.find(r=>r[1].startsWith(part+' · '+n))
      assert.ok(r&&r[3].length>0,part+' '+n)
      for(const id of r[3])assert.equal(lessons[id-1].bookId,'1212001301244')
    }
  }
  for(const i of [1,2])assert.ok(rows.filter(r=>r[0]==='Revision '+i).flatMap(r=>r[3]).length>=5)
  assert.ok(rows.some(r=>r[0]==='全册'&&r[3].length===0))
})

test('精通三上每单元两组独立听辨和两组节奏跟读',async()=>{
  const {bookPlans}=await import('../src/pages/studio/math/classroom/bookPlans.ts')
  for(let i=1;i<=6;i++){
    const rows=bookPlans['1212001301244'].filter(r=>r[0]==='Unit '+i)
    for(const title of ['听音选择','节奏跟读']){
      const ids=rows.filter(r=>r[2].startsWith(title)).flatMap(r=>r[3])
      assert.equal(ids.length,2,title+' '+i)
      for(const id of ids)assert.ok(lessons[id-1].title.startsWith(title))
    }
  }
})

test('五四六下新教材按六到十章及两次综合实践分开编排',async()=>{
  const {bookPlans}=await import('../src/pages/studio/math/classroom/bookPlans.ts')
  const id='1321001602241'
  const rows=bookPlans[id]
  const points=['6.1','6.2','7.1','7.2','7.3','进位制','8.1','8.2','9.1','9.2','10.1','10.2','10.3','田径']
  for(const part of points){
    const items=rows.filter(row=>row[1].startsWith(part)).flatMap(row=>row[3])
    assert.ok(items.some(i=>i>=2483),part)
    for(const i of items){
      const l=lessons[i-1]
      assert.equal(l.bookId,id)
      assert.equal(l.stage,'初中')
      assert.equal(l.term,12)
    }
  }
  assert.equal(lessons[2481].title,'节奏跟读 · 晚饭点菜')
  assert.ok(rows.some(r=>r[0]==='全册'&&!r[3].length))
})

test('五四六下数学调节参数后重新计算长度、位权、根数和角度',()=>{
  for(const [id,n,result] of [
    [2487,4,'104毫米'],[2494,-3,'绝对值为3'],[2542,14,'得到14'],
    [2570,60,'214.2米'],[2572,8,'17根'],[2642,120,'120度'],
    [2654,89,'另一个角是1度'],[2664,3,'18.84米'],
  ]){
    const {steps,demo}=lessons[id-1].variation.calculate(n)
    assert.ok(steps[2].includes(result),id+' '+steps[2])
    assert.equal(typeof demo,'function')
  }
})

test('五四六下章末复习分章登记，按教材页码查到各章探究课',async()=>{
  const {bookPlans}=await import('../src/pages/studio/math/classroom/bookPlans.ts')
  const rows=bookPlans['1321001602241']
  for(const [chapter,page,topic] of [
    ['第六章',23,'负整数'],['第七章',64,'倒数'],['第八章',86,'山楂'],
    ['第九章',110,'整除'],['第十章',153,'距离和'],
  ]){
    const ids=rows.filter(r=>r[0]===chapter&&r[1].startsWith('复习题')&&r[1].includes(page+' 页')).flatMap(r=>r[3])
    assert.ok(ids.some(id=>lessons[id-1].title.includes(topic)),chapter)
    assert.ok(ids.every(id=>lessons[id-1].bookId==='1321001602241'))
  }
  assert.equal(lessons[2672].title,'活动区域会不会重叠')
})

test('五四六下复习课的滑块同时更新讲解和计算结果',()=>{
  for(const [id,n,term] of [
    [2678,5,'7个整数'],[2693,11,'17千米'],[2707,6,'1米'],[2708,4,'3米'],
    [2710,7,'10个座位'],[2715,6,'四个'],[2724,4,'34千米'],[2735,30,'15度'],
    [2738,5,'47度55分'],[2739,59,'137度1分'],[2742,67,'恰好互补'],
  ])assert.ok(lessons[id-1].variation.calculate(n).steps.join('').includes(term),id+' '+term)
})

test('五四六上按分节收录乘除法、两种面积推导、统计图和比的应用',async()=>{
  const {bookPlans}=await import('../src/pages/studio/math/classroom/bookPlans.ts')
  const rows=bookPlans['1321001601231']
  for(const part of ['1.1.3','1.1.4','1.2.3','1.3','2.2.2','2.3.1','2.3.2','2.3.3','3.1.2','3.2.2','4.1','4.2','4.3','水是生命之源','5.2','5.3','5.4','营养午餐']){
    const ids=rows.filter(r=>r[1].startsWith(part)).flatMap(r=>r[3])
    assert.ok(ids.some(i=>i>2751),part)
    for(const i of ids){
      const l=lessons[i-1]
      assert.equal(l.term,11)
      assert.equal(l.stage,'初中')
      assert.equal(l.bookId,'1321001601231')
    }
  }
  assert.ok(rows.some(r=>r[0]==='全册'&&!r[3].length))
})

test('五四六上数学活动与复习专题按原章顺序浏览，保留旧链接',async()=>{
  const {bookPlans}=await import('../src/pages/studio/math/classroom/bookPlans.ts')
  const id='1321001601231'
  const rows=bookPlans[id]
  const topics=[
    ['第一章','复习题','相等的积'],['第二章','数学活动','圆规'],
    ['第二章','复习题','等周长'],['第三章','数学活动','纸模'],
    ['第三章','复习题','水位'],['第四章','数学活动','同分'],
    ['第四章','复习题','销量'],['第五章','数学活动','校园'],
    ['第五章','复习题','铁丝'],
  ]
  for(const [unit,part,topic] of topics){
    const ids=rows.filter(r=>r[0]===unit&&r[1].startsWith(part)).flatMap(r=>r[3])
    assert.ok(ids.some(i=>i>=2843&&lessons[i-1].title.includes(topic)),unit+topic)
  }
  assert.equal(lessons[2841].title,'小组实践 · 整理一周午餐记录')
  const units=rows.filter(r=>r[3].length).map(r=>r[0]).filter((v,i,list)=>list[i-1]!==v)
  assert.deepEqual(units,['第一章','第二章','第三章','第四章','综合与实践','第五章','综合与实践'])
})

test('五四六上变式按实际数值重算单位、同分和临界值',()=>{
  for(const [id,n,part] of [
    [2854,4,'第4次反弹到1米'],[2874,15,'90度'],[2883,5,'75'],
    [2894,14,'8个'],[2912,44,'还不能'],[2912,45,'可以'],
    [2925,4,'十五分之32厘米'],[2932,200,'正好一样'],[2936,8,'百分之90'],
    [2936,7,'百分之70'],[2945,71,'236.7'],[2953,20,'50元'],
    [2964,5,'750立方厘米'],[2975,21,'还余2'],[2975,22,'还缺1'],
    [2985,8,'不够'],[2985,9,'够三十六米'],
  ])assert.ok(lessons[id-1].variation.calculate(n).steps.join('').includes(part),id+' '+part)
})

test('六三制一上游戏、单元活动和期末练习按页归入本册，保留先前课号',async()=>{
  const {bookPlans}=await import('../src/pages/studio/math/classroom/bookPlans.ts')
  const rows=bookPlans['1221001101241']
  for(const [unit,page,topic] of [
    ['数学游戏',4,'桃花'],['数学游戏',9,'椅子'],['数学游戏',11,'左上角'],
    ['第一单元',19,'从右'],['第二单元',63,'减法表'],['第三单元',70,'球'],
    ['第四单元',76,'二十'],['第五单元',88,'接着数'],
    ['复习与关联',108,'机器人'],['复习与关联',110,'印章'],
  ]){
    const found=rows.filter(([group,pages])=>{
      const [start,end=start]=pages.split('–').map(Number)
      return group===unit&&start<=page&&end>=page
    }).flatMap(r=>r[3])
    assert.ok(found.some(id=>id>=2988&&lessons[id-1].title.includes(topic)),unit+' '+page+' '+topic)
  }
  assert.equal(lessons[344].title,'按顺序点数')
  assert.equal(lessons[2986].title,'午餐调查 · 用质量占比核对记录')
})

test('六三制一上可调课的边界情形写入讲稿',()=>{
  for(const [id,n,term] of [
    [3002,5,'正好够'],[3002,3,'还差2把'],[3016,2,'从左排第4'],[3033,8,'空着2格'],
    [3084,20,'十位放2颗'],[3087,15,'两边一样远'],[3096,5,'共4人'],[3097,5,'共6人'],
    [3101,8,'17盒'],[3126,5,'15人'],[3133,7,'15'],[3139,3,'4个'],[3148,14,'6页'],
  ])assert.ok(lessons[id-1].variation.calculate(n).steps.join('').includes(term),id+' '+term)
})

test('六三制一下练习归入对应页段，保留旧链接并区分学制',async()=>{
  const {bookPlans}=await import('../src/pages/studio/math/classroom/bookPlans.ts')
  const rows=bookPlans['1221001102241']
  for(const [unit,page,topic] of [
    ['第一单元',4,'七巧板'],['第一单元',7,'剪'],
    ['第二单元',11,'旗'],['第二单元',20,'退位减法表'],
    ['第三单元',28,'百位'],['第四单元',43,'整十'],
    ['第五单元',56,'对齐'],['第六单元',69,'合'],
    ['欢乐购物街',77,'元'],['复习与关联',83,'百'],
  ]){
    const entries=rows.filter(([name,p])=>{
      const [lo,hi=lo]=p.split('–').map(Number)
      return unit===name&&page>=lo&&page<=hi
    }).flatMap(row=>row[3]).filter(id=>id>=3150).map(id=>lessons[id-1])
    assert.ok(entries.some(l=>l.title.includes(topic)),unit+' '+topic)
    for(const l of entries)assert.deepEqual([l.bookId,l.term,l.unitName],['1221001102241',2,unit])
  }
  assert.equal(lessons[524].title,'拼长方形有几种方向')
  assert.equal(lessons[3148].title,'自评小红花 · 我会说清楚解题过程吗')
})

test('六三制一下的可调练习涵盖进退位、恰好够用和多解情形',()=>{
  for(const [id,n,part] of [
    [3151,0,'长方形'],[3173,2,'一共插了1面'],[3177,13,'等号'],[3192,10,'4人'],
    [3209,75,'两边一样远'],[3212,9,'10种'],[3213,40,'全部装完'],[3216,0,'一个两位数'],
    [3220,2,'30瓶'],[3237,1,'超出六人'],[3237,3,'空出4'],[3239,35,'个位写0'],
    [3248,32,'20个座位'],[3248,33,'19个座位'],[3250,3,'十位仍是五'],[3250,4,'十位退成四'],
    [3260,19,'41'],[3268,8,'20次'],[3274,8,'64本'],[3280,1,'刚好够'],[3280,3,'差2元'],
    [3292,10,'找回0元'],[3294,4,'6元'],[3300,10,'60'],[3302,10,'76'],
    [3313,21,'不能减'],[3313,22,'40元'],[3314,4,'剩6个'],[3317,20,'76只'],
    [3326,5,'没有这个数'],[3329,35,'中间'],[3330,8,'相等'],[3338,5,'等式成立'],
    [3340,40,'相等'],[3345,9,'24元'],[3348,5,'11个'],
  ])assert.ok(lessons[id-1].variation.calculate(n).steps.join('').includes(part),id+' '+part)
})

test('六三制一下和六上的每个变式用对应的口述内容，避免改数后仍播放默认算式',async()=>{
  const {narration,scriptKey}=await import('../src/pages/studio/math/classroom/narration.ts')
  for(const l of lessons.filter(l=>['1221001102241','1221001601261'].includes(l.bookId)&&l.variation)){
    const {model,steps}=l.example(l.initial)
    const standard=scriptKey(narration(l,steps,model.labels))
    const {control:[,min,max,initial],calculate}=l.variation
    for(let n=min;n<=max;n++){
      const updated=calculate(n).steps
      assert.doesNotMatch(updated.join(''),/NaN|undefined|Infinity|null/,l.title)
      assert.equal(scriptKey(narration(l,updated,model.labels))===standard,n===initial,l.title+' '+n)
    }
  }
})

test('六三制新版六上活动归到原书号和章节，保留一年级与五四制旧链接',async()=>{
  const {bookPlans}=await import('../src/pages/studio/math/classroom/bookPlans.ts')
  const rows=bookPlans['1221001601261']
  for(const [unit,key] of [
    ['确定位置','数对'],['确定位置','方向'],['分数乘法','约分'],['分数除法','倒数'],
    ['生活中的负数','零'],['圆','半径'],['体育中的数学','起跑'],
    ['百分数','百分率'],['水是生命之源','用水'],['复习与关联','鸽巢'],
  ]){
    const ids=rows.filter(r=>r[0]===unit).flatMap(r=>r[3]).filter(id=>id>=3350)
    assert.ok(ids.some(i=>lessons[i-1].title.includes(key)),unit+key)
    for(const i of ids)assert.deepEqual([lessons[i-1].bookId,lessons[i-1].term,lessons[i-1].unitName],['1221001601261',11,unit])
  }
  assert.equal(lessons[3348].bookId,'1221001102241')
  assert.equal(lessons[2986].bookId,'1321001601231')
  assert.equal(lessons[681].title,'选学活动中一定有一盒放了两个吗')
})

test('六三制六上验证方向与分率、取整、同分并列、合并人数及鸽巢边界',()=>{
  for(const [id,n,part] of [
    [3350,6,'第6列'],[3357,7,'向上走1格'],[3402,7,'还差1格'],[3442,5,'8.64平方厘米'],
    [3452,2,'7.67米'],[3452,6,'38.33米'],[3459,20,'百分之100'],
    [3460,7,'百分之87.5'],[3470,19,'付得更少'],[3470,20,'两种算法一样'],
    [3472,5,'840元'],[3478,4,'百分之120'],[3480,20,'96元'],[3481,20,'96元'],
    [3484,109,'共有7人'],[3484,110,'共有5人'],[3485,6,'实际有7人'],[3485,7,'核对人数'],
    [3491,1,'10升'],[3498,1,'还差七十升'],[3498,2,'刚好达标'],[3498,3,'超出了计划'],
    [3511,3,'百分之52.5'],[3513,2,'3.0144'],[3514,8,'2、2、3'],
    [3518,8,'有3枚'],[3518,9,'不用再加一'],[3520,0,'等于4'],[3520,7,'等于12'],
  ])assert.ok(lessons[id-1].variation.calculate(n).steps.join('').includes(part),id+' '+part)
})

test('高中人教 B 版必修一按本版分节补充，已有 A、B 版链接不变',async()=>{
  const {bookPlans}=await import('../src/pages/studio/math/classroom/bookPlans.ts')
  const plan=bookPlans['1421001121201']
  for(const [unit,topic] of [['第一章','区间'],['第一章','必要条件'],['第二章','方程组'],['第二章','均值'],['第三章','单调'],['第三章','苹果']]){
    const ids=plan.filter(r=>r[0]===unit).flatMap(r=>r[3]).filter(id=>id>3520)
    assert.ok(ids.some(id=>lessons[id-1].title.includes(topic)),topic)
    for(const id of ids)assert.deepEqual([lessons[id-1].bookId,lessons[id-1].term,lessons[id-1].unitName],['1421001121201',19,unit])
  }
  assert.equal(lessons[379].title,'集合的列举与描述')
  assert.equal(lessons[768].title,'负数的三次方')
  assert.equal(lessons[3519].bookId,'1221001601261')
})

test('B 版必修一变式处理严格端点、退化方程、单调区间、费用档位和取等条件',()=>{
  for(const [id,n,part] of [
    [3521,170,'170厘米'],[3527,3,'已经离开'],[3528,-3,'不属于整数集'],
    [3536,0,'5个元素'],[3536,5,'两集合相等'],[3537,1,'一个也不选'],
    [3548,1,'交集为空'],[3549,1,'可以把两段合成'],[3549,2,'空缺'],
    [3553,1,'0个反例'],[3554,9,'取3'],[3554,15,'不存在'],
    [3559,0,'充分且必要'],[3560,1,'必要但不充分'],
    [3570,-1,'3个不同'],[3571,0,'解集为空'],[3572,0,'所有实数'],[3573,1,'无解'],
    [3574,-1,'无实根'],[3575,0,'唯一的解是一'],[3584,-3,'0和-4'],
    [3585,3,'两对坐标'],[3585,4,'没有实数解'],[3592,0,'严格不等号消失'],
    [3603,2,'从-1到3'],[3613,1,'重合'],[3614,2,'分母为零'],
    [3619,5,'取到等号'],[3623,10,'约40'],[3625,5,'50平方米'],
    [3634,-1,'可以开平方'],[3635,-1,'分母为零'],[3639,18,'900元'],[3640,19,'970'],
    [3642,-5,'得到-2'],[3643,-5,'得到0.75'],[3652,0,'常数函数'],
    [3653,2,'最小值-1'],[3654,2,'最大值1'],[3664,4,'都是6'],
    [3677,1,'正，保留左半段'],[3678,3,'0.125'],[3680,8,'第一次就能'],
    [3681,2,'根在端点上'],[3681,-3,'恰有一个零点'],
    [3683,22,'759元'],[3683,26,'952.2元'],[3683,30,'1145.4元'],[3683,31,'1203.7元'],
    [3686,3,'33800元'],[3686,16,'总收入为0元'],[3689,10,'约为30'],
    [3703,21,'第21天'],[3703,35,'第30天'],[3704,2,'第25天'],
  ])assert.ok(lessons[id-1].variation.calculate(n).steps.join('').includes(part),id+' '+part)
})

test('B 版第 133 页建模数据分别回代到存量、单价、成本和逐日收益',async()=>{
  const {appleDay}=await import('../src/pages/studio/math/classroom/appleLabB.ts')
  assert.deepEqual([1,2,3].map(t=>appleDay(t).stock),[9.462,9.328,9.198])
  assert.deepEqual([1,2].map(t=>appleDay(t).cost),[.11,.12])
  const day=Array.from({length:35},(_,i)=>appleDay(i+1))
  assert.deepEqual(day[29],{stock:7.2,price:1.4,cost:.4,net:1})
  assert.deepEqual(day.slice(28,31).map(d=>d.net),[.999,1,.999])
  assert.equal(day.filter(d=>d.net>=1).length,1)
  for(const d of day){
    assert.ok(Math.abs(d.price-(5-d.stock/2))<1e-10)
    assert.ok(Math.abs(d.net-(d.price-d.cost))<1e-10)
  }
  for(const [stock,price] of [[84,.8],[76,1.2]]){
    assert.ok(lessons[3692].variation.calculate(stock).steps[2].includes(price+'元'))
  }
})

test('B 版必修一每个可调值使用自己的讲稿，参数恢复默认才会命中原录音',async()=>{
  const {narration,scriptKey}=await import('../src/pages/studio/math/classroom/narration.ts')
  for(const l of lessons.filter(l=>l.bookId==='1421001121201'&&l.variation)){
    const {control:[,min,max,initial],calculate}=l.variation
    const {model,steps}=l.example(l.initial)
    const baseline=scriptKey(narration(l,steps,model.labels))
    for(let n=min;n<=max;n++){
      const texts=calculate(n).steps
      assert.doesNotMatch(texts.join(''),/NaN|undefined|Infinity|null|\.\d{10}/,l.title)
      assert.equal(scriptKey(narration(l,texts,model.labels))===baseline,n===initial,l.id+' '+n)
    }
  }
})

test('B 版章末练习按题号回到本册，旧课号及 A 版不受影响',async()=>{
  const {bookPlans}=await import('../src/pages/studio/math/classroom/bookPlans.ts')
  assert.equal(lessons[3704].title,'模型能外推到任意日期吗')
  for(const [chapter,page,topic] of [
    ['第一章','41','城市'],['第一章','42','格点'],['第二章','84','斜率'],
    ['第二章','85','花园'],['第二章','86','蓄水池'],['第三章','136','消费'],
    ['第三章','139','整数'],['第三章','140','重根'],['第三章','141','两根'],
  ]){
    const rows=bookPlans['1421001121201'].filter(([unit,loc])=>unit===chapter&&loc.startsWith(page+' · '))
    const item=rows.flatMap(r=>r[3]).map(id=>lessons[id-1]).find(l=>l.title.includes(topic))
    assert.ok(item,page+' '+topic)
    assert.deepEqual([item.bookId,item.term,item.unitName],['1421001121201',19,chapter])
  }
})

test('B 版章末练习的参数覆盖边界、舍根、退化、最优与反例',()=>{
  for(const [title,n,expected] of [
    ['筛出素数',100,'25个'],['距离和与自然数',1,'1和2'],['距离和与自然数',7,'只剩5'],
    ['半直线覆盖',-2,'包含'],['半直线覆盖',-1,'漏掉'],['有序数对计数',5,'10对'],
    ['格点和集',2,'45个'],['斜率为零',0,'一个交点'],['斜率为零',1,'相切'],
    ['花园入口',23,'299平方米'],['花园入口',26,'超出'],['无盖蓄水池',40,'297600元'],
    ['两段相对速度',2,'2.667'],['消费反推',35,'31.25'],['投资增量',5,'25个单位'],
    ['两根分居',7,'满足严格条件'],['两根分居',6,'不符合'],['两根分居',8,'不符合'],['两根分居',-3,'满足严格条件'],
  ]){
    const l=lessons.find(l=>l.bookId==='1421001121201'&&l.title.includes(title))
    assert.ok(l?.variation,title)
    assert.ok(l.variation.calculate(n).steps.join('').includes(expected),title+' '+n+' '+expected)
  }
})

test('B 版复习的反例、参数符号与端点均有明确结论',()=>{
  const get=(title,n)=>{
    const l=lessons.find(l=>l.bookId==='1421001121201'&&l.title.startsWith(title))
    assert.ok(l?.variation,title)
    return l.variation.calculate(n).steps.join('')
  }
  for(const [title,n,expected] of [
    ['嵌套集合计数',0,'1种'],['嵌套集合计数',2,'4种'],
    ['平行四边形的对角线',0,'一样长'],['平行四边形的对角线',1,'不等长'],
    ['含根号的子集',0,'零却符合'],['点集分离',0,'能够分开'],['点集分离',2,'无法分开'],
    ['开区间可能为空',-2,'空集'],['开区间可能为空',4,'空集'],['开区间可能为空',5,'非空'],
    ['给定递减区间',-3,'当前满足'],['给定递减区间',-2,'提前转为递增'],
    ['偶数次幂方程',-2,'无实根'],['偶数次幂方程',0,'一个根零'],['偶数次幂方程',1,'两个实根'],
  ])assert.ok(get(title,n).includes(expected),title+' '+n)
  for(let m=-6;m<=10;m++){
    const v=m/2,disc=(v+13)**2-28*(v*v-v-2)
    const [l,r]=[-1,1].map(sign=>(v+13+sign*Math.sqrt(disc))/14)
    assert.equal(get('两根分居',m).includes('满足严格条件'),l>0&&l<1&&r>1&&r<2,'参数 '+v)
  }
})

test('B 版社团增长、二次根集与绝对值复合条件分别核对临界值',()=>{
  for(const [id,n,part] of [
    [3854,30,'169份'],[3855,10,'310人'],[3855,9,'279人'],
    [3856,1,'右边为1'],[3856,2,'右边为0'],[3856,3,'右边为-1'],
    [3858,-2,'重合于1'],[3858,0,'没有实数根'],[3858,3,'两个实根'],
    [3859,-13,'距离为5'],[3859,7,'距离为5'],[3860,4,'距离和为5'],
    [3861,1,'距离和为1'],[3861,3,'距离和为3'],[3872,3,'距离是5'],
    [3872,23,'距离是5'],[3873,-6,'分界点为3'],[3874,-4,'取左边'],[3874,0,'为空'],[3874,2,'取右边'],
  ])assert.ok(lessons[id-1].variation.calculate(n).steps.join('').includes(part),id+' '+n)
})

test('数学口述保留负数符号，算式中的减号仍读作减',async()=>{
  const {narration}=await import('../src/pages/studio/math/classroom/narration.ts')
  const l=lessons[3873]
  const {model,steps}=l.example(l.initial)
  assert.match(narration(l,steps,model.labels)[0],/取负2/)
  assert.equal(narration(l,['从-2到-1.5，3−2=1'])[0],'从负2到负1.5，3减2等于1。')
})

test('A 版新课按原书节号定位，不挪动旧课和 B 版复习题',async()=>{
  const {bookPlans}=await import('../src/pages/studio/math/classroom/bookPlans.ts')
  const rows=bookPlans['1421001121191']
  for(const [chapter,sec,topic] of [
    ['第一章','1.1','不重复数字'],['第一章','1.2','共同倍数'],['第一章','1.3','进货'],
    ['第一章','1.4','相似比'],['第一章','1.5','连续整数'],
    ['第二章','2.1','货车'],['第二章','2.2','定积'],['第二章','2.3','判别式'],
  ]){
    const ids=rows.filter(r=>r[0]===chapter&&r[1].startsWith(sec)).flatMap(r=>r[3]).filter(x=>x>=3875)
    assert.ok(ids.some(x=>lessons[x-1].title.includes(topic)),sec+' '+topic)
    for(const x of ids)assert.deepEqual([lessons[x-1].bookId,lessons[x-1].unitName,lessons[x-1].term],['1421001121191',chapter,19])
  }
  assert.equal(lessons[3873].title,'参数乘未知数大于一 · 三种符号三种结论')
  assert.equal(lessons[374].bookId,'1421001121191')
})

test('A 版集合的端点、分类和参数都随操作更新',()=>{
  for(const [title,n,part] of [
    ['直线两侧',0,'一条'],['直线两侧',2,'两条'],
    ['不重复数字',1,'3个'],['不重复数字',2,'6个'],['不重复数字',3,'6个'],
    ['开区间被包含',1,'不能包含'],['开区间被包含',2,'恰好'],
    ['两批进货',2,'8种'],['运动会去重',3,'17人'],
    ['两组方程的公共根',1,'公共根是1'],['两组方程的公共根',3,'没有公共根'],
  ]){
    const l=lessons.find(l=>l.bookId==='1421001121191'&&l.title.startsWith(title))
    assert.ok(l?.variation,title)
    assert.ok(l.variation.calculate(n).steps.join('').includes(part),title+' '+n)
  }
})

test('A 版新变式的口述与默认讲稿逐项比对',async()=>{
  const {narration,scriptKey}=await import('../src/pages/studio/math/classroom/narration.ts')
  for(const l of lessons.filter(l=>l.bookId==='1421001121191'&&Number(l.id)>=3875&&l.variation)){
    const {control:[,lo,hi,d],calculate}=l.variation
    const {model,steps}=l.example(l.initial)
    const key=scriptKey(narration(l,steps,model.labels))
    for(let n=lo;n<=hi;n++){
      const msg=narration(l,calculate(n).steps,model.labels)
      assert.doesNotMatch(msg.join(''),/NaN|Infinity|null|undefined|\.\d{8}/,l.title)
      assert.equal(scriptKey(msg)===key,d===n,l.title+' '+n)
    }
  }
})

test('A 版不等式保留实际取值限制与临界等号',()=>{
  const lines=(id,n)=>lessons[id-1].variation.calculate(n).steps.join('')
  for(const [id,n,part] of [
    [3980,-1,'乘积是0'],[3980,4,'乘积是120'],
    [3993,25,'不超过四米'],[3993,26,'总高超过四米'],
    [4004,28,'1530吨'],[4004,30,'1150吨'],[4005,30,'31万元'],
    [4017,4,'297600元'],[4018,18,'没有超出墙长'],[4018,19,'已经超出墙长'],
    [4029,0,'两个不同的实根'],[4029,1,'二重根'],[4029,2,'没有实根'],
    [4039,50,'60000元'],[4039,55,'60500元'],[4041,10,'24平方米'],
    [4048,12,'2.04秒'],[4049,21,'已在圆内'],[4053,9,'这次为0'],
  ])assert.ok(lines(id,n).includes(part),id+' '+n+' '+lines(id,n))
})

test('A 版补页逐章登记，原有窗地比与旧册课号不动',async()=>{
  const {bookPlans}=await import('../src/pages/studio/math/classroom/bookPlans.ts')
  assert.match(lessons[4053].title,/窗地比/)
  const plan=bookPlans['1421001121191']
  for(const [chapter,titlePart] of [
    ['第二章','五米绿地'],['第二章','折叠'],['第二章','八边形'],['第二章','购买'],
    ['第一章','亚洲'],['第一章','梯形'],['第一章','平行线'],
    ['第三章','对应关系'],['第三章','单调性'],['第三章','幂函数'],['第三章','分段'],
  ]){
    const row=plan.find(([u,,,ids])=>u===chapter&&ids.some(id=>id>4054&&lessons[id-1].title.includes(titlePart)))
    assert.ok(row,titlePart)
    for(const id of row[3])assert.equal(lessons[id-1].bookId,'1421001121191')
  }
})

test('A 版折叠与造价按原书约束重算，不能忽略退化点',()=>{
  for(const [prefix,n,part] of [
    ['五米绿地',12,'不满足'],['五米绿地',14,'满足两项'],['五米绿地',17,'不满足'],
    ['矩形沿对角线折叠',8,'3'],['矩形沿对角线折叠',9,'4'],
    ['八边形总造价',10,'118000'],['八边形总造价',20,'138000'],
    ['恒负条件',0,'常数'],['恒负条件',-3,'零'],['恒负条件',-2,'严格为负'],
    ['同额购买',4,'相同'],['同额购买',8,'更低']
  ]){
    const l=lessons.slice(4054).find(l=>l.title.startsWith(prefix))
    assert.ok(l?.variation,prefix)
    const text=l.variation.calculate(n).steps.join('')
    assert.ok(text.includes(part),l.title+' '+n+' '+text)
  }
})

test('A 版函数实例的分界点、量纲和最优解',()=>{
  assert.match(lessons[4224].title,/弹簧/)
  for(const [prefix,n,value] of [
    ['恩格尔系数查表',2008,'38.17'],['恩格尔系数查表',2015,'28.57'],
    ['公交阶梯票价',5,'支付2元'],['公交阶梯票价',6,'支付3元'],['公交阶梯票价',20,'支付5元'],
    ['教材扣除模型',1176,'23920元'],['教材扣除模型',877,'0元'],
    ['分段合成',1176,'717.6元'],['分段合成',1536,'2752元'],
    ['蓄水池预算',10,'61200元'],['蓄水池预算',5,'78300元'],
    ['仪器月利润',300,'25000元'],['仪器月利润',400,'20000元'],['仪器月利润',450,'15000元'],
    ['三角形截面',10,'一半'],['三角形截面',22,'全部'],
    ['商场日利润',40,'300元'],['商场日利润',50,'0元']
  ]){
    const l=lessons.slice(4225).find(l=>l.title.startsWith(prefix))
    assert.ok(l?.variation,prefix)
    const [name,lo,hi]=l.variation.control
    assert.ok(lo<=n&&n<=hi,name+' '+n)
    assert.equal(l.bookId,'1421001121191')
    assert.equal(l.unitName,'第三章')
    const lines=l.variation.calculate(n).steps.join('')
    assert.ok(lines.includes(value),prefix+' '+n+' '+lines)
  }
})

test('A 版函数和指数补页保留分册旧链接，使用本章算例验算',async()=>{
  const {bookPlans}=await import('../src/pages/studio/math/classroom/bookPlans.ts')
  const plan=bookPlans['1421001121191']
  for(const [id,word] of [[827,'奇次方根'],[836,'夹逼'],[4225,'弹簧'],[4355,'圆柱']])assert.ok(lessons[id-1].title.includes(word))
  for(const [title,n,expected] of [
    ['区间单调的参数',40,'整段递增'],['区间单调的参数',41,'先减后增'],['区间单调的参数',160,'整段递减'],
    ['预算区间',63,'超出预算'],['预算区间',64,'符合预算'],['预算区间',313,'符合预算'],['预算区间',314,'超出预算'],
    ['收益增长两成',59,'未达标'],['收益增长两成',60,'分，达标'],
    ['四次方根的个数',-1,'没有实数根'],['四次方根的个数',0,'一个'],['四次方根的个数',16,'两个'],
    ['反复换水',5,'0.1317'],['每轮翻倍',6,'64']
  ]){
    const l=lessons.slice(4225).find(l=>l.title.startsWith(title))
    assert.ok(l?.variation,title)
    assert.ok(plan.some(([ch,,,ids])=>ch===(Number(l.id)>4360?'第四章':'第三章')&&ids.includes(Number(l.id))))
    assert.ok(l.variation.calculate(n).steps.join('').includes(expected),title+' '+n)
  }
})

test('A 版指数与对数应用由实际参数推算，保留旧课号与分册',async()=>{
  const {bookPlans}=await import('../src/pages/studio/math/classroom/bookPlans.ts')
  const plan=bookPlans['1421001121191']
  assert.ok(lessons[4399].title.includes('半衰期'))
  for(const [title,n,expected] of [
    ['每日增长百分之六',0,'1倍'],['每日增长百分之六',30,'6.1641倍'],
    ['人口翻番',80,'160万人'],['复利计息',5,'1117.68元'],
    ['千分之一',9,'高于'],['千分之一',10,'低于'],
    ['滑动底数',99,'递减'],['滑动底数',100,'常函数'],['滑动底数',101,'递增'],
    ['反求倍增次数',-2,'0.25'],['反求倍增次数',0,'1'],['反求倍增次数',4,'16']
  ]){
    const l=lessons.slice(4400).find(l=>l.title.startsWith(title))
    assert.ok(l?.variation,title)
    assert.ok(plan.some(([ch,,,ids])=>ch==='第四章'&&ids.includes(Number(l.id))))
    const [,lo,hi]=l.variation.control
    assert.ok(lo<=n&&n<=hi)
    assert.ok(l.variation.calculate(n).steps.join('').includes(expected),title+' '+n)
  }
})

test('A 版对数的开区间、排除值与整年边界',()=>{
  for(const [prefix,n,expected] of [
    ['底数真数同时',5,'底数不为正'],['底数真数同时',6,'满足全部条件'],['底数真数同时',10,'底数等于一'],
    ['底数真数同时',19,'满足全部条件'],['底数真数同时',20,'真数不为正'],
    ['游客量达到',2,'第7年末'],['增长百分之六点五',65,'第12年末'],
    ['达到十倍百倍千倍',1,'116天'],['达到十倍百倍千倍',3,'346天'],
    ['折半后反查',100,'0年'],['折半后反查',25,'11460年'],
    ['物价变成',2,'第15年末'],['物价变成',10,'第48年末'],
    ['对数作分母',0,'真数不为正'],['对数作分母',10,'分母为零'],['对数作分母',11,'允许代入']
  ]){
    const l=lessons.slice(4400).find(l=>l.title.startsWith(prefix))
    assert.ok(l?.variation,prefix)
    const [,lo,hi]=l.variation.control
    assert.ok(n>=lo&&n<=hi)
    const lines=l.variation.calculate(n).steps.join('')
    assert.ok(lines.includes(expected),prefix+' '+n+' '+lines)
  }
})

test('A 版零点定位与区间收缩按原始函数值判断位置',()=>{
  for(const [prefix,n,expected] of [
    ['两次相交',10,'两者相等'],['两次相交',15,'直线在上'],['两次相交',20,'两者相等'],['两次相交',30,'指数曲线在上'],
    ['三条不等式',50,'不满足'],['三条不等式',49,'全部成立'],['三条不等式',0,'不合法'],
    ['对数加直线逐次',1,'2.5'],['对数加直线逐次',7,'2.5390625'],
    ['指数加三倍',4,'1.4375'],['指数加三倍',4,'0.0625']
  ]){
    const l=lessons.slice(4400).find(l=>l.title.startsWith(prefix))
    assert.ok(l?.variation,prefix)
    const [,lo,hi]=l.variation.control
    assert.ok(n>=lo&&n<=hi)
    assert.ok(l.variation.calculate(n).steps.join('').includes(expected),prefix+' '+n+' '+expected)
  }
})

test('A 版模型区分当日、累计和两种奖金上限',()=>{
  for(const [prefix,n,expected] of [
    ['逐年检验拟合',1951,'117万人'],['逐年检验拟合',1958,'-241万人'],
    ['三组每日回报',7,'增量最大的是丙'],['只比较当天',9,'当天最大的是丙'],
    ['累计回报',7,'最高的是甲和乙'],['累计回报',9,'最高的是乙'],['累计回报',11,'最高的是丙'],
    ['四分之一的直线',20,'允许取等'],['指数奖金的界线',805,'没有超过'],['指数奖金的界线',806,'当前超过']
  ]){
    const l=lessons.slice(4400).find(l=>l.title.startsWith(prefix))
    assert.ok(l?.variation,prefix)
    const lines=l.variation.calculate(n).steps.join('')
    assert.ok(lines.includes(expected),prefix+' '+n+' '+lines)
  }
})

test('A 版建模续页按原始数据检验预测和误差',async()=>{
  const {bookPlans}=await import('../src/pages/studio/math/classroom/bookPlans.ts')
  for(const [prefix,n,value] of [
    ['逐月核对',4,'73.44'],
    ['逐月核对',6,'80.97'],
    ['人均需求不变',2018,'9194.21'],
    ['两端异号查表',1,'不能保证'],
    ['两端异号查表',2,'至少一个'],
    ['两端异号查表',4,'至少一个'],
    ['单位换算后',14,'32768'],
    ['单位换算后',15,'65536'],
    ['茶水降温反查',60,'6.70']
  ]){
    const l=lessons.slice(4560).find(l=>l.title.startsWith(prefix))
    assert.ok(l?.variation,prefix)
    const [,lo,hi]=l.variation.control
    assert.ok(n>=lo&&n<=hi)
    const text=l.variation.calculate(n).steps.join('')
    assert.ok(text.includes(value),prefix+' '+n+' '+text)
    assert.ok(bookPlans['1421001121191'].some(([chapter,,,ids])=>chapter===l.unitName&&ids.includes(Number(l.id))))
  }
})

test('A 版章末讨论重根、边界和外推',async()=>{
  const {bookPlans}=await import('../src/pages/studio/math/classroom/bookPlans.ts')
  for(const [prefix,n,value] of [
    ['四年记录外推',2018,'38.88'],
    ['参数变化时',-5,'没有实根'],
    ['参数变化时',-4,'重根'],
    ['参数变化时',-3,'恰好一个'],
    ['参数变化时',5,'恰好一个'],
    ['参数变化时',6,'两个'],
    ['每小时和全程',80,'30.00'],
    ['每小时和全程',120,'40.00'],
    ['水平线数交点',-40,'两个'],
    ['水平线数交点',-31,'三个'],
    ['水平线数交点',-30,'三个'],
    ['水平线数交点',-29,'一个']
  ]){
    const l=lessons.slice(4560).find(l=>l.title.startsWith(prefix))
    assert.ok(l?.variation,prefix)
    const [,lo,hi]=l.variation.control
    assert.ok(n>=lo&&n<=hi)
    const text=l.variation.calculate(n).steps.join('')
    assert.ok(text.includes(value),prefix+' '+n+' '+text)
    assert.ok(bookPlans['1421001121191'].some(([chapter,,,ids])=>chapter===l.unitName&&ids.includes(Number(l.id))))
  }
})

test('A 版角的方向与单位、时钟和齿轮的边界',async()=>{
  const {bookPlans}=await import('../src/pages/studio/math/classroom/bookPlans.ts')
  for(const [prefix,n,value] of [
    ['负角度分',12,'129度48分'],
    ['跨周找象限',1,'第一象限'],
    ['跨周找象限',4,'第三象限'],
    ['度分转弧度',30,'1.178'],
    ['等弧长求角',144,'1.2弧度'],
    ['时针分针追及',11,'720分钟'],
    ['时针分针追及',22,'1440分钟'],
    ['齿轮转数',1,'864度'],
    ['齿轮转速',180,'432转']
  ]){
    const l=lessons.slice(4560).find(l=>l.title.startsWith(prefix))
    assert.ok(l?.variation,prefix)
    const [,lo,hi]=l.variation.control
    assert.ok(n>=lo&&n<=hi)
    const text=l.variation.calculate(n).steps.join('')
    assert.ok(text.includes(value),prefix+' '+n+' '+text)
    assert.ok(bookPlans['1421001121191'].some(([chapter,,,ids])=>chapter===l.unitName&&ids.includes(Number(l.id))))
  }
})

test('A 版单位圆的分母、符号和圆周坐标',()=>{
  for(const [prefix,n,part] of [
    ['轴端点表',1,'没有定义'],['轴端点表',2,'负一'],
    ['半径为二的匀速圆周运动',2,'-0.832'],
    ['终边过定点',5,'13'],['判定符号',4,'等于零'],
    ['跨圈精确值',3,'三分之根号三'],
    ['内角和半角',90,'没有定义'],['内角和半角',120,'负数']
  ]){
    const l=lessons.slice(4686).find(l=>l.title.startsWith(prefix))
    assert.ok(l?.variation,prefix)
    assert.ok(l.variation.calculate(n).steps.join('').includes(part),prefix+' '+n)
  }
})

test('A 版同角关系保留两支解并排除无意义的商',()=>{
  for(const [prefix,n,part] of [
    ['正弦给定',3,'0.75'],['正弦给定',4,'-0.75'],
    ['余弦已知',4,'-0.6'],['正弦近似',35,'0.94'],
    ['同角约分',45,'分母为零'],['同角约分',60,'等于一']
  ]){
    const l=lessons.slice(4705).find(l=>l.title.startsWith(prefix))
    assert.ok(l?.variation,prefix)
    assert.ok(l.variation.calculate(n).steps.join('').includes(part),prefix+' '+n)
  }
})

test('A 版第五章同角式的定义域与坐标符号',()=>{
  for(const [prefix,n,expected] of [
    ['余弦乘正切',90,'没有定义'],
    ['余弦乘正切',150,'0.5'],
    ['正切平方加一',90,'没有定义'],
    ['终边过三倍',-2,'-0.8'],
    ['终边过三倍',0,'原点'],
    ['终边过三倍',3,'0.8'],
    ['有向加法',1,'-10'],
    ['有向加法',3,'-1.5'],
    ['有向加法',4,'-2.25']
  ]){
    const l=lessons.slice(4713).find(l=>l.title.startsWith(prefix))
    assert.ok(l?.variation,prefix)
    const [,lo,hi]=l.variation.control
    assert.ok(n>=lo&&n<=hi)
    const text=l.variation.calculate(n).steps.join('')
    assert.ok(text.includes(expected),prefix+' '+n+' '+text)
  }
})

test('A 版第五章三角复合的边界和精度',()=>{
  for(const [prefix,n,expected] of [
    ['四项合成',1,'-2'],
    ['四项合成',2,'2'],
    ['乘除符号',3,'负数'],
    ['乘除符号',4,'正数'],
    ['正切斜率',2,'-0.8'],
    ['正切斜率',4,'0.8'],
    ['角分计算器',1,'0.9659'],
    ['角分计算器',2,'等于一'],
    ['乘积判象限',2,'第三、第四'],
    ['乘积判象限',3,'第一、第四']
  ]){
    const l=lessons.slice(4713).find(l=>l.title.startsWith(prefix))
    assert.ok(l?.variation,prefix)
    const [,lo,hi]=l.variation.control
    assert.ok(n>=lo&&n<=hi)
    const text=l.variation.calculate(n).steps.join('')
    assert.ok(text.includes(expected),prefix+' '+n+' '+text)
  }
})

test('A 版第五章四次式和分母排除',()=>{
  for(const [prefix,n,expected] of [
    ['分解前后',45,'分母为零'],
    ['分解前后',90,'正切没有定义'],
    ['和差同除',1,'没有定义'],
    ['和差同除',2,'等于3'],
    ['根号内配方',150,'1.155'],
    ['两种幂差',60,'0.5'],
    ['两种幂差',90,'等于1']
  ]){
    const l=lessons.slice(4713).find(l=>l.title.startsWith(prefix))
    assert.ok(l?.variation,prefix)
    const [,lo,hi]=l.variation.control
    assert.ok(n>=lo&&n<=hi)
    const text=l.variation.calculate(n).steps.join('')
    assert.ok(text.includes(expected),prefix+' '+n+' '+text)
  }
})

test('A 版第五章球面与对称变换',()=>{
  for(const [prefix,n,expected] of [
    ['球面三角形',90,'270度'],
    ['球面三角形',60,'240度'],
    ['半弦',60,'0.5'],
    ['绕纵轴',30,'150度'],
    ['绕横轴',90,'没有定义'],
    ['换成锐角',1,'-0.707'],
    ['换成锐角',4,'-1.732']
  ]){
    const l=lessons.slice(4713).find(l=>l.title.startsWith(prefix))
    assert.ok(l?.variation,prefix)
    const [,lo,hi]=l.variation.control
    assert.ok(n>=lo&&n<=hi)
    const text=l.variation.calculate(n).steps.join('')
    assert.ok(text.includes(expected),prefix+' '+n+' '+text)
  }
})

test('A 版第五章奇数个直角与锐角代换',()=>{
  for(const [prefix,n,expected] of [
    ['对角线翻折',30,'60度'],
    ['八个因子',0,'分母为零'],
    ['八个因子',45,'-1'],
    ['两角凑九十',1,'-0.98'],
    ['角分与特殊角',3,'-0.2116'],
    ['奇数个直角的余弦',2,'正弦'],
    ['平方和减商',0,'没有定义'],
    ['平方和减商',60,'2.25']
  ]){
    const l=lessons.slice(4713).find(l=>l.title.startsWith(prefix))
    assert.ok(l?.variation,prefix)
    const [,lo,hi]=l.variation.control
    assert.ok(n>=lo&&n<=hi)
    const text=l.variation.calculate(n).steps.join('')
    assert.ok(text.includes(expected),prefix+' '+n+' '+text)
  }
})

test('A 版第五章三角形内角与四步循环',()=>{
  for(const [prefix,n,expected] of [
    ['角分与特殊角',5,'正的根号三'],
    ['已知正弦一半',2,'负根号三'],
    ['内角和减去',90,'两个余弦都为零'],
    ['内角和减去',70,'不相等'],
    ['任意整数的直角',-1,'负余弦'],
    ['任意整数的直角',4,'正弦']
  ]){
    const l=lessons.slice(4713).find(l=>l.title.startsWith(prefix))
    assert.ok(l?.variation,prefix)
    const [,lo,hi]=l.variation.control
    assert.ok(n>=lo&&n<=hi)
    const text=l.variation.calculate(n).steps.join('')
    assert.ok(text.includes(expected),prefix+' '+n+' '+text)
  }
})

test('A 版第五章作图采样与开区间截线',()=>{
  for(const [prefix,n,expected] of [
    ['弧度与横坐标',3,'纵坐标为1'],
    ['弧度与横坐标',9,'纵坐标为-1'],
    ['十二等分',12,'13个'],
    ['开区间截线',0,'1个交点'],
    ['开区间截线',14,'2个交点'],
    ['开区间截线',15,'1个交点'],
    ['开区间截线',20,'0个交点'],
    ['折起负半波',270,'变成1']
  ]){
    const l=lessons.slice(4713).find(l=>l.title.startsWith(prefix))
    assert.ok(l?.variation,prefix)
    const [,lo,hi]=l.variation.control
    assert.ok(n>=lo&&n<=hi)
    const text=l.variation.calculate(n).steps.join('')
    assert.ok(text.includes(expected),prefix+' '+n+' '+text)
  }
})

test('A 版第五章周期的定义及反例',()=>{
  for(const [prefix,n,expected] of [
    ['非零平移',0,'不能作为周期'],
    ['非零平移',-2,'负周期'],
    ['同高不足',1,'相等'],
    ['同高不足',0,'不相等'],
    ['周期延拓',6,'函数值为0'],
    ['周期延拓',7,'函数值为0.25'],
    ['内层系数',1,'8.378'],
    ['内层系数',4,'18.85']
  ]){
    const l=lessons.slice(4713).find(l=>l.title.startsWith(prefix))
    assert.ok(l?.variation,prefix)
    const [,lo,hi]=l.variation.control
    assert.ok(n>=lo&&n<=hi)
    const text=l.variation.calculate(n).steps.join('')
    assert.ok(text.includes(expected),prefix+' '+n+' '+text)
  }
})

test('A 版第五章极值与复合区间',()=>{
  for(const [prefix,n,expected] of [
    ['负系数的峰谷',3,'最大值为3'],
    ['负系数的峰谷',1,'最小值为-1'],
    ['内层反向',1,'两段'],
    ['内层反向',2,'一段'],
    ['二百五十度',260,'更小'],
    ['右半圆',2,'递减'],['右半圆',3,'递增']
  ]){
    const l=lessons.slice(4713).find(l=>l.title.startsWith(prefix))
    assert.ok(l?.variation,prefix)
    const [,lo,hi]=l.variation.control
    assert.ok(n>=lo&&n<=hi)
    const text=l.variation.calculate(n).steps.join('')
    assert.ok(text.includes(expected),prefix+' '+n+' '+text)
  }
})

test('A 版第五章正切间断点与周期',()=>{
  for(const [prefix,n,expected] of [
    ['切线上读正切',45,'等于1'],
    ['越靠近直角',89,'57.29'],
    ['越靠近直角',90,'没有定义'],
    ['跨过渐近线',1,'不能'],
    ['二倍和半角的正切',2,'2π'],
    ['三倍角的禁点',0,'π/6']
  ]){
    const l=lessons.slice(4713).find(l=>l.title.startsWith(prefix))
    assert.ok(l?.variation,prefix)
    const [,lo,hi]=l.variation.control
    assert.ok(n>=lo&&n<=hi)
    const text=l.variation.calculate(n).steps.join('')
    assert.ok(text.includes(expected),prefix+' '+n+' '+text)
  }
})

test('A 版第五章分类和区间端点',()=>{
  for(const [prefix,n,expected] of [
    ['四种奇偶',4,'非奇非偶'],
    ['四种奇偶',1,'偶函数'],
    ['限域值域',1,'-0.707'],
    ['限域值域',2,'-0.866'],
    ['周期与奇性',7,'-1'],
    ['周期与奇性',2,'为零'],
    ['半幅正弦',2,'0.25']
  ]){
    const l=lessons.slice(4713).find(l=>l.title.startsWith(prefix))
    assert.ok(l?.variation,prefix)
    const [,lo,hi]=l.variation.control
    assert.ok(n>=lo&&n<=hi)
    const text=l.variation.calculate(n).steps.join('')
    assert.ok(text.includes(expected),prefix+' '+n+' '+text)
  }
})

test('A 版第五章三角波与正切对称',()=>{
  for(const [prefix,n,expected] of [
    ['半径为二的圆上',3,'2'],
    ['三角波的折线',-3,'0.5'],
    ['三角波的折线',2,'1'],
    ['正切中心',1,'没有定义'],
    ['正切中心',0,'原点']
  ]){
    const l=lessons.slice(4713).find(l=>l.title.startsWith(prefix))
    assert.ok(l?.variation,prefix)
    const [,lo,hi]=l.variation.control
    assert.ok(n>=lo&&n<=hi)
    const text=l.variation.calculate(n).steps.join('')
    assert.ok(text.includes(expected),prefix+' '+n+' '+text)
  }
})

test('A 版第五章弦长和差角',()=>{
  for(const [prefix,n,expected] of [
    ['同转一条弦',60,'60度'],
    ['两点的距离',90,'等于0'],
    ['零弦',2,'720度'],
    ['四个直角',3,'负正弦'],
    ['已知纵坐标',3,'-0.508']
  ]){
    const l=lessons.slice(4878).find(l=>l.title.startsWith(prefix))
    assert.ok(l?.variation,prefix)
    const [,lo,hi]=l.variation.control
    assert.ok(n>=lo&&n<=hi)
    const text=l.variation.calculate(n).steps.join('')
    assert.ok(text.includes(expected),prefix+' '+n+' '+text)
  }
})

test('A 版第五章正切公式的三个前提',()=>{
  for(const [prefix,n,expected] of [
    ['正切的和角',45,'分母为零'],
    ['正切的和角',90,'第二个角的正切没有定义'],
    ['正切的差角',-45,'分母为零'],
    ['余角互换',65,'-20度'],
    ['斜率为负',45,'-7']
  ]){
    const l=lessons.slice(4878).find(l=>l.title.startsWith(prefix))
    assert.ok(l?.variation,prefix)
    const [,lo,hi]=l.variation.control
    assert.ok(n>=lo&&n<=hi)
    const text=l.variation.calculate(n).steps.join('')
    assert.ok(text.includes(expected),prefix+' '+n+' '+text)
  }
})

test('A 版第五章辅助角与还原',()=>{
  for(const [prefix,n,expected] of [
    ['还原四十五度',3,'-2'],
    ['两积相加',20,'0.985'],
    ['系数归一',30,'等于0'],
    ['互换两角',3,'0.99']
  ]){
    const l=lessons.slice(4878).find(l=>l.title.startsWith(prefix))
    assert.ok(l?.variation,prefix)
    const [,lo,hi]=l.variation.control
    assert.ok(n>=lo&&n<=hi)
    const text=l.variation.calculate(n).steps.join('')
    assert.ok(text.includes(expected),prefix+' '+n+' '+text)
  }
})

test('A 版第五章倍角与制表',()=>{
  for(const [prefix,n,expected] of [
    ['两步求四倍角',2,'-0.71'],
    ['两步求四倍角',1,'0.71'],
    ['两种顺序',2,'117'],
    ['求原斜率',1,'-6.162'],
    ['求原斜率',2,'0.162'],
    ['每次多走',90,'5400'],
    ['每次多走',30,'0.5']
  ]){
    const l=lessons.slice(4878).find(l=>l.title.startsWith(prefix))
    assert.ok(l?.variation,prefix)
    const [,lo,hi]=l.variation.control
    assert.ok(n>=lo&&n<=hi)
    const text=l.variation.calculate(n).steps.join('')
    assert.ok(text.includes(expected),prefix+' '+n+' '+text)
  }
})

test('A 版第五章半角与和差化积',()=>{
  for(const [prefix,n,expected] of [
    ['半角的正切',180,'分母为零'],
    ['半角的正切',360,'第二个商没有定义'],
    ['半角开方',300,'-0.866'],
    ['等腰三角形的顶角',7,'0.8'],
    ['和差换元',80,'20度']
  ]){
    const l=lessons.slice(4878).find(l=>l.title.startsWith(prefix))
    assert.ok(l?.variation,prefix)
    const [,lo,hi]=l.variation.control
    assert.ok(n>=lo&&n<=hi)
    const text=l.variation.calculate(n).steps.join('')
    assert.ok(text.includes(expected),prefix+' '+n+' '+text)
  }
})

test('A 版第五章扇形与内接矩形',()=>{
  for(const [prefix,n,expected] of [
    ['扇形里的矩形',30,'0.289'],
    ['扇形里的矩形',0,'退化'],
    ['圆形场地',45,'正方形'],
    ['两条半径的和',6,'1.866'],
    ['两个系数决定',4,'5']
  ]){
    const l=lessons.slice(4878).find(l=>l.title.startsWith(prefix))
    assert.ok(l?.variation,prefix)
    const [,lo,hi]=l.variation.control
    assert.ok(n>=lo&&n<=hi)
    const text=l.variation.calculate(n).steps.join('')
    assert.ok(text.includes(expected),prefix+' '+n+' '+text)
  }
})

test('A 版第五章反求与化简的限制',()=>{
  for(const [prefix,n,expected] of [
    ['还原两个锐角',1,'0.5'],
    ['三十度加锐钝角',150,'不在'],
    ['和角差角的正切',5,'-0.125'],
    ['正切分式的反号',90,'分母为零'],
    ['按百分位',80,'0.96']
  ]){
    const l=lessons.slice(4878).find(l=>l.title.startsWith(prefix))
    assert.ok(l?.variation,prefix)
    const [,lo,hi]=l.variation.control
    assert.ok(n>=lo&&n<=hi)
    const text=l.variation.calculate(n).steps.join('')
    assert.ok(text.includes(expected),prefix+' '+n+' '+text)
  }
})

test('A 版第五章约分禁点与圆周角',()=>{
  for(const [prefix,n,expected] of [
    ['正弦与余弦之和作分母',-45,'无定义'],
    ['斜率化简',45,'左式无定义'],
    ['两种半角',90,'无定义'],
    ['两种半角',0,'为0'],
    ['和角与差角都已知',2,'5倍'],
    ['圆周角与圆心角',3,'0.447']
  ]){
    const l=lessons.slice(4878).find(l=>l.title.startsWith(prefix))
    assert.ok(l?.variation,prefix)
    const [,lo,hi]=l.variation.control
    assert.ok(n>=lo&&n<=hi)
    const text=l.variation.calculate(n).steps.join('')
    assert.ok(text.includes(expected),prefix+' '+n+' '+text)
  }
})

test('A 版第五章综合应用与偶次幂',()=>{
  for(const [prefix,n,expected] of [
    ['根与内角',-90,'135度'],
    ['沿高拆',3,'-0.316'],
    ['正切乘积除以差',45,'无定义'],
    ['锐角的筛选',1,'排除'],
    ['偶次幂',3,'0.25'],
    ['偶次幂',1,'恒为一']
  ]){
    const l=lessons.slice(4878).find(l=>l.title.startsWith(prefix))
    assert.ok(l?.variation,prefix)
    const [,lo,hi]=l.variation.control
    assert.ok(n>=lo&&n<=hi)
    const text=l.variation.calculate(n).steps.join('')
    assert.ok(text.includes(expected),prefix+' '+n+' '+text)
  }
})

test('A 版第五章筒车出水与秒针弦长',()=>{
  for(const [prefix,n,expected] of [
    ['盛水筒',0,'2.2'],
    ['出水时的初相',0,'-0.8232'],
    ['出水时的初相',10,'水面上'],
    ['出水后到达',1,'15.24'],
    ['秒针尖',30,'10'],
    ['秒针尖',60,'重合']
  ]){
    const l=lessons.slice(4878).find(l=>l.title.startsWith(prefix))
    assert.ok(l?.variation,prefix)
    const [,lo,hi]=l.variation.control
    assert.ok(n>=lo&&n<=hi)
    const text=l.variation.calculate(n).steps.join('')
    assert.ok(text.includes(expected),prefix+' '+n+' '+text)
  }
})

test('A 版第五章图象三步与五点',()=>{
  for(const [prefix,n,expected] of [
    ['同一个终点',60,'提前'],
    ['角速度翻倍',3,'0.5'],
    ['半径决定',1,'0.333'],
    ['内角从零',4,'13'],
    ['内角从零',1,'2']
  ]){
    const l=lessons.slice(4878).find(l=>l.title.startsWith(prefix))
    assert.ok(l?.variation,prefix)
    const [,lo,hi]=l.variation.control
    assert.ok(n>=lo&&n<=hi)
    const text=l.variation.calculate(n).steps.join('')
    assert.ok(text.includes(expected),prefix+' '+n+' '+text)
  }
})

test('A 版第五章摩天轮相邻座舱',()=>{
  for(const [prefix,n,expected] of [
    ['摩天轮的轮心',0,'10米'],
    ['摩天轮的轮心',5,'37.5'],
    ['摩天轮的轮心',15,'120米'],
    ['相邻座舱的时间',1,'0.625'],
    ['最大高度差',1,'7.2'],
    ['最大高度差',2,'22.8']
  ]){
    const l=lessons.slice(4878).find(l=>l.title.startsWith(prefix))
    assert.ok(l?.variation,prefix)
    const [,lo,hi]=l.variation.control
    assert.ok(n>=lo&&n<=hi)
    const text=l.variation.calculate(n).steps.join('')
    assert.ok(text.includes(expected),prefix+' '+n+' '+text)
  }
})

test('A 版第五章图象反求与定义域',()=>{
  for(const [prefix,n,expected] of [
    ['振幅乘半',1,'0.5'],
    ['余弦左移',0,'三分之一'],
    ['横坐标乘五',2,'10'],
    ['从峰谷反求',1,'2'],
    ['先向左平移',1,'11']
  ]){
    const l=lessons.slice(4878).find(l=>l.title.startsWith(prefix))
    assert.ok(l?.variation,prefix)
    const [,lo,hi]=l.variation.control
    assert.ok(n>=lo&&n<=hi)
    const text=l.variation.calculate(n).steps.join('')
    assert.ok(text.includes(expected),prefix+' '+n+' '+text)
  }
})

test('A 版第五章简谐运动与交流电',()=>{
  for(const [prefix,n,expected] of [
    ['弹簧的散点',6,'20毫米'],
    ['测量值与模型',1,'-0.479'],
    ['每秒完成',6,'1.667'],
    ['放大电流',1,'5安'],
    ['放大电流',7,'-5安'],
    ['沙漏的绳长',10,'24.8']
  ]){
    const l=lessons.slice(4878).find(l=>l.title.startsWith(prefix))
    assert.ok(l?.variation,prefix)
    const [,lo,hi]=l.variation.control
    assert.ok(n>=lo&&n<=hi)
    const text=l.variation.calculate(n).steps.join('')
    assert.ok(text.includes(expected),prefix+' '+n+' '+text)
  }
})

test('A 版第五章气温和潮汐曲线',()=>{
  for(const [prefix,n,expected] of [
    ['六点到十四点',6,'10度'],
    ['六点到十四点',14,'30度'],
    ['潮汐的整点',1,'6.213'],
    ['进出区间',2,'12.797'],
    ['卸货的直线',7,'4'],
    ['二分求交',10,'7.016']
  ]){
    const l=lessons.slice(4878).find(l=>l.title.startsWith(prefix))
    assert.ok(l?.variation,prefix)
    const [,lo,hi]=l.variation.control
    assert.ok(n>=lo&&n<=hi)
    const text=l.variation.calculate(n).steps.join('')
    assert.ok(text.includes(expected),prefix+' '+n+' '+text)
  }
})

test('A 版第五章横波与谐波',()=>{
  for(const [prefix,n,expected] of [
    ['横波右行',2,'-4'],
    ['假设三个周期',23,'0'],
    ['视星等',4,'4.5'],
    ['悬挂弹簧',0,'1.414'],
    ['每秒振动',1,'0.159'],
    ['叠加谐波',3,'三分之一']
  ]){
    const l=lessons.slice(4878).find(l=>l.title.startsWith(prefix))
    assert.ok(l?.variation,prefix)
    const [,lo,hi]=l.variation.control
    assert.ok(n>=lo&&n<=hi)
    const text=l.variation.calculate(n).steps.join('')
    assert.ok(text.includes(expected),prefix+' '+n+' '+text)
  }
})

function checkAngleTopic(topic,cases){
  checkSupplement('第五章'+topic,cases)
}

function checkSupplement(topic,cases){
  test('A 版'+topic,()=>{
    for(const [id,n,part] of cases){
      const lesson=lessons[id-1]
      assert.equal(lesson?.bookId,'1421001121191',String(id))
      const {control:[,lo,hi],calculate}=lesson.variation
      assert.ok(lo<=n&&n<=hi,lesson.title)
      const text=calculate(n).steps.join('')
      assert.ok(text.includes(part),id+' '+n+' '+text)
    }
  })
}

checkAngleTopic('升降旗时刻与区域负荷',[
  [5061,5,'5时15分'],
  [5062,6,'900分钟'],
  [5063,1,'5时24分'],
  [5063,2,'5时12分'],
  [5064,1,'19时22分'],
  [5065,10,'5时05分'],
  [5066,4,'10.301'],
  [5067,2,'17.521'],
  [5068,2,'两档'],
  [5069,0,'7.22']
])

checkAngleTopic('小结与三角定义',[
  [5070,1,'12小时'],
  [5070,3,'0.5'],
  [5071,60,'1.047'],
  [5072,2,'4'],
  [5073,90,'没有定义'],
  [5074,2,'720'],
  [5075,90,'正弦'],
  [5076,6,'负'],
  [5077,4,'4秒']
])

checkAngleTopic('复习参考题五的同终边和已知比值',[
  [5078,1,'-315'],
  [5078,2,'600'],
  [5078,3,'-288'],
  [5078,4,'-360'],
  [5079,5,'143度'],
  [5080,2,'-3.873'],
  [5081,2,'-0.894'],
  [5082,-1,'0.3125'],
  [5083,-1,'3.333'],
  [5083,-3,'-2'],
  [5084,-1,'-0.3'],
  [5085,-1,'0.4'],
  [5087,2,'1.0771'],
  [5088,2,'0.6143'],
  [5089,4,'无定义']
])

checkAngleTopic('图象延拓与五点法',[
  [5090,0,'1.733'],
  [5091,1,'5'],
  [5092,0,'0.349'],
  [5093,1,'-2'],
  [5094,3,'2'],
  [5095,1,'-3'],
  [5096,12,'13个点'],
  [5097,3,'负'],
  [5098,-2,'右移'],
  [5099,5,'0.105'],
  [5100,2,'12倍']
])

checkAngleTopic('和角反求与整体代换',[
  [5101,4,'0.246'],
  [5102,3,'0.862'],
  [5103,7,'1'],
  [5104,60,'无定义'],
  [5105,20,'1.732'],
  [5106,45,'排除'],
  [5106,65,'2'],
  [5107,20,'-1.732'],
  [5108,10,'4'],
  [5109,10,'-1'],
  [5110,20,'-1'],
  [5111,10,'1']
])

checkAngleTopic('四次式与消因子',[
  [5112,-3,'1.8'],
  [5113,1,'0.96'],
  [5114,2,'-0.943'],
  [5115,3,'0.68'],
  [5116,1,'0.5'],
  [5117,2,'-0.819'],
  [5118,30,'4.5'],
  [5119,-45,'无定义'],
  [5120,0,'无定义'],
  [5121,90,'无定义'],
  [5122,1,'0.877'],
  [5123,3,'-0.373'],
  [5124,45,'0']
])

checkAngleTopic('复习二十到二十五题',[
  [5125,2,'6.283'],
  [5126,0,'函数值约为1'],
  [5127,3,'常数为1'],
  [5128,-1,'-2.667'],
  [5129,1,'2.667'],
  [5130,5,'常数为2'],
  [5131,1,'1.667'],
  [5132,5,'0.667'],
  [5133,6,'45度'],
  [5134,2,'-1.333'],
  [5135,2,'-0.96'],
  [5136,45,'面积约为2'],
  [5137,30,'2.309'],
  [5138,3,'最小面积是6']
])

checkAngleTopic('级数近似与太阳直射点',[
  [5139,3,'0.2955203'],
  [5140,3,'0.9553375'],
  [5141,3,'1.011'],
  [5142,40,'66.3862'],
  [5143,3,'16.3859'],
  [5144,3,'16.3862'],
  [5145,45,'1720279'],
  [5146,1,'365.2422'],
  [5147,97,'0.12']
])

checkSupplement('第一章量词边界回查',[
  [5148,2,'两个正因数'],
  [5149,0,'为零'],
  [5150,3,'9'],
  [5151,4,'无理数'],
  [5152,0,'等腰'],
  [5153,2,'正方形'],
  [5154,-3,'3'],
  [5155,-1,'等号'],
  [5156,4,'相互垂直'],
  [5157,0,'交点'],
  [5158,-2,'无实根'],
  [5159,4,'不存在'],
  [5160,5,'5'],
  [5161,-2,'4'],
  [5162,3,'对称轴'],
  [5163,4,'平行四边形']
])

checkSupplement('第三章绘图探究',[
  [5164,0,'0.25'],
  [5165,-2,'向下'],
  [5166,4,'-2'],
  [5167,3,'纵截距为3'],
  [5168,0,'一次函数']
])

checkSupplement('第四章对数展开与回代',[
  [5169,2,'24'],
  [5170,2,'4.5'],
  [5171,4,'27'],
  [5172,4,'0.125'],
  [5173,3,'指数为零'],
  [5174,3,'六十四'],
  [5175,6,'36'],
  [5176,25,'3.219'],
  [5177,1,'0.333'],
  [5178,3,'0.3'],
  [5179,3,'0.549'],
  [5180,4,'相加为零'],
  [5181,2,'2'],
  [5182,4,'-2'],
  [5183,3,'6'],
  [5184,4,'0.5'],
  [5185,3,'1.262'],
  [5186,2,'0.176'],
  [5187,5,'输出为5']
])

checkSupplement('第四章互逆和循环乘积',[
  [5188,27,'2.048'],
  [5189,3,'0.778'],
  [5190,5,'乘积是一'],
  [5191,3,'3'],
  [5192,2,'1']
])

checkSupplement('第一章几何条件与定义',[
  [5193,3,'9'],
  [5194,0,'相似'],
  [5195,2,'12'],
  [5196,3,'三条线'],
  [5197,2,'两腰相等'],
  [5198,3,'25'],
  [5199,2,'中点'],
  [5200,0,'矩形'],
  [5201,3,'垂直'],
  [5202,0,'正方形']
])

checkSupplement('第一章章末点集与条件回查',[
  [5203,3,'-3'],
  [5204,2,'1、2'],
  [5205,1,'只有一个'],
  [5206,-2,'左端更近'],
  [5207,3,'圆周'],
  [5208,1,'充分不必要'],
  [5209,1,'必要不充分'],
  [5209,2,'也是充分条件'],
  [5210,0,'同时变成零'],
  [5211,1,'重复'],
  [5212,1,'去重']
])

checkSupplement('第二章取等前提与边界',[
  [5213,11,'25'],
  [5214,6,'最小和为12'],
  [5215,9,'81'],
  [5216,0,'取不到'],
  [5217,4,'112'],
  [5218,10,'100'],
  [5219,5,'297600'],
  [5220,12,'根号'],
  [5221,3,'等臂'],
  [5222,6,'九'],
  [5223,-3,'不能取'],
  [5224,110,'排除']
])

checkSupplement('第三章阶梯水价的计量单位',[
  [4223,14,'十四立方米'],[4311,12,'用水12立方米，合计36元'],[4311,18,'用水18立方米，合计72元']
])

checkSupplement('第三章七档分段复合',[
  [5225,7,'1287700'],
  [5226,7,'213492'],
  [5227,1,'1080'],
  [5228,6,'35'],
  [5229,3,'第3档'],
  [5230,1,'2752']
])

checkSupplement('第四章茶水拟合与检验',[
  [4629,1,'先将'],
  [5231,4,'0.92266'],
  [5232,5,'0.914785'],
  [5233,5,'0.922569'],
  [5234,2,'6.0516'],
  [5235,7,'60'],
  [5236,5,'65.1'],
  [5237,7,'25'],
  [5238,3,'温差'],
  [5239,2,'样本'],
  [5240,2,'差值']
])

checkSupplement('第五章三角学史和制表精度',[
  [5241,30,'高约为3'],
  [5242,20,'80度'],
  [5243,60,'一半'],
  [5244,90,'5401'],
  [5245,30,'0.866025'],
  [5246,45,'0.000206'],
  [5247,30,'-0.319'],
  [5248,6,'21个']
])

function checkBReview(topic,cases){
  test('B 版'+topic,()=>{
    for(const [id,n,part] of cases){
      const l=lessons[id-1]
      assert.equal(l?.bookId,'1421001121201',String(id))
      const text=n===null?l.example(l.initial).steps.join(''):l.variation.calculate(n).steps.join('')
      assert.ok(text.includes(part),id+' '+n+' '+text)
    }
  })
}

checkBReview('第一章结构和倒数的不等式',[
  [5249,4,'反例'],
  [5250,2,'零'],
  [5251,1,'只剩一'],
  [5251,3,'3个']
])

checkBReview('图象复习与偶性勘误',[
  [3788,null,'二乘横坐标的四次方'],
  [5252,-1,'0'],
  [5253,2,'0'],
  [5254,3,'0.5'],
  [5255,4,'0.2'],
  [5256,3,'负三到三'],
  [5257,4,'负二'],
  [5258,-1,'相等'],
  [5259,1,'下方']
])

checkBReview('一次不等式与根式求解课题',[
  [5260,-6,'不取'],
  [5261,-8,'不取'],
  [5262,0,'三个'],
  [5263,2,'8'],
  [5264,4,'负二'],
  [5265,2,'32']
])

test('A 版第三章原题全档检查，含反向代换、分段端点和取整后的预算范围',()=>{
  const words=(id,n)=>lessons[id-1].variation.calculate(n).steps.join('')
  for(let n=60;n<=320;n++)assert.ok(words(4310,n).includes(n>=64&&n<=313?'符合预算':'超出预算'))
  for(let n=0;n<=24;n++){
    const total=3*(n+Math.max(n-12,0)+Math.max(n-18,0))
    assert.ok(words(4311,n).includes('用水'+n+'立方米，合计'+total+'元'))
  }
  for(let n=-4;n<=4;n++){
    assert.equal(words(4314,n).includes('分母为零'),n===-1)
    assert.equal(words(4314,n).includes('本次无定义'),n===-2)
  }
  for(let n=32;n<=168;n++)assert.ok(words(4317,n).includes(n<=40?'整段递增':n>=160?'整段递减':'先减后增'))
  for(let n=0;n<=500;n++)assert.ok(words(4319,n).includes('利润为'+(n<=400?25000-(n-300)**2/2:60000-100*n)+'元'))
  for(let n=-5;n<=3;n++)assert.ok(words(4321,n).includes('算得'+Math.abs(n+1)*(Math.abs(n+1)+4)))
  const starts=[0,36000,144000,300000,420000,660000,960000]
  const rate=[3,10,20,25,30,35,45]
  let total=0
  for(const [i,lo] of starts.entries()){
    const x=(lo+70160)*5/4
    assert.ok(words(5225,i+1).includes('分界'+x+'元'))
    assert.ok(words(5226,i+1).includes('常数项为负'+Number((x*rate[i]/125-total).toFixed(1))))
    assert.ok(words(5229,i+1).includes('累计为'+(total+180*rate[i])+'元'))
    if(i===6)break
    total+=(starts[i+1]-lo)*rate[i]/100
    assert.ok(words(5227,i+1).includes('结果都是'+total+'元'))
  }
})

test('B 版原图的七个横坐标分别落在对应折线上',()=>{
  const groups=[[5254,[2,1,.5]],[5255,['三分之二',1.5,'三分之五',.2]]]
  for(const [id,values] of groups)for(const [i,v] of values.entries()){
    const {steps}=lessons[id-1].variation.calculate(i+1)
    assert.ok(steps[2].includes(String(v)))
  }
})

checkBReview('代入消元和含参分式',[
  [5266,-5,'-12.5'],
  [5267,2,'八'],
  [5268,3,'交叉项'],
  [5269,-13,'相等'],
  [5270,2,'空集'],
  [5271,2,'负三'],
  [5272,2,'四'],
  [5273,-1,'重根'],
  [5273,3,'舍去'],
  [5273,0,'舍去']
])

checkBReview('习题二一根集和商品利润',[
  [5274,3,'真子集'],
  [5275,2,'七分之二十二'],
  [5276,3,'十七分之七'],
  [5277,5,'1250'],
  [5277,6,'不同时'],
  [5278,1,'七千五百'],
  [5279,2,'两个'],
  [5280,1,'216'],
  [5281,2,'64']
])

checkBReview('分母禁点和高次求根',[
  [5282,-3,'分母'],
  [5283,-5,'相等'],
  [5284,1,'空集'],
  [5284,-1,'3'],
  [5285,1,'根号五'],
  [5286,1,'最高'],
  [5287,-1,'四分之一'],
  [5288,8,'四个'],
  [5289,0,'零根'],
  [5290,-1,'十七分之'],
  [5291,4,'一半']
])

checkBReview('交换系数和判别式筛根',[
  [5292,1,'三分之八'],
  [5293,3,'负的三分之八'],
  [5294,3,'18'],
  [5295,2,'18'],
  [5296,17,'舍去'],
  [5296,-1,'保留'],
  [5297,0,'分母'],
  [5297,-2,'三分之一'],
  [5298,-2,'相反'],
  [5298,-3,'重根'],
  [5299,0,'所有实数'],
  [5299,2,'空集'],
  [5300,-2,'唯一解']
])

checkBReview('不等式的性质与证明方法',[
  [5301,100,'同时'],
  [5301,60,'只落'],
  [5302,2,'等于'],
  [5303,1,'右侧'],
  [5304,0,'不能反推'],
  [5305,-2,'充要'],
  [5306,3,'相加'],
  [5307,-2,'方向'],
  [5308,4,'差为'],
  [5309,2,'相反数'],
  [5310,-1,'正数'],
  [5311,4,'更大'],
  [5312,2,'21'],
  [5313,0,'取等']
])

checkBReview('不等式练习的反例与边界',[
  [5314,0,'等号'],
  [5315,4,'反例'],
  [5316,1,'多三'],
  [5317,4,'负'],
  [5318,-1,'负数'],
  [5319,5,'矛盾'],
  [5320,-4,'平方'],
  [5321,-2,'负数'],
  [5322,-4,'一'],
  [5323,1,'异号'],
  [5324,6,'取等'],
  [5325,3,'更大']
])

checkBReview('区间开闭与行驶距离模型',[
  [5326,-3,'不满足'],
  [5326,-5,'满足两条'],
  [5327,3,'端点'],
  [5328,-2,'距离是3'],
  [5329,30,'未超过'],
  [5329,40,'不能确定'],
  [5330,50,'未超过'],
  [5330,51,'超过四十'],
  [5331,1,'异号'],
  [5332,0,'负一'],
  [5333,2,'不取'],
  [5334,1,'空集']
])

checkBReview('二次不等式第七十五页',[
  [5335,0,'严格'],
  [5336,-1,'两端'],
  [5337,1,'负七'],
  [5338,4,'空集'],
  [5339,1,'根号六'],
  [5340,2,'根号六'],
  [5341,-3,'为空'],
  [5342,4,'只剩四'],
  [5343,4,'根号十五'],
  [5344,1,'没有'],
  [5345,1,'分母'],
  [5346,2,'不取'],
  [5347,-2,'负二'],
  [5348,2,'二和六'],
  [5349,1,'所有实数'],
  [5350,3,'子集'],
  [5351,1,'舍去']
])

checkBReview('均值实验与取等条件',[
  [5352,4,'根号八'],
  [5353,6,'相等'],
  [5354,2,'等边'],
  [5355,1,'正方形'],
  [5356,-2,'平方'],
  [5357,2,'相等'],
  [5358,3,'几何平均'],
  [5359,5,'猜想'],
  [5360,3,'根号三'],
  [5361,3,'三倍'],
  [5362,7,'十四'],
  [5363,6,'三十六'],
  [5364,3,'12.25'],
  [5365,1,'四'],
  [5366,4,'八分之一']
])

checkBReview('习题二二甲组',[
  [5367,6,'等号'],
  [5368,2,'排除'],
  [5369,0,'无意义'],
  [5370,-1,'同时满足'],
  [5371,1,'负八'],
  [5372,-4,'不含'],
  [5373,2,'根号十一'],
  [5374,2,'空集'],
  [5375,2,'两侧'],
  [5376,3,'三'],
  [5377,0,'排除'],
  [5378,2,'根号三']
])

checkBReview('习题二二乙组',[
  [5379,2,'小于'],
  [5380,5,'二点五'],
  [5381,1,'三到六'],
  [5382,1,'负二'],
  [5383,1,'负五'],
  [5384,1,'二到九'],
  [5385,1,'三分之一'],
  [5386,7,'满足'],
  [5387,2,'取等'],
  [5388,2,'到一'],
  [5389,2,'二和三'],
  [5390,5,'消失'],
  [5391,4,'八'],
  [5392,3,'参数为三'],
  [5393,2,'根号二']
])

checkBReview('习题二二丙组',[
  [5394,2,'相等'],
  [5395,1,'不符合'],
  [5395,-3,'重合'],
  [5396,3,'五'],
  [5397,8,'三'],
  [5398,8,'六倍根号二'],
  [5399,5,'四'],
  [5400,30,'直径'],
  [5401,5,'两条'],
  [5402,4,'正方形']
])

checkBReview('章末等式与不等式选项',[
  [5403,0,'相等'],
  [5403,-2,'大于'],
  [5404,3,'更大'],
  [5405,4,'十到五十'],
  [5406,2,'无意义']
])

test('B 版第二章二次不等式，逐档代入原式核对开闭端点和解集', () => {
  for (const [id, fits] of [
    [5335,x=>x*(x-3)<0],[5336,x=>(x+1)*(1-x)>=0],[5337,x=>(x+7)*(x-1)<=0],
    [5338,()=>false],[5339,x=>Math.abs(x+1)<Math.sqrt(6)],[5340,x=>Math.abs(x-2)>=Math.sqrt(6)],
    [5341,()=>false],[5342,x=>x===4],[5343,x=>Math.abs(x-4)>=Math.sqrt(15)],
    [5344,()=>false],[5348,x=>x>2&&x<6],[5349,()=>true],[5371,x=>x>=-8&&x<=1],
    [5372,x=>x< -4||x> -1],[5373,x=>Math.abs(x-2)>Math.sqrt(11)],[5374,()=>false]
  ]) {
    const {control:[,min,max], calculate} = lessons[id-1].variation
    for (let x=min; x<=max; x++) assert.equal(calculate(x).steps[1].includes('，符合。'), fits(x), id+' '+x)
  }
})

test('B 版第 82 页对角折纸的交点等距和最大面积', async () => {
  const {foldMeasure} = await import('../src/pages/studio/math/classroom/foldA.ts')
  for (let i=601; i<=1199; i++) {
    const x=i/100
    const {h,dp,S}=foldMeasure(x)
    assert.ok(Math.abs(Math.hypot(h,dp)-(x-dp))<1e-9)
    assert.ok(S<=108-72*Math.SQRT2+1e-9)
  }
})

checkBReview('等式分类与列车时间',[
  [5407,30,'240'],
  [5408,37,'低于'],
  [5409,-3,'向左'],
  [5410,0,'无法'],
  [5411,3,'21'],
  [5412,2,'唯一'],
  [5413,0,'两个'],
  [5414,3,'28'],
  [5415,3,'补回'],
  [5416,2,'24']
])

checkBReview('十字分解与零积',[
  [5417,2,'相符'],
  [5418,3,'交叉'],
  [5419,2,'十一'],
  [5420,-2,'唯一'],
  [5421,-1,'负四分之一'],
  [5422,2,'二和三'],
  [5423,0,'一个'],
  [5424,6,'五分之六'],
  [5425,2,'唯一'],
  [5426,-2,'只写一次'],
  [5427,-8,'负八'],
  [5428,1,'相符'],
  [5429,5,'相符'],
  [5430,3,'五'],
  [5431,4,'两块']
])

checkBReview('立方与含参因式',[
  [5432,2,'正号'],
  [5433,2,'三块'],
  [5434,2,'交替'],
  [5435,3,'两次'],
  [5436,2,'仍为正'],
  [5437,0,'零'],
  [5438,3,'重合'],
  [5439,0,'空集']
])

checkBReview('城门视线与配方法',[
  [5440,250,'125'],
  [5441,250,'恰好'],
  [5442,250,'35500'],
  [5443,-284,'舍去'],
  [5444,0,'一次'],
  [5445,0,'一个'],
  [5446,-1,'空集'],
  [5447,2,'补进原式的是18'],
  [5448,0,'恒正'],
  [5449,-2,'两个']
])

checkBReview('韦达关系与根式回代',[
  [5450,1,'舍去'],
  [5451,2,'三加'],
  [5452,0,'重根'],
  [5453,2,'平方差'],
  [5454,2,'根号四十一'],
  [5455,1,'四分之二十五'],
  [5456,2,'距离']
])

checkBReview('根集交并与参数分界',[
  [5457,4,'公共'],
  [5458,-3,'三个'],
  [5459,-2,'重根'],
  [5460,1,'二分之一'],
  [5461,2,'四个'],
  [5462,1,'负一'],
  [5463,0,'无意义'],
  [5464,0,'一次'],
  [5465,10,'空集'],
  [5466,1,'两倍根号二'],
  [5467,2,'不为零'],
  [5468,4,'重根'],
  [5469,1,'空集']
])

checkBReview('九章与参数方程组',[
  [5470,3,'无限'],
  [5471,2,'唯一'],
  [5472,3,'十一'],
  [5473,2,'四倍'],
  [5474,3,'抵消'],
  [5475,2,'长度'],
  [5476,1,'符合'],
  [5477,-2,'任意']
])

checkBReview('圆的交点和六组输出',[
  [5478,1,'负二'],
  [5479,5,'同时'],
  [5480,7,'五分之七'],
  [5481,2,'零点二'],
  [5482,-3,'负三'],
  [5483,2,'空集'],
  [5484,-3,'-1.5'],
  [5485,1,'一个'],
  [5486,2,'自由'],
  [5487,3,'不满足']
])

checkBReview('三平面与合读书',[
  [5488,2,'抵消'],
  [5489,-17,'负二十六'],
  [5490,4,'四和二'],
  [5491,6,'六'],
  [5492,0,'公共点'],
  [5493,2,'二十九'],
  [5494,0,'同时'],
  [5495,2,'120'],
  [5496,2,'94'],
  [5497,3,'24']
])

checkBReview('竿长与价差的回代',[
  [5498,2,'负数'],
  [5499,10,'正好'],
  [5500,21,'150'],
  [5501,2,'唯一'],
  [5502,2,'3.4'],
  [5503,1,'零'],
  [5504,1,'六元'],
  [5505,15,'148']
])

checkBReview('恒等式和三个根集',[
  [5506,2,'顺序'],
  [5507,3,'分组'],
  [5508,2,'抵消'],
  [5509,2,'根号二'],
  [5510,-1,'负一'],
  [5511,0,'漏掉']
])

checkBReview('函数情境与注水模型',[
  [5512,5,'一半'],
  [5513,10,'变小'],
  [5514,2,'假设'],
  [5515,2,'两倍'],
  [5516,-1,'2'],
  [5517,0,'分母'],
  [5518,-1,'最低'],
  [5519,2015,'171.5'],
  [5520,20,'示意']
])

checkBReview('对应关系和反求值域',[
  [5521,1,'没有'],
  [5522,2,'有序对'],
  [5523,-3,'绝对值'],
  [5524,-1,'为零'],
  [5525,-2,'排除'],
  [5526,1,'负根号二'],
  [5527,3,'0.2'],
  [5528,15,'负数']
])

checkBReview('表示法与平移方向',[
  [5529,2013,'152.6'],
  [5530,1,'零'],
  [5531,3,'两个'],
  [5532,260,'1460'],
  [5533,4,'-2'],
  [5534,-2,'七'],
  [5535,3,'九'],
  [5536,2,'4'],
  [5537,0,'右'],
  [5538,0,'左']
])

test('B 版方城北墙上的视线与城边方程核对，代数负根不可作边长',()=>{
  const sight=lessons[5441-1].variation
  const area=lessons[5442-1].variation
  for(let x=210;x<=290;x++){
    const d=(x+34)*x/2-1775*20
    const words=sight.calculate(x).steps[2]
    assert.ok(words.includes(d===0?'恰好经过':d>0?'穿过城内':'城角外'), x)
    assert.ok(area.calculate(x).steps[1].includes('得到'+(d+35500)+'，'))
  }
  const possible=[]
  for(let x=-284;x<=250;x++)if((x+17)**2===71289)possible.push(x)
  assert.deepEqual(possible,[-284,250])
  assert.deepEqual(possible.filter(x=>x>0),[250])
})

test('B 版三元题的平面法向量、公共点与交线上所有可选点一致',async()=>{
  const {threePlaneModel}=await import('../src/pages/studio/math/classroom/planePracticeB.ts')
  for(const second of [false,true]){
    const {base,rows,rhs}=threePlaneModel(second)
    const direction=second?[7/6,-1.5,1]:[1,-1,1]
    for(let n=-2;n<=2;n++){
      const p=base.map((v,j)=>v+direction[j]*n)
      const check=rows.map((r,i)=>Math.abs(r.reduce((s,v,j)=>s+v*p[j],0)-rhs[i])<1e-9)
      assert.deepEqual(check,[true,true,n===0])
      const text=lessons[(second?5494:5492)-1].variation.calculate(n).steps[1]
      assert.ok(text.includes(p.map(v=>Number(v.toFixed(3))).join('、')))
    }
  }
})

test('B 版圆台杯按等体积注水，十个液面用截锥体积复算并严格递减增高量',async()=>{
  const {waterLevel}=await import('../src/pages/studio/math/classroom/frustumFunctionB.ts')
  assert.equal(waterLevel(0),0)
  assert.equal(waterLevel(1),1)
  let last=Infinity
  for(let i=1;i<=10;i++){
    const a=1+waterLevel((i-1)/10),b=1+waterLevel(i/10)
    const volume=Math.PI*(b-a)*(a*a+a*b+b*b)/3
    assert.ok(Math.abs(volume-7*Math.PI/30)<1e-10)
    assert.ok(b-a>0 && b-a<last)
    last=b-a
    assert.ok(lessons[5512-1].variation.calculate(i).steps[1].includes('高度已占杯高约百分之'+Number(((b-1)*100).toFixed(2))))
  }
})

checkBReview('五条曲线与三个定义域',[
  [5539,3,'不同'],
  [5540,4,'第一段'],
  [5541,0,'没有'],
  [5542,3,'2.1'],
  [5543,2,'-0.25'],
  [5544,1,'负五'],
  [5545,5,'分母'],
  [5546,-2,'不能'],
  [5547,-3,'可以']
])

checkBReview('竖线检验与对应关系',[
  [5548,3,'没有'],
  [5549,2,'两个'],
  [5550,0,'一个'],
  [5551,0,'实心'],
  [5552,0,'二'],
  [5553,0,'三个'],
  [5554,-3,'-2'],
  [5555,4,'2'],
  [5556,0,'缺少'],
  [5557,4,'两个'],
  [5558,2,'负一']
])

checkBReview('分式定义域和分段端点',[
  [5559,0,'缺少'],
  [5560,0,'相同'],
  [5561,-2,'不同'],
  [5562,20,'二'],
  [5563,9,'-3'],
  [5564,1,'0.7'],
  [5565,4,'根号三'],
  [5566,2,'变号'],
  [5567,-1,'左'],
  [5568,4,'三'],
  [5569,0,'-5'],
  [5570,4,'第三段'],
  [5571,2,'取到']
])

checkBReview('宿舍往返和累计路程',[
  [5572,15,'回到宿舍'],
  [5573,3,'停留'],
  [5574,5,'300米'],
  [5575,6,'1200米']
])

checkBReview('平移和水平伸缩',[
  [5576,3,'4'],
  [5577,-5,'左移'],
  [5578,-3,'-4'],
  [5579,3,'1.5'],
  [5580,-1,'翻折'],
  [5581,1,'没有']
])

checkBReview('全称条件与闭区间端点',[
  [5582,8,'示意'],
  [5583,1,'负三'],
  [5584,4,'任意'],
  [5585,2,'反向'],
  [5586,2,'严格'],
  [5587,2,'正数'],
  [5588,3,'递增'],
  [5589,3,'6'],
  [5590,3,'下界'],
  [5591,4,'17'],
  [5592,4,'23']
])

checkBReview('斜率的存在及物理意义',[
  [5593,3,'0.75'],
  [5594,0,'不存在'],
  [5595,0,'共线'],
  [5596,1,'唯一'],
  [5597,3,'递增'],
  [5598,4,'递减'],
  [5599,3,'负二'],
  [5600,-2,'位置'],
  [5601,4,'12'],
  [5602,-3,'递减'],
  [5603,4,'10']
])

test('B 版作图命令和分段函数在换段处只接受一个输出',async()=>{
  const {tent}=await import('../src/pages/studio/math/classroom/functionWindowB.ts')
  const {splitLine}=await import('../src/pages/studio/math/classroom/compareInputsB.ts')
  assert.deepEqual([-.01,0,.5,1,1.5,2,2.01].map(tent),[undefined,0,.5,1,.5,0,undefined])
  assert.deepEqual([-1,-.5,0,.75,1,1.5,2,2.1].map(splitLine),[undefined,.5,0,1.5,1,1.5,2,undefined])
})

test('B 版送材料的路程连续，速率换段取右侧值',async()=>{
  const {trip}=await import('../src/pages/studio/math/classroom/campusTripB.ts')
  for(const d of [100,300,800]){
    assert.deepEqual(trip(0,d),{speed:d/3,position:0,total:0})
    assert.deepEqual(trip(3,d),{speed:0,position:d,total:d})
    assert.deepEqual(trip(5,d),{speed:d/10,position:d,total:d})
    assert.deepEqual(trip(15,d),{speed:0,position:0,total:2*d})
    for(let i=0;i<150;i++){
      const here=trip(i/10,d),next=trip((i+1)/10,d)
      assert.ok(Math.abs(next.total-here.total-here.speed/10)<1e-9)
      assert.ok(Math.abs(Math.abs(next.position-here.position)-here.speed/10)<1e-9)
    }
  }
})

test('B 版等时注水的窄口杯逐层体积相等，水面增量严格增加',async()=>{
  const {narrowLevel}=await import('../src/pages/studio/math/classroom/frustumFunctionB.ts')
  let last=0
  for(let i=1;i<=10;i++){
    const lo=narrowLevel((i-1)/10),hi=narrowLevel(i/10)
    assert.ok(Math.abs((2-lo)**3-(2-hi)**3-.7)<1e-10)
    assert.ok(hi-lo>last)
    last=hi-lo
  }
  assert.equal(narrowLevel(1),1)
})

checkBReview('等体积注水与二次函数',[
  [5604,6,'60'],
  [5605,5,'一半'],
  [5606,10,'增加'],
  [5607,4,'负'],
  [5608,2,'正'],
  [5609,5,'24'],
  [5610,4,'最小'],
  [5611,2,'最大'],
  [5612,4,'12'],
  [5613,4,'变少'],
  [5614,8,'下降']
])

checkBReview('单调性练习甲组',[
  [5615,4,'减小'],
  [5616,2,'递减'],
  [5617,2,'递增'],
  [5618,3,'1.5'],
  [5619,7,'36'],
  [5620,5,'正'],
  [5621,1,'负'],
  [5622,1,'分母'],
  [5623,4,'左'],
  [5624,3,'最大值']
])

checkBReview('单调性练习乙组',[
  [5625,3,'最高'],
  [5626,4,'相等'],
  [5627,1,'左端'],
  [5628,2,'大于'],
  [5629,3,'矛盾'],
  [5630,2,'-3'],
  [5631,4,'第四'],
  [5632,3,'36'],
  [5633,3,'递减'],
  [5634,2,'正数'],
  [5635,2,'相同'],
  [5636,2,'递增']
])

checkBReview('坐标反射与幂的奇偶性',[
  [5637,3,'不变'],
  [5638,3,'-3'],
  [5639,2,'4'],
  [5640,3,'三'],
  [5641,2,'8'],
  [5642,2,'相反'],
  [5643,2,'4'],
  [5644,3,'5'],
  [5645,2,'42'],
  [5646,3,'10'],
  [5647,1,'相等'],
  [5648,3,'配对'],
  [5649,2,'零']
])

checkBReview('镜像与不等式的方向',[
  [5650,3,'-3'],
  [5651,3,'3'],
  [5652,2,'小于'],
  [5653,3,'大于'],
  [5654,2,'相反'],
  [5655,3,'递减'],
  [5656,3,'负'],
  [5657,4,'0.111'],
  [5658,4,'0.5'],
  [5659,2,'-4'],
  [5660,2,'值域'],
  [5661,1,'零'],
  [5662,-2,'-4']
])

checkBReview('奇偶性练习甲组',[
  [5663,2,'反例'],
  [5664,3,'必要'],
  [5665,1,'唯一'],
  [5666,2,'10'],
  [5667,2,'-4'],
  [5668,3,'28'],
  [5669,2,'负二'],
  [5670,3,'大于'],
  [5671,3,'小于'],
  [5672,2,'可以']
])

checkBReview('奇偶性练习乙组',[
  [5673,3,'相等'],
  [5674,2,'-26'],
  [5675,2,'偶'],
  [5676,2,'奇'],
  [5677,2,'偶'],
  [5678,3,'奇'],
  [5679,1,'既'],
  [5680,0,'偶'],
  [5681,2,'递减'],
  [5682,0,'零'],
  [5683,3,'6'],
  [5684,2,'递减'],
  [5685,2,'递增'],
  [5686,6,'一个']
])

checkBReview('函数综合练习甲组',[
  [5687,-3,'-33'],
  [5688,1,'排除'],
  [5689,15,'-224'],
  [5690,0,'上界'],
  [5691,1,'没有'],
  [5692,2,'正'],
  [5693,6,'-10'],
  [5694,7,'91'],
  [5695,2,'27'],
  [5696,-4,'-8'],
  [5697,2,'偶'],
  [5698,1,'不相等'],
  [5699,1,'奇'],
  [5700,1,'排除']
])

checkBReview('函数综合练习乙组',[
  [5701,0,'零'],
  [5702,3,'舍去'],
  [5703,2,'1'],
  [5704,5,'3'],
  [5705,3,'零'],
  [5706,1,'递减'],
  [5707,4,'0.5'],
  [5708,2,'相等'],
  [5709,3,'大于'],
  [5710,2,'偶'],
  [5711,3,'相等'],
  [5712,1,'最小'],
  [5713,-2,'两个']
])

checkBReview('函数综合练习丙组',[
  [5714,3,'最低'],
  [5715,4,'八'],
  [5716,2,'零'],
  [5717,2,'相反'],
  [5718,-4,'最小'],
  [5719,-4,'相等']
])

test('B 版九倍倒数的值域边界、三线包络和移动对称轴',async()=>{
  const {nineRoots,nineSum}=await import('../src/pages/studio/math/classroom/parityProofB.ts')
  const {lowerLine,limitedSquare}=await import('../src/pages/studio/math/classroom/lowestLineB.ts')
  for(let y=-10;y<=10;y++){
    const xs=nineRoots(y)
    assert.equal(xs.length,Math.abs(y)<6?0:Math.abs(y)===6?1:2)
    for(const x of xs)assert.ok(x!==0&&Math.abs(nineSum(x)-y)<1e-10)
  }
  for(let i=-120;i<=240;i++){
    const x=i/120
    const expected=x<1/3?4*x+1:x<2/3?x+2:4-2*x
    assert.ok(Math.abs(lowerLine(x)-expected)<1e-10&&lowerLine(x)<=8/3)
  }
  for(let n=-8;n<=2;n++){
    const {min,max,v}=limitedSquare(n/2)
    const heights=[1,1.5,2,2.5,3].map(x=>x*(x+n))
    assert.equal(min,Math.min(...heights))
    assert.equal(max,Math.max(...heights))
    assert.equal(v*(v+n),min)
  }
})

checkBReview('读图与符号分区',[
  [5720,1,'零点'],
  [5721,-2,'负值'],
  [5722,6,'端点'],
  [5723,-1,'负'],
  [5724,4,'不取'],
  [5725,6,'孤立']
])

checkBReview('二次曲线和三因式符号表',[
  [5726,3,'不含'],
  [5727,-2,'包含'],
  [5728,-1,'负二'],
  [5729,2,'空集'],
  [5730,2,'排除'],
  [5731,3,'只有'],
  [5732,0,'一个'],
  [5733,-2,'负'],
  [5734,2,'正'],
  [5735,1,'不取'],
  [5736,-1,'保留']
])

checkBReview('连续性与存在性',[
  [5737,2,'-1.5'],
  [5738,0,'一个'],
  [5739,2,'立方'],
  [5740,0,'三个'],
  [5741,1,'连续'],
  [5742,2,'两个'],
  [5743,2,'端点'],
  [5744,-1,'3'],
  [5745,4,'一半']
])

checkBReview('折半精度和边界条件',[
  [5746,3,'0.140625'],
  [5747,4,'0.125'],
  [5748,4,'不必'],
  [5749,3,'停止'],
  [5750,2,'精确'],
  [5751,4,'左端'],
  [5752,5,'4'],
  [5753,-2,'端点'],
  [5754,4,'两个']
])

checkBReview('有序查找与软件读数',[
  [5755,80,'15'],
  [5756,13,'不在'],
  [5757,4,'四'],
  [5758,-2,'零点'],
  [5759,2,'-1.77'],
  [5760,2,'未定义']
])

checkBReview('三二甲组前四题',[
  [5761,2,'三分之二'],
  [5762,1,'重根'],
  [5763,5,'四'],
  [5764,1,'挖'],
  [5765,1,'孤立'],
  [5766,-1,'不取'],
  [5767,4,'零'],
  [5768,-2,'严格大于零'],
  [5769,2,'至少'],
  [5770,2,'两个']
])

checkBReview('含参无根与奇偶零点',[
  [5771,2,'唯一'],
  [5772,1,'四'],
  [5773,0,'一次'],
  [5774,1,'重根'],
  [5775,-4,'无根'],
  [5776,2,'跳'],
  [5777,3,'零'],
  [5778,2,'相反']
])

checkBReview('三二乙组求根',[
  [5779,0,'零'],
  [5780,2,'重根'],
  [5781,2,'舍去'],
  [5782,0,'直线'],
  [5783,-9,'排除'],
  [5784,25,'2.5'],
  [5785,14,'矛盾'],
  [5786,3,'第三'],
  [5787,4,'唯一'],
  [5788,3,'异号'],
  [5789,3,'五次']
])

checkBReview('六种抛物线与解集',[
  [5790,1,'保留'],
  [5791,-3,'不取'],
  [5792,0,'零'],
  [5793,1,'左侧'],
  [5794,0,'外侧'],
  [5795,0,'除'],
  [5796,0,'全体'],
  [5797,0,'中间'],
  [5798,0,'空集'],
  [5799,0,'全体']
])

checkBReview('三二丙组参数边界',[
  [5800,0,'两个'],
  [5801,2,'右侧'],
  [5802,4,'等于二'],
  [5803,0,'二'],
  [5804,2,'零'],
  [5805,-4,'异号'],
  [5806,2,'大于一'],
  [5807,5,'平方'],
  [5808,5,'严格'],
  [5809,-1,'端点']
])

checkBReview('阶梯单价和模型约束',[
  [5810,220,'759'],
  [5811,260,'303.6'],
  [5812,300,'603.6'],
  [5813,260,'952.2'],
  [5814,39,'7.94'],
  [5815,39,'假设'],
  [5816,3,'33800'],
  [5817,3,'减少'],
  [5818,2,'相同']
])

checkBReview('围墙与平均成本',[
  [5819,10,'100'],
  [5820,20,'退化'],
  [5821,3,'9'],
  [5822,48,'144'],
  [5823,10,'60'],
  [5824,20,'900'],
  [5825,5,'最小']
])

checkBReview('比例基准与爆米花样本',[
  [5826,100,'99.96'],
  [5827,0,'2.16'],
  [5828,10,'八'],
  [5829,4,'80'],
  [5830,3,'负零点二'],
  [5831,4,'负二'],
  [5832,2,'81.25']
])

checkBReview('整数边际量和宣传费',[
  [5833,62,'74120'],
  [5834,62,'0'],
  [5835,100,'不能'],
  [5836,63,'相同'],
  [5837,1,'2440'],
  [5838,4,'68'],
  [5839,3,'100.6'],
  [5840,68,'663.6'],
  [5841,68,'46.24'],
  [5842,16,'16']
])

test('B 版图像零点、端点与参数边界',async()=>{
  const {profile,crossings}=await import('../src/pages/studio/math/classroom/zeroProfileB.ts')
  const {practiceProfile}=await import('../src/pages/studio/math/classroom/readSignsB.ts')
  const {triple}=await import('../src/pages/studio/math/classroom/rootCasesB.ts')
  const {parameterFor,inUnit}=await import('../src/pages/studio/math/classroom/rootConditionsB.ts')
  const {emptyDiscriminant}=await import('../src/pages/studio/math/classroom/zeroParameterB.ts')
  const {needsNegative}=await import('../src/pages/studio/math/classroom/solveZeroB.ts')
  const samples=Array.from({length:141},(_,i)=>i/10-7)
  assert.deepEqual(crossings,[-5,-3,-1,2,4,6])
  assert.deepEqual(samples.filter(x=>profile(x)===0),crossings)
  assert.deepEqual(samples.filter(x=>practiceProfile(x)===0),[-4,-2,1,3,4])
  assert.deepEqual(samples.filter(x=>triple(x)===0),[-2,-1,1])
  assert.equal(profile(6.1),undefined)
  assert.ok(practiceProfile(6)>0)
  for(const m of [...samples,-9,-10,1/3]){
    assert.equal(emptyDiscriminant(m)<0,m< -1||m>1/3)
    assert.equal(needsNegative(m),m> -9&&m< -1)
  }
  for(let i=0;i<=100;i++){
    const x=i/100,m=parameterFor(x)
    assert.ok(Math.abs(inUnit(m,x))<1e-12)
    assert.equal(-1/8<m&&m<1/2,i>0&&i<100)
  }
})

test('B 版二分长度停止、命中与有序查找的比较次数',async()=>{
  const {bisectB}=await import('../src/pages/studio/math/classroom/halveB.ts')
  const {cubicB}=await import('../src/pages/studio/math/classroom/continuousPathB.ts')
  const {accuracyCubic}=await import('../src/pages/studio/math/classroom/solveZeroB.ts')
  const {orderedSteps}=await import('../src/pages/studio/math/classroom/orderedSearchB.ts')
  for(const [f,l,r,e,expected] of [[cubicB,-2,0,1/8,-15/8],[accuracyCubic,-2,-1,.1,-1.4375]]){
    let calls=0
    const {rows,m,exact}=bisectB(x=>{calls++;return f(x)},l,r,e)
    assert.equal(m,expected)
    assert.equal(rows.length,4)
    assert.equal(calls,5)
    assert.equal(exact,false)
    for(const row of rows)assert.ok(f(row.l)*f(row.r)<0)
  }
  assert.ok(bisectB(x=>x*x-4,1,3,.01).exact)
  assert.throws(()=>bisectB(x=>x*x,-1,1,.1))
  assert.deepEqual(orderedSteps(13).map(s=>s.v),[27,11,16,12])
  for(let n=0;n<=100;n++){
    const steps=orderedSteps(n)
    assert.ok(steps.length<=4)
    assert.equal(steps.at(-1).v===n,[2,5,8,11,12,16,23,27,29,35,51,53,69,75,77].includes(n))
  }
})

test('B 版分段水费、围墙、爆裂率和离散最优的边界',async()=>{
  const {bill,revenue}=await import('../src/pages/studio/math/classroom/modelLabB.ts')
  const {garden,unitCost}=await import('../src/pages/studio/math/classroom/fencedGroundB.ts')
  const {popped}=await import('../src/pages/studio/math/classroom/sampleRatesB.ts')
  const {profit,marginal,campaign}=await import('../src/pages/studio/math/classroom/marginalB.ts')
  for(const [q,cost] of [[220,759],[260,952.2],[300,1145.4],[301,1151.23]])assert.ok(Math.abs(bill(q)-cost)<1e-9)
  assert.equal(revenue(3),33800)
  for(let n=0;n<=20;n++){
    assert.equal(garden(n).valid,n>0&&n<20)
    assert.equal(garden(n).area,100-(n-10)**2)
    if(n<=16)assert.ok(revenue(n)<=revenue(3))
  }
  for(let n=1;n<=200;n++)assert.ok(unitCost(n)>=60)
  for(const [t,r] of [[3,.7],[4,.8],[5,.5],[3.75,.8125]])assert.ok(Math.abs(popped(t)-r)<1e-9)
  assert.deepEqual(Array.from({length:100},(_,i)=>i+1).filter(n=>profit(n)>=74120),[62,63])
  assert.deepEqual([marginal(1),marginal(62),marginal(100)],[2440,0,undefined])
  assert.ok(Math.abs(campaign(46.24)-663.6)<1e-9)
})

checkBReview('苹果模型检验与报告',[
  [5843,25,'出售日'],
  [5844,5,'5份'],
  [5845,2,'开口向上'],
  [5846,8,'0.06'],
  [5847,3,'偏高'],
  [5848,6,'第6天'],
  [5849,5,'25天'],
  [5850,3,'3人']
])

test('B 版苹果的另一条曲线仅在最初三日与原模型吻合',async()=>{
  const {appleDay}=await import('../src/pages/studio/math/classroom/appleLabB.ts')
  const {deviation,otherStock,batchNet}=await import('../src/pages/studio/math/classroom/appleReportB.ts')
  for(let n=1;n<=10;n++){
    assert.equal(otherStock(n)===appleDay(n).stock,n<=3)
    assert.ok(Math.abs(appleDay(n).stock-otherStock(n)-deviation(n))<1e-12)
  }
  assert.equal(appleDay(4).stock,9.072)
  assert.ok(batchNet(7)<8*appleDay(29).net&&batchNet(8)>8*appleDay(29).net)
  assert.ok(Math.abs(deviation(8)-.06)<1e-12)
  assert.equal(appleDay(30).net,1)
})

test('B 版 140 页 B2 第一式为分式，负二取得最小值，零不在输入范围内',()=>{
  const lesson=lessons[3797-1]
  assert.equal(lesson.bookId,'1421001121201')
  assert.match(lesson.example(lesson.initial).steps.join(''),/四除以/)
  for(let n=1;n<=4;n++){
    const script=lesson.variation.calculate(n).steps.join('')
    assert.ok(script.includes('输出为'+n*n+'。'))
    assert.match(script,/最小值是一/)
    assert.match(script,/没有上界/)
  }
  assert.match(lessons[3796-1].example(lessons[3796-1].initial).steps.join(''),/唯一/)
})

checkBReview('静态模型的边界与检验',[
  [5851,12,'12个单位'],
  [5852,4,'40'],
  [5853,12,'重复'],
  [5854,100,'90%'],
  [5855,50,'刚好'],
  [5856,12,'60'],
  [5857,7,'0.7'],
  [5858,30,'透支'],
  [5859,15,'125'],
  [5860,5,'相同'],
  [5861,140,'8个']
])

checkBReview('从观测到模型的分工',[
  [5862,7,'7份'],
  [5863,2,'混在一起'],
  [5864,2,'6'],
  [5865,3,'18'],
  [5866,7,'多8'],
  [5867,3,'10份'],
  [5868,8,'4'],
  [5869,8,'4'],
  [5870,6,'4.5'],
  [5871,6,'12'],
  [5872,2,'两倍']
])

checkBReview('函数概念发展的例证',[
  [5873,4,'120度'],
  [5874,3,'7'],
  [5875,-2,'5'],
  [5876,3,'10'],
  [5877,-3,'3'],
  [5878,6,'12'],
  [5879,3,'4'],
  [5880,2,'唯一'],
  [5881,4,'无理'],
  [5882,8,'8个']
])

checkBReview('函数结构的六个联系',[
  [5883,6,'不等式'],
  [5884,2,'4'],
  [5885,3,'不同'],
  [5886,3,'递减'],
  [5887,2,'两个'],
  [5888,2,'开区间'],
  [5889,3,'缺少'],
  [5890,1,'冲突'],
  [5891,2,'同一个']
])

test('B 版 135–141 页的原有例题和复习题都能改参数并重算讲稿',()=>{
  for(const id of [...Array.from({length:46},(_,i)=>3767+i),...Array.from({length:8},(_,i)=>5252+i)]){
    const v=lessons[id-1].variation
    assert.ok(v,'缺少参数 '+id)
    const [,l,r,init]=v.control
    assert.deepEqual(v.calculate(init).steps,lessons[id-1].example(3).steps)
    assert.notDeepEqual(v.calculate(l).steps,v.calculate(r).steps,'讲稿未变 '+id)
  }
})

checkBReview('第三章复习题可操作的边界',[
  [3780,2,'舍去'],[3780,-3,'保留'],[3781,1,'0'],[3782,-3,'-1'],
  [3783,8,'-15'],[3784,2,'13'],[3785,3,'15'],[3786,3,'19'],[3787,2,'25'],
  [3788,10,'3'],[3789,10,'2'],[3790,-2,'相等'],[3791,4,'零点'],
  [3792,3,'根号二'],[3793,9,'3'],[3796,25,'零点'],[3802,3,'-5'],
  [3806,2,'一个'],[3806,3,'两个'],[3809,2,'二分之一'],
  [3810,2,'不取'],[3811,4,'3']
])

checkBReview('两根分居的完整条件',[
  [5892,3,'正负正'],
  [5893,7,'两个'],
  [5894,-2,'等于零'],
  [5895,8,'等于零'],
  [5896,6,'等于零'],
  [5897,-3,'符合'],
  [5898,3,'右端点'],
  [5899,2,'不能']
])

checkBReview('正整数幂实根证明',[
  [5900,4,'正数'],
  [5901,3,'零'],
  [5902,5,'跨过'],
  [5903,3,'78125'],
  [5904,4,'保留'],
  [5905,4,'一个'],
  [5906,3,'负根'],
  [5907,4,'绝对值'],
  [5908,0,'只有一个']
])

checkBReview('倒数换元与合法输入',[
  [5909,0,'分母为1'],
  [5910,0,'没有倒数'],
  [5911,2,'-0.5'],
  [5912,0,'无解'],
  [5913,3,'负']
])

checkBReview('集合导语和元素判断',[
  [5914,1,'黑桃'],
  [5915,6,'没有'],
  [5916,4,'数学'],
  [5917,-2,'负整数'],
  [5918,3,'属于'],
  [5919,20,'不属于'],
  [5920,-1,'成立'],
  [5921,4,'圆上'],
  [5922,-2,'相差'],
  [5923,175,'入选'],
  [5924,3,'不属于']
])

checkBReview('数集的运算与边界',[
  [5925,0,'去掉零'],
  [5926,4,'7'],
  [5927,5,'15'],
  [5928,3,'三分之一'],
  [5929,-2,'-5'],
  [5930,3,'不是整数'],
  [5931,0,'不能'],
  [5932,6,'5'],
  [5933,7,'7'],
  [5934,0,'不能'],
  [5935,1,'圆周率'],
  [5936,0,'1']
])

checkBReview('列举和描述集合',[
  [5937,6,'4行'],
  [5938,4,'四本'],
  [5939,2,'相同'],
  [5940,100,'101'],
  [5941,0,'一个'],
  [5942,6,'不取'],
  [5943,0,'不能'],
  [5944,2,'平行四边形'],
  [5945,-2,'-6'],
  [5946,3,'10'],
  [5947,1,'一'],
  [5948,0,'轴']
])

checkBReview('开闭端点逐题判断',[
  [5949,2,'不属于'],
  [5950,14,'属于'],
  [5951,4,'等号'],
  [5952,1,'不取'],
  [5953,-2,'属于'],
  [5954,0,'不属于'],
  [5955,10,'不属于'],
  [5956,4,'不属于'],
  [5957,6,'不属于'],
  [5958,4,'属于']
])

checkBReview('从判断归属到选表示法',[
  [5959,2,'自然数'],
  [5960,3,'无理数'],
  [5961,3,'不是整数'],
  [5962,4,'3.14'],
  [5963,-3,'负数'],
  [5964,9,'有理数'],
  [5965,2,'无限'],
  [5966,3,'4个'],
  [5967,-1,'空集'],
  [5968,2,'四种'],
  [5969,15,'13'],
  [5970,2,'两个'],
  [5971,749,'1498'],
  [5972,0,'矩形']
])

test('B 版第三章复习题的参数范围与实根位置独立核验',async()=>{
  const {splitB,quadraticB}=await import('../src/pages/studio/math/classroom/separateRootsB.ts')
  const {quotientB,inversePairB}=await import('../src/pages/studio/math/classroom/reciprocalReviewB.ts')
  const {coefficients}=await import('../src/pages/studio/math/classroom/powerProofB.ts')
  for(let i=-300;i<=500;i++){
    const a=i/100
    assert.equal(splitB(a),a> -2&&a< -1||a>3&&a<4)
    for(const [x,value] of [[0,(a+1)*(a-2)],[1,(a+2)*(a-4)],[2,a*(a-3)]])
      assert.ok(Math.abs(quadraticB(a,x)-value)<1e-10)
    if([0,1,-1].includes(a))assert.equal(inversePairB(a),undefined)
    else assert.ok(Math.abs(quotientB(a)+quotientB(1/a))<1e-9)
  }
  for(let n=2;n<=6;n++)assert.equal(coefficients(n).reduce((a,b)=>a+b),3**n-2**n)
})
test('B 版新模型与第一章按元素枚举验证',async()=>{
  const {firstPack,secondPack}=await import('../src/pages/studio/math/classroom/setEntryB.ts')
  const {factors24}=await import('../src/pages/studio/math/classroom/describeSetB.ts')
  const {primesBelow}=await import('../src/pages/studio/math/classroom/setExercisesAOneB.ts')
  const {market,distance}=await import('../src/pages/studio/math/classroom/modelPracticeB.ts')
  const {revised,spending}=await import('../src/pages/studio/math/classroom/incomeModelB.ts')
  assert.equal(new Set([...firstPack,...secondPack]).size,11)
  assert.deepEqual(factors24,[1,2,3,4,6,8,12,24])
  assert.deepEqual(primesBelow(15),[3,5,7,11,13])
  assert.equal(spending(50),50)
  assert.equal(revised(100),spending(100))
  assert.equal(spending(140)-revised(140),8)
  assert.equal(distance(12,1,4),30)
  for(let b=4;b<=12;b++){
    const {demand,supply}=market((24-b)/4,b)
    assert.equal(demand,supply)
  }
})

checkBReview('成员与条件',[
  [5973,0,'没有元素'],
  [5974,-3,'9'],
  [5975,-3,'在线上'],
  [5976,2019,'505'],
  [5977,11,'8种'],
  [5978,3,'等于1'],
  [5979,0,'空集'],
  [5980,3,'同时属于'],
  [5981,-8,'负10']
])

checkBReview('包含的两个方向',[
  [5982,6,'相等'],
  [5983,4,'反例'],
  [5984,2,'自身'],
  [5985,0,'相等'],
  [5986,1,'最外层'],
  [5987,2,'三种'],
  [5988,0,'必须'],
  [5989,4,'四个'],
  [5990,2,'负二'],
  [5991,0,'相等'],
  [5992,4,'多出'],
  [5993,1,'负1'],
  [5994,3,'取不到三'],
  [5995,5,'矩形']
])

checkBReview('子集的列举与边界',[
  [5996,4,'16'],
  [5997,5,'属于'],
  [5998,2,'真包含'],
  [5999,3,'相等'],
  [6000,0,'真子集'],
  [6001,2,'负2'],
  [6002,3,'三分之一'],
  [6003,1,'负'],
  [6004,2,'无理数'],
  [6005,3,'真子集'],
  [6006,3,'真包含'],
  [6007,-1,'相等'],
  [6008,2,'相同'],
  [6009,16,'全部选中'],
  [6010,0,'负一'],
  [6011,8,'排除'],
  [6012,-1,'相等'],
  [6013,3,'12']
])

checkBReview('并与交的运算',[
  [6014,70,'可以'],
  [6015,5,'3、4、5'],
  [6016,0,'原点'],
  [6017,1,'不变'],
  [6018,3,'三'],
  [6019,4,'空集'],
  [6020,5,'丢掉'],
  [6021,-3,'负3'],
  [6022,4,'空集'],
  [6023,2,'都不取'],
  [6024,3,'正方形'],
  [6025,0,'轴上'],
  [6026,70,'不用'],
  [6027,3,'一次'],
  [6028,2,'交换'],
  [6029,4,'四'],
  [6030,3,'不变'],
  [6031,5,'增加'],
  [6032,-2,'取到'],
  [6033,-2,'三'],
  [6034,0,'零']
])

checkBReview('补集与分配律',[
  [6035,4,'24'],
  [6036,0,'不重叠'],
  [6037,3,'校外'],
  [6038,6,'2、4、6'],
  [6039,1,'全集'],
  [6040,5,'空集'],
  [6041,3,'原来'],
  [6042,7,'3、4、5、6、7'],
  [6043,7,'0、4、5、6、7'],
  [6044,7,'0、3、4、5、6、7'],
  [6045,7,'1、2'],
  [6046,-1,'包括负1'],
  [6047,2,'不包括'],
  [6048,7,'入选'],
  [6049,0,'不入选']
])

checkBReview('从运算反求集合',[
  [6050,2,'两种'],
  [6051,4,'六种'],
  [6052,2,'严格大于2'],
  [6053,2,'零'],
  [6054,2,'两门'],
  [6055,2,'4人'],
  [6056,9,'0、4'],
  [6057,9,'0、1、2、7、8'],
  [6058,7,'不含'],
  [6059,7,'不变'],
  [6060,7,'实数'],
  [6061,0,'空集'],
  [6062,1,'空集'],
  [6063,8,'八'],
  [6064,-2,'奇数'],
  [6065,-3,'偶数'],
  [6066,-1,'负一'],
  [6067,3,'恰好'],
  [6068,4,'缺少四']
])

checkBReview('区间关系与两两运算',[
  [6069,4,'5'],
  [6070,15,'13'],
  [6071,40,'39'],
  [6072,2,'三分之四'],
  [6073,2,'数'],
  [6074,2,'属于'],
  [6075,2,'真子集'],
  [6076,10,'不是实数'],
  [6077,10,'子集'],
  [6078,10,'真子集'],
  [6079,2,'素数'],
  [6080,0,'真包含'],
  [6081,3,'无理数'],
  [6082,3,'内部'],
  [6083,2,'菱形'],
  [6084,2,'平行四边形'],
  [6085,10,'3、5、7'],
  [6086,10,'1、2、3、5、7、9'],
  [6087,3,'3、4'],
  [6088,6,'6、7'],
  [6089,5,'空集'],
  [6090,7,'6、7'],
  [6091,9,'8、9'],
  [6092,5,'缺少五'],
  [6093,3,'甲包含于乙'],
  [6094,3,'乙包含于甲'],
  [6095,1,'内层'],
  [6096,1,'外层'],
  [6097,2,'负三']
])

checkBReview('三组运算和两条补集公式',[
  [6098,4,'剩下4'],
  [6099,8,'6、8'],
  [6100,5,'0、2、4、5、6'],
  [6101,6,'4、5、6'],
  [6102,8,'八种'],
  [6103,1,'空集'],
  [6104,4,'第四和第五'],
  [6105,3,'1、2、6、7、8'],
  [6106,7,'1、2、3、5、6'],
  [6107,2,'1、2、6'],
  [6108,4,'6、7、8'],
  [6109,4,'排除'],
  [6110,6,'保留'],
  [6111,4,'零和二'],
  [6112,3,'0、1、2'],
  [6113,4,'等于负一']
])

checkBReview('阴影与含参集合',[
  [6114,4,'只在甲'],
  [6115,4,'恰好'],
  [6116,1,'矩形'],
  [6117,1,'根号三'],
  [6118,0,'零'],
  [6119,1,'端点'],
  [6120,1,'漏掉一'],
  [6121,2,'真子集'],
  [6122,2,'等于甲']
])

checkBReview('命题与判真',[
  [6123,3,'真假'],
  [6124,40,'补角'],
  [6125,3,'正三'],
  [6126,10,'100'],
  [6127,2,'小于零'],
  [6128,3,'平行'],
  [6129,0,'经过'],
  [6130,0,'相等'],
  [6131,2,'真命题'],
  [6132,1,'属于'],
  [6133,7,'奇数']
])

checkBReview('全称与存在',[
  [6134,0,'非负'],
  [6135,2,'三分之二'],
  [6136,-2,'非零'],
  [6137,0,'自然数'],
  [6138,0,'零'],
  [6139,2,'两个'],
  [6140,3,'勾股'],
  [6141,0,'假'],
  [6142,2,'9'],
  [6143,-1,'成立'],
  [6144,0,'负1'],
  [6145,0,'至少'],
  [6146,0,'反例'],
  [6147,-1,'负1'],
  [6148,3,'矛盾'],
  [6149,4,'12'],
  [6150,-2,'负1']
])

checkBReview('真假命题练习甲',[
  [6151,2,'无理数'],
  [6152,1,'相等'],
  [6153,2,'9'],
  [6154,0,'空集'],
  [6155,2,'反例'],
  [6156,0,'没有实根'],
  [6157,2,'根号二'],
  [6158,6,'反例'],
  [6159,0,'假'],
  [6160,-2,'负2'],
  [6161,0,'负二'],
  [6162,1,'无解'],
  [6163,-2,'零'],
  [6164,1,'相等'],
  [6165,-7,'左端'],
  [6166,-1,'两个']
])

test('B 版含参集合、余数、重计和等号边界逐项验算',()=>{
  const line=(id,n)=>lessons[id-1].variation.calculate(n).steps.join('')
  for(let n=2014;n<=2021;n++){
    assert.equal(line(5976,n).includes('正好分完'),(n+1)%4===0)
  }
  for(let n=-9;n<=0;n++){
    assert.equal(line(5981,n).includes('确实含'),[-1,-8].includes(n))
  }
  for(let n=0;n<=8;n++){
    const groupA=Array.from({length:20},(_,i)=>i)
    const groupB=Array.from({length:8},(_,i)=>20-n+i)
    assert.ok(line(6035,n).includes('实际共有'+new Set([...groupA,...groupB]).size+'人'))
  }
  for(let n=-4;n<=12;n++){
    assert.equal(line(6113,n).includes('禁取'),-n/4> -1)
  }
  for(let n=0;n<=9;n++){
    assert.equal(line(6133,n).includes('命题为真'),(367895326013210+n)%6===0)
  }
})

checkBReview('命题的见证与反例',[
  [6167,2,'负3'],
  [6168,4,'最大值'],
  [6169,2,'实数'],
  [6170,2,'梯形'],
  [6171,0,'空集'],
  [6172,0,'至少'],
  [6173,1,'反例'],
  [6174,0,'成立'],
  [6175,2,'无理数'],
  [6176,0,'存在'],
  [6177,4,'1'],
  [6178,0,'相等'],
  [6179,3,'26'],
  [6180,1,'允许'],
  [6181,-1,'负一']
])

checkBReview('命题否定的真值',[
  [6182,3,'负3'],
  [6183,3,'假'],
  [6184,0,'自然数'],
  [6185,-1,'非负'],
  [6186,3,'不存在'],
  [6187,1,'二'],
  [6188,0,'小于负一'],
  [6189,1,'等号'],
  [6190,30,'六十'],
  [6191,0,'原点'],
  [6192,-2,'4']
])

checkBReview('否定练习与量词范围',[
  [6193,3,'假'],
  [6194,4,'原命题为假'],
  [6195,3,'分母'],
  [6196,60,'反例'],
  [6197,3,'不含三'],
  [6198,1,'顶点'],
  [6199,2,'8'],
  [6200,60,'至少'],
  [6201,-2,'负2'],
  [6202,-1,'零'],
  [6203,0,'最小值'],
  [6204,-1,'不能取']
])

checkBReview('推出与必要条件',[
  [6205,2,'平行'],
  [6206,6,'3'],
  [6207,6,'不能'],
  [6208,2,'方向'],
  [6209,4,'必要'],
  [6210,2,'非空'],
  [6211,-2,'实数'],
  [6212,3,'正方形'],
  [6213,-1,'负一'],
  [6214,2,'包含'],
  [6215,3,'北京'],
  [6216,-1,'一次函数'],
  [6217,4,'相等'],
  [6218,0,'不是'],
  [6219,3,'垂直'],
  [6220,1,'可以申请'],
  [6221,1,'不能断定'],
  [6222,1,'其他']
])

checkBReview('等价与数学定义',[
  [6223,6,'不必要'],
  [6224,1,'不充分'],
  [6225,0,'非负'],
  [6226,2,'相等'],
  [6227,-1,'等角'],
  [6228,-2,'相反数'],
  [6229,60,'六十'],
  [6230,-2,'反例'],
  [6231,-1,'必要'],
  [6232,0,'二次'],
  [6233,3,'平分'],
  [6234,3,'必要'],
  [6235,-1,'非正'],
  [6236,0,'零'],
  [6237,30,'互推']
])

checkBReview('条件分类与量词习题',[
  [6238,0,'充分'],
  [6239,4,'等价'],
  [6240,1,'必要'],
  [6241,-2,'负二'],
  [6242,4,'充要'],
  [6243,2,'面积'],
  [6244,1,'一'],
  [6245,0,'等于'],
  [6246,5,'25'],
  [6247,-1,'负2'],
  [6248,4,'360'],
  [6249,-3,'3'],
  [6250,1,'等号'],
  [6251,2,'整数'],
  [6252,3,'有理数'],
  [6253,0,'不可能'],
  [6254,0,'反例'],
  [6255,-2,'相反数'],
  [6256,1,'大边'],
  [6257,4,'最小'],
  [6258,6,'素数']
])

checkBReview('逻辑式变形与反例',[
  [6259,3,'负一'],
  [6260,30,'中点'],
  [6261,1,'平方和'],
  [6262,3,'25'],
  [6263,2,'加一'],
  [6264,2,'减一'],
  [6265,4,'为零'],
  [6266,0,'充分'],
  [6267,-2,'必要'],
  [6268,0,'零'],
  [6269,0,'一个'],
  [6270,3,'不能取'],
  [6271,0,'成立'],
  [6272,3,'平方'],
  [6273,0,'等于一'],
  [6274,1,'见证'],
  [6275,1,'八'],
  [6276,2,'9']
])

checkBReview('集合结构与理性思维',[
  [6277,2,'三种'],
  [6278,3,'不相交'],
  [6279,6,'并集'],
  [6280,7,'反例'],
  [6281,4,'充要'],
  [6282,5,'面食'],
  [6283,1,'丹麦'],
  [6284,6,'样本']
])

checkBReview('复习题逐项核验',[
  [6285,4,'都选'],
  [6286,3,'第三座'],
  [6287,1,'属于'],
  [6288,4,'缺少'],
  [6289,1,'三'],
  [6290,2,'两组'],
  [6291,0,'零'],
  [6292,1,'重复'],
  [6293,0,'右边'],
  [6294,4,'四种']
])

test('B 版量词边界、立方拆分和集合的独立验算',()=>{
  const line=(id,n)=>lessons[id-1].variation.calculate(n).steps.join('')
  for(let n=2;n<=5;n++){
    const blocks=(n-1)*(n*n+n+1)
    assert.ok(line(6179,n).includes('剩下的体积是'+blocks+'。'))
  }
  for(let n=-3;n<=3;n++){
    const sample=Array.from({length:17},(_,j)=>j/2-4)
    assert.equal(line(6180,n).includes('会碰到禁区'),sample.some(x=>x>=n&&x*x<1))
    const roots=sample.filter(x=>x<=n&&x*x===1)
    assert.ok(line(6181,n).includes('有'+roots.length+'个根'))
    assert.equal(line(6204,n).includes('当前满足'),sample.filter(x=>x>=n&&x<=n+1).every(x=>x+1>0))
  }
  for(let n=3;n<=8;n++)assert.ok(line(6248,n).includes('内角和为'+(180*n-360)+'度'))
  for(let n=1;n<=6;n++)assert.equal(line(6265,n).includes('不能做除法'),!Number.isFinite(n/(4-n)))
  for(let n=0;n<=4;n++){
    const right=new Set([1+n,2+n,3+n])
    const overlap=[1,2,3].filter(x=>right.has(x))
    assert.equal(line(6278,n).includes('不相交'),overlap.length===0)
    assert.equal(line(6278,n).includes('两组相等'),overlap.length===3)
  }
  for(let n=-1;n<=1;n++){
    const left=new Set([0,-1,2*n]),right=new Set([n-1,-Math.abs(n),n+1])
    assert.equal(line(6293,n).includes('两行成员相同'),left.size===right.size&&[...left].every(v=>right.has(v)))
  }
})

checkBReview('核对函数表中的负号',[
  [6295,-1,'4'],
  [6296,2,'不在值域'],
  [6297,3,'9'],
  [6298,2,'二分之一'],
  [6299,-2,'负一'],
  [6300,0,'零'],
  [6301,3,'正数']
])

test('B 版第 97 页 A6 只在十七个离散输入处有交点',()=>{
  const line=lessons[5547].variation.calculate
  for(let i=0;i<=32;i++){
    const step=line(i).steps[1]
    assert.ok(step.includes(i%2?'没有记录':'第'+(1+i/2)+'个点'),step)
  }
})

function checkPepAudio(first,cases,book='1212001301245'){
  test((book==='1212001301245'?'PEP':'精通')+' 三上听说 '+first,async()=>{
    const {narration}=await import('../src/pages/studio/math/classroom/narration.ts')
    for(const [id,unit,word,hint] of cases){
      const l=lessons[id-1]
      assert.equal(l.bookId,book)
      assert.equal(l.unitName,unit)
      const {steps,model}=l.example(l.initial)
      const lines=narration(l,steps,model.labels)
      assert.ok(lines.some(s=>s.split('\n')[0].includes(word)),id+' '+word)
      assert.ok(steps.join('').includes(hint),id+' '+hint)
      assert.equal(new Set(lines).size,3)
    }
  })
}

checkPepAudio(6302,[
  [6302,'Unit 1','Wave','手腕'],
  [6303,'Unit 1','eyes','目光'],
  [6304,'Unit 1','ear','耳朵'],
  [6305,'Unit 1','mouth','微笑'],
  [6306,'Unit 1','arm','手臂'],
  [6307,'Unit 1','Listen','听']
])

checkPepAudio(6308,[
  [6308,'Unit 3','run','跑'],
  [6309,'Unit 3','sleep','睡'],
  [6310,'Unit 3','sing','唱'],
  [6311,'Unit 3','hop','后腿'],
  [6312,'Unit 3','swim','尾巴'],
  [6313,'Unit 5','Sit','坐下'],
  [6314,'Unit 5','Turn','转'],
  [6315,'Unit 5','ground','地面'],
  [6316,'Unit 5','Jump','落地']
])

checkPepAudio(6317,[
  [6317,'Unit 1','smile','挥手'],
  [6318,'Unit 1','listen','眼睛'],
  [6319,'Unit 1','try','帮助'],
  [6320,'Unit 2','brother','六人'],
  [6321,'Unit 2','grandparents','上一辈'],
  [6322,'Unit 2','sister','妹妹'],
  [6323,'Unit 3','monkeys','三种'],
  [6324,'Unit 3','fish','四种'],
  [6325,'Unit 3','wild','野生'],
  [6326,'Unit 4','apples','苹果'],
  [6327,'Unit 4','grapes','葡萄'],
  [6328,'Unit 4','Water','浇水'],
  [6329,'Unit 5','Green','绿色'],
  [6330,'Unit 5','black','黑色'],
  [6331,'Unit 5','yellow','黄色'],
  [6332,'Unit 6','soon','五岁'],
  [6333,'Unit 6','five','下午'],
  [6334,'Unit 6','date','日期']
])

checkPepAudio(6335,[
  [6335,'Unit 1','dog','首音'],
  [6336,'Unit 1','can','首音'],
  [6337,'Unit 1','bed','首音'],
  [6338,'Unit 1','ant','首音'],
  [6339,'Unit 2','hat','首音'],
  [6340,'Unit 2','fish','首音'],
  [6341,'Unit 2','good','首音'],
  [6342,'Unit 2','elephant','首音'],
  [6343,'Unit 3','in','首音'],
  [6344,'Unit 3','leg','首音'],
  [6345,'Unit 3','jump','首音'],
  [6346,'Unit 3','kid','首音'],
  [6347,'Unit 4','on','首音'],
  [6348,'Unit 4','man','首音'],
  [6349,'Unit 4','no','首音'],
  [6350,'Unit 4','pan','首音'],
  [6351,'Unit 5','rat','首音'],
  [6352,'Unit 5','tall','首音'],
  [6353,'Unit 5','up','首音'],
  [6354,'Unit 5','sun','首音'],
  [6355,'Unit 5','question','首音'],
  [6356,'Unit 6','yum','首音'],
  [6357,'Unit 6','zebra','首音'],
  [6358,'Unit 6','water','首音'],
  [6359,'Unit 6','vest','首音'],
  [6360,'Unit 6','fox','尾音'],
  [6361,'Unit 6','quiz','尾音']
])

checkPepAudio(6362,[
  [6362,'Unit 1','turn','轮流'],
  [6363,'Unit 1','hand','帮助'],
  [6364,'Unit 2','share','分享'],
  [6365,'Unit 2','cousins','表亲'],
  [6366,'Unit 2','brothers','复数'],
  [6367,'Unit 3','tall','高度'],
  [6368,'Unit 3','fast','快'],
  [6369,'Unit 3','small','大小'],
  [6370,'Unit 3','big','大象'],
  [6371,'Unit 3','eat','熊猫'],
  [6372,'Unit 3','sing','唱'],
  [6373,'Unit 4','air','空气'],
  [6374,'Unit 4','plant','种下'],
  [6375,'Unit 4','flowers','花'],
  [6376,'Unit 4','give','给'],
  [6377,'Unit 5','No','禁止'],
  [6378,'Unit 5','Go','通行'],
  [6379,'Unit 5','again','再用'],
  [6380,'Unit 5','careful','当心']
])

checkPepAudio(6381,[
  [6381,'Unit 6','ten','脚趾'],
  [6382,'Unit 6','eyes','八只'],
  [6383,'Unit 6','wings','翅膀'],
  [6384,'Unit 6','clock','七点'],
  [6385,'Unit 6','bananas','香蕉'],
  [6386,'Unit 6','more','再'],
  [6387,'Revision','calling','电话'],
  [6388,'Revision','black','黑猫'],
  [6389,'Revision','ask','家长'],
  [6390,'Revision','arm','手臂'],
  [6391,'Revision','ear','耳朵'],
  [6392,'Revision','mouth','嘴'],
  [6393,'Revision','cats','猫'],
  [6394,'Revision','flowers','浇水'],
  [6395,'Revision','apples','苹果'],
  [6396,'Revision','grapes','葡萄'],
  [6397,'Revision','bear','熊'],
  [6398,'Revision','play','邀请'],
  [6399,'Revision','quiet','音量']
])

checkPepAudio(6400,[
  [6400,'Unit 1','bad','坏'],
  [6401,'Unit 1','cab','出租车'],
  [6402,'Unit 1','dad','爸爸'],
  [6403,'Unit 2','bed','床'],
  [6404,'Unit 2','fed','喂'],
  [6405,'Unit 2','gab','聊'],
  [6406,'Unit 2','had','过去'],
  [6407,'Unit 3','big','大'],
  [6408,'Unit 3','dig','挖'],
  [6409,'Unit 3','Jim','人名'],
  [6410,'Unit 3','lab','实验室'],
  [6411,'Unit 3','led','带路'],
  [6412,'Unit 4','nod','点头'],
  [6413,'Unit 4','hop','跳'],
  [6414,'Unit 4','men','两位'],
  [6415,'Unit 4','nap','小睡'],
  [6416,'Unit 4','pig','猪'],
  [6417,'Unit 5','cut','剪'],
  [6418,'Unit 5','quit','退出'],
  [6419,'Unit 5','rot','腐烂'],
  [6420,'Unit 5','set','摆好'],
  [6421,'Unit 5','tap','轻敲'],
  [6422,'Unit 5','tub','浴缸'],
  [6423,'Unit 6','wet','湿'],
  [6424,'Unit 6','yes','肯定'],
  [6425,'Unit 6','yum','好吃']
])

checkPepAudio(6426,[
  [6426,'Unit 1','Lisa Miller','姓在前'],
  [6427,'Unit 1','Andy Clark','英文名'],
  [6428,'Unit 1','Sofia Smith','提问'],
  [6429,'Unit 1','Harry White','第四组'],
  [6430,'Unit 1','Sofia','下午'],
  [6431,'Unit 1','Xinxin','晚上'],
  [6432,'Unit 1','Haoran','上午'],
  [6433,'Unit 1','Good morning','晨光'],
  [6434,'Unit 1','Bye','离开'],
  [6435,'Unit 1','Mr Li','问姓名'],
  [6436,'Unit 1','Goodbye','挥手'],
  [6437,'Unit 1','Dad','见面'],
  [6438,'Unit 1','Good night','睡觉']
],'1212001301244')

checkPepAudio(6439,[
  [6439,'Unit 2','pencil box','末尾'],
  [6440,'Unit 2','schoolbag','背带'],
  [6441,'Unit 2','sharpener','圆孔'],
  [6442,'Unit 2','ruler','刻度'],
  [6443,'Unit 2','crayon','蜡笔'],
  [6444,'Unit 2','eraser','橡皮'],
  [6445,'Unit 2','pen','钢笔'],
  [6446,'Unit 3','ball','滚'],
  [6447,'Unit 3','doll','娃娃'],
  [6448,'Unit 3','kite','风筝'],
  [6449,'Unit 3','cat','猫'],
  [6450,'Unit 3','dog','狗'],
  [6451,'Unit 3','bike','两轮'],
  [6452,'Unit 3','bus','车窗'],
  [6453,'Revision 1','bus','展示'],
  [6454,'Revision 1','ruler','借用'],
  [6455,'Revision 1','doll','电话']
],'1212001301244')

checkPepAudio(6456,[
  [6456,'Unit 4','mouth','嘴'],
  [6457,'Unit 4','hair','上方'],
  [6458,'Unit 4','ear','侧面'],
  [6459,'Unit 4','eye','眼睛'],
  [6460,'Unit 4','nose','鼻子'],
  [6461,'Unit 4','short','个子'],
  [6462,'Unit 4','long hair','长发'],
  [6463,'Unit 4','big ears','耳朵'],
  [6464,'Unit 4','Lisa','名字'],
  [6465,'Unit 4','short hair','短发'],
  [6466,'Unit 4','big eyes','第一人称'],
  [6467,'Unit 4','big nose','鼻子'],
  [6468,'Unit 4','tall','身高'],
  [6469,'Revision 2','Jiaming','身高']
],'1212001301244')

checkPepAudio(6470,[
  [6470,'Unit 5','tea','爸爸'],
  [6471,'Unit 5','Milk','牛奶'],
  [6472,'Unit 5','juice','吸管'],
  [6473,'Unit 5','lemons','柠檬'],
  [6474,'Unit 5','apples','其他'],
  [6475,'Unit 5','grapes','葡萄'],
  [6476,'Unit 6','cake','蛋糕'],
  [6477,'Unit 6','noodles','面条'],
  [6478,'Unit 6','soup','汤'],
  [6479,'Unit 6','bread','面包'],
  [6480,'Unit 6','potato','土豆'],
  [6481,'Unit 6','Fish','鱼'],
  [6482,'Unit 6','chicken','鸡肉'],
  [6483,'Revision 2','Rice','米饭'],
  [6484,'Revision 2','eggs','西红柿'],
  [6485,'Revision 2','Milk','牛奶'],
  [6486,'Unit 6','milk','妈妈'],
  [6487,'Unit 6','Fish','爸爸'],
  [6488,'Unit 6','bananas','两种水果']
],'1212001301244')

checkPepAudio(6489,[
  [6489,'Unit 1','apple','苹果'],
  [6490,'Unit 1','bye','告别'],
  [6491,'Unit 1','cat','小猫'],
  [6492,'Unit 1','dog','小狗'],
  [6493,'Unit 2','egg','鸡蛋'],
  [6494,'Unit 2','face','脸'],
  [6495,'Unit 2','good','好'],
  [6496,'Unit 2','hair','头发'],
  [6497,'Unit 3','ink','墨水'],
  [6498,'Unit 3','jigsaw','拼图'],
  [6499,'Unit 3','kite','风筝'],
  [6500,'Unit 3','listen','倾听'],
  [6501,'Unit 4','mouth','嘴'],
  [6502,'Unit 4','nose','鼻子'],
  [6503,'Unit 4','open','打开'],
  [6504,'Unit 4','pen','钢笔'],
  [6505,'Unit 5','quiet','安静'],
  [6506,'Unit 5','rice','米饭'],
  [6507,'Unit 5','sing','唱歌'],
  [6508,'Unit 5','tea','茶'],
  [6509,'Unit 5','up','向上'],
  [6510,'Unit 6','vegetables','蔬菜'],
  [6511,'Unit 6','water','水'],
  [6512,'Unit 6','box','盒子'],
  [6513,'Unit 6','yes','肯定'],
  [6514,'Unit 6','zoo','动物园']
],'1212001301244')

checkPepAudio(6515,[
  [6515,'Unit 1','Miss Wu','姓'],
  [6516,'Unit 1','Harry','第二位'],
  [6517,'Unit 1','Jiaming','问题'],
  [6518,'Unit 1','Stand up','起立'],
  [6519,'Unit 1','Sit down','坐下'],
  [6520,'Unit 1','afternoon','下午'],
  [6521,'Unit 1','Zhao','姓'],
  [6522,'Unit 1','Miller','名'],
  [6523,'Unit 2','schoolbag','书包'],
  [6524,'Unit 2','pencil box','文具盒'],
  [6525,'Unit 2','ruler','借'],
  [6526,'Unit 2','welcome','道谢'],
  [6527,'Unit 2','pencil','没有'],
  [6528,'Unit 2','in','里面'],
  [6529,'Unit 2','ruler','三件'],
  [6530,'Unit 2','eraser','元音'],
  [6531,'Unit 2','them','六件'],
  [6532,'Revision 1','China','地点'],
  [6533,'Revision 1','share','分享']
],'1212001301244')

checkPepAudio(6534,[
  [6534,'Unit 3','birthday','生日'],
  [6535,'Unit 3','doll','揭开'],
  [6536,'Unit 3','jigsaw','拼图'],
  [6537,'Unit 3','doll','玩偶'],
  [6538,'Unit 3','cat','可爱'],
  [6539,'Unit 3','bike','自行车'],
  [6540,'Unit 3','Yaoyao','叙述者'],
  [6541,'Unit 3','Lisa','公共汽车'],
  [6542,'Unit 3','often','轮流'],
  [6543,'Unit 3','share','分享'],
  [6544,'Unit 3','help','分工'],
  [6545,'Unit 3','busy','忙'],
  [6546,'Unit 3','panda','熊猫'],
  [6547,'Unit 4','His hair','头发'],
  [6548,'Unit 4','nose','耳朵'],
  [6549,'Unit 4','your ear','自己'],
  [6550,'Revision 2','bikes','多辆']
],'1212001301244')

checkPepAudio(6551,[
  [6551,'Unit 5','juice','果汁'],
  [6552,'Unit 5','milk','牛奶'],
  [6553,'Unit 5','tea','爸爸'],
  [6554,'Unit 5','water','水'],
  [6555,'Unit 5','oranges','橙子'],
  [6556,'Unit 5','lemons','柠檬'],
  [6557,'Unit 5','apples','苹果'],
  [6558,'Unit 5','bananas','香蕉'],
  [6559,'Unit 5','grapes','葡萄'],
  [6560,'Unit 5','oranges','橙子'],
  [6561,'Unit 5','lemons','柠檬'],
  [6562,'Unit 5','ice cream','同意'],
  [6563,'Unit 5','fruit','水果'],
  [6564,'Unit 5','salad','沙拉'],
  [6565,'Unit 6','noodles','面条'],
  [6566,'Unit 6','egg','鸡蛋'],
  [6567,'Unit 6','eggs','转折'],
  [6568,'Unit 6','bread','面包'],
  [6569,'Unit 6','hungry','饿'],
  [6570,'Unit 6','fish','鱼'],
  [6571,'Unit 6','tomatoes','提议'],
  [6572,'Unit 6','dinner','晚餐'],
  [6573,'Unit 6','lunch','午餐'],
  [6574,'Revision 2','potatoes','土豆'],
  [6575,'Revision 2','salad','两种'],
  [6576,'Revision 2','like','喜欢']
],'1212001301244')

checkPepAudio(6577,[
  [6577,'Unit 1','Letter A','中格'],
  [6578,'Unit 1','Letter B','左边'],
  [6579,'Unit 1','Letter C','开口'],
  [6580,'Unit 1','Letter D','右边'],
  [6581,'Unit 2','Letter E','横线'],
  [6582,'Unit 2','Letter F','顶部'],
  [6583,'Unit 2','Letter G','下格'],
  [6584,'Unit 2','Letter H','长竖'],
  [6585,'Unit 3','red','大写'],
  [6586,'Unit 3','blue','小写'],
  [6587,'Unit 3','Letter K','斜线'],
  [6588,'Revision 1','A B','前四'],
  [6589,'Revision 1','E F','第二段'],
  [6590,'Revision 1','I J','第三段'],
  [6591,'Unit 4','Letter A','开始'],
  [6592,'Unit 4','Letter E','第五'],
  [6593,'Unit 4','Letter I','圆点'],
  [6594,'Unit 4','Letter M','十六'],
  [6595,'Revision 2','Letter W','双写'],
  [6596,'Revision 2','Letter W','结尾'],
  [6597,'Revision 2','bus','车'],
  [6598,'Revision 2','pen','笔']
],'1212001301244')

checkPepAudio(6599,[
  [6599,'Unit 1','Hello','回应'],
  [6600,'Unit 1','Owl','名字'],
  [6601,'Unit 2','sharpen','卷笔刀'],
  [6602,'Unit 2','best','本领'],
  [6603,'Unit 4','strong','力气'],
  [6604,'Unit 4','butterfly','蝴蝶'],
  [6605,'Unit 4','turtle','乌龟'],
  [6606,'Unit 4','friends','伙伴'],
  [6607,'Unit 5','cookies','饼干'],
  [6608,'Unit 5','cake','蛋糕'],
  [6609,'Unit 5','bananas','香蕉'],
  [6610,'Unit 5','angry','生气'],
  [6611,'Unit 5','pears','梨'],
  [6612,'Unit 6','cheese','奶酪'],
  [6613,'Unit 6','again','再次']
],'1212001301244')

test('一下第一单元原图练习按页登记，描面与错缝墙答案单独核对',async()=>{
  const {bookPlans}=await import('../src/pages/studio/math/classroom/bookPlans.ts')
  const rows=bookPlans['1221001102241']
  for(const [id,p,answer] of [[6614,1,'长方形'],[6619,2,'窗户'],[6620,2,'长方形'],[6623,6,'平行四边形'],[6624,6,'长方体'],[6625,6,'三角'],[6626,6,'圆锥'],[6627,6,'正方形'],[6628,6,'倒'],[6629,6,'八块'],[6630,7,'半圆'],[6631,7,'正方形']]){
    const l=lessons[id-1]
    assert.equal(l?.bookId,'1221001102241',String(id))
    assert.ok(rows.some(([unit,page,,ids])=>unit==='第一单元'&&page===String(p)&&ids.includes(id)))
    assert.ok(l.example(l.initial).steps.join('').includes(answer),l.title)
  }
})

test('一下第二单元转盘、移动格、减法表和两步跳的算式与答案',()=>{
  for(const [id,start,end,d] of [[6638,2,9,9],[6639,11,18,-9],[6640,10,17,-8],[6641,11,16,-7],[6642,11,15,-6]]){
    const {control,calculate}=lessons[id-1].variation
    assert.deepEqual(control.slice(1,3),[start,end])
    for(let n=start;n<=end;n++)assert.ok(calculate(n).steps[2].includes('等于'+(n+d)+'，'))
  }
  for(const [id,answers] of [[6643,[1,5,4,8,10,3,6,9,7,2]],[6644,[3,6,9,2,4,10,5,7,11,8]]]){
    answers.forEach((value,i)=>assert.match(lessons[id-1].variation.calculate(i+1).steps[2],new RegExp('还剩'+value+'颗')))
  }
  let pos=0
  for(let x=12;x<=16;x++)for(let y=7;y>x-10;y--){
    assert.equal(lessons[6670].variation.calculate(++pos).steps[2],'填入'+x+'减'+y+'，差是'+(x-y)+'。')
  }
  assert.equal(pos,15)
  ;[1,6,4,0,4,12,14,18,7,2,13,10,7,6,6,6,16].forEach((n,i)=>{
    const l=lessons[6673+i]
    assert.ok(l.example(l.initial).steps[2].includes('最后到'+n+'。'),l.title)
  })
})

test('一下第三、四单元补数字时允许多解，严格不等式排除相等边界',()=>{
  const valid=[
    [6725,[0,1,2,3,4,5,6,7]],[6726,[1,2]],[6727,[1]],
    [6728,[1,2,3,4,5,6,7,8,9]],[6729,[1,2,3,4,5]],[6730,[3,4,5,6,7,8,9]],
    [6743,[10]],[6744,[29]],[6745,[0]],[6746,[40,41,42,43,44,45]],[6747,[30,31,32,33,34,35]],[6748,[16,17,18,19,20]],
  ]
  for(const [id,expected] of valid){
    const {control:[,min,max],calculate}=lessons[id-1].variation
    const accepted=[]
    for(let n=min;n<=max;n++){
      const answer=calculate(n).steps[2]
      if(answer.includes('符合要求')||answer.startsWith('符合题目'))accepted.push(n)
    }
    assert.deepEqual(accepted,expected,'第'+id+'课')
  }
})

test('一下小马从近岸到对岸依次经过七块踏脚石',()=>{
  for(const [i,n] of [28,62,54,62,65,78,71].entries()){
    const l=lessons[6733+i]
    assert.ok(l.title.includes('第'+(i+1)+'块'))
    assert.ok(l.example(l.initial).steps[2].includes('等于'+n+'，'))
  }
})

test('数学一下第五单元竖式空格能试填，跨十或同差的解不丢失',()=>{
  const accepted=[[8],[3],[3],[3],[3,4,5,6,7,8,9],[0,1,2,3,4,5,6,7,8,9]]
  accepted.forEach((target,i)=>{
    const l=lessons[6754+i]
    assert.equal(l?.unitName,'第五单元')
    const {control:[,min,max],calculate}=l.variation
    const choices=[]
    for(let n=min;n<=max;n++)if(calculate(n).steps[2].startsWith('填对了'))choices.push(n)
    assert.deepEqual(choices,target,l.title)
  })
  for(const [i,d] of [5,9,4,7,4,3,2,3].entries()){
    const {calculate}=lessons[6760+i].variation
    for(let n=1;n<=9;n++)assert.equal(calculate(n).steps[2].startsWith('填对了'),n===d)
  }
})

test('一下第六单元同一张数量关系图，改变所求的量后算法也随之变',()=>{
  for(const [i,answer] of [3,9,12,9,23,7,3,4].entries()){
    const l=lessons[6815+i]
    assert.equal(l?.unitName,'第六单元')
    assert.ok(l.example(l.initial).steps[2].includes('得'+answer),l.title)
  }
})

test('一下购物街按面值合读，两件商品逐对核实二十元预算',()=>{
  for(const [id,text] of [[6833,'6元2角'],[6834,'6角8分']]){
    const l=lessons[id-1]
    assert.ok(l.example(l.initial).steps[2].includes(text))
  }
  const costs=[5.5,2,14,6]
  let i=0
  for(const [j,x] of costs.entries())for(const y of costs.slice(j)){
    const l=lessons[6836+i++]
    assert.equal(l.unitName,'欢乐购物街')
    for(const money of [15,20,25]){
      const s=l.variation.calculate(money).steps[2]
      const d=money-x-y,amount=Math.floor(Math.abs(d))+'元'+(d%1?'5角':'')
      assert.ok(s.includes(d<0?'还差'+amount:d===0?'正好':'还剩'+amount),s)
    }
  }
})

test('一下复习从零排百数表，每个空格都能选中求值',()=>{
  const clues=[0,1,2,3,4,5,6,7,8,9,10,11,13,15,18,19,22,27,30,33,36,44,45,50,54,55,60,63,66,72,80,81,88,90,99]
  const l=lessons[6856]
  const blanks=Array.from({length:100},(_,i)=>i).filter(v=>!clues.includes(v))
  assert.deepEqual(l?.variation?.control.slice(1,3),[1,blanks.length])
  blanks.forEach((v,i)=>assert.ok(l.variation.calculate(i+1).steps[2].includes('填入'+v+'。')))
})

test('一下复习两列接力、圆盘和装蛋盒保留全部中间量',()=>{
  function last(id){
    const l=lessons[id-1]
    return l?.example(l.initial).steps[2]
  }
  for(const [i,total] of [9,73,8,45,49,93,70,2].entries())assert.ok(last(6866+i)?.includes('得'+total+'。'),String(i))
  for(const [i,missing] of [14,12,40].entries())assert.ok(last(6886+i).includes('填'+missing+'。'))
  assert.ok(last(6889).includes('装满3盒，还剩6个'))
})

test('复习商场满减包含恰好五十元，五件商品的十种搭配都只优惠一次',()=>{
  const totals=[50,63,52,54,43,59,39,61,41,50]
  totals.forEach((v,i)=>{
    const l=lessons[6889+i]
    assert.equal(l?.unitName,'复习与关联')
    for(const limit of [45,50,55]){
      const s=l.variation.calculate(limit).steps
      assert.ok(s[1].includes('合计'+v+'元'))
      assert.ok(s[2].includes('实付'+(v>=limit?v-10:v)+'元'))
    }
  })
})

test('看图数拼片将正方形单列，车厢间的三根短条也计数',()=>{
  for(const [i,count] of [7,5,1,3,6,22].entries()){
    const l=lessons[6899+i]
    assert.ok(l?.example(l.initial).steps[2].includes('共'+count+'块'))
  }
  for(let n=5;n<=16;n++)assert.ok(lessons[6905].variation.calculate(n).steps[2].includes('还需'+(16-n)+'个'))
})

test('一下第五单元逐卡核对和与差，连续四数不漏交换顺序',()=>{
  for(const [i,[x,y]] of [[45,27],[53,9],[62,25],[41,37],[70,19],[44,38]].entries()){
    const l=lessons[6775+i]
    assert.deepEqual(l.example(l.initial).steps.slice(1).map(s=>Number(s.match(/\d+/)[0])),[x+y,x-y])
  }
  const tc=lessons[6911].variation,ok=[]
  for(let i=1;i<=24;i++)if(tc.calculate(i).steps[2].startsWith('成立'))ok.push(i)
  assert.equal(ok.length,8)
})

test('套圈任选两件，按两个目标分数分别找出所有解',()=>{
  for(const [id,target] of [[6915,[25,26,18,33]],[6916,[25,15,26,14]]]){
    const result=[]
    for(let i=1;i<=21;i++){
      const lines=lessons[id-1].variation.calculate(i).steps
      if(lines[2].includes('中了'))result.push(...lines.slice(0,2).map(s=>Number(s.match(/(\d+)分/)[1])))
    }
    assert.deepEqual(result.sort(),target.sort())
  }
})

test('复习与关联从立体取五种面，九项回顾各能选一到三朵花',()=>{
  for(const [i,name] of ['长方形','圆','平行四边形','正方形','三角形'].entries()){
    const l=lessons[6916+i]
    assert.ok(l?.title.includes(name))
  }
  for(let i=6922;i<=6930;i++){
    const {control,calculate}=lessons[i-1].variation
    assert.deepEqual(control.slice(1,3),[1,3])
    for(const n of [1,2,3])assert.ok(calculate(n).steps[2].includes(n+'朵'))
  }
})

test('一上数学游戏按原图数队伍、分组、椅子与跳圈',()=>{
  for(const [id,detail] of [[6931,'9只'],[6932,'还剩2人'],[6933,'双脚'],[6934,'多1人'],[6936,'4人'],[6938,'少1把'],[6939,'八点半']]){
    const l=lessons[id-1]
    assert.equal(l?.bookId,'1221001101241')
    assert.equal(l.unitName,'数学游戏')
    assert.ok(l.example(l.initial).steps[2].includes(detail),l.title)
  }
  for(let k=1;k<=7;k++)assert.ok(lessons[6932].variation.calculate(k).steps[2].includes(k%2?'双脚':'单脚'))
})

test('一年级上册两页物图与数一一对应，逐图只能选中一个数',()=>{
  const answers=[1,1,2,2,3,3,4,4,5,5,5,3,2,4,5,1,2,4,3,1,1,5,4,3,2]
  for(const [i,x] of answers.entries()){
    const l=lessons[6940+i]
    assert.equal(l?.unitName,'第一单元')
    const {control:[,min,max,initial],calculate}=l.variation
    assert.equal(initial,x)
    for(let k=min;k<=max;k++)assert.equal(calculate(k).steps[2].startsWith('选对了'),x===k,l.title)
  }
})

test('上册比较两堆物品及拔河人数，先对齐再数余下的',()=>{
  const signs=['=','>','<','=','>','<','>','<','<','=','<','>','>','<']
  for(const [j,op] of signs.entries()){
    const l=lessons[6965+j]
    assert.equal(l?.unitName,'第一单元')
    assert.ok(l.example(l.initial).steps[2].includes(({'=':'同样多','>':'上排多','<':'下排多'})[op]),l.title)
  }
  for(const [id,wins] of [[6980,[4]],[6981,[5]],[6982,[1,2,3]],[6983,[1]]]){
    const {control:[,min,max],calculate}=lessons[id-1].variation
    const ok=[]
    for(let k=min;k<=max;k++)if(calculate(k).steps[2].startsWith('符合'))ok.push(k)
    assert.deepEqual(ok,wins)
  }
})

test('上册分合图九个空格分别验证，五的拆法可交换顺序',()=>{
  for(const [i,want] of [3,2,3,4,1,2,1,1,1].entries()){
    const l=lessons[6984+i]
    assert.equal(l?.unitName,'第一单元')
    for(let k=1;k<=5;k++)assert.equal(l.variation.calculate(k).steps[2].startsWith('填对了'),k===want)
  }
  for(let k=1;k<=4;k++)assert.ok(lessons[6993].variation.calculate(k).steps[2].includes('右边'+(5-k)))
})
test('上册零到五严格不等式允许多个答案，零也能试',()=>{
  for(const [i,answers] of [[4,5],[0,1,2,3,4],[0,1,2,3],[3,4,5]].entries()){
    const l=lessons[7004+i]
    assert.deepEqual(l?.variation?.control.slice(1,3),[0,5])
    for(let n=0;n<=5;n++)assert.equal(l.variation.calculate(n).steps[2].startsWith('可以'),answers.includes(n))
  }
})

test('一上实物去留、换序相加与两边相等',()=>{
  const answers=[4,5,4,4,4,2,3,5,1,4,4,4,3,5,3,3,3,5,2,2,5,2,0,0,4,5,4,1]
  for(const [i,n] of answers.entries()){
    const l=lessons[7008+i]
    assert.equal(l?.unitName,'第一单元')
    assert.ok(l.example(l.initial).steps[2].includes('得'+n),l.title)
  }
})

test('上册看图数积木要补上被顶层挡住的支撑块，再把两堆拼成九格',()=>{
  for(const [i,count] of [4,5,4,3,4,5].entries()){
    const l=lessons[7036+i]
    assert.equal(l?.unitName,'第三单元')
    const {control:[,min,max,init],calculate}=l.variation
    assert.equal(init,count)
    for(let k=min;k<=max;k++)assert.equal(calculate(k).steps[2].startsWith('猜对了'),k===count)
  }
  for(const [i,second] of [3,4,1,2].entries()){
    const l=lessons[7042+i]
    for(let k=1;k<=4;k++)assert.equal(l.variation.calculate(k).steps[2].startsWith('正好'),k===second)
  }
})

test('一上图形空格逐一试数，不能只看一个方向',()=>{
  for(const [i,want] of [5,3,3,7,5,6,4].entries()){
    const l=lessons[[7051,7052,7059,7060,7061,7062,7063][i]-1]
    assert.equal(l?.unitName,'第二单元')
    const {control:[,min,max,initial],calculate}=l.variation
    assert.equal(initial,want)
    for(let n=min;n<=max;n++)assert.equal(calculate(n).steps[2].startsWith('填对了'),n===want)
  }
  for(const [j,n] of [9,1,3,7].entries()){
    const l=lessons[7054+j]
    assert.ok(l.example(l.initial).steps[2].includes('得'+n))
  }
})

test('一上九格两条路线逐点推进，并区别大于和最小可填数',()=>{
  for(const [i,order] of [[1,2,5,4,7,8,9,6,3],[5,4,1,2,3,6,9,8,7]].entries()){
    const l=lessons[7065+i]
    for(let n=1;n<=9;n++)assert.ok(l?.variation.calculate(n).steps[2].includes('第'+order[n-1]+'格'))
  }
  for(const [i,answer] of [3,6,7,9].entries()){
    const l=lessons[7078+i]
    for(let n=0;n<=10;n++)assert.equal(l.variation.calculate(n).steps[2].startsWith('最小'),n===answer)
  }
})

test('上册第七十二页分材质形状计数、物体连线和周期补缺',()=>{
  for(const [j,n] of [3,2,1,4,10].entries()){
    const l=lessons[7084+j]
    assert.ok(l?.example(l.initial).steps[2].includes('共'+n+'个'))
  }
  for(const [i,shape] of ['圆柱','正方体','球','长方体','圆柱'].entries()){
    const l=lessons[7089+i]
    assert.ok(l.example(l.initial).steps[2].includes(shape))
  }
  for(const id of [7095,7096]){
    const l=lessons[id-1]
    assert.ok(l.example(l.initial).steps[2].includes('圆柱'))
  }
})

test('一上第四单元图中满十归组，估计值和实际值分别显示',()=>{
  for(const [i,count] of [13,15,20,15,18,19,12,20,17,16,17,14].entries()){
    const l=lessons[7100+i]
    assert.equal(l?.unitName,'第四单元')
    const {control:[,lo,hi,init],calculate}=l.variation
    assert.equal(init,count)
    for(let n=lo;n<=hi;n++){
      const end=calculate(n).steps[2]
      assert.ok(end.includes('一共'+count),l.title)
      assert.equal(end.includes('正好'),n===count)
    }
  }
})

test('一上第四单元花、棒、珠按十位和个位互相转换，整十个位留空',()=>{
  for(const [i,want] of [5,1,10,12,16,20,10,19,11,13,16,18,20,16,16,16,14,17,15,18,20].entries()){
    const l=lessons[7112+i]
    assert.equal(l?.variation?.control[3],want)
    const {control:[,lo,hi],calculate}=l.variation
    for(let k=lo;k<=hi;k++)assert.equal(calculate(k).steps[2].startsWith('正确'),want===k,l.title)
  }
})

test('一上第四单元数序、车厢和排队之间不把端点算进去',()=>{
  for(const [i,want] of [16,19,12,14,17,16,15,19,18,20,17,4,3,5].entries()){
    const l=lessons[7133+i]
    assert.equal(l?.unitName,'第四单元')
    assert.equal(l.variation.control[3],want)
    assert.ok(l.variation.calculate(want).steps[2].includes('答对了'),l.title)
  }
  for(let n=9;n<=16;n++)assert.ok(lessons[7147].variation.calculate(n).steps[2].includes(n===16?'香蕉':'得数是'+n))
})

test('一上第四单元算式配对和连算，按顺序检验中间值、大小和缺数',()=>{
  for(const [i,expected] of [16,12,13,18,9,12,3,11,15,16,14,3,14,15,19,16,6,15,7].entries()){
    const l=lessons[7148+i]
    assert.ok(l?.example(l.initial).steps[2].includes('得'+expected),l?.title)
  }
  for(const [i,op] of ['小于','小于','大于','大于','等于','小于'].entries()){
    const l=lessons[7167+i]
    assert.ok(l?.example(l.initial).steps[2].includes(op),l?.title)
  }
  for(const [i,want] of [3,2,2].entries()){
    const {variation:v}=lessons[7173+i]
    for(let n=0;n<=5;n++)assert.equal(v.calculate(n).steps[2].startsWith('正好'),n===want)
  }
})

test('一上第四单元涂色逐题对应四种得数，玉米和单双配对',()=>{
  for(const [i,want] of [8,10,13,14].entries()){
    const l=lessons[7176+i]
    const {control:[,lo,hi],calculate}=l.variation
    assert.equal(hi,[12,8,9,9][i])
    for(let n=lo;n<=hi;n++){
      const s=calculate(n).steps
      const [,x,op,y]=s[0].match(/(\d+)(加|减)(\d+)/)
      assert.equal(Number(x)+Number(y)*(op==='加'?1:-1),want)
      assert.ok(s[2].includes('得'+want+'，'))
    }
  }
  for(let n=1;n<=20;n++)assert.ok(lessons[7180].variation.calculate(n).steps[2].includes(n%2?'单数':'双数'))
})

test('一上第五单元凑十模型、移动加数、交换蜜蜂与三只多边形转盘',()=>{
  for(const [id,k] of [[7184,17],[7185,12],[7186,14],[7187,16],[7188,18],[7190,14],[7191,14],[7199,11],[7200,11],[7201,13],[7202,12],[7203,12]]){
    const l=lessons[id-1]
    assert.equal(l?.unitName,'第五单元')
    assert.ok(l.example(l.initial).steps[2].includes('得'+k),l.title)
  }
  const row=[4,0,2,7,5,8,3,10,6,9]
  for(const [id,x,list] of [[7189,9,[2,4,5,7,0,1,9,8,10,6,3]],[7204,8,[2,4,8,5,6,3,9,7]],[7205,7,[5,4,7,9,6,8]],[7206,6,[7,5,9,6,8]],[7207,8,row],[7208,3,row],[7209,4,row],[7210,5,row]]){
    const l=lessons[id-1]
    assert.equal(l?.variation?.control[2],list.length)
    list.forEach((v,i)=>assert.ok(l.variation.calculate(i+1).steps[2].includes('得'+(x+v)),l.title))
  }
})

test('一上第五单元按得数乘车、用计数盘验证大小、补齐空位',()=>{
  for(const [i,want] of [14,14,15,12,15,13,12,15,13].entries()){
    const l=lessons[7210+i]
    for(let n=12;n<=15;n++)assert.equal(l.variation.calculate(n).steps[2].startsWith('坐对了'),n===want)
  }
  for(const [i,want] of [2,3,1,3,1,3,3,1,3,1,1,2].entries()){
    const l=lessons[7219+i]
    for(let n=1;n<=3;n++)assert.equal(l.variation.calculate(n).steps[2].startsWith('选对了'),n===want,l.title)
  }
  for(const [i,want] of [9,8,9,6,8,9,9,3,8,7,7,10].entries()){
    const l=lessons[7231+i]
    for(let n=1;n<=10;n++)assert.equal(l.variation.calculate(n).steps[2].startsWith('正好'),n===want,l.title)
  }
})

test('一上第五单元拼棒不重复计交点，两次分类不改变总数，按目标选运算',()=>{
  for(const [i,want] of [15,12,11,14,14,11,13,16,16].entries()){
    const l=lessons[7243+i]
    assert.equal(l?.unitName,'第五单元')
    assert.ok(l.example(l.initial).steps[2].includes('得'+want),l.title)
  }
  for(const [i,answer] of [1,2,1,2].entries()){
    const {calculate}=lessons[7252+i].variation
    for(const k of [1,2])assert.equal(calculate(k).steps[2].startsWith('选对了'),k===answer)
  }
})

test('一上第五单元加法表按列和按行读，拆分时一边多一另一边少一',()=>{
  for(let col=1;col<=9;col++){
    const {calculate}=lessons[7256].variation
    assert.ok(calculate(col).steps[2].includes('一共'+(10-col)+'道'))
  }
  for(let row=1;row<=9;row++)assert.ok(lessons[7257].variation.calculate(row).steps[2].includes('和是'+(9+row)))
  for(const [i,want] of [13,11,11,12,13,14,15,16,17,18,19,20].entries()){
    const {control:[,lo,hi],calculate}=lessons[7258+i].variation
    for(let k=lo;k<=hi;k++)assert.ok(calculate(k).steps[2].includes(k+'加'+(want-k)+'得'+want))
  }
})

test('一上复习机器人关节与手套分开数，七块拼图按缺口匹配',()=>{
  for(const [i,count] of [1,1,4,8].entries()){
    const l=lessons[7276+i]
    assert.equal(l?.unitName,'复习与关联')
    for(let n=1;n<=10;n++)assert.equal(l.variation.calculate(n).steps[2].startsWith('猜对了'),n===count)
  }
  for(const [i,answer] of [2,3,1].entries()){
    const {calculate}=lessons[7280+i].variation
    for(let n=1;n<=3;n++)assert.equal(calculate(n).steps[2].startsWith('配对成功'),n===answer)
  }
})

test('一上复习比较、严格不等式和正反两次口算',()=>{
  for(const [i,want] of [2,3,1,1,3,2].entries()){
    assert.equal(lessons[7286+i]?.variation.control[3],want)
  }
  for(const [i,last] of [5,7,5].entries()){
    const {calculate}=lessons[7292+i].variation
    for(let n=0;n<=10;n++)assert.equal(calculate(n).steps[2].startsWith('可以'),n<=last)
  }
  for(const [i,want] of [15,15,13,16,2,4,5,10,13,10,12,1,2,12,0,16].entries()){
    const l=lessons[7295+i]
    assert.ok(l.example(l.initial).steps[2].includes('得'+want),l.title)
  }
})

test('一上复习自评分别回忆九项具体实践，允许每项独立选择小红花数量',()=>{
  const texts=new Set()
  for(const l of lessons.slice(7316,7325)){
    assert.equal(l.unitName,'复习与关联')
    const {control:[,lo,hi],calculate}=l.variation
    assert.deepEqual([lo,hi],[0,3])
    for(let n=0;n<=3;n++)assert.ok(calculate(n).steps[2].includes(n+'朵'))
    texts.add(calculate(2).steps[1])
  }
  assert.equal(texts.size,9)
})

test('一上复习实物图、数位和数量关系分别核对',()=>{
  const expected=[3,8,11,20,12,18,20,6,7,4,11,14]
  for(const [j,v] of expected.entries()){
    const l=lessons[7325+j]
    assert.equal(l?.unitName,'复习与关联')
    assert.ok(l.example(l.initial).steps[2].includes('得'+v),l.title)
  }
})

test('一年级原页校园观察分清物品、参加游戏的孩子和围网的人',()=>{
  for(const [i,want] of [2,4,8,4,3,8,6].entries()){
    const l=lessons[7337+i]
    assert.equal(l?.unitName,'数学游戏')
    const {control:[,lo,hi,init],calculate}=l.variation
    assert.equal(init,want)
    for(let n=lo;n<=hi;n++){
      assert.equal(calculate(n).steps[2].startsWith('选对了'),n===want,l.title)
    }
  }
})

test('一年级原页面对面时按发令人的左右，按座位查相邻同学',()=>{
  for(const [j,want] of [1,2,3,4,2,3,1,2,1].entries()){
    const l=lessons[7344+j]
    assert.equal(l?.unitName,'数学游戏')
    const {control:[,lo,hi,init],calculate}=l.variation
    assert.equal(want,init,l.title)
    for(let k=lo;k<=hi;k++)assert.equal(calculate(k).steps[2].startsWith('选对了'),k===want,l.title)
  }
})

test('数码书写的暂停点、笔尖和整位数字各自对应',()=>{
  const digits=[1,2,3,4,5,0,6,7,8,9,10]
  for(const [i,id] of [7354,7355,7356,7357,7358,7359,7363,7364,7365,7366,7367].entries()){
    const l=lessons[id-1]
    assert.equal(l?.unitName,i<6?'第一单元':'第二单元')
    assert.ok(l.title.endsWith(' '+digits[i]))
    for(let k=1;k<=9;k++)assert.ok(l.variation.calculate(k).steps[0].includes(k+'成'))
  }
  for(const [j,symbol] of ['等于','大于','小于'].entries()){
    const l=lessons[7359+j]
    assert.equal(l?.variation?.control[3],[3,2,4][j])
    for(let n=1;n<=5;n++){
      const valid=n===3?'等于':n<3?'大于':'小于'
      assert.equal(l.variation.calculate(n).steps[2].startsWith('符合'),valid===symbol)
    }
  }
})

test('一年级原页十五到十六，按数换实物、补一颗、自由表示',()=>{
  for(let k=1;k<=5;k++){
    const [things,beads,marks]=[7366,7371,7376].map(i=>lessons[i+k])
    for(const l of [things,beads,marks])assert.equal(l?.unitName,'第一单元')
    for(let n=1;n<=5;n++){
      assert.equal(beads.variation.calculate(n).steps[2].startsWith('正好'),n===k)
      if(n<=3){
        assert.ok(things.variation.calculate(n).steps[1].includes(k+'根'))
        assert.ok(marks.variation.calculate(n).steps[2].includes('数字'+k))
      }
    }
  }
})

test('一年级原页配对时先核准分组，分与合时两边都要有',()=>{
  for(const [i,[left,right]] of [[3,3],[3,3],[3,4],[5,4]].entries()){
    const {control,calculate}=lessons[7382+i].variation
    assert.equal(control[3],Math.min(left,right))
    for(let n=1;n<=5;n++)assert.equal(calculate(n).steps[2].startsWith('猜对'),n===Math.min(left,right))
  }
  for(let n=1;n<=5;n++)assert.ok(lessons[7386].variation.calculate(n).steps[1].includes('左边第'+(6-n)))
  for(const [i,[total,left]] of [[5,1],[5,2],[5,3],[5,4],[4,1],[4,2],[4,3],[3,1],[3,2]].entries()){
    const {control,calculate}=lessons[7387+i].variation
    assert.equal(control[3],total-left)
    for(let n=1;n<total;n++)assert.equal(calculate(n).steps[2].startsWith('猜对'),n===total-left)
  }
})

test('一年级原页加减法按摆物、跳格、整列、零和综合练习逐题验算',()=>{
  const facts=[
    '3+1 4−1','1+1 2+1 2+3','3−1 4−1 5−2',
    '1+2 2+3 2+2 1+4 3−1 5−2 4−2 5−1',
    '4+1 3+1 2+1 1+1 5−4 5−3 5−2 5−1',
    '0+5 5+0 5−0 5−5 0+4 4+0 4−0 4−4 0+3 3+0 3−0 3−3',
    '1−0 2+3 0+0 5−3 3−2 2−2 4−3 4−1 1+3 3+1 0+2 5−5',
  ]
  for(const [i,eq] of facts.join(' ').split(' ').entries()){
    const l=lessons[7396+i],answer=Number(eq[0])+(eq[1]==='+'?1:-1)*Number(eq[2])
    assert.equal(l?.unitName,'第一单元')
    assert.ok(l.title.replaceAll(' ','').includes(eq),l.title)
    const {control:[,lo,hi,init],calculate}=l.variation
    assert.equal(init,answer,l.title)
    for(let n=lo;n<=hi;n++){
      const text=calculate(n).steps[2]
      assert.equal(text.startsWith('答对'),n===answer,l.title)
      assert.ok(text.includes('等于'+answer),text)
    }
  }
})

test('一年级原页整理同数、分合、顺读和逆读',()=>{
  for(const [i,value] of [2,2,2,4,2,4,3,2,1].entries()){
    const l=lessons[7444+i]
    assert.equal(l?.variation?.control[3],value)
    for(let n=0;n<=5;n++)assert.equal(l.variation.calculate(n).steps[2].startsWith('答对'),n===value)
  }
  for(const [i,word] of ['小于','大于'].entries()){
    for(let n=0;n<=4;n++)assert.ok(lessons[7453+i].variation.calculate(n).steps[2].includes(i?(n+1)+word+n:n+word+(n+1)))
  }
})
test('一年级原页三角表，逐行选式并按列、斜线和末项核对',()=>{
  for(const [i,op] of ['加','减'].entries()){
    for(let k=1;k<=5;k++){
      const {control:[,min,max],calculate}=lessons[7455+5*i+k-1].variation
      assert.deepEqual([min,max],[0,k])
      for(let n=min;n<=max;n++)assert.ok(calculate(n).steps[2].includes((i?k:k-n)+op+n+'等于'+(i?k-n:k)))
    }
    for(let n=0;n<=5;n++){
      for(const [j,key] of ['列','斜','末'].entries()){
        const l=lessons[7465+3*i+j]
        assert.ok(l.title.includes(key))
        const lines=l.variation.calculate(n).steps
        if(j===2)assert.ok(lines[2].includes((i?n:0)+op+n+'等于'+(i?0:n)))
        else assert.ok(lines[1].includes(n+'个'))
      }
    }
  }
})
test('一年级原页从零数到五，方块和三角形交换顺序再比较',()=>{
  for(const [i,value] of [1,3,5,1,2].entries()){
    const {calculate,control:[,lo,hi,init]}=lessons[7471+i].variation
    assert.equal(init,value)
    for(let n=lo;n<=hi;n++)assert.equal(calculate(n).steps[2].startsWith('答对'),n===value)
  }
  for(let n=0;n<=5;n++)assert.ok(lessons[7477].variation.calculate(n).steps[2].includes(n+'减'+n+'等于零'))
})

test('一年级原页看人、听话和校园介绍，区分院落里不同的计数对象和海狮配球',()=>{
  for(const [i,answer] of [4,1,2,2,4,5,3,1,2,1].entries()){
    const l=lessons[7478+i]
    assert.equal(l?.unitName,i<3?'数学游戏':'第一单元')
    const {control:[,lo,hi,init],calculate}=l.variation
    assert.equal(init,answer,l.title)
    for(let n=lo;n<=hi;n++){
      const [start,act,last]=calculate(n).steps
      if(i===0)assert.ok(act.includes(n+'口人'))
      else if(i===2)assert.ok(start.includes(['操场','教室','花圃'][n-1]))
      else assert.equal(last.startsWith('答对'),n===answer,l.title)
    }
  }
})

test('一年级原页补充课每个选项都有独立讲稿，只有初值能用默认录音',async()=>{
  const {narration,scriptKey}=await import('../src/pages/studio/math/classroom/narration.ts')
  for(const lesson of lessons.slice(7337,8194)){
    const {model,steps}=lesson.example(lesson.initial)
    const key=lines=>scriptKey(narration(lesson,lines,model.labels))
    const standard=key(steps)
    const {control:[,min,max,initial],calculate}=lesson.variation
    const keys=new Set()
    for(let n=min;n<=max;n++){
      const digest=key(calculate(n).steps)
      assert.equal(digest===standard,n===initial,lesson.id+' '+n)
      keys.add(digest)
    }
    assert.equal(keys.size,max-min+1,lesson.id)
  }
})

test('一上第二单元原页海底物种分开数，按方向数海马，队列中的狗与兔及七个鱼缸',()=>{
  for(const [i,v] of [6,7,9,6,6,7,8,6,8,9,6,8,8,6,7,9,8,1,7,9,4].entries()){
    const l=lessons[7488+i]
    assert.equal(l?.unitName,'第二单元')
    const {control:[,lo,hi,init],calculate}=l.variation
    assert.equal(init,v,l.title)
    for(let n=lo;n<=hi;n++)assert.equal(calculate(n).steps[2].startsWith('答对'),n===v,l.title+' '+n)
  }
})

test('一上第二单元原页五以后再多一颗，尺上数的左右和相邻两排方块比较',()=>{
  for(const [i,v] of [6,7,8,9,6,7,8,9,1,2,1,2,1,2,1,2].entries()){
    const l=lessons[7509+i]
    assert.equal(l?.unitName,'第二单元')
    const {control:[,lo,hi,init],calculate}=l.variation
    assert.equal(init,v,l.title)
    for(let n=lo;n<=hi;n++)assert.equal(calculate(n).steps[2].startsWith('答对'),n===v,l.title+' '+n)
  }
})

test('一上第二单元原页六至九有序拆成两份，交换顺序后再核对',()=>{
  for(const [i,v] of [5,4,3,2,1,6,5,4,3,2,1,7,6,5,4,3,2,1,8,7,6,5,4,3,2,1].entries()){
    const l=lessons[7533+i]
    assert.equal(l?.unitName,'第二单元')
    const {control:[,lo,hi,init],calculate}=l.variation
    assert.equal(init,v,l.title)
    for(let n=lo;n<=hi;n++)assert.equal(calculate(n).steps[2].startsWith('答对'),n===v,l.title+' '+n)
  }
})

test('一上第二单元原页分合图上下左右四种开口及草莓拼盘',()=>{
  for(const [i,v] of [3,6,4,7,8,9,6,4,5,4,3,6,5,4].entries()){
    const l=lessons[7561+i]
    assert.equal(l?.unitName,'第二单元')
    const {control:[,lo,hi,init],calculate}=l.variation
    assert.equal(init,v,l.title)
    for(let n=lo;n<=hi;n++)assert.equal(calculate(n).steps[2].startsWith('答对'),n===v,l.title+' '+n)
  }
})

test('一上第二单元原页同一列上下两数分别凑八、凑九',()=>{
  for(const [i,v] of [7,7,6,6,5,5,4,8,8,7,7,6,6,5,5].entries()){
    const l=lessons[7575+i]
    assert.equal(l?.unitName,'第二单元')
    const {control:[,lo,hi,init],calculate}=l.variation
    assert.equal(init,v,l.title)
    for(let n=lo;n<=hi;n++)assert.equal(calculate(n).steps[2].startsWith('答对'),n===v,l.title+' '+n)
  }
})

test('一上第二单元原页星鱼规律、九节动物车厢、海狮卡片及两张数字表',()=>{
  for(const [i,v] of [1,8,9,1,1,2,3,4,5,6,7,8,9,4,5,3,7,6,5,4,8,7,6,5].entries()){
    const l=lessons[7591+i]
    assert.equal(l?.unitName,'第二单元')
    const {control:[,lo,hi,init],calculate}=l.variation
    assert.equal(init,v,l.title)
    for(let n=lo;n<=hi;n++)assert.equal(calculate(n).steps[2].startsWith('答对'),n===v,l.title+' '+n)
  }
})

test('一上第二单元原页花心、叶子和三座相连分合图',()=>{
  for(const [i,v] of [7,6,3,6,5,6,2,4,5,9].entries()){
    const l=lessons[7615+i]
    assert.equal(l?.unitName,'第二单元')
    const {control:[,lo,hi,init],calculate}=l.variation
    assert.equal(init,v,l.title)
    for(let n=lo;n<=hi;n++)assert.equal(calculate(n).steps[2].startsWith('答对'),n===v,l.title+' '+n)
  }
})

test('一上第二单元原页图示加减、分支计算、连线题和口算按题验算',()=>{
  const rows=[
  "5+1 1+5 6−1 6−5 4+2 2+4 6−2 6−4 5+2 2+5 7−2 7−5 3+3 6−3 3+4 4+3 7−3 7−4",
  "5+3 3+5 8−5 8−3 5+4 4+5 9−5 9−4 6+2 2+6 8−2 8−6 6+3 3+6 9−3 9−6 4+4 8−4 7+1 1+7 8−1 8−7 7+2 2+7 9−2 9−7 8+1 1+8 9−1 9−8",
  "5+4 4+5 9−4 9−5 6+2 2+6 8−2 8−6",
  "6+1 5+0 5+2 4+3 4+2 4+1 3+4 3+3 3+2 3+1",
  "6−5 2+4 5−3 7−7 7−6 7−1 4+3 6−4",
  "5+2 8−4 9−7 3+6 1+8 7−4 9−3 0+6"
]
  for(const [i,eq] of rows.join(' ').split(' ').entries()){
    const l=lessons[7625+i],answer=Number(eq[0])+(eq[1]==='+'?1:-1)*Number(eq[2])
    assert.equal(l?.unitName,'第二单元')
    assert.ok(l.title.replaceAll(' ','').includes(eq),l.title)
    const {control:[,lo,hi,init],calculate}=l.variation
    assert.equal(init,answer,l.title)
    for(let n=lo;n<=hi;n++){
      const text=calculate(n).steps[2]
      assert.equal(text.startsWith('答对'),n===answer,l.title)
      assert.ok(text.includes('等于'+answer),text)
    }
  }
})

test('一上第二单元原页六七八九四个减法转盘逐格核对',()=>{
  for(const [i,v] of [1,6,4,2,0,5,3,4,2,0,7,5,3,1,6,2,4,6,8,1,3,5,7,0,3,5,7,9,0,2,4,6,8,1].entries()){
    const l=lessons[7707+i]
    assert.equal(l?.unitName,'第二单元')
    const {control:[,lo,hi,init],calculate}=l.variation
    assert.equal(init,v,l.title)
    for(let n=lo;n<=hi;n++)assert.equal(calculate(n).steps[2].startsWith('答对'),n===v,l.title+' '+n)
  }
})

test('一上第二单元原页兔子数卡凑八和九，包括零和两张四',()=>{
  for(const [i,v] of [8,7,6,5,4,9,8,7,6,5].entries()){
    const l=lessons[7748+i]
    assert.equal(l?.unitName,'第二单元')
    const {control:[,lo,hi,init],calculate}=l.variation
    assert.equal(init,v,l.title)
    for(let n=lo;n<=hi;n++)assert.equal(calculate(n).steps[2].startsWith('答对'),n===v,l.title+' '+n)
  }
})

test('一上第二单元原页熊猫抽数卡、盖点卡与八和九后填空',()=>{
  for(let i=0;i<7;i++){
    const l=lessons[7741+i],x=i+1
    const {control:[,min,max],calculate}=l.variation
    assert.deepEqual([min,max],[0,Math.max(1,x-1)])
    if(x===1)assert.match(calculate(1).steps[1],/只有零比一小/)
    for(let j=0;j<x;j++)assert.ok(calculate(j).steps[2].includes(x+'减'+j+'等于'+(x-j)))
  }
  for(let i=0;i<2;i++){
    const total=8+i
    for(let j=1;j<total;j++)assert.ok(lessons[7758+i].variation.calculate(j).steps[2].includes(i?'九减'+j+'等于'+(9-j):j+'加'+(8-j)+'等于八'))
    for(let j=0;j<=9;j++)assert.equal(lessons[7760+i].variation.calculate(j).steps[2].startsWith('能填'),j<total)
  }
})

test('一上第二单元原页读图列式核对括线、问号、两组的合并与拿走',()=>{
  for(const [i,v] of [6,7,5,2,6,4,6,4,2,7,6,5,8,1,4,9,4,5,9,8,8,3,3].entries()){
    const l=lessons[7762+i]
    assert.equal(l?.unitName,'第二单元')
    const {control:[,lo,hi,init],calculate}=l.variation
    assert.equal(init,v,l.title)
    for(let n=lo;n<=hi;n++)assert.equal(calculate(n).steps[2].startsWith('答对'),n===v,l.title+' '+n)
  }
})

test('一上第二单元原页水族馆数十、九添一、十的九种有序分法以及十人找朋友',()=>{
  for(const [i,v] of [10,10,10,10,9,9,8,7,6,5,4,3,2,1,9,8,7,6,5].entries()){
    const l=lessons[7785+i]
    assert.equal(l?.unitName,'第二单元')
    const {control:[,lo,hi,init],calculate}=l.variation
    assert.equal(init,v,l.title)
    for(let n=lo;n<=hi;n++)assert.equal(calculate(n).steps[2].startsWith('答对'),n===v,l.title+' '+n)
  }
})

test('一上第二单元原页凑十上下格、熊猫凑十卡、尺子和倒计时',()=>{
  for(const [i,v] of [9,8,7,6,5,4,3,2,1,10,9,8,7,6,5,5,6,9,10,9,7,4,3,2].entries()){
    const l=lessons[7804+i]
    assert.equal(l?.unitName,'第二单元')
    const {control:[,lo,hi,init],calculate}=l.variation
    assert.equal(init,v,l.title)
    for(let n=lo;n<=hi;n++)assert.equal(calculate(n).steps[2].startsWith('答对'),n===v,l.title+' '+n)
  }
})

test('一上第二单元原页十格图十八式、整列口算、放射图和图画应用题',()=>{
  for(const [i,v] of [10,10,9,1,10,10,8,2,10,10,7,3,10,10,6,4,10,5,10,10,10,10,2,1,5,7,2,9,3,8,6,4,1,10,7,10,10,10,6].entries()){
    const l=lessons[7828+i]
    assert.equal(l?.unitName,'第二单元')
    const {control:[,lo,hi,init],calculate}=l.variation
    assert.equal(init,v,l.title)
    for(let n=lo;n<=hi;n++)assert.equal(calculate(n).steps[2].startsWith('答对'),n===v,l.title+' '+n)
  }
})

function checkFirstGrade(start,answers,unit='第二单元'){
  for(const [i,answer] of answers.entries()){
    const l=lessons[start-1+i]
    assert.equal(l?.unitName,unit,'课号 '+(start+i))
    assert.equal(l.bookId,'1221001101241')
    const {control:[,min,max,value],calculate}=l.variation
    assert.equal(value,answer,l.title)
    for(let n=min;n<=max;n++)assert.equal(calculate(n).steps[2].startsWith('答对'),n===answer,l.title+' '+n)
  }
}

test('一上连加连减和混合计算 · 星星、天鹅、鸭子、衣架和燕子留意进出方向',()=>{
  checkFirstGrade(7868,[8,5,5,5,5,10,3])
  for(const [i,formula] of ['4+3+1','10−3−2','4+3−2','4−2+3','6+3−4','6+3+1','9−2−4'].entries()){
    assert.ok(lessons[7867+i].title.includes(formula))
  }
})

test('一上第61页 · 竖排三组、加二减二接龙和四次箭头传数',()=>{
  checkFirstGrade(7875,[5,9,9,5,3,3,6,2,2])
  checkFirstGrade(7884,[2,4,6,8,10,7,5,3,1])
  checkFirstGrade(7893,[6,10,5,8,4,9,6,2])
})

test('一上第62至63页 · 注意两次运算的先后，蘑菇按兔子分组',()=>{
  checkFirstGrade(7901,[10,10,4,5,2,4,7,10,8])
})

test('一上第64页 · 加减法两张三角表逐格复算，第一列含零，斜线规律不同',()=>{
  for(const [op,base] of [['加',7910],['减',7920]]){
    const all=new Set()
    for(let r=1;r<=10;r++){
      const {control,calculate}=lessons[base+r-2].variation
      assert.deepEqual(control.slice(1,3),[0,r])
      for(let n=0;n<=r;n++){
        const expr=op==='加'?(r-n)+'加'+n+'等于'+r:r+'减'+n+'等于'+(r-n)
        assert.ok(calculate(n).steps.join('').includes(expr),expr)
        all.add(expr)
      }
    }
    const column=lessons[op==='加'?7929:7930].variation
    for(let n=0;n<=10;n++){
      const expr=n+op+'0等于'+n
      assert.ok(column.calculate(n).steps.join('').includes(expr),expr)
      all.add(expr)
    }
    assert.equal(all.size,66)
  }
  for(let n=0;n<=10;n++){
    assert.ok(lessons[7931].variation.calculate(n).steps[2].includes('0加'+n+'等于'+n))
    assert.ok(lessons[7932].variation.calculate(n).steps[2].includes(n+'减'+n+'等于0'))
  }
})

test('一上第65和66页 · 六道混合式与用二、八、十写四个算式',()=>{
  checkFirstGrade(7934,[5,5,9,0,9,5,10,10,8,2])
})

test('一上第67至68页 · 十六件物品按外形分组，空框和纸巾盒按外轮廓判断',()=>{
  checkFirstGrade(7944,[3,4,1,2,1,2,2,1,1,3,4,1,4,3,1,1],'第三单元')
})

test('一上第67和69页 · 从玩具里找指定零件，用桌面的七件积木按形状和特征猜',()=>{
  checkFirstGrade(7960,[3,1,2,2,2,1,2,1,2,3,4],'第三单元')
})

test('一上第69至72页 · 搭建顺序、十块积木、两层拼搭与同样的正方体拼长条',()=>{
  checkFirstGrade(7971,[1,2,3,10,2,8,2,4],'第三单元')
  const v=lessons[7978].variation
  for(let n=2;n<=10;n++)assert.ok(v.calculate(n).steps[2].includes(n+'个正方体'))
})

test('一上第73至77页 · 圈里圈外、生活中的十、成捆、占位、十几的读写和口令摆数',()=>{
  checkFirstGrade(7980,[11,10,10,10,10,0,10,11,12,13,14,15,16,17,18,19,20,11,15,20,17],'第四单元')
  for(const [i,name] of ['十','十一','十二','十三','十四','十五','十六','十七','十八','十九','二十'].entries()){
    const l=lessons[7985+i]
    assert.ok(l.example(l.initial).steps[2].includes('读作'+name+'。'))
  }
})

test('一上第78至80页 · 翻书看左右页、黑板缺卡和两列顺倒数，核对三节空车厢',()=>{
  checkFirstGrade(8001,[7,12,18,20,4,6,7,8,9,12,14,16,17,18,19,14,15,17,18,19,16,13,14,17,20],'第四单元')
  for(const id of [8001,8002,8003,8004]){
    const v=lessons[id-1].variation
    for(let n=1;n<=20;n++)assert.ok(v.calculate(n).steps[1].includes(n%2?'右页':'左页'))
  }
})

test('一上第81页 · 一图三式、六个算式位置和六道口算',()=>{
  checkFirstGrade(8026,[13,10,3,1,2,3,1,2,3,14,15,18,4,11,13],'第四单元')
  for(const [i,name] of ['加数','加数','和','被减数','减数','差'].entries()){
    const l=lessons[8028+i]
    assert.ok(l.example(l.initial).steps[2].includes(name))
  }
})

test('一上第85和87页 · 知识图上的三种表示与十的两个数位',()=>{
  checkFirstGrade(8041,[13,18,3,10],'第四单元')
})

test('一上第99页第2题 · 7249还原吃掉的五个和盘里剩的六个草莓',()=>{
  const l=lessons[7248]
  assert.equal(l.title,'还原原来的数量 · 草莓')
  assert.equal(l.variation.control[0],'吃了几个')
  assert.match(l.example(l.initial).steps[2],/11个草莓/)
})

test('一上第88至94页 · 操场、凑十、两列互换与邻项接龙',()=>{
  checkFirstGrade(8045,[3,13,14,16,13,15,15,17,14,13,11,11,14,11,10,15,11,10,16],'第五单元')
})

test('一上第95至98页 · 体育用品的行合计、气球交换、合影的三种分法和球架还原',()=>{
  checkFirstGrade(8064,[13,11,13,9,15,15,15,11,12],'第五单元')
  for(let n=1;n<=9;n++){
    const left=[3,4,6][Math.floor((n-1)/3)],right=[7,2,8][(n-1)%3]
    const steps=lessons[8066].variation.calculate(n).steps
    assert.ok(steps[1].includes((13-left+right)+'和'+(17+left-right)))
  }
})

test('一上第99和101页 · 按原页逐行核对两组口算',()=>{
  checkFirstGrade(8073,[13,13,6,11,12,14,15,3,11,12,15,10],'第五单元')
  checkFirstGrade(8094,[12,13,13,11,10,12,14,5,12,14,16,18],'第五单元')
})

test('一上第100至102页 · 阶梯表四十五格逐项分解、比大小和成长档案',()=>{
  const seen=new Set()
  for(let j=0;j<9;j++){
    const {control,calculate}=lessons[8084+j].variation
    assert.deepEqual(control.slice(1,3),j===8?[1,9]:[j+1,9])
    for(let n=j+1;n<=9;n++){
      const expr=(9-j)+'加'+n+'等于'+(9-j+n)
      assert.ok(calculate(n).steps[2].includes(expr),expr)
      seen.add(expr)
    }
  }
  assert.equal(seen.size,45)
  for(let n=1;n<=9;n++)assert.equal(lessons[8092].variation.calculate(n).steps[2].startsWith('答对'),n===9)
  assert.match(lessons[8105].variation.calculate(1).steps[2],/13大于11/)
  checkFirstGrade(8107,[1,2],'第五单元')
})

test('一上第34和38页的螺壳不能混数，第37页位置和条数分开问',()=>{
  checkFirstGrade(8109,[10])
  assert.equal(lessons[7499].variation.control[3],8)
  assert.equal(lessons[7507].variation.control[3],9)
  assert.equal(lessons[7508].variation.control[3],4)
})

test('一上复习与关联 · 第103页辨位、三和五合成八与逆算，八加六凑十',()=>{
  checkFirstGrade(8110,[3,12],'复习与关联')
  const number=lessons[8111].variation
  for(let n=0;n<=20;n++){
    const step=number.calculate(n).steps[2]
    assert.ok(step.includes(n<10?'一个数字':'两个数字'))
  }
  checkFirstGrade(8113,[8,8,3,5,2],'复习与关联')
})

test('一上复习与关联 · 第104页同一个四、添一、分合图、六加五的两种算法和十进制',()=>{
  checkFirstGrade(8118,[4,4,4,4,2,3,6,4,2,4,11,1],'复习与关联')
})

test('一上复习与关联 · 第105页看清问的是哪群鸭，判断立体的面与滚动',()=>{
  checkFirstGrade(8130,[4,2,1,2,3,4],'复习与关联')
})

test('一上复习与关联 · 第106页逐行逐列核对百格数表，走法和斜线',()=>{
  checkFirstGrade(8136,[13,15],'复习与关联')
  for(let r=1;r<=10;r++){
    const {control,calculate}=lessons[8136+r].variation
    assert.deepEqual(control.slice(1,3),[1,10])
    for(let c=1;c<=10;c++)assert.ok(calculate(c).steps[2].includes('是'+(r+c-1)+'，'))
  }
  for(let turn=0;turn<=9;turn++)assert.ok(lessons[8147].variation.calculate(turn).steps[2].includes('十九'))
  for(let sum=1;sum<=19;sum++)assert.ok(lessons[8148].variation.calculate(sum).steps[2].includes((10-Math.abs(sum-10))+'格'))
  checkFirstGrade(8150,[5],'复习与关联')
})

test('一上复习与关联 · 第107页一百二十一种加法、红线两侧、对称与两组天鹅',()=>{
  for(let r=0;r<=10;r++){
    const {control,calculate}=lessons[8150+r].variation
    assert.deepEqual(control.slice(1,3),[0,10])
    for(let c=0;c<=10;c++)assert.ok(calculate(c).steps[2].includes(r+'加'+c+'等于'+(r+c)))
  }
  for(let k=0;k<=10;k++){
    assert.ok(lessons[8163].variation.calculate(k).steps[2].includes('等于'+(k*2)))
  }
  checkFirstGrade(8165,[11,8,5,0],'复习与关联')
})

test('一上复习与关联 · 第108页四个正方体的非长方体拼法与补齐两层',()=>{
  for(let id=8169;id<=8172;id++){
    const {control,calculate}=lessons[id-1].variation
    assert.deepEqual(control.slice(1,3),[1,4])
    for(let n=1;n<=4;n++)assert.ok(calculate(n).steps[1].includes('第'+n+'块'))
  }
  checkFirstGrade(8173,[4,8],'复习与关联')
})

test('一上复习与关联 · 第109页两条接龙按上一站结果继续，吃掉九条的鱼盘可以换数',()=>{
  for(const [row,arr] of [[12,[4,-6,9,-6,5]],[15,[-5,6,-10,8,-3]]]){
    let v=row
    const id=row===12?8175:8180
    for(const [i,delta] of arr.entries()){
      const l=lessons[id-1+i]
      const expr=v+(delta>0?'加':'减')+Math.abs(delta)
      v+=delta
      assert.equal(l.variation.control[3],v)
      assert.ok(l.example(l.initial).steps[2].includes(expr+'等于'+v))
    }
  }
  const fish=lessons[8184].variation
  for(let i=1;i<=9;i++)assert.ok(fish.calculate(i).steps[2].includes((9+i)+'条'))
})

test('一上复习与关联 · 第110页两棵树的分组、选两盒、同样厚的书',()=>{
  checkFirstGrade(8186,[6,9,7,8,3,11,10,9,1],'复习与关联')
})
