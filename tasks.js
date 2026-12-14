const form = document.querySelector('form')
const [titleInput,dateInput,add] = form.elements
const filter = document.querySelector('select')
const statusLine = document.querySelector('[role=status]')
const list = document.querySelector('ul')
const request = indexedDB.open('taskdesk',1)
let db
function fail(){
  statusLine.textContent = tr('Depolama hatası. Tarayıcı izinlerini kontrol et.','Storage unavailable. Check browser permissions.')
}
request.onerror = fail
request.onupgradeneeded = () => request.result.createObjectStore('tasks',{keyPath:'id',autoIncrement:true})
request.onsuccess = () => {
  db = request.result
  add.disabled = false
  refresh()
}
function write(action,after) {
  const tx = db.transaction('tasks','readwrite')
  tx.onabort = fail
  tx.oncomplete = () => { if(after) after(); refresh() }
  action(tx.objectStore('tasks'))
}
form.onsubmit = event => {
  event.preventDefault()
  const title = titleInput.value.trim()
  if(!title || !db) return
  write(store=>store.add({title,date:dateInput.value,done:false}),()=>form.reset())
}
filter.onchange = () => refresh()
window.refresh = function(){
  if (!db) return
  const read = db.transaction('tasks').objectStore('tasks').getAll()
  read.onerror = fail
  read.onsuccess = () => {
    const rows = read.result
    list.replaceChildren()
    rows.sort((a,b)=>(a.date||'z').localeCompare(b.date||'z') || a.id-b.id)
    for (const task of rows) {
      if(filter.value !== 'all' && (filter.value==='done')!==task.done) continue
      const li = document.createElement('li')
      li.className = task.done ? 'row done' : 'row'
      const check = document.createElement('input')
      check.type = 'checkbox'
      check.checked = task.done
      check.setAttribute('aria-label',task.title)
      check.onchange = () => write(store=>store.put({...task,done:check.checked}))
      const text = document.createElement('span')
      text.textContent = task.title
      const remove = document.createElement('button')
      remove.textContent = tr('Sil','Delete')
      remove.onclick = () => {
        if(confirm(tr('Görev silinsin mi?','Delete task?'))) write(store=>store.delete(task.id))
      }
      li.append(check,text,task.date,remove)
      list.append(li)
    }
    statusLine.textContent = rows.filter(t=>t.done).length+'/'+rows.length+tr(' tamamlandı',' complete')
  }
}
