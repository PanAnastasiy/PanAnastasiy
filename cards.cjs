const fs=require('node:fs')
const icons=require('simple-icons')
const cards=[
  ['airflow_tiktok_task','#41efae','TikTok data pipeline','Load new CSV files into MongoDB with Airflow.','Apacheairflow','Airflow','Mongodb','MongoDB'],
  ['dbt_airflow_task','#9299ff','Snowflake warehouse','Build a Data Vault with dbt and Airflow.','Dbt','dbt','Snowflake','Snowflake'],
  ['pandas_factory_task','#ff609f','Factory parts breakdown','Turn a bill of materials into a component tree.','Pandas','pandas','Postgresql','PostgreSQL'],
  ['LeetCode','#ffab48','LeetCode in Python','Browse solutions by problem number.','Python','Python','Leetcode','LeetCode']
]
for(const [repo,c,title,desc,first,a,second,b] of cards){
  const icon=(key,x)=>`<path transform="translate(${x} 134)" fill="${c}" d="${icons['si'+key].path}"/>`
  const svg=`<svg xmlns="http://www.w3.org/2000/svg" width="600" height="180" viewBox="0 0 600 180">
<title>${title} · ${repo}</title>
<style>@keyframes slide{to{stroke-dashoffset:-200}}.flow{animation:slide 3s linear infinite}</style>
<rect x="1" y="1" width="598" height="178" rx="18" fill="#0b1326" stroke="#293856" stroke-width="2"/>
<g fill="none" stroke="${c}" stroke-linecap="round" stroke-width="3">
<path d="M25 1V179 M25 40C25 62 47 50 47 74V110C47 133 25 119 25 145"/>
<path class="flow" stroke="#fff9e9" stroke-dasharray="12 188" d="M25 1V179"/>
<circle cx="25" cy="40" r="6" fill="#0b1326"/><circle cx="47" cy="91" r="6" fill="#0b1326"/><circle cx="25" cy="145" r="6" fill="#0b1326"/>
<path d="M545 47l20-20m-18 0h18v18"/>
</g>
<g font-family="Arial, sans-serif">
<text x="74" y="41" fill="${c}" font-family="Consolas, monospace" font-size="19">PanAnastasiy / ${repo}</text>
<text x="74" y="80" fill="#fff9e9" font-size="30" font-weight="700">${title}</text>
<text x="74" y="111" fill="#bdcbe1" font-size="21">${desc}</text>
${icon(first,74)}${icon(second,238)}
<g font-size="19" fill="#e1e9fa"><text x="107" y="153">${a}</text><text x="271" y="153">${b}</text></g>
</g></svg>`
  fs.writeFileSync('banners/repo-'+repo+'.svg',svg)
}
