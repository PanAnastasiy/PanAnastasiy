const fs = require('node:fs')
const day = 86400000
const user = 'PanAnastasiy'
const org='PanSolutions'
async function get(path, token, emptyOK=false) {
  const res = await fetch('https://api.github.com'+path, {
    redirect:'error', headers:{authorization:'Bearer '+token},
    signal:AbortSignal.timeout(30000)
  })
  if(emptyOK && res.status===409 && (await res.json()).message==='Git Repository is empty.') return []
  if(!res.ok) throw Error('HTTP '+res.status)
  return res.json()
}
async function pages(path,token,emptyOK=false) {
  const rows=[]
  for(let page=1;page<=100;page++){
    const batch=await get(path+(path.includes('?')?'&':'?')+'per_page=100&page='+page,token,emptyOK)
    rows.push(...batch)
    if(batch.length<100) return rows
  }
  throw Error('Page limit')
}
function summarize(repos,series,end){
  const days=new Set()
  const projects=repos.map((r,i)=>{
    const dates=[...series[i].values()].map(time=>new Date(time).toISOString().slice(0,10))
    for(const date of dates) days.add(date)
    return {name:r.name,company:r.owner.login===org,count:dates.length,last:dates.sort().at(-1)}
  }).sort((a,b)=>(b.last||'').localeCompare(a.last||'')||a.name.localeCompare(b.name))
  return {end:new Date(end).toISOString().slice(0,10),scope:'all-branches-all-time',
    active:projects.filter(p=>p.count).length,commits:projects.reduce((n,p)=>n+p.count,0),activeDays:days.size,projects}
}
async function collect(){
  if(!process.env.PROFILE_TOKEN) throw Error('Missing PROFILE_TOKEN')
  const token=process.env.PROFILE_TOKEN, orgToken=process.env.PANSOLUTIONS_TOKEN||token
  for(const key of new Set([token,orgToken])){
    if((await get('/user',key)).login!==user) throw Error('Wrong account')
  }
  const company=await pages('/orgs/'+org+'/repos?type=all',orgToken)
  if(!company.some(r=>r.private)) throw Error('Check PANSOLUTIONS_TOKEN')
  const personal=(await pages('/user/repos?visibility=private&affiliation=owner',token)).filter(r=>r.private && r.visibility==='private' && r.name!==user && r.owner.login===user)
  const allowed=new Set(JSON.parse(fs.readFileSync('banners/activity.json')).projects.map(p=>(p.company?org:user)+'/'+p.name))
  const repos=[...new Map([...company,...personal].filter(r=>allowed.has(r.full_name)).map(r=>[r.id,r])).values()]
  if(repos.length!==allowed.size) throw Error('Incomplete access')
  const end=Math.floor(Date.now()/day)*day

  const series=[]
  for(const repo of repos){

    const key=repo.owner.login.toLowerCase()===org.toLowerCase()?orgToken:token
    const base='/repos/'+repo.full_name
    const branches=await pages(base+'/branches',key)
    
    const heads=new Set(branches.map(b=>b.commit.sha))
    const unique=new Map()
    for(const sha of heads){
      const commits=await pages(base+'/commits?sha='+sha,key,true)
      for(const c of commits) unique.set(c.sha,c.commit.committer.date)
    }
    series.push(unique)
  }
  fs.writeFileSync(process.argv[2],JSON.stringify(summarize(repos,series,end),null,2))
}
module.exports={summarize}
if(require.main===module) collect().catch(e=>{
  console.error(['Missing PROFILE_TOKEN','Wrong account','Check PANSOLUTIONS_TOKEN','Incomplete access','Page limit'].includes(e.message)||/^HTTP \d+$/.test(e.message)?e.message:'Activity sync failed')
  process.exitCode=1
})
