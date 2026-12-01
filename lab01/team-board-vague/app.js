const tasks=[
 {c:'Backlog',t:'Create customer interview script',tag:'Research',kind:'research',due:'Dec 04',who:'AK',avatar:'avatar-one'},
 {c:'Backlog',t:'Gather launch partner quotes',tag:'Marketing',kind:'marketing',due:'Dec 06',who:'ML',avatar:'avatar-two'},
 {c:'In progress',t:'Finalize onboarding flow',tag:'Design',kind:'design',due:'Dec 01',late:true,who:'JD',avatar:'avatar-me'},
 {c:'In progress',t:'Build invite team members flow',tag:'Engineering',kind:'engineering',due:'Dec 03',who:'RH',avatar:'avatar-three'},
 {c:'In progress',t:'Write help center articles',tag:'Marketing',kind:'marketing',due:'Dec 05',who:'ML',avatar:'avatar-two'},
 {c:'In review',t:'Set up product analytics events',tag:'Engineering',kind:'engineering',due:'Nov 30',late:true,who:'RH',avatar:'avatar-three'},
 {c:'In review',t:'Review pricing page copy',tag:'Marketing',kind:'marketing',due:'Dec 02',who:'AK',avatar:'avatar-one'},
 {c:'Done',t:'Define launch success metrics',tag:'Research',kind:'research',due:'Nov 28',who:'JD',avatar:'avatar-me'}
];
const board=document.querySelector('.board');
function card(x){return `<article class="task" draggable="true"><span class="tag ${x.kind}">${x.tag}</span><h3>${x.t}</h3><div class="task-foot"><span class="due ${x.late?'late':''}">◷ ${x.due}</span><span class="avatar ${x.avatar}">${x.who}</span></div></article>`}
function render(){document.querySelectorAll('.column').forEach(col=>{let items=tasks.filter(x=>x.c===col.dataset.column);col.querySelector('.cards').innerHTML=items.map(card).join('');col.querySelector('.column-title b').textContent=items.length}); dragEvents()}
function dragEvents(){document.querySelectorAll('.task').forEach(el=>{el.addEventListener('dragstart',()=>el.classList.add('dragging'));el.addEventListener('dragend',()=>{el.classList.remove('dragging');const old=tasks.find(x=>x.t===el.querySelector('h3').textContent);const col=el.closest('.column');if(old&&col)old.c=col.dataset.column;render()})});document.querySelectorAll('.cards').forEach(box=>box.addEventListener('dragover',e=>{e.preventDefault();const d=document.querySelector('.dragging');if(d)box.appendChild(d)}))}
document.querySelectorAll('.new-card').forEach(b=>b.onclick=()=>{document.getElementById('taskColumn').value=b.closest('.column').dataset.column;document.getElementById('taskDialog').showModal()});document.getElementById('addTask').onclick=()=>document.getElementById('taskDialog').showModal();document.getElementById('saveTask').onclick=e=>{const name=document.getElementById('taskName');if(!name.value.trim()){e.preventDefault();name.focus();return}tasks.push({c:document.getElementById('taskColumn').value,t:name.value.trim(),tag:'New',kind:'research',due:document.getElementById('taskDue').value||'No date',who:'JD',avatar:'avatar-me'});name.value='';render()};render();
