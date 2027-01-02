'use strict'
const el = id => document.getElementById(id)
const samples = {
  json: ['[\n  {"id": 1, "name": "Ada"},\n  {"id": 2, "name": "Can"}\n]',
         '[\n  {"id": "1", "name": "Ada"},\n  {"id": "2", "active": true}\n]'],
  csv: ['id,email,date\n1,ada@example.org,2024-02-29\n1,can,2025-02-29', '']
}
const drafts = {json: [...samples.json], csv: [...samples.csv]}
let mode = location.hash === '#csv' ? 'csv' : 'json'
let recent = []
el('print').onclick = () => window.print()
let result
const reasons = {
  'Observed types changed': 'Veri tipi değişti',
  'Missing in some objects': 'Bazı nesnelerde alan eksik',
  'Field missing': 'Alan eksik',
  'New field': 'Yeni alan',
  'Array sample changed emptiness': 'Dizinin boş olma durumu değişti',
  'Invalid email format': 'E-posta biçimi hatalı',
  'Invalid ISO date': 'Geçersiz tarih',
  'Missing value': 'Değer eksik'
}
function explain(reason) {
  const local = reason.replace(/^Duplicate of record (\d+)$/, '$1. kaydın tekrarı')
    .replace(/^Expected (\d+) fields, got (\d+)$/, '$1 alan beklenirken $2 alan bulundu')
  return tr(reasons[reason] || local, reason)
}
function row(label, message) {
  const line = document.createElement('div')
  const key = document.createElement('code')
  key.textContent = label
  const description = document.createElement('span')
  description.textContent = message
  line.append(key, description)
  el('report').append(line)
}
function invalidate() {
  result = null
  el('print').disabled = el('download').disabled = true
  el('report').replaceChildren()
  el('summary').textContent = tr('Veriler değişti. Kontrol et düğmesine bas.', 'Data changed. Run the checks again.')
}
function run(record = true) {
  invalidate()
  try {
    const data = el('left').value
    const delimiter = el('delimiter').value
    result = mode === 'json'
      ? compare(JSON.parse(data), JSON.parse(el('right').value))
      : audit(data, delimiter === 'tab' ? '\t' : delimiter, el('key').value)
  } catch (error) {
    el('summary').textContent = mode === 'json'
      ? tr('İki geçerli JSON gir. En fazla 100 iç içe düzey desteklenir.', 'Enter two valid JSON samples with up to 100 levels.')
      : tr('CSV verisini, ayırıcıyı ve sütun adını kontrol et. ', '') + error.message
    return
  }
  el('print').disabled = el('download').disabled = false
  const entries = result.changes || result.issues
  el('summary').textContent = mode === 'json'
    ? tr(entries.length+' değişiklik · '+result.risks+' risk', entries.length+' changes · '+result.risks+' risks')
    : tr(result.records+' satır · '+result.flagged+' sorunlu satır', result.records+' rows · '+result.flagged+' flagged rows')
  if (record) {
    recent.unshift({mode, count: entries.length, risk: result.risks ?? result.flagged,
      time: new Date().toLocaleTimeString()})
    recent = recent.slice(0, 10)
  }
  el('history').replaceChildren()
  for (const entry of recent) {
    const li = document.createElement('li')
    li.textContent = entry.time+' · '+entry.mode.toUpperCase()+' · '+entry.count+
      tr(' bulgu · ', ' findings · ')+entry.risk+
      (entry.mode==='json' ? tr(' risk', ' risks') : tr(' sorunlu satır', ' flagged rows'))
    el('history').append(li)
  }
  for (const item of entries.slice(0, 100)) {
    if (mode === 'csv') {
      row('#'+item.record+' · '+item.column, explain(item.reason))
    } else {
      const {before, after} = item.coverage || {}
      const detail = before ? before.present+'/'+before.total+' → '+after.present+'/'+after.total : item.before+' → '+item.after
      const level = item.risk === 'risk' ? tr('Risk','Risk') : item.risk === 'review' ? tr('İncele','Review') : tr('Bilgi','Info')
      row(item.path || '$', level+' · '+explain(item.reason)+' · '+detail)
    }
  }
  if (entries.length > 100) row('…', tr('Tam liste JSON dosyasında.', 'Download JSON for all findings.'))
}
function labelMode() {
  el('first').textContent = mode === 'json' ? tr('Önceki JSON', 'Previous JSON') : 'CSV'
}
function selectMode(next) {
  mode = next
  for (const key of Object.keys(samples)) el(key).setAttribute('aria-pressed', String(key === mode))
  el('second').hidden = mode === 'csv'
  el('options').hidden = mode === 'json'
  el('source').href = 'https://github.com/MustafaSoyy/' + (mode === 'json' ? 'response-diff' : 'table-check')
  labelMode()
  el('left').value = drafts[mode][0]
  el('right').value = drafts[mode][1]
  run()
}
for (const key of Object.keys(samples)) {
  el(key).onclick = () => { location.hash = key }
}
window.onhashchange = () => selectMode(location.hash === '#csv' ? 'csv' : 'json')
el('inputs').oninput = () => {
  drafts[mode] = [el('left').value, el('right').value]
  invalidate()
}
el('run').onclick = run
el('example').onclick = () => {
  if (drafts[mode].some((value, i) => value !== samples[mode][i]) &&
      !confirm(tr('Düzenlemeler örnekle değiştirilsin mi?', 'Replace edits with sample data?'))) return
  drafts[mode] = [...samples[mode]]
  if (mode === 'csv') {
    el('key').value = ''
    el('delimiter').value = ','
  }
  selectMode(mode)
}
el('download').onclick = () => {
  if (!result) return
  const link = document.createElement('a')
  link.href = URL.createObjectURL(new Blob([JSON.stringify(result, null, 2)], {type:'application/json'}))
  link.download = mode+'-report.json'
  link.click()
  setTimeout(() => URL.revokeObjectURL(link.href), 1000)
}
window.refresh = () => {
  labelMode()
  if (result) run(false)
  else invalidate()
}
selectMode(mode)
