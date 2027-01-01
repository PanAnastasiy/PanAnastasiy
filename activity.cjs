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
function summarize(series,end,orgCount=0){
  const rows=series.map(times=>{
    const counts=Array(364).fill(0)
    for(const time of times){
      const i=363+Math.floor((Date.parse(time)-end)/day)
      if(i>=0 && i<364) counts[i]++
    }
    return counts
  })
  const total=a=>a.reduce((s,n)=>s+n,0)
  const days=Array.from({length:364},(_,i)=>total(rows.map(r=>r[i])))
  const weeks=a=>Array.from({length:52},(_,i)=>total(a.slice(i*7,i*7+7)))
  const orgRows=rows.slice(0,orgCount)
  return {end:new Date(end).toISOString().slice(0,10),days,
    organization:{repos:orgCount,commits:total(orgRows.map(total)),weeks:weeks(days.map((_,i)=>total(orgRows.map(r=>r[i]))))},
    active:rows.filter(r=>total(r)>0).length,
    top:rows.slice(orgCount).filter(r=>total(r)>0).sort((a,b)=>total(b)-total(a)).slice(0,2).map(weeks)}
}
async function collect(){
  if(!process.env.PROFILE_TOKEN) throw Error('Missing PROFILE_TOKEN')
  const token=process.env.PROFILE_TOKEN, orgToken=process.env.PANSOLUTIONS_TOKEN||token
  for(const key of new Set([token,orgToken])){
    if((await get('/user',key)).login!==user) throw Error('Wrong account')
  }
  const company=await pages('/orgs/'+org+'/repos?type=all',orgToken)
  if(!company.some(r=>r.private)) throw Error('Check PANSOLUTIONS_TOKEN')
  const personal=(await pages('/user/repos?visibility=private&affiliation=owner,collaborator,organization_member',token)).filter(r=>r.private && r.visibility==='private' && r.name!==user && r.owner.login.toLowerCase()!==org.toLowerCase())
  const repos=[...new Map([...company,...personal].map(r=>[r.id,r])).values()]
  const end=Math.floor(Date.now()/day)*day
  const since=new Date(end-363*day-1000).toISOString()
  const series=[]
  for(const repo of repos){
    if(!repo.pushed_at || Date.parse(repo.pushed_at)<end-363*day){series.push([]);continue}
    const key=repo.owner.login.toLowerCase()===org.toLowerCase()?orgToken:token
    const base='/repos/'+repo.full_name
    const branches=await pages(base+'/branches',key)
    
    const heads=new Set(branches.map(b=>b.commit.sha))
    const unique=new Map()
    for(const sha of heads){
      const commits=await pages(base+'/commits?author='+user+'&since='+since+'&sha='+sha,key,true)
      for(const c of commits) unique.set(c.sha,c.commit.committer.date)
    }
    series.push([...unique.values()])
  }
  fs.writeFileSync(process.argv[2],JSON.stringify(summarize(series,end,company.length)))
}
module.exports={summarize}
if(require.main===module) collect().catch(e=>{
  console.error(['Missing PROFILE_TOKEN','Wrong account','Check PANSOLUTIONS_TOKEN','Page limit'].includes(e.message)||/^HTTP \d+$/.test(e.message)?e.message:'Activity sync failed')
  process.exitCode=1
})

