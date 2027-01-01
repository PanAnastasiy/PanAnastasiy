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
const height=817+activity.projects.length*54
let s=''
const rect=(x,y,w,h,c,r=0)=>s+='<rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" rx="'+r+'" fill="'+c+'"/>'
const txt=(x,y,t,size,c=white,b=400,mono=false)=>s+=`<text x="${x}" y="${y}" font-family="${mono?'Consolas, DejaVu Sans Mono, monospace':'Arial, Liberation Sans, sans-serif'}" font-size="${size}" font-weight="${b}" fill="${c}">${t}</text>`
const path=(d,c,w=7)=>s+=`<path d="${d}" stroke="${c}" stroke-width="${w}" stroke-linecap="round" fill="none"/>`
function pulse(d,c,i,seconds){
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
  const y=30+i*28
  const a=i<2?y:284+(i-2)*28
  const rail=`M-8 ${a} H${670-i*27} q18 0 32 ${i<2?14:-14} l${i<2?70:60} ${i<2?70:-60} q14 ${i<2?14:-14} 32 ${i<2?14:-14} H1060 q16 0 30 -14 l45 -45 q14 -14 30 -14 H1210`
  path(rail,c)
  pulse(rail,c,i,7+i)
  dot([370,135,472,243][i],a,c,8)
}
txt(57,180,'PanAnastasiy',94,white,700)
txt(63,236,'DATA ENGINEERING',28,mint,700,true)
txt(361,236,'/  Python + SQL',26,muted,400,true)
s+='<image x="783" y="12" width="340" height="338" href="data:image/png;base64,'+fs.readFileSync('banners/portrait.png').toString('base64')+'"/>'
rect(0,349,1200,2,'#27324a')
const {end,active,projects}=activity
const total=a=>a.reduce((s,n)=>s+n,0)
const colors=[mint,blue,pink]
const icons=require('simple-icons')
const tools=[
  ['Python','#69b5ff'],['Apacheairflow',mint],['Dbt','#ff795f'],['Snowflake','#62d5ff'],
  ['Postgresql','#77afff'],['Pandas','#c9a5ff'],['Mongodb','#5fe68a'],['Docker','#53bfff'],
  ['Typescript','#729cff'],['Git','#ff7659']]
txt(54,412,'STACK',23,muted,700,true)
tools.forEach(([key,color],i)=>{
  const icon=icons['si'+key]
  const x=184+100*i
  s+='<g transform="translate('+x+' 371) scale(1.55)"><path fill="'+color+'" d="'+icon.path+'"/></g>'
  s+='<text x="'+(x+19)+'" y="436" text-anchor="middle" fill="'+white+'" font-size="16" font-family="Arial, sans-serif">'+icon.title.replace('Apache ','')+'</text>'
})
rect(54,458,1092,1,'#27324a')
txt(54,503,'PROJECT ACTIVITY',24,white,700,true)
txt(588,503,'OWNER',18,muted,700,true)
txt(820,503,'LAST COMMIT',18,muted,700,true)
txt(1050,503,'COMMITS',18,muted,700,true)
const bottom=542+projects.length*54
const rails=[
  'M56 534 V'+bottom,
  'M56 534 C56 558 87 549 87 579 V'+(bottom-32)+' Q87 '+bottom+' 56 '+bottom,
  'M87 590 C87 612 118 604 118 635 V'+(bottom-78)+' Q118 '+(bottom-54)+' 87 '+(bottom-54)]
rails.forEach((d,i)=>{path(d,colors[i],4);pulse(d,colors[i],i,5+i)})
projects.forEach(({name,company,last,count},i)=>{
  const y=551+54*i, lane=company||i===0?0:(/frontend/i.test(name)&&i>=2&&i<projects.length-1?2:1)
  const c=colors[lane]
  dot(56+lane*31,y,c,7)
  const short=name.length>30?name.slice(0,29)+'…':name
  txt(155,y+7,short,Math.min(23,670/short.length),white,700,true)
  txt(588,y+7,company?'PanSolutions':'PanAnastasiy',21,company?mint:blue,400,true)
  txt(820,y+7,last||'—',21,muted,400,true)
  txt(1080,y+7,count||'—',24,c,700,true)
  if(i<projects.length-1)rect(155,y+26,990,1,'#172337')
})
rect(54,bottom+4,1092,1,'#27324a')
const metrics=[[active,'active repos'],[activity.commits,'commits'],[activity.activeDays,'active days']]
metrics.forEach(([n,t],i)=>{
  const x=54+i*235
  txt(x,bottom+48,n,30,colors[i],700,true)
  txt(x+String(n).length*19+13,bottom+47,t,20,muted)
})
txt(796,bottom+46,'52 weeks to '+end,21,muted,400,true)
s+='<g transform="translate(0 '+(height-930)+')">'
rect(0,728,1200,202,'#10192d')
txt(54,776,'LeetCode',32,orange,700)
txt(54,851,seen.size,64,white,700)
txt(54,891,'unique problem IDs',21,muted)
txt(338,774,'Latest practice week',23,white,700)
txt(855,774,label(dates[0])+' – '+label(last)+' '+last.slice(0,4),20,muted,400,true)
const peak=Math.max(...dates.map(d=>daily[d]||0))
dates.forEach((d,i)=>{
  const n=daily[d]||0,x=340+i*117,h=n?62*n/peak:4
  rect(x,870-h,76,h,n?orange:'#384662',4)
  txt(x+30,862-h,n,19,n?white:muted,700,true)
  txt(x+3,901,label(d),19,muted,400,true)
})
s+=' </g>' 
const svg=`<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" width="1200" height="${height}" viewBox="0 0 1200 ${height}">
<title>PanAnastasiy · PanSolutions and private projects · ${activity.commits} commits over 52 weeks</title>
<style>
.motion path {animation:flow var(--speed) linear var(--phase) infinite}
@media (prefers-reduced-motion:reduce) { .motion {display:none} }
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
    const index=lane++,length=index<4?1340:height-730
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



