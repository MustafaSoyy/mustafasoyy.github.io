const cities = {Konya:[37.87,32.49], Kayseri:[38.72,35.49], İstanbul:[41.01,28.98], Ankara:[39.93,32.86], İzmir:[38.42,27.14]}
const city = document.querySelector('select')
const result = document.querySelector('#result')
const note = document.querySelector('[role=status]')
let version=0, rows=[], state='idle'
window.refresh = function(){
  note.textContent = {
    idle:'', loading:tr('Yükleniyor…','Loading…'),
    error:tr('Tahmin alınamadı. Tekrar dene veya örnek veriyi seç.','Forecast unavailable. Retry or choose demo data.'),
    sample:tr('Örnek veri · Gerçek tahmin değildir','Demo data · Not a live forecast'),
    live:city.value+' · Open-Meteo'
  }[state]
  result.replaceChildren()
  rows.forEach(([date,min,max,rain],i)=>{
    const card=document.createElement('article')
    const label=document.createElement('small')
    label.textContent=date || tr('Gün ','Day ')+(i+1)
    const temp=document.createElement('h3')
    temp.textContent=min+'° / '+max+'°C'
    card.append(label,temp,tr('Yağış olasılığı ','Precipitation chance ')+(rain===null?'—':rain+'%'))
    result.append(card)
  })
}
function reset(next){
  version++
  rows=[]
  state=next
  refresh()
}
city.onchange=()=>reset('idle')
document.querySelector('#sample').onclick=()=>{
  reset('sample')
  rows=[[null,3,12,20],[null,2,9,65],[null,4,10,40],[null,1,8,5],[null,3,11,0]]
  refresh()
}
document.querySelector('#load').onclick=async()=>{
  reset('loading')
  const id=version
  const [latitude,longitude]=cities[city.value]
  const daily='temperature_2m_min,temperature_2m_max,precipitation_probability_max'
  const query=new URLSearchParams({latitude,longitude,daily,timezone:'Europe/Istanbul',forecast_days:5})
  try{
    const response=await fetch('https://api.open-meteo.com/v1/forecast?'+query,{signal:AbortSignal.timeout(10000)})
    if(!response.ok) throw Error()
    const {daily:d}=await response.json()
    if(id!==version) return
    const fields=['time','temperature_2m_min','temperature_2m_max','precipitation_probability_max']
    if(!d||!fields.every(k=>Array.isArray(d[k])&&d[k].length===5)) throw Error()
    rows=d.time.map((date,i)=>{
      const lo=d.temperature_2m_min[i], hi=d.temperature_2m_max[i], rain=d.precipitation_probability_max[i]
      if(typeof date!=='string'||!/^\d{4}-\d{2}-\d{2}$/.test(date)||!Number.isFinite(Date.parse(date+'T00:00:00Z'))||new Date(date+'T00:00:00Z').toISOString().slice(0,10)!==date||!Number.isFinite(lo)||!Number.isFinite(hi)||lo>hi||!(rain===null||(Number.isFinite(rain)&&rain>=0&&rain<=100))) throw Error()
      if(i>0&&date<=d.time[i-1]) throw Error()
      return [date,lo,hi,rain]
    })
    state='live'
  }catch{
    if(id!==version) return
    state='error'
  }
  refresh()
}
