// node profile.cjs <local clone of PanAnastasiy/LeetCode> <activity.json>
const fs = require('node:fs')
const {execFileSync} = require('node:child_process')
const {Resvg} = require('@resvg/resvg-js')
const history = execFileSync('git',['-C',process.argv[2],'log','--reverse','--format=@%as','--name-only','--diff-filter=A','--no-renames'],{encoding:'utf8'})
const seen = new Set(), daily = {}
let date
for(const line of history.split(/\r?\n/)){
  if(line.startsWith('@')) date=line.slice(1)
  const match=line.match(/^(\d+)[. ].*\.py$/)
  if(!match || seen.has(match[1])) continue
  seen.add(match[1])
  daily[date]=(daily[date]||0)+1
}
if(!seen.size) throw Error('No numbered Python files found')
const activity=JSON.parse(fs.readFileSync(process.argv[3]))
const last=Object.keys(daily).sort().at(-1)
const dates=Array.from({length:7},(_,i)=>new Date(Date.parse(last)-(6-i)*86400000).toISOString().slice(0,10))
const label=d=>new Date(d).toLocaleDateString('en-GB',{month:'short',day:'numeric',timeZone:'UTC'})
const mint='#41efae', blue='#9299ff', pink='#ff609f', orange='#ffab48', white='#fff9e9', muted='#acbdd5', bg='#060c1c'
const stack=[
  ['COMPUTE',mint,[
    ['Python','#69b5ff','Python'],['Pandas','#c9a5ff','pandas'],['Numpy','#66caff','NumPy'],['Apachespark','#ff8849','Apache Spark']]],
  ['PIPELINES',blue,[
    ['Apacheairflow',mint,'Airflow'],['Dbt','#ff795f','dbt'],['Databricks','#ff6d55','Databricks'],['Snowflake','#62d5ff','Snowflake']]],
  ['DATABASES',orange,[
    ['Sql',orange,'SQL'],['Postgresql','#77afff','PostgreSQL'],['Mongodb','#5fe68a','MongoDB'],['Sqlalchemy','#ff7178','SQLAlchemy']]],
  ['WEB + APIs',pink,[
    ['Django','#59e7ae','Django'],['Fastapi','#41d6c3','FastAPI'],['Pydantic',pink,'Pydantic'],['Typescript','#729cff','TypeScript']]],
  ['CLOUD + IaC','#61caff',[
    ['Googlecloud','#69b5ff','GCP'],['Amazonwebservices',orange,'AWS'],['Terraform','#ab91ff','Terraform'],['Docker','#53bfff','Docker']]],
  ['WORKFLOW','#c9a5ff',[
    ['Git','#ff7659','Git'],['Makefile',white,'Makefile'],['Jira','#729cff','Jira'],['Confluence','#64baff','Confluence']]]
]
const stackOffset=stack.length*58+36-108+56
const footer=817+stackOffset+activity.projects.length*54-202
const height=footer+262
let s=''
const rect=(x,y,w,h,c,r=0)=>s+='<rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" rx="'+r+'" fill="'+c+'"/>'
const txt=(x,y,t,size,c=white,b=400,mono=false)=>s+=`<text x="${x}" y="${y}" font-family="${mono?'Consolas, DejaVu Sans Mono, monospace':'Arial, Liberation Sans, sans-serif'}" font-size="${size}" font-weight="${b}" fill="${c}">${t}</text>`
const path=(d,c,w=7)=>s+=`<path d="${d}" stroke="${c}" stroke-width="${w}" stroke-linecap="round" fill="none"/>`
const lengths=[]
function pulse(d,c,i,seconds,length=1340){
  lengths.push(length)
  s+=`<g class="motion" fill="none" stroke-linecap="round" style="--speed:${seconds}s;--phase:-${1+i*1.67}s">
    <path d="${d}" pathLength="1000" stroke="${c}" stroke-width="16" stroke-opacity=".22" stroke-dasharray="34 966"/>
    <path d="${d}" pathLength="1000" stroke="#fff" stroke-width="5" stroke-dasharray="22 978"/>
  </g>`
}
function dot(x,y,c,r=10){
  s+=`<circle cx="${x}" cy="${y}" r="${r}" fill="${c}" stroke="${white}" stroke-width="4"/>`
}
rect(0,0,1200,height,bg)
s+='<defs><pattern id="grid" width="26" height="26" patternUnits="userSpaceOnUse"><circle cx="13" cy="13" r="1.6" fill="#263250"/></pattern><radialGradient id="halo"><stop stop-color="#214965"/><stop offset="1" stop-color="#060c1c" stop-opacity="0"/></radialGradient></defs>'
rect(0,0,1200,350,'url(#grid)')
rect(665,-105,600,600,'url(#halo)')
for(const [i,c] of [mint,blue,orange,pink].entries()){

  const a=i<2?30+i*32:284+(i-2)*28
  const rail=`M${i===0?32:74} ${a} H${670-i*27} q18 0 32 ${i<2?14:-14} l${i<2?70:60} ${i<2?70:-60} q14 ${i<2?14:-14} 32 ${i<2?14:-14} H1060 q16 0 30 -14 l45 -45 q14 -14 30 -14 H1210`
  path(rail,c)
  pulse(rail,c,i,7+i)

  dot([370,135,472,243][i],a,c,8)
}
txt(124,193,'PanAnastasiy',84,white,700)
txt(128,236,'DATA ENGINEERING',28,mint,700,true)
txt(415,236,'/  Python + SQL',26,muted,400,true)
s+='<image x="783" y="12" width="340" height="338" href="data:image/png;base64,'+fs.readFileSync('banners/portrait.png').toString('base64')+'"/>'
rect(110,349,1040,2,'#27324a')
rect(0,footer,1200,262,'#10192d')
// Layout branches illustrate the profile, independently of repository merge history.
function ref(x,y,title,c,merge=false){
  const w=58+title.length*12
  rect(x,y-18,w,36,'#152237',9)
  const shape=merge?'M6 4v16 M6 6c0 8 12 3 12 12':'M6 4v16 M6 17c0-8 12-3 12-12'
  s+='<g transform="translate('+(x+9)+' '+(y-12)+')">'
  path(shape,c,2.4)
  for(const [a,b] of [[6,4],[6,20],[18,merge?18:4]])s+='<circle cx="'+a+'" cy="'+b+'" r="3" fill="'+c+'"/>'
  s+='</g>'
  txt(x+41,y+7,title,19,c,700,true)
}
const trunk='M32 10 V'+(height-30)
path(trunk,mint,4)
pulse(trunk,mint,4,10,height)
function fork(start,finish,c,i){
  const d=`M32 ${start} C32 ${start+16} 74 ${start+8} 74 ${start+26} V${finish-26} C74 ${finish-8} 32 ${finish-16} 32 ${finish}`
  path(d,c,4)
  pulse(d,c,i,4+i/3,finish-start+62)
  dot(32,start,mint,6)
  dot(32,finish,c,8)
}
fork(30,338,blue,1)
;[64,284,312].forEach((a,i)=>dot(74,a,[blue,orange,pink][i],6))
fork(360,stackOffset+449,mint,2)
fork(stackOffset+467,footer-12,pink,3)
fork(footer+10,height-30,orange,4)
ref(122,99,'header',blue)
ref(310,99,'HEAD → master',mint)
ref(123,390,'tech-stack',mint)
ref(330,390,'merged',mint,true)
dot(74,390,mint,6)
const {end,active,projects}=activity
const colors=[mint,blue,pink]
const icons=require('simple-icons')
const custom={
  Sql:'M3 5a9 3.5 0 1 0 18 0a9 3.5 0 1 0 -18 0 M3 5v14a9 3.5 0 0 0 18 0V5 M3 12a9 3.5 0 0 0 18 0',
  Makefile:'M4 2h10l6 6v14H4Z M14 2v6h6 M8 11l3 3-3 3 M13 17h3'
}
stack.forEach(([section,accent,items],row)=>{
  const y=453+row*58
  if(row)rect(119,y-29,1030,1,'#19263c')
  dot(74,y,accent,5)
  txt(124,y+7,section,20,accent,700,true)
  items.forEach(([key,color,label],col)=>{
    const x=290+219*col
    const mark=custom[key]
      ? `<path fill="none" stroke="${color}" stroke-width="1.8" stroke-linejoin="round" d="${custom[key]}"/>`
      : `<path fill="${color}" d="${icons['si'+key].path}"/>`
    s+=`<g transform="translate(${x} ${y-16}) scale(1.33)">${mark}</g>`
    txt(x+45,y+7,label,22,white)
  })
})
s+=`<g transform="translate(0 ${stackOffset})">`
rect(118,458,1030,1,'#27324a')
ref(155,496,'project-activity',pink)
ref(422,496,'merged',pink,true)
dot(74,496,pink,6)
txt(588,503,'OWNER',18,muted,700,true)
txt(820,503,'LAST COMMIT',18,muted,700,true)
txt(1050,503,'COMMITS',18,muted,700,true)
const bottom=542+projects.length*54
const lanes=projects.map(p=>p.company?0:1)
const personal=lanes.flatMap((lane,i)=>lane?[551+i*54]:[])
if(personal.length){
  const start=personal[0]-27,finish=personal.at(-1)+27
  const side=`M74 ${start} C74 ${start+12} 115 ${start+9} 115 ${start+26} V${finish-26} C115 ${finish-9} 74 ${finish-12} 74 ${finish}`
  path(side,blue,4)
  pulse(side,blue,6,5,finish-start+60)
  dot(74,start,pink,5)
  dot(74,finish,blue,5)
}
projects.forEach(({name,company,last,count},i)=>{
  const y=551+54*i, lane=lanes[i]
  const c=company?pink:blue
  dot(74+lane*41,y,c,7)
  const short=name.length>30?name.slice(0,29)+'…':name
  txt(155,y+7,short,Math.min(23,670/short.length),white,700,true)
  txt(588,y+7,company?'PanSolutions':'PanAnastasiy',21,company?pink:blue,400,true)
  txt(820,y+7,last||'—',21,muted,400,true)
  txt(1080,y+7,count||'—',24,c,700,true)
  if(i<projects.length-1)rect(155,y+26,990,1,'#172337')
})
rect(120,bottom+4,1024,1,'#27324a')
const metrics=[[active,'active repos'],[activity.commits,'commits'],[activity.activeDays,'active days']]
metrics.forEach(([n,t],i)=>{
  const x=126+i*222
  txt(x,bottom+48,n,30,colors[i],700,true)
  txt(x+String(n).length*19+13,bottom+47,t,20,muted)
})
txt(796,bottom+46,'52 weeks to '+end,21,muted,400,true)
s+='</g><g transform="translate(0 '+(footer-728)+')">'
ref(124,768,'leetcode',orange)
dot(74,768,orange,6)
ref(124,960,'merged',orange,true)
txt(285,967,'→ master',20,muted,700,true)
dot(74,935,orange,5)

