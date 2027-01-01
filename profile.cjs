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
rect(0,0,1200,930,bg)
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
const {days,end,active,organization}=activity
const top=[organization.weeks,...activity.top]
const total=a=>a.reduce((s,n)=>s+n,0)
const fmt=i=>new Date(Date.parse(end)-(363-i)*86400000).toISOString().slice(0,10)
const colors=[mint,blue,pink]
txt(54,402,'PROJECT ACTIVITY',24,white,700,true)
txt(367,402,'52 WEEKS   /   '+fmt(0)+'  –  '+end,20,muted,400,true)
txt(1012,402,'COMMITS',19,muted,700,true)
const max=Math.max(1,...top.flat())
for(let i=top.length-1;i>=0;i--){
  const c=colors[i],y=462+i*72
  path(`M0 437 H${42-i*13} q16 0 16 16 V${y-9} q0 10 14 10 H84`,c,5)
  dot(84,y,c,7)
  txt(112,y+(i?8:0),i?'Private 0'+i:'PanSolutions',24,c,700,true)
  if(!i)txt(112,y+23,organization.repos+' repositories',17,muted)
  path('M350 '+y+' H982',c,3)
  top[i].forEach((n,j)=>{
    const x=360+j*12
    if(!n){rect(x-2,y-4,4,8,c,1);return}
    const h=14+29*Math.sqrt(n/max)
    rect(x-5,y-h/2,10,h,c,4)
    rect(x-3,y-3,6,6,white,3)
  })
  if(total(top[i]))pulse('M350 '+y+' H982',c,i+1,Math.max(3,8-Math.log2(1+total(top[i].slice(-4)))))
  txt(1040,y+9,total(top[i]),29,white,700,true)
}
rect(54,653,1092,1,'#27324a')
const metrics=[[active,'projects'],[total(days),'commits'],[days.filter(Boolean).length,'active days'],[total(days.slice(-7)),'last 7 days']]
metrics.forEach(([n,t],i)=>{
  const x=54+i*284
  txt(x,702,n,32,colors[i]||orange,700,true)
  txt(x+String(n).length*19+15,701,t,21,muted)
})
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
const svg=`<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" width="1200" height="930" viewBox="0 0 1200 930">
<title>PanAnastasiy · PanSolutions and private projects · ${total(days)} commits over 52 weeks</title>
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