txt(124,851,seen.size,64,white,700)
txt(124,891,'unique problem IDs',21,muted)
txt(358,774,'Latest practice week',23,white,700)
txt(855,774,label(dates[0])+' – '+label(last)+' '+last.slice(0,4),20,muted,400,true)
const peak=Math.max(...dates.map(d=>daily[d]||0))
dates.forEach((d,i)=>{
  const n=daily[d]||0,x=365+i*116,h=n?62*n/peak:4
  rect(x,870-h,76,h,n?orange:'#384662',4)
  txt(x+30,862-h,n,19,n?white:muted,700,true)
  txt(x+3,901,label(d),19,muted,400,true)
})
s+=' </g>'
const svg=`<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" width="1200" height="${height}" viewBox="0 0 1200 ${height}">
<title>PanAnastasiy · PanSolutions and private projects · ${activity.commits} commits over 52 weeks</title>
<style>
.motion path {animation:flow var(--speed) linear var(--phase) infinite}

@keyframes flow {
  0% {stroke-dashoffset:40;opacity:0}
  9%,88% {opacity:1}
  100% {stroke-dashoffset:-960;opacity:0}
}
</style>${s.replace(' href=', ' xlink:href=')}</svg>`
fs.writeFileSync('banners/profile.svg',svg)
function render(file,width){
  fs.writeFileSync(file,new Resvg(svg.replaceAll('class="motion"', 'display="none"'),{fitTo:{mode:'width',value:width}}).render().asPng())
}
render('banners/profile.png',1800)
if(process.argv[4])render(process.argv[4],900)
console.log(seen.size,last,dates.map(d=>daily[d]||0))

// Keep one global palette. Subsequent frames contain only changed pixels.
const {GIFEncoder,quantize,applyPalette}=require('gifenc')
const gif=GIFEncoder()
let palette,previous
const frames=100
for(let frame=0;frame<frames;frame++){
  let lane=0
  const scene=svg.replace(/<g class="motion"[^>]*>[\s\S]*?<\/g>/g,group=>{
    const index=lane++,length=lengths[index]
    const phase=(frame/frames+index*.253)%1
    const shift=45-phase*(length+65)
    return group.replace(/stroke-dasharray="(\d+) \d+"/g,(_,n)=>
      `stroke-dasharray="${n} 6000" stroke-dashoffset="${shift}"`)
  })
  const pixels=new Resvg(scene).render().pixels
  if(!palette)palette=quantize(pixels,255)
  const next=applyPalette(pixels,palette)
  const delta=next.slice()
  if(previous)for(let i=0;i<next.length;i++)if(previous[i]===next[i])delta[i]=255
  gif.writeFrame(delta,1200,height,{delay:60,dispose:1,repeat:0,
    ...(previous?{transparent:true,transparentIndex:255}:{palette:[...palette,[0,0,0]]})})
  previous=next
}
fs.writeFileSync('banners/profile.gif',gif.bytes())
