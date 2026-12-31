const $=s=>document.querySelector(s),main=$('main'),modal=$('dialog'),icon=n=>'<i data-lucide="'+n+'"></i>',icons=()=>lucide.createIcons()
const btn=(text,act,cl='btn',ico='',extra='')=>`<button class="${cl}" onclick="${act}" ${extra}>${ico?icon(ico):''}${text}</button>`, gap='<div class="grow"></div>',tag=(s,c='')=>`<span class="tag ${c}">${s}</span>`
const names=['Trần Minh Đức','Lê Ánh Mai','Vũ Minh Anh'],branches=['Wisere Chỉnh nha','Wisere Tổng quát'],titles=['Bệnh án ngoại trú','Phiếu theo dõi điều trị','Phiếu cam kết nhổ răng'],codes=['BV16','TD01','CK'],roles=['Bác sĩ điều trị','Giám đốc phòng khám']
const demoQueue=['batch','report'].includes(new URLSearchParams(location.search).get('demo'))
const demoSafe=new URLSearchParams(location.search).get('demo')==='pt04'
const safeExample=['partial','signed'].find(a=>new URLSearchParams(location.search).get('case')===a)||'draft'
names.push('Nguyễn Hoàng Long','Võ Minh Đức','Phạm Thanh Hà')
const demoPT=new URLSearchParams(location.search).get('demo')==='pt012'
const versionDemo=demoSafe||['versions','report','hc06','pt012'].includes(new URLSearchParams(location.search).get('demo'))
const demoTD=versionDemo||demoQueue||new URLSearchParams(location.search).get('demo')==='td01'
const demoStatus=demoTD||new URLSearchParams(location.search).get('demo')==='bv16-status'
const signedExample=!demoSafe&&versionDemo&&new URLSearchParams(location.search).get('case')==='signed'
const demoCA=new URLSearchParams(location.search).get('demo')==='link',demoBV=demoStatus||new URLSearchParams(location.search).get('demo')==='bv16',storageCA=sessionStorage,keyCA=demoSafe?'ws-safe-v1-'+safeExample:demoPT?'ws-pt012-v1':new URLSearchParams(location.search).get('form')==='01BV2'?'ws-hc06-01bv2':signedExample?'ws-report-signed-2':versionDemo?'ws-versions-1':demoQueue?'ws-queue-demo-v1':demoTD?'ws-td01-review-v3':demoStatus?'wisere-bv16-status-1':demoBV?'wisere-bv16-preview':demoCA?'wisere-link-preview':'wsMockCA2'
let S=JSON.parse(storageCA.getItem(keyCA)||'null')||{cfg:[1,2].map(dir=>({dir,on:true,client:'wisere-demo-0'+dir})),cert:demoCA?[0,0,0]:[1,1,1],docs:['Nguyễn Văn An','Trần Hà My','Phạm Huy Hoàng','Lê Minh Châu','Võ Tuấn Anh','Đỗ Mai Lan','Bùi Khánh Linh','Trịnh Quốc Nam'].map((name,i)=>({name,branch:i%2,sign:i?[{who:0,time:'08:0'+i}]:[],td:[]}))}
// Only fictional sample identifiers are retained by the demo.
const fakeId=i=>'00000000000'+(i+1)
S.mockId??=S.cert.map((k,i)=>k?fakeId(i):'')
for(let w=3;w<names.length;w++){
 S.cert[w]??=demoCA?0:1
 S.mockId[w]??=S.cert[w]?fakeId(w):''
}
const maskId=i=>S.mockId[i]?'•••• •••• '+S.mockId[i].slice(-4):'Chưa khai báo'
const rejectedId=new Set()
function idNotice(i){
 if(S.mockId[i]&&!rejectedId.has(i))return ''
 const message=S.mockId[i]?'CCCD đã khai báo · '+maskId(i):'Chưa khai báo CCCD. Vui lòng bổ sung trước khi liên kết VNPT SmartCA.'
 return `<div class="idNotice"><span>${message}</span>${btn('Cập nhật thông tin','editIdentity('+i+')','link','user-pen')}</div>`
}
function editIdentity(i){
 const box=document.createElement('dialog')
 box.className='idEdit'
 document.body.append(box)
 box.innerHTML=`<div class="row"><h2>Cập nhật thông tin</h2>${gap}<button aria-label="Đóng">${icon('x')}</button></div>
 <div class="row gap">${av(names[i])}<div><b>${names[i]}</b><small>Hồ sơ nhân viên</small></div></div>
 <form class="stack gap"><label>CCCD <em>*</em><input class="input__text-md" inputmode="numeric" autocomplete="off" placeholder="Nhập 12 chữ số" value="${S.mockId[i]}"></label>
 <small>Chỉ dùng dữ liệu giả. Tài khoản SmartCA mẫu của ${names[i]} có CCCD ${fakeId(i)}.</small>
 <div class="row"><button type="button" class="link">Dùng CCCD mẫu</button><button type="button" class="link">Dùng số khác để thử</button></div>
 <small class="err" role="alert" hidden></small><footer>${btn('Hủy','','btn','','type="button"')}${btn('Lưu thông tin','','btn primary')}</footer></form>`
 const input=box.querySelector('input'),error=box.querySelector('[role=alert]')
 const [x,same,other,cancel]=box.querySelectorAll('button')
 x.onclick=cancel.onclick=()=>box.close()
 box.onclose=()=>box.remove()
 same.onclick=()=>{input.value=fakeId(i);error.hidden=true}
 other.onclick=()=>{input.value=fakeId((i+1)%names.length);error.hidden=true}
 box.querySelector('form').onsubmit=e=>{
  e.preventDefault()
  const id=input.value.trim()
  const msg=!/^\d{12}$/.test(id)?'Vui lòng nhập CCCD gồm 12 chữ số.':!names.some((_,j)=>id===fakeId(j))?'Chỉ dùng số mẫu trong bản mô phỏng.':''
  if(msg){error.hidden=false;error.textContent=msg;input.focus();return}
  S.mockId[i]=id;rejectedId.delete(i);save();box.close()
  if($('#director'))director();else{draw();showCertificate()}
 }
 icons();box.showModal();input.focus()
}
let proofCA=null,scenarioCA='ok'
function compareIdentity(i){
 const id=S.mockId[i],uid=scenarioCA==='missing'?'':scenarioCA==='wrong'?fakeId((i+1)%names.length):fakeId(i)
 if(!id||!uid||scenarioCA==='type')return 'Không xác minh được CCCD từ VNPT SmartCA.'
 if(id!==uid)return 'CCCD trong hồ sơ nhân viên không trùng với CCCD trên VNPT SmartCA.'
 if(scenarioCA==='subject')return 'Chứng thư không thuộc người đang liên kết.'
 return ''
}
let batchVersion=storageCA.getItem(keyCA)
const save=()=>{storageCA.setItem(keyCA,JSON.stringify(S));batchVersion=storageCA.getItem(keyCA)},now=()=>new Date().toLocaleString('vi-VN'),cfg=i=>S.cfg[i]
let page=0,doc=0,idx=0,staff=0,branch=0,draft,filter=0,search='',chosen=[],qr={},timer,notifyTimer,mode=0
const menu=['Biểu đồ','Lịch hẹn','POS','Kinh doanh','Tiếp thị','Khách hàng','Danh mục','Vận chuyển','Nhân sự','Nhà cung cấp','Báo cáo','Labo','Thiết lập'],symbols=['chart-pie','calendar-days','monitor','briefcase-business','megaphone','users','boxes','truck','contact','building-2','chart-no-axes-combined','flask-conical','settings']
function toast(msg){clearTimeout(notifyTimer);$('#toast').textContent=msg;$('#toast').hidden=false;notifyTimer=setTimeout(()=>$('#toast').hidden=true,3100)}
function pop(title,html,width=104,target=modal){target.style.width='min('+width+'rem,94vw)';target.innerHTML='<div class="row"><h2>'+title+'</h2>'+gap+btn('',target===modal?'closePop()':'endRepLink()','','x')+'</div><div class="gap"></div>'+html;if(!target.open)target.showModal();icons()}
function closePop(){clearInterval(window.hcTimer);endRepLink();modal.close();modal.replaceChildren()}
modal.addEventListener('cancel',closePop)
function select(arr,i,act){return `<div class="ws-select"><button onclick="flip(this)" type="button"><span>${arr[i]}</span>${icon('chevron-down')}</button><div hidden class="options">${arr.map((a,j)=>btn(a,`pick(this);${act.replaceAll('@',j)}`,'ant-select-item-option '+(j===i?'on':''))).join('')}</div></div>`}
function flip(b){let el=b.nextElementSibling;document.querySelectorAll('.options').forEach(e=>{if(e!==el)e.hidden=true});el.hidden=!el.hidden}
function pick(b){b.parentElement.previousElementSibling.firstChild.textContent=b.textContent;b.parentElement.hidden=true;b.parentElement.querySelectorAll('button').forEach(e=>e.classList.toggle('on',e===b))}
document.addEventListener('click',e=>{if(!e.target.closest('.ws-select'))document.querySelectorAll('.options').forEach(x=>x.hidden=true)})
const av=name=>'<span class="avatar">'+name.split(' ').slice(-2).map(x=>x[0]).join('')+'</span>',tile=n=>'<span class="tile">'+icon(n)+'</span>',sub=(a,i)=>a.map((v,j)=>'<span class="'+(i===j?'on':'')+'">'+v+'</span>').join('')
function go(p){closePop();page=p;chosen=[];draw();window.scrollTo(0,0)}
function draw(){
 clearInterval(timer)
 document.body.classList.toggle("detail",page===0||page===2)
 document.body.classList.toggle("isReport",page===1)
 let cur=[5,10,8,12][page]
 $('aside').innerHTML=btn('<span>WISERE</span>',"document.body.classList.toggle('fold')",'brand','waypoints')+menu.map((m,i)=>{let html='<span>'+m+'</span>'+icon(symbols[i]),p={5:0,8:2,10:1,12:3}[i];return p===undefined?'<div>'+html+'</div>':btn(html,'go('+p+')',i===cur?'current':'')}).join('')
 main.innerHTML=`<header><h1>${menu[cur]}</h1>${gap}${page===1&&versionDemo?btn('Đặt lại dữ liệu mẫu','resetVersions()','link','rotate-ccw'):page===0?(versionDemo?btn('Đặt lại dữ liệu mẫu','resetVersions()','link','rotate-ccw'):'<a class="link" href="smartca.html?demo=versions#bv16">Mô phỏng phiên ký</a>'):''}<small class="optional"><a href="smartca-demo.html">Danh sách demo SmartCA</a></small>${btn('','go(3)','avatar','settings')}${btn('','go(2)','avatar','contact')}${btn('','go(1)','avatar','bell')}<b>Nha khoa Wisere</b>${av('Trần Minh Đức')}</header>
 <nav>${page===1?btn('Điều trị','go(1)','on','stethoscope')+icon('chevron-right')+'<strong>Ký số bệnh án</strong>':[btn('Cá nhân','go(0)',!page?'on':''),btn('Nhân viên','go(2)',page===2?'on':''),btn('Chi nhánh','go(3)',page===3?'on':'')].join('')}${gap}${page===1?'':sub([['Sổ khám bệnh','Danh sách đơn thuốc','Tổ chức','Cơ hội','Hoạt động'],['Sổ khám bệnh','Danh sách đơn thuốc','Tổ chức','Cơ hội','Hoạt động'],['Ekip','Tổ chức','Thời gian biểu','Yêu cầu','Hoạt động'],['Thông tin chung','Phân quyền','Điều trị','Cơ sở vật chất']][page],-1)}</nav><section id="body"></section>`
 $('#body').innerHTML=[record,queue,person,settings][page]();icons()
 if(page===1)rows();
}
const sigs=(r,d)=>d?r.td:r.sign
function paper(r,d){
 return d===1?tdPaper(r):bvPaper(r)
}
function view(i,d=0){pop(titles[d],'<div class="preview">'+paper(S.docs[i],d)+'</div><footer>'+btn('Đóng','closePop()')+btn('In / Lưu PDF','window.print()','btn primary','printer')+'</footer>')}
function openRecord(i,d=0){idx=i;doc=d;go(0)}
function record(){
 let r=S.docs[idx],c=cfg(r.branch),a=sigs(r,doc),people=bvPeople(r),count=doc?1:people.length,done=bvComplete(r),who=doc?0:people[bvCount(r)]?.who
 let issue=!c.on?'Chi nhánh chưa bật ký '+codes[doc]:!S.cert[who]?'Người ký chưa liên kết chứng thư':''
 return `${treatment()}${bvList()}<div class="episode">
 <div class="row"><h3>${bvVisit(r)}</h3>${tag('Đang điều trị','ok')}${gap}${!bvIndices().includes(idx)?btn('Về hồ sơ Nguyễn Văn An','openRecord(0)','link','arrow-left'):''}${btn(versionDemo?'Lịch sử ký · '+codes[doc]:'Lịch sử ký','historyView()','btn','history')}</div>
 <div class="work gap"><div class="stack"><div class="list"><div><h4>Hồ sơ bệnh án</h4></div>${titles.map((v,j)=>j===2?'':btn(icon(j===2?'qr-code':'file-text')+'<span><b>'+(j===2?'Bệnh nhân ký':codes[j])+'</b><small>'+v+'</small></span>',j===0?'openRecord(idx,0);bv16()':j===1?'openRecord(idx,1);td01()':'hcOpen(idx)',doc===j?'on':'')).join('')}${btn(icon('file-signature')+'<span><b>HC-06</b><small>Giấy cam kết chấp thuận phẫu thuật, thủ thuật và gây mê hồi sức</small></span>','hcOpen(idx)')}${btn(icon('file-text')+'<span><b>PT-012</b><small>Phiếu phẫu thuật / thủ thuật</small><small>'+ptCases(r).map(t=>t.ref+' · '+ptState(t)).join('<br>')+'</small></span>','ptOpen(idx)')}${btn(icon('list-checks')+'<span><b>PT-04</b><small>Bảng kiểm an toàn phẫu thuật</small><small>'+safeList(r).map(t=>t.ref+' · '+safeProgress(t).title).join('<br>')+'</small></span>','safeOpen(idx)')}</div></div>
 ${doc===2?'<div id="qpaper" class="card">Đang tải phiếu…</div><div id="qside" class="card stack"></div>':`<div><div class="bar">${icon('file-text')}<b>${codes[doc]} · ${titles[doc]}</b>${gap}${doc?btn('Mở TD01','td01()','link','square-pen'):btn('Mở BV16','bv16()','link','square-pen')}${btn('Xem PDF','view(idx,doc)','link','expand')}</div>${paper(r,doc)}</div>
 ${doc===1?tdPanel(r):`<div class="stack"><div class="card stack" ${!bvSent(r)&&!bvReady(r)?'hidden':''}><div class="row"><h4>Chữ ký số</h4>${gap}${tag(bvCount(r)+'/'+count,done?'ok':'')}</div>
 ${people.map(({role,who},i)=>`<div class="sign row ${a[i]?'done':''}">${icon(a[i]?'circle-check-big':'circle-dashed')}<div><small>${role}</small><b>${names[a[i]?.who??who]}</b><small>${a[i]?a[i].time:bvState(r,i)}</small></div></div>`).join('')}
 ${done?bvBadge(r)+btn('In / Lưu PDF','view(idx,doc)','btn primary','printer'):!bvReady(r)?'':btn(bvSent(r)?'Xem tiến trình ký':'Gửi ký số',bvSent(r)?'bv16()':'bv16();confirmBV()','btn primary','pen-line')}
 <small class="center">VNPT SmartCA · Môi trường thử nghiệm</small></div>${idx?'':btn('Bệnh nhân ký qua QR','openRecord(0,2)','btn','qr-code')}</div>`}`}</div></div>`
}

function bvArchive(k){
 const r=S.docs[idx],v=r.versions[k]
 if(v.preview)return versionPdf(0,k)
 pop('BV16 · Đã hủy',bvPaper({...r,...v,archived:true,ref:idx})+'<footer>'+btn('Quay lại','historyView()')+'</footer>')
}
function historyView(){
 let r=S.docs[idx]
 if(versionDemo)return versionHistory(doc===1?-1:0)
 const extra=listTasks(idx).filter(x=>x.type>1&&x.signed).map(x=>`<div class="bar rule">${tile('file-check')}<div><b>${x.code} · ${names[x.who]}</b><small>${x.role} · ${x.signed.time}</small></div>${gap}${btn('Xem bản hiện tại',"batchView('"+x.key+"','historyView()',idx)",'link')}</div>`).join('')
 pop('Lịch sử ký', (r.versions||[]).map((v,k)=>'<div class="bar rule">BV16 · '+bvVisit(r)+' · Phiên '+(k+1)+' · '+(v.reason||'Đã hủy')+' · '+v.time+gap+btn('Xem phiên bản','bvArchive('+k+')','link')+'</div>').join('')+extra+[r.sign,r.td].flatMap((a,j)=>a.map((s,i)=>!s?'':'<div class="bar rule">'+tile('file-check')+'<div><b>'+codes[j]+' · '+names[s.who]+'</b><small>'+ (j?'Diễn biến '+(s.row??3):bvPeople(r)[i].role)+' · '+s.time+'</small></div>'+gap+(j?btn('Xem PDF đã ký','tdFile('+(s.row??3)+')','link'):btn('Xem bản hiện tại','view(idx,0)','link'))+'</div>')).join('')+(!idx?'<div id="past"></div>':'')+(!extra&&!r.sign.length&&!r.td.length?'<p>Chưa có chữ ký SmartCA.</p>':'')+'<footer>'+btn('Đóng','closePop()')+'</footer>')
}
function approve(ids,d){
 let r=S.docs[ids[0]],i=sigs(r,d).length,who=i?cfg(r.branch).dir:0
 if(!S.cert[who]||!cfg(r.branch).on)return toast('Kiểm tra lại cấu hình hoặc chứng thư người ký')
 pop('Xác nhận ký số',`<div class="stack center">${tile('smartphone')}<h3>Chờ xác nhận trên VNPT SmartCA</h3><div>${roles[i]} · <b>${names[who]}</b><small>${branches[r.branch]} · ${ids.length} phiếu ${codes[d]}</small></div>${S.images[who]?sample(who):'<small>Chưa có ảnh chữ ký. Phiếu sẽ chỉ hiện họ tên và thông tin ký.</small>'}<div class="notice">Mô phỏng thao tác trên ứng dụng SmartCA</div>${ids.map(k=>'<div class="row">'+icon('file-text')+S.docs[k].name+gap+'BA00'+(128+k)+'</div>').join('')}</div><footer>${btn('Từ chối',"closePop();toast('Đã từ chối. Hồ sơ được giữ nguyên.')")}${btn('Xác nhận ký','','btn primary','check','id="yes"')}</footer>`,69)
 $('#yes').onclick=()=>{ids.forEach(k=>sigs(S.docs[k],d).push({who,time:now(),image:S.images[who]||null}));save();closePop();chosen=[];draw();toast('Đã ký mô phỏng '+ids.length+' phiếu '+codes[d])}
}
const batchCodes=['BV16','TD01','HC-06','PT-012','PT-04']
const batchNames=['Bệnh án ngoại trú','Phiếu theo dõi điều trị','Giấy cam kết chấp thuận phẫu thuật, thủ thuật và gây mê hồi sức','Phiếu phẫu thuật / thủ thuật','Bảng kiểm an toàn phẫu thuật']
const batchIcons=['clipboard-list','activity','file-signature','file-text','list-checks']
if(S.docs.length===8)S.docs.push(...['Lâm Minh Tú','Phan Thảo Vy'].map((name,branch)=>({name,branch,sign:[],td:[]})))
function seedQueue(){
 if(S.queueSeeded)return
 S.queueSeeded=true
 for(const i of [0,1,2,3]){
 const r=S.docs[i]
 r.caseTasks??=(demoPT&&i===0?[4]:[2,3,4]).map(type=>({type,who:0,role:type===2?'Bác sĩ thực hiện':type===3?'Thủ thuật viên':'Phẫu thuật viên',ref:'PT-'+(1024+i),time:'29/12/2026 15:0'+type,version:1}))
 }
 if(demoQueue||versionDemo){
 for(const i of [2,1]){
 const r=S.docs[i],people=bvPeople(r)
 r.request={people,time:bvVisit(r).split(' · ')[1]+' 09:10',episodeId:i,version:1}
 r.sign=i===2?[]:[null,{who:people[1].who,time:r.request.time,image:null}]
 }
 }
 save()
}
const batchPatient=i=>'KH000'+([bvSecond,bvThird].includes(i)?128:i+128)
const batchHold=(key)=>S.batches?.some(b=>b.items.some(x=>x.key===key&&x.result==='Chờ đối soát'))
function batchDate(t){
 const a=t?.match(/(\d{1,2})\/(\d{1,2})\/(\d{4})/)
 return a?a[3]+'-'+a[2].padStart(2,'0')+'-'+a[1].padStart(2,'0'):''
}
function batchProblem(branch,who){
 return !bvReady({branch})?'Chi nhánh chưa tích hợp hoặc đã tắt ký số':!S.cert[who]?'Chưa liên kết VNPT SmartCA':''
}
function listTasks(patientIndex=null){
 const list=[]
 S.docs.forEach((r,i)=>{
 if(patientIndex!==null&&i!==patientIndex)return
 function add(type,slot,who,role,signed,detail,progress,time,version,entry){
 const key=[i,type,slot,who,version].join('-'),hold=!signed&&batchHold(key)
 const reason=signed?'':hold?'Chờ đối soát':batchProblem(r.branch,who)||(entry&&entry.notes.some(t=>!t.trim())?'Thiếu SOAP hoặc chỉ định':'')
 list.push({key,r,i,type,slot,version:type===1?ver(r,slot):version,code:batchCodes[type],who,role,signed,reason,detail,entry,progress,time,hold})
 }
 const people=bvPeople(r)
 if(bvSent(r))people.forEach(({who,role},j)=>{
 if(!r.sign[j]&&!r.request&&!r.sign.length)return
 const state=r.request?.refused!=null?'Tạm dừng':bvComplete(r)?'Đã ký đủ':bvCount(r)?'Đã ký':'Chờ ký'
 add(0,j,r.sign[j]?.who??who,role,r.sign[j],bvVisit(r),state+' '+bvCount(r)+'/'+people.length,r.request?.time||r.sign[j]?.time||r.sign.find(Boolean)?.time,r.request?.version||1)
 })
 for(const e of r.follow?.entries||[]){
 const people=tdDoctors(e),count=people.length-tdLeft(r,e).length
 for(const w of people){
 const a=tdMark(r,e,w),p=r.tdPending?.[e.id]?.find(o=>o.who===w)
 const rejected=r.tdLog?.find(v=>v.row===e.id&&v.who===w&&v.status==='Từ chối')
 if(!a&&!p&&!rejected)continue
 const req=p||r.tdLog?.find(o=>o.transaction===(a||rejected).transaction&&o.status==='Chờ ký')
 const state=count===people.length?'Đã ký đủ':count?'Đã ký':'Chờ ký'
 add(1,e.id,w,tdRole(e,w),a,bvVisit(r).split(' · ')[0]+' · Diễn biến '+e.id+' · '+tdDate(e.arrival),state+' '+count+'/'+people.length,req?.time||(a||rejected).time,(p||a||rejected).transaction||1,e)
 }
 }
 for(const task of r.caseTasks||[]){
 if(task.type===4&&task.checks){list.push(...safeTasks(task,r,i));continue}
 if(task.type===3&&!task.time)continue
 if(task.type===2&&r.hc?.ref===task.ref)continue
 const {type,ref,who,role,time,version}=task,a=task.fields?task.mark:r.op?.[type]
 const progress=type===2?(a?'Chờ người bệnh xác nhận':'Chờ bác sĩ ký'):type===4?(a?'Chờ ê-kíp xác nhận':'Chờ phẫu thuật viên'):(a?'Đã ký đủ 1/1':'Chờ ký 0/1')
 add(type,task.slot||0,who,role,a,'Ca '+ref+' · '+bvVisit(r).split(' · ')[0],progress,time,version)
 list.at(-1).caseTask=task
 }
 if(r.hc?.started)hcTasks(r,i,list)
 })
 return list.sort((a,b)=>a.type-b.type||a.i-b.i)
}
const reportStates=['Tất cả hồ sơ','Chờ ký','Ký 1 phần','Đã ký','Hết hạn ký','Ký thất bại','Từ chối ký','Chờ đối soát']
const reportIcons=['files','clock-3','pie-chart','check-check','calendar-clock','circle-alert','circle-x']
const reportFilter={type:0,person:0,branch:0,from:versionDemo&&!demoPT&&!demoSafe?'2026-12-24':'',to:versionDemo&&!demoPT&&!demoSafe?'2026-12-31':'',state:0,query:''}
let reportRows=[]
function seedReport(){
 if(S.reportSetup)return
 S.reportSetup=true
 S.activity??={}
 if(demoQueue||versionDemo){
 for(const r of S.docs){
 if(!r.request&&r.sign.length){
 r.request={people:bvPeople(r),time:'29/12/2026 08:00',version:1}
 if(r.sign[0].time.length===5)r.sign[0].time='29/12/2026 '+r.sign[0].time
 }
 }
 const completed=S.docs[3]
 if(completed.request?.version===1&&completed.sign.length===1){
  completed.sign[1]={who:completed.request.people[1].who,time:'29/12/2026 09:45',image:null}
 }
 const signed={who:0,time:'29/12/2026 15:30',image:null}
 S.docs[2].op??={2:signed,3:signed,4:signed}
 for(const i of [4,5,6,7,8,9]){
 const r=S.docs[i],type=2+i%3
 r.caseTasks??=[{type,who:i%3,role:['Bác sĩ thực hiện','Thủ thuật viên','Phẫu thuật viên'][type-2],ref:'PT-'+(1024+i),time:'29/12/2026 15:00',version:1}]
 }
 for(const [i,r] of S.docs.entries())for(const task of r.caseTasks||[]){
  if(task.type!==4||task.checks||task.confirmed)continue
  const sent=task.time
  Object.assign(task,safeNew(i,0,true),{time:sent})
  if(r.op?.[4])task.sigs[0]=r.op[4]
  if(i===5){
   const key=safeKey(task,0)
   S.activity[key]=[{status:4,id:'WS-'+key,time:'29/12/2026 16:20',text:'Hết hạn ký'}]
  }
 }
 for(const x of listTasks()){
 if(x.safe||x.hc||x.signed||S.activity[x.key]||versionDemo&&x.type<2&&bvIndices().includes(x.i))continue
 const issue=x.i===1&&x.type===0||x.i===0&&x.type===2||(x.i===5&&x.type===4)?4:x.i===0&&x.entry?.id===3||x.i===4&&x.type===3||x.i===3&&x.type===3?5:x.i===6&&x.type===2?6:0
 const state=issue||(x.i===7&&x.type===3?7:0)
 if(state)S.activity[x.key]=[{status:state,text:reportStates[state],time:'29/12/2026 16:20',id:reportId(x)}]
 }
 }
 save()
}
function reportId(x){return x.hc?x.hc.first[x.who]:x.entry?x.key.split('-').slice(4).join('-'):'WS-'+x.key}
function taskStatus(x){
 if(x.hc&&!x.hc.sent)return 9
 if(x.signed)return 3
 if(x.hold)return 7
 if(!x.type&&x.r.request?.refused!=null)return x.r.request.refused===x.slot?6:8
 if(x.entry&&!x.r.tdPending?.[x.slot]?.some(a=>a.who===x.who))return 6
 return S.activity?.[x.key]?.[0]?.status??1
}
function reportData(){
 const groups=new Map()
 for(const x of listTasks()){
 // One current version per clinical document, independent of transaction count.
 const unit=[x.i,x.type,x.entry?.id??x.caseTask?.ref??0].join('-')
 const previous=groups.get(unit)
 if(previous&&previous.version>x.version)continue
 if(!previous||previous.version<x.version){
  const history=x.type<2?archives(x.r,x.entry?.id||0):x.caseTask?.history||[]
  groups.set(unit,{key:unit+'-v'+x.version,version:x.version,history,tasks:[],x})
 }
 const group=groups.get(unit)
 if(group.tasks.some(t=>t.who===x.who))continue
 x.status=taskStatus(x)
 x.log=S.activity?.[x.key]||[]
 x.ref=x.log[0]?.id||reportId(x)
 group.tasks.push(x)
 }
 return [...groups.values()].map(g=>{
 const {x,tasks}=g
 g.extra=x.type===2?'Khách hàng':x.type===4&&!x.safe?'Ê-kíp':''
 g.confirmed=g.extra&&x.caseTask.confirmed
 g.done=tasks.filter(t=>t.signed).length+Number(!!g.confirmed)
 g.total=tasks.length+Number(!!g.extra)
 g.state=g.done===g.total?3:g.done?2:tasks.some(t=>t.status===6)&&!tasks.some(t=>t.status===1)?6:1
 g.flags=[...new Set(tasks.map(t=>t.status).filter(n=>n>=4&&n<8))]
 if(x.hc?.declined){g.state=6;g.flags=[6]}
 g.rank=x.safe&&demoSafe&&x.i===0?-4:x.type===3&&x.caseTask.fields?-3:x.hc?-2:versionDemo&&g.key==='0-0-0-v2'?-1:g.flags.length&&g.state===2?0:g.state===1&&!g.flags.length?1:g.state===3?2:3
 return g
 }).sort((a,b)=>a.rank-b.rank||a.x.type-b.x.type)
}
const reportOptions={
 branch:['Tất cả chi nhánh',...branches],
 type:['Tất cả biểu mẫu',...batchCodes],
 person:['Tất cả người ký',...names],
 state:reportStates
}
const emptyReport={type:0,person:0,branch:0,from:'',to:'',state:0,query:''}
let reportDraft
function queue(){
 seedQueue();seedReport()
 if(signedExample&&!S.exampleReady){
 const t=reportData().find(g=>g.key==='0-0-0-v2').tasks.find(t=>t.status===4)
 if(t){
 S.activity[t.key].unshift({time:'29/12/2026 10:20',id:'WS-R1798510800000-'+t.key,status:1,retry:true,text:'Đã gửi lại yêu cầu ký'})
 simulateResult(t,3,'29/12/2026 10:23')
 }
 S.exampleReady=true;save()
 }
 return `<div class="reportTitle row"><div class="repIntro"><h2>Ký số bệnh án</h2><small>Chỉ tính phiên hiện hành đã gửi ký. Mỗi hồ sơ hoặc diễn biến TD01 được tính một lần trong từng chỉ số.</small></div>
 <div class="repTools"><div class="batchSearch">${icon('search')}<input type="search" id="rq" class="input__text-md" aria-label="Tìm khách hàng hoặc hồ sơ" placeholder="Tên, mã khách hàng, mã ca" value="${esc(reportFilter.query)}" oninput="setReport('query',this.value)"></div>
 <div class="repDateBox"><button type="button" class="btn" id="repDate" aria-expanded="false" aria-controls="repDatePanel" onclick="toggleReportRange()">${icon('calendar-days')}<span></span></button>
 <form id="repDatePanel" hidden onsubmit="event.preventDefault();applyReportRange()">
 <div class="drawerDates">${['from','to'].map((k,j)=>`<div><label class="drawerLabel" for="date-${k}">${j?'Đến ngày':'Gửi từ ngày'}</label><input id="date-${k}" type="date" class="input__text-md" onchange="validateReportDates()"></div>`).join('')}</div>
 <small role="alert" id="drawerError" hidden>Ngày kết thúc phải bằng hoặc sau ngày bắt đầu.</small>
 <div class="row gap"><button type="button" class="link" onclick="clearReportRange()">Tất cả ngày</button>${gap}<button type="button" class="btn" onclick="toggleReportRange(false)">Hủy</button><button class="btn primary" type="submit">Áp dụng</button></div></form></div>
 ${btn('Bộ lọc','openReportFilters()','btn','sliders-horizontal','id="reportFilterButton" aria-haspopup="dialog"')}</div></div>
 <div id="reportChips"></div><div class="reportKpi" id="kpi"></div><div id="reportBar" class="row"></div><div id="rows"></div>`
}
function toggleReportRange(open=$('#repDatePanel').hidden){
 $('#repDatePanel').hidden=!open
 $('#repDate').setAttribute('aria-expanded',String(open))
 if(!open)return
 $('#date-from').value=reportFilter.from
 $('#date-to').value=reportFilter.to
 validateReportDates()
}
document.addEventListener('click',e=>{
 if($('#repDatePanel:not([hidden])')&&!e.target.closest('.repDateBox'))toggleReportRange(false)
})
document.addEventListener('keydown',e=>{
 if(e.key==='Escape'&&$('#repDatePanel:not([hidden])')){toggleReportRange(false);$('#repDate').focus()}
})
function clearReportRange(){
 $('#date-from').value=$('#date-to').value=''
 applyReportRange()
}
function applyReportRange(){
 if(!validateReportDates())return
 reportFilter.from=$('#date-from').value
 reportFilter.to=$('#date-to').value
 toggleReportRange(false);chosen=[];rows()
}
function reportChips(){
 const {from,to,query}=reportFilter
 const format=v=>v.slice(8)+' T'+Number(v.slice(5,7))+' '+v.slice(0,4)
 $('#repDate span').textContent=from&&to?format(from)+' - '+format(to):from?'Từ '+format(from):to?'Đến '+format(to):'Tất cả ngày gửi'
 if($('#rq').value!==query)$('#rq').value=query
 const active=Object.keys(reportOptions).filter(k=>reportFilter[k])
 $('#reportFilterButton').lastChild.textContent='Bộ lọc'+(active.length?' ('+active.length+')':'')
 $('#reportChips').innerHTML=active.length?active.map(k=>{
 const v=reportFilter[k]
 const label=reportOptions[k][v]
 return btn('<span>'+esc(label)+'</span>'+icon('x'),"setReport('"+k+"',emptyReport['"+k+"'])",'repChip','','aria-label="Bỏ lọc '+esc(label)+'"')
 }).join('')+btn('Xóa tất cả','resetReport()','link'):''
}
function openReportFilters(){
 reportDraft={...reportFilter}
 const box=document.createElement('dialog')
 box.id='reportDrawer';box.setAttribute('aria-labelledby','drawerTitle')
 document.body.append(box)
 box.innerHTML=`<div class="row drawerHeading"><strong id="drawerTitle">Bộ lọc</strong>${gap}${btn('','this.closest(\'dialog\').close()','','x','aria-label="Đóng bộ lọc"')}</div>
 <div id="drawerFields"></div>
 <footer>${btn('Đặt lại','for(const k of Object.keys(reportOptions))reportDraft[k]=0;renderDrawerFields()','link','rotate-ccw')}${gap}${btn('Hủy',"this.closest('dialog').close()")}${btn('Áp dụng','applyReportFilters()','btn primary')}</footer>`
 renderDrawerFields()
 box.onclose=()=>box.remove()
 box.onclick=e=>{if(e.target===box&&e.clientX<box.getBoundingClientRect().left)box.close()}
 box.onkeydown=e=>{
 if(e.key==='Escape'){
 const menu=box.querySelector('.options:not([hidden])')
 if(menu){e.preventDefault();menu.hidden=true;menu.previousElementSibling.focus()}
 }
 }
 box.showModal()
}
function renderDrawerFields(){
 const f=reportDraft
 const field=(title,key)=>'<div><div class="drawerLabel">'+title+'</div>'+select(reportOptions[key],f[key],'reportDraft.'+key+'=@')+'</div>'
 $('#drawerFields').innerHTML=`
 ${field('Chi nhánh','branch')}
 ${field('Biểu mẫu','type')}${field('Người ký','person')}${field('Trạng thái hồ sơ','state')}`
 icons()
}
function validateReportDates(){
 const from=$('#date-from').value,to=$('#date-to').value,invalid=!!(from&&to&&to<from)
 $('#drawerError').hidden=!invalid
 $('#date-to').setAttribute('aria-invalid',String(invalid))
 $('#repDatePanel .primary').disabled=invalid
 return !invalid
}
function applyReportFilters(){
 if(Object.keys(emptyReport).some(k=>reportFilter[k]!==reportDraft[k]))chosen=[]
 Object.assign(reportFilter,reportDraft)
 $('#reportDrawer').close();rows()
}
function resetReport(){
 Object.assign(reportFilter,emptyReport)
 chosen=[];rows()
}
function refreshReport(){
 const raw=storageCA.getItem(keyCA)
 if(raw&&raw!==batchVersion){S=JSON.parse(raw);batchVersion=raw}
 chosen=[];draw();toast('Đã cập nhật báo cáo từ dữ liệu mô phỏng')
}
function setReport(k,v){
 reportFilter[k]=v;chosen=[];rows()
}
function reportMatch(g,i){
 if(!i)return true
 if(i<4||g.x.hc?.declined)return g.state===i
 return g.tasks.some(t=>t.status===i&&(!reportFilter.person||t.who===reportFilter.person-1))
}
function reportAllowed(t,retry){
 return !t.reason&&(!reportFilter.person||t.who===reportFilter.person-1)&&(retry?[4,5].includes(t.status):t.status===1)
}
const reportCan=(g,retry)=>g.tasks.some(t=>reportAllowed(t,retry))
function rows(){
 reportChips()
 const f=reportFilter,norm=s=>s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/đ/g,'d')
 const invalid=f.to&&f.from&&f.from>f.to
 const data=reportData().filter(({x,tasks})=>!invalid&&(!f.branch||x.r.branch===f.branch-1)&&(!f.type||x.type===f.type-1)&&tasks.some(t=>(!f.person||t.who===f.person-1)&&(!f.from||batchDate(t.log.find(a=>a.retry)?.time||t.time)>=f.from)&&(!f.to||batchDate(t.log.find(a=>a.retry)?.time||t.time)<=f.to))&&norm([x.r.name,batchPatient(x.i),x.code,x.detail].join(' ')).includes(norm(f.query.trim())))
 reportRows=data.filter(g=>reportMatch(g,f.state))
 const count=i=>data.filter(g=>reportMatch(g,i)).length
 $('#kpi').innerHTML=reportIcons.map((ico,i)=>`<button class="reportMetric m${i} ${f.state===i?'selected':''}" aria-pressed="${f.state===i}" onclick="setReport('state',${i})"><span>${icon(ico)}</span><div>${reportStates[i]}<strong>${count(i)}</strong></div></button>`).join('')
 const valid=reportRows.filter(g=>reportCan(g,true)||reportCan(g,false))
 chosen=chosen.filter(k=>valid.some(g=>g.key===k))
 const selected=reportRows.filter(g=>chosen.includes(g.key))
 const action=(retry,title,ico,cls)=>{
 const n=selected.filter(g=>reportCan(g,retry)).length
 return btn(title+(n?' ('+n+')':''),'reportConfirm('+retry+')','btn '+cls,ico,n?'':'disabled')
 }
 $('#reportBar').innerHTML='<h4>Danh sách hồ sơ ('+reportRows.length+')</h4>'+gap+(chosen.length?btn('Bỏ chọn ('+chosen.length+')','chosen=[];rows()','link','x'):'')+action(false,'Nhắc ký hàng loạt','bell','ghost')+action(true,'Gửi lại yêu cầu ký','send','primary')
 $('#rows').innerHTML=`<div class="repLine repHead"><input type="checkbox" id="allReports" aria-label="Chọn tất cả hồ sơ có thể xử lý"><span>Khách hàng</span><span>Hồ sơ / Đợt khám</span><span>Người ký</span><span>Trạng thái hồ sơ</span><span>Thời gian gửi</span><span>Thao tác</span></div>`+
 reportRows.map((g,i)=>{
 const {x,tasks,key,flags,state}=g,active=chosen.includes(key),can=valid.includes(g)
 const action=reportCan(g,false)?btn('Nhắc ký','reportConfirm(false,'+i+')','link','bell'):''
 const resend=reportCan(g,true)?btn('Gửi lại','reportConfirm(true,'+i+')','link','send'):''
 const history=btn('','reportHistory('+i+')','reportIcon','history','title="Xem lịch sử ký" aria-label="Xem lịch sử ký"')
 const pdf=btn('Xem PDF','reportPdf('+i+')','link','file-text',x.safe&&state!==3?'title="Xem PDF ký một phần" aria-label="Xem PDF ký một phần"':'title="Xem PDF đã ký" aria-label="Xem PDF đã ký"')
 const recent=tasks.flatMap(t=>t.log.filter(a=>a.retry)).sort((a,b)=>Number(b.id.split('-')[1].slice(1))-Number(a.id.split('-')[1].slice(1)))[0]?.time||x.time||'—'
 const last=tasks.map(t=>!t.signed&&t.log[0]).find(a=>a?.status===1)
 return `<div data-unit="${key}" class="repLine ${active?'repSelected':''}">
 <input type="checkbox" aria-label="Chọn ${x.code} ${x.r.name} ${x.detail}" ${active?'checked':''} ${can?'':'disabled'} onchange="toggleReport('${key}')">
 <div><b>${x.r.name}</b><small>${batchPatient(x.i)}</small></div>
 <div class="row"><span class="batchSymbol t${x.type}">${icon(batchIcons[x.type])}</span><div><button class="link" title="${batchNames[x.type]}" onclick="reportHistory(${i})">${x.code}</button> <button class="repVersion ${g.history.length?'hasPast':''}" title="Xem lịch sử ký" onclick="reportHistory(${i})">Phiên ${g.version}${g.history.length?icon('history'):''}</button><small>${x.detail.replace(/ · \d{2}\/\d{2}\/\d{4}$/,'')}</small></div></div>
 <div class="repPeople">${tasks.map(t=>`<span class="rs${t.status}" title="${t.role} · ${reportStates[t.status]||(t.status===9?'Chưa gửi ký':'Tạm dừng')}">${icon(t.signed?'circle-check':t.status===1?'clock':'circle-alert')}${names[t.who]}</span>`).join('')}${g.extra?'<span class="rs'+(g.confirmed?3:x.hc?.declined?6:1)+'">'+icon(g.confirmed?'circle-check':x.hc?.declined?'circle-x':'clock')+g.extra+'</span>':''}</div>
 <div class="repProgress"><span class="rs${state}">${reportStates[state]} ${g.total>1?'('+g.done+'/'+g.total+')':''}</span>${flags.filter(n=>n!==state).map(n=>'<span class="repFlag rs'+n+'">'+reportStates[n]+'</span>').join('')}${!can&&state!==3&&tasks.find(t=>!t.signed&&t.reason&&!t.hold)?'<small>'+tasks.find(t=>!t.signed&&t.reason).reason+'</small>':''}</div>
 <div>${recent}<small>${branches[x.r.branch]}</small>${last?'<small>'+last.text+'</small>':''}${tasks.some(t=>t.log.some(a=>a.retry))?btn('Xem giao dịch','reportHistory('+i+')','link repTrace'):''}</div>
 <div class="repActions">${history}${state===3||x.safe&&g.done?pdf:''}${action}${resend}</div></div>`
 }).join('')+(reportRows.length?'':'<div class="card center">'+(invalid?'Ngày kết thúc phải từ ngày bắt đầu trở đi.':'Không có hồ sơ phù hợp.')+'</div>')+'<small class="repNote">Một hồ sơ có thể vừa ký một phần vừa có cảnh báo. Không cộng các thẻ để tính tổng số hồ sơ.</small>'
 const all=$('#allReports')
 all.disabled=!valid.length;all.checked=!!valid.length&&chosen.length===valid.length;all.indeterminate=!!chosen.length&&!all.checked
 all.onchange=()=>{chosen=all.checked?valid.map(g=>g.key):[];rows()}
 icons()
}
function toggleReport(k){chosen=chosen.includes(k)?chosen.filter(a=>a!==k):[...chosen,k];rows()}
function batchPaper(x){
 if(x.type===3&&x.caseTask){
  const t=x.caseTask
  return ptPaper(t.fields?t:{...t,mark:x.signed,fields:{...ptCreate(x.i).fields,method:t.note||'Nhổ răng 38'}},x.r,x.i)
 }
 if(x.hc)return hcPaper(x.hc)
 if(!x.type)return paper(x.r,0)
 if(x.type===1)return x.signed?.preview||tdPaper({...x.r,follow:{...tdModel(x.r),entries:[{...x.entry,selected:true}]}},x.i)
 const a=x.signed
 return `<div class="paper"><div class="row"><b>${branches[x.r.branch]}</b>${gap}${x.code}</div><h3>${batchNames[x.type].toUpperCase()}</h3>
 <p>Họ tên người bệnh: <b>${x.r.name.toUpperCase()}</b>　 ${batchPatient(x.i)}</p>
 <p>${x.detail}　•　Khoa Răng Hàm Mặt</p>
 <p>Thủ thuật: ${esc(x.caseTask?.note||'Nhổ răng 38')}</p>
 ${x.type===2?'<p><b>Nội dung tư vấn</b></p><p>Đã trao đổi với người bệnh về phương pháp thực hiện, lợi ích, nguy cơ và phương án thay thế.</p><p>Người bệnh / người đại diện: ${x.caseTask.confirmed?"Đã xác nhận · "+x.caseTask.confirmed:"Chờ xác nhận riêng"}.</p>':x.type===3?'<p><b>Phương pháp thực hiện</b></p><p>Nhổ răng 38 theo kế hoạch điều trị.</p><p>Ghi nhận sau thủ thuật: Đã hoàn tất và bàn giao hướng dẫn theo dõi.</p>':'<p><b>Ba giai đoạn kiểm tra</b></p><p>✓ Trước gây tê, gây mê</p><p>✓ Trước khi rạch da</p><p>✓ Trước khi rời khỏi phòng mổ</p><p>Ê-kíp: ${x.caseTask.confirmed?"Đã xác nhận · "+x.caseTask.confirmed:"Chờ xác nhận riêng"}.</p>'}
 <div class="grid gap"><div></div><div class="center"><b>${x.role.toUpperCase()}</b><br>${a?ink(a.image,a.who)+'<small>Đã ký mô phỏng · '+a.time+'</small>':'<p>(Ký, ghi rõ họ tên)</p>'}<b>${names[x.who]}</b></div></div>
 <small class="center gap rule">Bản xem trước rút gọn · Dữ liệu mô phỏng</small></div>`
}
function batchView(k,back='closePop()',patientIndex=null){
 const x=listTasks(patientIndex).find(t=>t.key===k)
 if(!x)return toast('Phiếu đã thay đổi. Vui lòng tải lại danh sách.')
 pop(x.code+' · '+x.r.name,'<div class="preview">'+batchPaper(x)+'</div><footer>'+btn('Quay lại',back)+btn('In / Lưu PDF','window.print()','btn primary','printer')+'</footer>')
}
function reportTransactions(t,events){
 const groups=new Map()
 for(const event of events){
  if(!groups.has(event.id))groups.set(event.id,[])
  groups.get(event.id).push(event)
 }
 return [...groups].map(([id,entries],n)=>{
  const status=n?entries[0].status:t.status
  const label=groups.size===1?'Mã giao dịch':n?'Giao dịch cũ':'Giao dịch mới nhất'
  return `<section class="repTxn ${n?'past':''}">
   <div class="row"><b>${label}</b><span>${esc(id)}</span>${gap}<b class="rs${status}">${reportStates[status]||'Tạm dừng'}</b></div>
   ${entries.map(a=>'<div class="row"><span>'+esc(a.text)+'</span>'+gap+'<small>'+esc(a.time)+'</small></div>').join('')}
  </section>`
 }).join('')
}
function simulateResult(t,status,time){
 const {r,who,slot,entry,key,type}=t
 const mark={who,time,at:Date.now(),image:S.images[who]||null}
 if(status===3||status===6){
  if(type===0){
   if(status===3){
    r.sign[slot]=mark
    if(bvComplete(r)){delete r.finalPreview;r.finalPreview=bvPaper(r)}
   }else Object.assign(r.request,{refused:slot,refusedAt:time})
  }else if(entry){
   const pending=r.tdPending?.[slot]?.find(p=>p.who===who)
   if(!pending)throw Error('Lượt ký đã thay đổi.')
   tdResult(r,entry,pending,status===3,time)
  }else if(status===3&&type===3&&t.caseTask.fields)t.caseTask.mark=mark
  else if(status===3)(r.op??={})[type]=mark
 }
 if(status!==3){
  const id=S.activity[key]?.[0]?.id||reportId(t)
  ;(S.activity[key]??=[]).unshift({time,id,status,text:status===1?'Đối soát xong · Chờ ký':reportStates[status]})
 }
}
function simulateDialog(i){
 const g=reportRows[i],{x}=g
 const actions=g.tasks.map((t,n)=>{
  if(t.reason||![1,7].includes(t.status))return ''
  const options=t.status===7?[3,1,4,5,6]:[3,4,5,6,7]
  return `<div class="repLog"><div class="row">${av(names[t.who])}<div><b>${names[t.who]}</b><small>${t.role} · ${t.ref}</small></div>${gap}<b class="rs${t.status}">${reportStates[t.status]}</b></div>
   <div class="repChoices">${options.map(s=>btn(s===3?'Ký thành công':s===1?'Vẫn chờ ký':reportStates[s],'applySimulation('+i+','+n+','+s+')',s===3?'btn primary':'btn','','data-outcome="'+s+'"')).join('')}</div></div>`
 }).join('')
 pop('Mô phỏng kết quả ký',`<div class="stack gap"><b>${x.code} · ${x.r.name} · Phiên ${g.version}</b>
 <div class="notice">Chọn kết quả cho từng người. Chỉ cập nhật dữ liệu mẫu trên trình duyệt, không gửi yêu cầu đến VNPT.</div>
 ${actions}${g.extra&&!g.confirmed?'<div class="repLog">'+btn(g.extra+' xác nhận','applySimulation('+i+',-1,3)','btn ghost')+'</div>':''}</div>
 <footer>${btn('Quay lại','reportHistory('+i+')')}</footer>`,98)
}
function applySimulation(i,n,status){
 const g=reportRows[i],t=g.tasks[n],time=now()
 if(!demoQueue||storageCA.getItem(keyCA)!==batchVersion){closePop();refreshReport();return}
 const before=structuredClone(S)
 try{
  if(n===-1&&g.extra&&!g.confirmed)g.x.caseTask.confirmed=time
  else if(t&&!t.reason&&[1,7].includes(taskStatus(t)))simulateResult(t,status,time)
  else return
  save()
 }catch{S=before;closePop();rows();return toast('Không thể cập nhật kết quả. Hãy kiểm tra lại lượt ký.')}
 chosen=[];rows()
 const next=reportRows.findIndex(a=>a.key===g.key)
 if(next<0){closePop();return toast('Đã cập nhật. Hồ sơ không còn khớp bộ lọc hiện tại.')}
 reportHistory(next)
}
function reportHistory(i,k=-1){
 const g=reportRows[i],{x,history}=g
 if(x.safe)return safeOpen(x.i,x.slot,'history')
 if(x.hc)return hcOpen(x.i,true)
 const old=history[k],current=k===-1
 if(!current&&!old)return
 const tabs=[...history.map((s,n)=>btn('Phiên '+(n+1),'reportHistory('+i+','+n+')',k===n?'selected':'')),btn('Phiên '+g.version+' · Hiện hành','reportHistory('+i+')',current?'selected':'')].reverse().join('')
 const items=current?g.tasks.map(t=>{
 const events=[...t.log,{text:'Gửi yêu cầu ký',time:t.time,id:reportId(t)}]
 if(t.signed)events.unshift({text:'Đã ký',time:t.signed.time,id:t.ref})
 else if(t.status===6&&t.log[0]?.status!==6)events.unshift({text:'Từ chối ký',time:t.entry?t.r.tdLog?.find(v=>v.row===t.slot&&v.who===t.who)?.time:t.r.request?.refusedAt,id:t.ref})
 return `<div class="repLog"><div class="row">${av(names[t.who])}<div><b>${names[t.who]}</b><small>${t.role}</small></div>${gap}<b class="rs${t.status}">${reportStates[t.status]||(t.status===9?'Chưa gửi ký':'Tạm dừng')}</b></div>
 ${reportTransactions(t,events)}</div>`
 }).join('')+(g.extra?'<div class="notice">'+(g.confirmed?g.extra+' đã xác nhận · '+g.confirmed:'Chờ '+g.extra.toLowerCase()+' xác nhận riêng.')+'</div>':''):
 '<div class="notice">Đã thay thế · '+esc(old.time)+'<small>Phiên này chỉ dùng để tra cứu và không tính vào KPI.</small></div>'+revisionNote(old)+
 (old.events||[]).map(a=>'<div class="row vLog"><div>'+esc(a.who)+'<small>'+esc(a.time)+' · '+esc(a.ref)+'</small></div>'+gap+tag(esc(a.status),a.status==='Đã ký'?'ok':'')+'</div>').join('')
 const simulate=current&&demoQueue&&g.state!==3&&(g.tasks.some(t=>[1,7].includes(t.status)&&!t.reason)||g.extra&&!g.confirmed)
 const status=current?(g.state===3?'Đã ký đủ':reportStates[g.state])+' ('+g.done+'/'+g.total+')':(old.reason||'Đã hủy')+(old.total?' · '+old.n+'/'+old.total:'')
 const pdf=current?(g.state===3?'PDF đã ký':''):old.preview?versionLabel(old):''
 const source=current&&x.type<2?btn('Mở '+x.code,'reportSource('+i+')','btn ghost','square-pen'):current&&x.type===3?btn('Mở PT-012','ptOpen('+x.i+','+x.slot+')','btn ghost','square-pen'):''
 pop('Lịch sử ký',`<div><b>${x.code} · ${x.r.name}</b><small>${x.detail} · ${branches[x.r.branch]}</small></div>
 <div class="repVersions">${tabs}</div><b class="${current?'rs'+g.state:''}">${status}</b>
 ${current&&g.tasks.some(t=>t.log.some(a=>a.retry))?'<div class="notice">Gửi lại trong phiên '+g.version+' · Các chữ ký đã có được giữ nguyên.</div>':''}
 <div class="repScroll">${items}</div><footer>${btn('Đóng','closePop()')}${simulate?btn('Mô phỏng kết quả','simulateDialog('+i+')','btn primary','smartphone'):''}${source}${pdf?btn('Xem '+pdf,'reportPdf('+i+',true,'+k+')','btn primary','file-text'):''}</footer>`,94)
 modal.querySelector('.repVersions .selected').scrollIntoView({block:'nearest',inline:'nearest'})
}
function reportSource(i){
 const {x}=reportRows[i]
 idx=x.i;doc=x.type;chosen=[]
 if(doc===0)bv16()
 else{
  td01()
  tdExpanded.add(x.slot);tdRows()
  $('#entry'+x.slot).scrollIntoView({block:'center'})
 }
}
function jumpProof(){modal.querySelector('.bvSlot')?.scrollIntoView({block:'center'})}
function reportPdf(i,back=false,k=-1){
 const {x,state,history,version}=reportRows[i],old=history[k]
 if(x.safe)return safeOpen(x.i,x.slot,'pdf')
 if(x.hc)return hcOpen(x.i,false,true)
 if(k===-1?state!==3:!old?.preview)return
 const title=(old?versionLabel(old):'PDF đã ký')+' · '+x.code+' · Phiên '+(old?k+1:version)
 const preview=old?old.preview:x.type===1?tdSigned(x.r,x.entry)?.preview||batchPaper(x):batchPaper(x)
 pop(title,(k===-1?'<div class="row repProof">'+tag('Đã ký đủ '+reportRows[i].done+'/'+reportRows[i].total,'ok')+'<b>Phiên '+version+'</b>'+gap+(!x.type?btn('Xem vị trí ký','jumpProof()','link','signature'):'')+'</div>':'')+'<div class="preview">'+preview+'</div><footer>'+btn(back?'Quay lại':'Đóng',back?'reportHistory('+i+','+k+')':'closePop()')+btn('In / Lưu PDF','window.print()','btn primary','printer')+'</footer>')
}
function reportConfirm(retry,i){
 const selected=reportRows.filter((g,n)=>i===undefined?chosen.includes(g.key):n===i)
 const targets=selected.flatMap(g=>g.tasks.filter(t=>reportAllowed(t,retry)))
 if(!targets.length)return
 const skipped=selected.length-new Set(targets.map(t=>[t.i,t.type,t.entry?.id??t.caseTask?.ref].join('-'))).size
 const title=retry?'Gửi lại yêu cầu ký':'Nhắc ký'
 pop(title,`<div class="stack gap"><div class="notice">${retry?'<b>Giữ nguyên '+(selected.length===1?'phiên '+selected[0].version:'phiên hiện hành của từng hồ sơ')+' và các chữ ký đã có.</b><br>Chỉ tạo giao dịch mới cho người chưa ký có yêu cầu hết hạn hoặc thất bại. Giao dịch cũ vẫn lưu trong lịch sử cùng phiên.':'Gửi thông báo nội bộ Wisere cho người còn chờ ký. Mã giao dịch SmartCA giữ nguyên.'}</div>
 <b>${targets.length} yêu cầu · ${new Set(targets.map(t=>t.who)).size} người ký</b>
 ${skipped?'<small>Bỏ qua '+skipped+' hồ sơ không thuộc phạm vi thao tác này.</small>':''}
 <div class="repScroll">${targets.map(t=>'<div class="row repLog"><div class="grow"><b>'+t.code+' · '+t.r.name+'</b><small>'+t.detail+' · Phiên '+t.version+'</small>'+(retry?'<small>Giao dịch cũ · '+esc(t.ref)+'</small>':'')+'</div><div><b>'+names[t.who]+'</b><small>'+t.role+'</small></div><span class="rs'+t.status+'">'+reportStates[t.status]+'</span></div>').join('')}</div>
 <small>Dữ liệu mô phỏng · Không gửi thông báo hoặc giao dịch thật.</small></div>
 <footer>${btn('Hủy','closePop()')}${btn('Xác nhận '+title.toLowerCase(),'','btn primary',retry?'send':'bell','id="repConfirm"')}</footer>`,92)
 $('#repConfirm').onclick=()=>{
 if(storageCA.getItem(keyCA)!==batchVersion){closePop();refreshReport();return toast('Dữ liệu đã thay đổi. Hãy kiểm tra lại hồ sơ.')}
 const old=structuredClone(S),time=now()
 for(const t of targets){
 const event={time,id:retry?'WS-R'+Date.now()+'-'+t.key:t.ref,status:1,retry,text:retry?'Đã gửi lại yêu cầu ký':'Đã nhắc ký'}
 ;(S.activity[t.key]??=[]).unshift(event)
 if(t.hc)hcLog(t.hc,event.text,names[t.who],event.id,time)
 }
 try{save()}catch{S=old;closePop();return toast('Không lưu được lịch sử. Vui lòng thử lại.')}
 closePop();chosen=[];rows();toast((retry?'Đã gửi lại ':'Đã nhắc ký cho ')+targets.length+' yêu cầu (mô phỏng)')
 }
}
function settings(){
 return `<div class="row"><h2>Chi nhánh</h2><small>Đang hiện 2 của 2 kết quả</small></div>${branches.map((b,i)=>`<div class="bar gap">${tile('building-2')}<div class="grow"><h4>${b}</h4><small>Đại diện chi nhánh · ${names[cfg(i).dir]}</small></div>${tag(cfg(i).on?'Đã bật ký số':'Tạm ngưng',cfg(i).on?'ok':'')}${btn('Chỉnh sửa chi nhánh','edit('+i+')','btn','pencil')}</div>`).join('')}`
}
function branchTab(i){
 modal.querySelectorAll('.branchTabs button').forEach((b,j)=>b.classList.toggle('on',i===j))
 modal.querySelectorAll('.tabbody').forEach((p,j)=>p.hidden=i!==j)
}
function edit(i){
 branch=i;draft={...cfg(i)}
 const field=(title,v='',hint='')=>`<label>${title}<input readonly class="input__text-md" value="${v}" placeholder="${hint}"></label>`
 modal.innerHTML=`<div class="branchTitle">Chỉnh sửa chi nhánh${btn('','closePop()','','x','aria-label="Đóng"')}</div>
 <div class="branchScroll"><div class="branchGrid">
 <div class="general"><div class="logoUpload">${icon('image-plus')}</div><h3>Thông tin chung</h3>
 <div class="grid addr">${field('Mã chi nhánh','WE'+(i+1))}${field('Tên chi nhánh <em>*</em>',branches[i])}
 ${field('Số địa chỉ <em>*</em>',i?'112':'35')}${field('Địa chỉ đầy đủ <em>*</em>',i?'Tố Hữu, Thuận Hóa, Huế, Vietnam':'Nguyễn Thị Thập, TP. Hồ Chí Minh')}</div>
 ${field('Địa chỉ mới','','Nhập địa chỉ mới')}<div class="grid">${field('Số điện thoại','','Nhập số điện thoại')}${field('Email','','Email')}</div><div class="branchRep"><label>Đại diện chi nhánh <em>*</em></label>${select(names.slice(1),draft.dir-1,'draft.dir=@+1;director()')}</div></div>
 <div class="extended"><h3>Thông tin mở rộng</h3>
 <div class="tabs branchTabs">${['Thời gian làm việc','Tài khoản đơn thuốc QG','Hóa đơn điện tử','Ký số'].map((v,j)=>btn(v,'branchTab('+j+')','')).join('')}${btn('…','branchTab(4)','','','title="Nhân viên chi nhánh" aria-label="Nhân viên chi nhánh"')}</div>
 <div class="tabbody">${field('Múi giờ','(GMT +7:00) Bangkok, Hanoi, Jakarta')}${['Thứ 2','Thứ 3','Thứ 4','Thứ 5','Thứ 6','Thứ 7','Chủ nhật'].map((t,j)=>`<div class="row gap"><input type="checkbox" disabled ${j<5?'checked':''}><span style="width:10rem">${t}</span><span class="btn">08:00 ${icon('chevron-down')}</span>–<span class="btn">20:00 ${icon('chevron-down')}</span></div>`).join('')}</div>
 <div class="tabbody">Tài khoản đơn thuốc QG · Chưa thiết lập</div><div class="tabbody">Hóa đơn điện tử · Chưa thiết lập</div>
 <div class="tabbody">
 <div class="row"><h4>VNPT SmartCA</h4>${gap}<label class="row"><input id="enabled" type="checkbox" ${draft.on?'checked':''}> Kích hoạt ký số</label></div>
 <div class="gap"><label for="signRep">Đại diện chi nhánh</label><div class="ws-select"><button type="button" id="signRep" disabled title="Lấy từ Thông tin chung"><span></span>${icon("chevron-down")}</button></div></div>
 <div id="director" class="gap"></div>
 <div class="grid gap"><label>Client ID <em>*</em><input class="input__text-md" id="client" maxlength="100"></label><label>Client Secret mẫu<input type="password" autocomplete="off" class="input__text-md" id="secret" placeholder="••••••••"></label></div>
 <small id="check" class="err" role="alert" hidden></small>
 </div>
 <div class="tabbody"><h4>Nhân viên chi nhánh</h4>${names.map(n=>'<div class="row gap">'+av(n)+n+'</div>').join('')}</div>
 </div></div></div>
 <footer>${btn('Xóa','','btn danger','','disabled title="Không xóa chi nhánh trong bản thử nghiệm"')}${gap}${btn('Hủy','closePop()')}${btn('Lưu thay đổi','updateCA()','btn primary')}</footer>`
 $('#client').value=draft.client
 $('#client').oninput=$('#secret').oninput=()=>{$('#check').hidden=true;$('#secret').placeholder=$('#client').value.trim()===draft.client?'••••••••':'Nhập Client Secret mẫu'}
 branchTab(3);director();modal.showModal();modal.querySelector('.branchTabs .on').scrollIntoView({block:'nearest',inline:'nearest'})
}
function validateCA(){
 const client=$('#client').value.trim(),secret=$('#secret').value
 const err=!client?'Vui lòng nhập Client ID.':(!secret.trim()&&(secret||client!==draft.client))?'Vui lòng nhập Client Secret cho Client ID này.':''
 $('#check').textContent=err;$('#check').hidden=!err
 if(err){branchTab(3);$(client?'#secret':'#client').focus()}
 return !err
}
let repLink=null
function startRepLink(){
 if(!S.mockId[draft.dir]||!validateCA()||repLink)return
 const box=document.createElement('dialog')
 repLink={box,who:draft.dir}
 document.body.append(box)
 box.addEventListener('cancel',endRepLink)
 connect()
}
function endRepLink(){
 cancelAuth()
 if(!repLink)return
 repLink.box.close();repLink.box.remove();repLink=null
}
function updateCA(){
 if($('#enabled').checked&&!validateCA()){branchTab(3);$('#check').scrollIntoView({block:'nearest'});return}
 S.cfg[branch]={dir:draft.dir,on:$('#enabled').checked,client:$('#enabled').checked?$('#client').value.trim():draft.client};save();go(3);toast('Đã lưu cấu hình mẫu')
}
function detailTop(emp){
 const name=emp?names[staff]:S.docs[idx].name
 const tabs=emp?['Thông tin','Hoa hồng']:['Thông tin','Bệnh án','Lịch hẹn','Giao dịch','Hóa đơn','Bảo hành','Hoạt động','Cơ hội','Thư viện','Gói thành viên','Labo','Lịch sử thay đổi']
 const syms=emp?['user','user']:['user','clipboard-list','calendar','wallet','receipt','shield-check','clipboard-check','dollar-sign','image','heart','flask-conical','history']
 return `<div class="branchTitle">Chi tiết ${emp?'nhân viên':'khách hàng'}${btn('','go(1)','','x','aria-label="Đóng chi tiết"')}</div>
 <div class="identity"><div class="row"><span class="face">${name.split(' ').at(-1)[0]}</span><div><h4>${name}</h4>${emp?'<small>'+(staff?'Giám đốc phòng khám':'Bác Sĩ Răng hàm mặt')+'</small>':''}</div>
 ${(emp?['calendar-days','phone-call','message-circle','message-square-text','mail']:['calendar-days','phone-call','message-square-text']).map(n=>'<span class="round">'+icon(n)+'</span>').join('')}
 ${emp?'':'<div class="optional row"><span class="roundfield">'+branches[S.docs[idx].branch]+icon('chevron-down')+'</span><span class="roundfield">Dự kiến hoàn thành'+icon('calendar')+'</span></div>'}
 ${gap}<div class="money row">${(emp?['0/Giờ']:['Doanh số','Công nợ','Số dư ví']).map((t,j)=>'<div><h2 style="color:'+(emp?'#2b94f8':j===1?'#f84948':'#2d3742')+'">0 ₫</h2><small>'+t+'</small></div>').join('')}</div></div>
 <div class="pills">${tabs.map((t,i)=>'<span class="'+(i===(emp?0:1)?'active':'')+'">'+icon(syms[i])+t+'</span>').join('')}</div></div>`
}
function facts(items){return '<div class="grid facts">'+items.map(([k,v])=>'<div><small>'+k+'</small><strong>'+v+'</strong></div>').join('')+'</div>'}
function person(){
 const n=names[staff],role=staff?'Giám đốc phòng khám':'Bác Sĩ Răng hàm mặt'
 return detailTop(true)+`<div class="profile">
 <div class="center bio"><div class="portrait">${icon('image-plus')}</div><h1>${n}</h1><p><span style="color:#2ac769">●</span> Hoạt động</p>
 <div class="grid gap">${['Thời gian làm việc','Số ngày nghỉ','Tổng số nhiệm vụ','Nhiệm vụ hoàn thành'].map(t=>'<div><h3>0</h3><small>'+t+'</small></div>').join('')}</div>
 <div class="grid gap"><span class="btn row">${icon('copy')}Tạo bản sao</span>${btn('Chỉnh sửa','editor(staff,0)','btn primary')}</div>
 <div class="gap">${select(names,staff,'staff=@;draw();showCertificate()')}</div><div class="row gap">${btn('Cá nhân','go(0)','link','clipboard-list')}${gap}${btn('Chi nhánh','go(3)','link','building-2')}</div></div>
 <div class="stack"><div class="card stack"><div class="row"><h3>Thông tin chung</h3>${gap}<small>Thu ngân</small><span class="toggle"></span></div>
 ${facts([['Tên',n.split(' ').pop()],['Họ',n.slice(0,n.lastIndexOf(' '))],['Số điện thoại','090 ••• ••0'+staff],['Giới tính',staff===1?'Nữ':'Nam'],['Số CMND/CCCD',maskId(staff)],['Ngày cấp CMND/CCCD','-/-'],['Nơi cấp CMND/CCCD','-/-'],['Ngày sinh','-/-'],['Địa chỉ','-/-'],['Nhóm',role],['Email','demo'+staff+'@example.com'],['Vai trò người dùng',staff?'Giám đốc':'Bác sĩ'],['Ngày làm việc','-/-'],['Vị trí khác','-/-']])}</div>
 ${certCard()}
 ${inkCard(staff)}</div>
 <div class="stack"><div class="card stack">${['Nhóm thực hiện dịch vụ','Nhóm tư vấn dịch vụ','Phụ tá'].map((t,i)=>'<div class="row"><h3>'+t+'</h3>'+gap+'<span class="toggle yes"></span></div><strong>'+['Bác sĩ điều trị, Bác sĩ phụ, Bác sĩ hỗ trợ chuyên môn','Bác sĩ tư vấn, Tư vấn viên','Phụ tá chính'][i]+'</strong>').join('')}
 ${facts([['Chi nhánh hoạt động','2 chi nhánh'],['Dịch vụ chỉ định','1502 dịch vụ']])}</div>
 <div class="card stack"><h3>Trung tâm cuộc gọi</h3><small>Đầu số</small><br></div>
 <div class="card stack"><div class="row"><h3>Tài khoản đăng nhập</h3>${gap}<span class="toggle yes"></span></div>${facts([['Tên tài khoản','demo'+staff+'@example.com'],['Trạng thái tài khoản','Đã kích hoạt']])}</div></div></div>`
}
function treatment(){
 return detailTop(false)+`<div class="tools row">${btn('Báo cáo ký số bệnh án','go(1)','btn','files')}${btn('Nhân viên','go(2)','btn','contact')}${btn('Chi nhánh','go(3)','btn','building-2')}${gap}
 <span class="btn" style="color:#00adca">+ Thêm đợt điều trị</span><span class="btn">${icon('scan-line')} Chỉnh nha</span>${btn('Lịch sử','historyView()','btn','clipboard-list')}<span class="btn">${icon('heart-pulse')} Bệnh sử</span><span class="btn">${icon('film')}</span><span class="btn">${icon('scan')}</span></div>`
}
const esc=v=>String(v??'').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('"','&quot;')
// FS-004: one signer snapshot can occupy two printed positions.
const bvSummary=[
 ['course','Quá trình bệnh lý và diễn biến lâm sàng'],
 ['tests','Tóm tắt kết quả xét nghiệm cận lâm sàng có giá trị chẩn đoán'],
 ['exit','Chẩn đoán ra viện'],['method','Phương pháp điều trị'],
 ['condition','Tình trạng người bệnh ra viện'],['next','Hướng điều trị và các chế độ tiếp theo']
]
const bvVitals=[['pulse','Mạch','lần/ph','82'],['temp','Nhiệt độ','°C','36'],['bp','Huyết áp','mmHg','110/81'],['breath','Nhịp thở','lần/ph','22'],['weight','Cân nặng','kg','65']]
const bvFiles=['X-quang','CT Scanner','Siêu âm','Xét nghiệm','Khác','Toàn bộ hồ sơ']
const bvDiagram='<div class="bvDiagram" role="img" aria-label="Sơ đồ răng hai hàm"></div>'
const bvHistory='Dị ứng: Chưa ghi nhận bất thường\nBản thân: Chưa ghi nhận bất thường\nGia đình: Chưa ghi nhận bất thường\nToàn thân: Bình thường\nNgoài miệng: Bình thường\nTrong miệng: Bất thường'
function bvReady(r){return !!(cfg(r.branch)?.on&&cfg(r.branch).client?.trim())}
function bvComplete(r){return bvPeople(r).every((p,i)=>r.sign[i]?.who===p.who)}
function bvBadge(r,people=bvPeople(r)){
 if(!bvSent(r)&&!bvReady(r))return ''
 const n=bvCount(r),done=bvComplete(r),failed=r.request?.refused!=null
 const [text,kind,ico]=done?['Đã ký đủ','complete','circle-check-big']:n?['Ký một phần','waiting','clock']:failed?['Từ chối ký','halted','circle-alert']:bvSent(r)?['Đang chờ ký','waiting','clock']:['Chưa gửi ký','','circle-dashed']
 return '<span class="bvBadge '+kind+'">'+icon(ico)+text+' ('+n+'/'+people.length+')</span>'+signTag(r,0)
}
function bvIndices(){return [0,bvSecond,...(demoStatus?[bvThird]:[])]}
function bvList(){
 if(!bvIndices().includes(idx))return ''
 return '<div class="bvVisits">'+bvIndices().map(i=>{
 const r=S.docs[i]
 return '<div class="visitPair">'+btn('<div><small>'+bvVisit(r)+'</small><strong>BV16 · Bệnh án ngoại trú</strong></div>'+gap+bvBadge(r)+icon('chevron-right'),'openRecord('+i+',0);bv16()','bvVisitCard '+(idx===i&&doc===0?'activeVisit':''))+btn('<strong>TD01</strong>'+gap+tdBadge(r)+icon('chevron-right'),'openRecord('+i+',1);td01()','bvVisitCard '+(idx===i&&doc===1?'activeVisit':''))+'</div>'
 }).join('')+'</div>'
}
function bvDetails(action){
 const r=S.docs[idx],box=document.createElement('dialog')
 box.className='bvConfirm bvRead';document.body.append(box)
 box.onclose=()=>box.remove()
 const version=action==='history'?'<div class="stack gap">'+bvPeople(r).map((p,i)=>({...p,...r.sign[i]})).sort((a,b)=>(a.at||0)-(b.at||0)).map(p=>'<div class="row rule">'+tile('circle-check-big')+'<div><strong>'+names[p.who]+'</strong><small>'+p.role+' · '+(p.combined?'3 vị trí':p.pages.length+' vị trí')+'</small></div>'+gap+'<b>'+p.time+'</b></div>').join('')+'<small>Gửi ký · '+(r.request?.time||'–')+'</small></div>':'<div class="preview">'+bvPaper(r)+'</div>'
 box.innerHTML='<div class="row"><h3>'+(action==='history'?'Lịch sử ký':'PDF đã ký')+' · BV16</h3>'+gap+bvBadge(r)+'</div><small>'+r.name+' · '+bvVisit(r)+'</small>'+version+'<footer>'+btn('Quay lại BV16','this.closest(&quot;dialog&quot;).close()')+'</footer>'
 box.showModal();icons()
}
function bvPeople(r,f=r.form||{}){
 if(r.request)return r.request.people
 const exam=Number(f.exam??0),treat=Number(f.treat??0)
 if(exam===treat&&exam===cfg(r.branch).dir&&!r.sign.length)return [{who:exam,role:'Bác sĩ điều trị · Giám đốc phòng khám',pages:[2,3],combined:true}]
 return [...(exam===treat?[{who:exam,role:roles[0],pages:[2,3]}]:[{who:exam,role:'Bác sĩ khám bệnh',pages:[2]},{who:treat,role:'Bác sĩ điều trị',pages:[3]}]),{who:cfg(r.branch).dir,role:roles[1],pages:[2]}]
}
function bvSync(b){
 const k=b.closest('.ws-select').previousElementSibling.dataset.field
 if(!['exam','treat'].includes(k))return
 const target=modal.querySelector(k==='exam'?'[data-field=treat]':'[data-field=exam]')
 target.value=b.closest('.ws-select').previousElementSibling.value
 target.nextElementSibling.querySelector('button span').textContent=names[target.value]
 target.nextElementSibling.querySelectorAll('.options button').forEach((e,i)=>e.classList.toggle('on',i===Number(target.value)))
}
function bvEditor(r){
 const f=r.form||{},locked=bvSent(r)
 const area=(k,def='',ph='')=>`<textarea class="input__text-md" data-field="${k}" placeholder="${ph}" ${locked?'readonly':''}>${esc(f[k]??def)}</textarea>`
 const input=(k,def='')=>`<input class="input__text-md" data-field="${k}" value="${esc(f[k]??def)}" ${locked?'readonly':''}>`
 const pickOne=(k,opts,def)=>'<input type="hidden" data-field="'+k+'" value="'+esc(f[k]??def)+'">'+(locked?'<b>'+esc(opts[f[k]??def])+'</b>':select(opts,Number(f[k]??def),"this.closest('.ws-select').previousElementSibling.value=@;bvSync(this);bvRefresh()"))
 const radio=(k,opts,def)=>'<input data-field="'+k+'" type="hidden" value="'+esc(f[k]??def)+'">'+opts.map((s,j)=>`<label class="bvRadio"><input type="radio" name="${k}" ${locked?'disabled':''} ${Number(f[k]??def)===j?'checked':''} onchange="modal.querySelector('[data-field=${k}]').value=${j}">${s}</label>`).join('')
 const heading=(j,t)=>'<h4><span>'+j+'</span>'+t+(j==='IV'?'':icon('info'))+'</h4>'
 const signed=(p,j=0)=>{const slot=j?bvPeople(r).length-1:p===3&&bvPeople(r).length===3?1:0,a=r.sign[slot];return a?ink(a.image,a.who)+'<small class="bvSigned">✓ Đã ký số · '+a.time+'</small>':bvSent(r)?'<small class="bvPending">'+bvState(r,slot)+'</small>':''}
 const date=(k,def=[])=>'<div class="bvDate">'+['ngày','tháng','năm'].map((v,i)=>v+input(k+i,def[i])).join('')+'</div>'
 return `
 <label>Chẩn đoán và xử lý của nơi giới thiệu:${area('referral','','Ghi rõ chẩn đoán, thủ thuật và thuốc đã dùng của cơ sở y tế tuyến trước')}</label>
 ${heading('II','LÝ DO VÀO VIỆN')}${area('reason','Đau vùng răng hàm dưới bên trái.')}
 ${heading('III','HỎI BỆNH')}
 <label>- Quá trình bệnh lý:${area('history')}</label>
 <label>- Tiền sử bệnh (bản thân):${area('personal','Chưa ghi nhận bất thường')}</label>
 <label>- Tiền sử bệnh (gia đình):${area('family','Chưa ghi nhận bất thường')}</label>
 ${heading('IV','KHÁM BỆNH')}
 <div class="bvVitals">${bvVitals.map(([k,t,u,v])=>'<label>'+t+': '+input(k,v)+u+'</label>').join('')}</div>
 <div class="bvLines">1. Toàn thân: <b>Bình thường</b><br>2. Bệnh chuyên khoa:<br>- Ngoài miệng: <b>Bình thường</b><br>- Trong miệng: <b>Bất thường</b><br>3. Hình vẽ mô tả tổn thương khi vào viện:</div>${bvDiagram}
 <label>4. Tóm tắt bệnh án ⓘ</label><div class="bvText">${bvHistory}</div>
 <div class="bvLines">5. Chẩn đoán của khoa khám bệnh:</div>
 ${[['diagnosis','Bệnh chính'],['other','Bệnh kèm theo (nếu có)'],['prior','Biến chứng (nếu có)']].map(([k,t])=>'<label class="bvInline">'+t+': '+input(k)+'</label>').join('')}
 <label>6. Đã xử lý của tuyến dưới:${area('plan','Chưa')}</label>
 <div class="row bvRange">7. Điều trị ngoại trú: từ ngày ${input('start','01/12/2026')} đến ngày ${input('end')}</div>
 <h4 class="bvEnd">TỔNG KẾT BỆNH ÁN</h4>
 <label>Quá trình bệnh lý và diễn biến lâm sàng:${area('course',bvHistory)}</label>
 <div>Tóm tắt kết quả xét nghiệm cận lâm sàng có giá trị chẩn đoán:</div>
 <div class="bvTests">${radio('lab',['Tất cả kết quả xét nghiệm, cận lâm sàng nằm trong giới hạn bình thường','Không làm xét nghiệm, cận lâm sàng','Bất thường'],2)}</div>${area('tests','Không')}
 <label>Chẩn đoán ra viện:${area('exit')}</label>
 <div class="bvInline">Tình trạng người bệnh ra viện: ${pickOne('outcome',bvOutcomes,0)}</div>
 <div class="row bvLines">Phương pháp điều trị:${gap}${locked?'':btn('Thêm kỹ thuật','bvAddTech()','link','plus')}</div>
 <div class="bvTech"><div>Tên danh mục kỹ thuật</div><div>Vị trí răng</div>${Array.from({length:f.techCount??3},(_,i)=>bvTech(i,locked,f)).join('')}</div>
 <label>Hướng điều trị và các chế độ tiếp theo:${area('next')}</label>
 Hồ sơ, phim, ảnh:
 <div class="bvBottom"><table><thead><tr><th>Loại tài liệu</th><th>Số tờ / Số phim</th></tr></thead><tbody>${bvFiles.map((t,i)=>'<tr><td>- '+t+'</td><td>'+input('file'+i)+'</td></tr>').join('')}</tbody></table>
 <div class="bvTransfer">${['Người giao hồ sơ','Người nhận hồ sơ'].map((t,i)=>'<div><strong>'+t+':</strong><label class="bvInline">Họ tên: '+input('handover'+i)+'</label></div>').join('')}
 <div data-position="3-0"><strong>Bác sỹ điều trị:</strong><div class="bvInline">Họ tên: ${pickOne('treat',names,0)}</div>${date('summaryDate')}${signed(3)}</div></div></div>
 <div class="grid bvPair"><div data-position="2-1"><strong>GIÁM ĐỐC PHÒNG KHÁM</strong><i>(Ký, đóng dấu)</i><div>${signed(2,1)}</div><b>${names[r.sign[bvPeople(r).length-1]?.who??bvPeople(r).at(-1).who]}</b></div>
 <div data-position="2-0">${date('examDate',new Date().toLocaleDateString('en-GB').split('/'))}<strong>Bác sĩ khám bệnh</strong><i>(Ký, ghi rõ họ tên)</i><div>${signed(2)}</div>${pickOne('exam',names,0)}</div></div>`
}
const bvOutcomes=['Chọn','Khỏi','Đỡ','Không thay đổi','Nặng hơn']
function bvTech(i,locked,f){
 const field=(k,v)=>'<input class="input__text-md" data-field="'+k+'" value="'+esc(f[k]??v)+'" '+(locked?'readonly':'')+'>'
 return field('method'+i,i<3?'Bóp bóng ambu qua mặt nạ - TT23-1.65':'')+field('tooth'+i,[17,43,24][i]??'')
}
function bvAddTech(){
 const box=modal.querySelector('.bvTech')
 box.insertAdjacentHTML('beforeend',bvTech(box.querySelectorAll('input').length/2,false,{}))
}
function bvCount(r){return r.sign.filter(Boolean).length}
function bvSent(r){return !!r.request||bvCount(r)>0}
function bvState(r,i){
 if(r.sign[i])return 'Đã ký'
 const alert=signTasks(r,0).find(t=>t.slot===i);if(alert&&taskStatus(alert)>=4)return reportStates[taskStatus(alert)]||'Tạm dừng'
 if(r.request?.refused===i)return 'Đã từ chối'
 if(r.request?.refused!=null)return 'Tạm dừng'
 return bvSent(r)?'Chờ ký':'Chưa gửi'
}
function bvRefresh(){
 const r=S.docs[idx],people=bvPeople(r,bvDraft()),n=bvCount(r),sent=bvSent(r),done=bvComplete(r),paused=r.request?.refused!=null
 const panel=modal.querySelector('.bvProgress')
 modal.querySelector('.bvHeaderState').innerHTML=bvBadge(r,people)
 if(!bvReady(r)&&!sent){panel.hidden=true;icons();return}
 panel.innerHTML=`<div class="bvMeter"><strong>${done?'Đã ký đủ':n?'Ký một phần':paused?'Từ chối ký':sent?'Đang chờ ký':'Chưa gửi ký'} (${n}/${people.length})</strong>
 <small>${done?'3 vị trí trên PDF':sent?'Đã khóa chỉnh sửa':'BV16 · 3 vị trí ký'}</small></div>
 ${people.map(({role,who,pages},i)=>`<div class="bvPerson ${r.sign[i]?'complete':paused?'halted':sent?'waiting':''}">
 ${icon(r.sign[i]?'circle-check-big':paused?'circle-alert':sent?'clock':'circle-dashed')}
 <div><small>${role}</small><strong>${names[r.sign[i]?.who??who]}</strong></div>
 ${sent&&bvReady(r)&&!paused&&!r.sign[i]&&bvState(r,i)==='Chờ ký'?btn('Chờ ký','confirmBV('+i+')','bvWait','pen-line','aria-label="Ký với vai trò '+role+'" title="Mô phỏng '+role+' ký"'):`<span title="${r.sign[i]?.time||''}">${bvState(r,i)}</span>`}
 </div>`).join('')}
 ${sent&&!done&&!signProblem(r,0)?btn('Tạo phiên mới','revisionDialog(0)','link','square-pen'):''}`
 icons()
}
function bvJump(p,j=0){
 modal.querySelector('.bvFocus')?.classList.remove('bvFocus')
 const anchor=modal.querySelector('[data-position="'+p+'-'+j+'"]')
 anchor.classList.add('bvFocus');anchor.scrollIntoView({block:'center'})
}
function confirmBV(action='send'){
 const r=S.docs[idx],send=action==='send',cancel=action==='cancel',sent=bvSent(r)
 const f=sent?r.form:bvDraft(),people=bvPeople(r,f),person=people[action]
 if(send&&sent||!send&&!sent||bvCount(r)===people.length)return
 if(!send&&people.some((p,j)=>batchHold([idx,0,j,p.who,r.request?.version||1].join('-'))))return toast('BV16 đang chờ đối soát giao dịch.')
 if(!send&&!cancel&&(!person||r.sign[action]||r.request?.refused!=null))return
 const box=document.createElement('dialog')
 box.className='bvConfirm';document.body.append(box)
 box.onclose=()=>box.remove()
 const targets=person?[person]:people
 const missing=targets.filter(p=>!S.cert[p.who]).map(p=>names[p.who]||p.role)
 const error=cancel?'':send&&people.length>2?'Chọn cùng một bác sĩ khám và điều trị cho BV16 này.':!bvReady(r)?'Chi nhánh chưa kích hoạt ký số.':missing.length?'Chưa liên kết chứng thư cho '+missing.join(', ')+'. Vui lòng kiểm tra hồ sơ nhân viên.':''
 const message=cancel?'Hủy yêu cầu đang chờ và lưu phiên bản này trong lịch sử.':people.length===1?'Một người kiêm hai vai trò. Ký một lần cho cả 3 vị trí trên trang 2 và 3.':send?'Bác sĩ điều trị ký cả hai vị trí trên trang 2 và 3. Cả hai người sẽ nhận yêu cầu cùng lúc và có thể ký theo bất kỳ thứ tự nào. Bệnh án sẽ được lưu và khóa chỉnh sửa.':cancel?'Các yêu cầu đang chờ sẽ dừng. Bản hiện tại được giữ trong lịch sử. Muốn ký lại, hãy gửi bản mới cho cả hai người.':person.pages.length===2?'Một lần xác nhận áp dụng cho cả hai vị trí bác sĩ trên cùng bệnh án.':'Chỉ xác nhận vị trí của '+person.role.toLowerCase()+'.'
 box.innerHTML=`<div class="row"><h2>${send?'Xác nhận gửi ký số':cancel?'Hủy yêu cầu ký?':'Xác nhận ký BV16'}</h2>${gap}<button aria-label="Đóng" data-stop>${icon('x')}</button></div>
 <div class="stack gap"><div class="row">${tile('file-text')}<div><b>BV16 · ${r.name}</b><small>${bvVisit(r)} · ${branches[r.branch]}</small></div></div>
 ${targets.map(p=>`<div class="row bvPos">${av(names[p.who])}<div><small>${p.role}</small><h4>${names[p.who]}</h4>${person?'<small>VNPT SmartCA · '+serialCA(p.who,S.cert[p.who])+'</small>':''}</div>${gap}${person&&S.images[p.who]?sample(p.who):''}
 ${person?'':p.pages.map(page=>btn('Trang '+page,'this.closest(&quot;dialog&quot;).close();bvJump('+page+','+(page===2&&p===people.at(-1)?1:0)+')','link')).join('')}</div>`).join('')}
 ${person?'<h4>Vị trí ký trên PDF ('+(person.combined?3:person.pages.length)+')</h4>'+(person.combined?[[2,1],[2,0],[3,0]]:person.pages.map(p=>[p,person===people.at(-1)?1:0])).map(([p,j])=>'<div class="row bvPos">Trang '+p+' · '+(p===3?'Tổng kết bệnh án':j?'Giám đốc phòng khám':'Khám bệnh')+gap+btn('Xem','this.closest(&quot;dialog&quot;).close();bvJump('+p+','+j+')','link','eye')+'</div>').join(''):''}
 <div class="notice">${message}<small>Mô phỏng VNPT SmartCA · Không gửi yêu cầu thật.</small></div>
 <div role="alert" class="err">${error}</div></div>
 <footer>${person&&!error?'<button class="link bvCancel" data-refuse>Từ chối ký</button>'+gap:''}<button class="btn" data-stop>Quay lại</button>${error?'':'<button class="btn primary" data-commit>'+(send?'Xác nhận gửi ký':cancel?'Hủy yêu cầu ký':'Xác nhận ký')+'</button>'}</footer>`
 box.querySelectorAll('[data-stop]').forEach(b=>b.onclick=()=>box.close())
 function commit(refuse=false){
   const warn=msg=>box.querySelector('[role=alert]').textContent=msg
   if(!box.open||storageCA.getItem(keyCA)!==batchVersion)return warn('Dữ liệu đã thay đổi. Vui lòng tải lại bệnh án.')
   const old=structuredClone(r),scroll=modal.querySelector('.branchScroll').scrollTop
   if(send){r.form=f;r.request={people,time:now(),visit:bvVisit(r),episodeId:idx,version:(r.versions?.length||0)+1}}
   else if(cancel){
     archiveSigning(r,0,'Đã hủy')
     r.sign=[];delete r.request
   }else{
     r.request??={people,time:now()}
     if(refuse){r.request.refused=action;r.request.refusedAt=now()}
     else r.sign[action]={who:person.who,at:Date.now(),time:now(),image:S.images[person.who]||null}
   }
   if(bvComplete(r))r.finalPreview=bvPaper(r)
   try{save()}catch{S.docs[idx]=old;return warn('Không thể lưu. Đóng hộp thoại và thử lại.')}
   box.close();chosen=[];draw();bv16();modal.querySelector('.branchScroll').scrollTop=scroll
 }
 if(!error)box.querySelector('[data-commit]').onclick=()=>commit()
 if(person&&!error)box.querySelector('[data-refuse]').onclick=e=>{e.target.textContent='Xác nhận từ chối';e.target.onclick=()=>commit(true)}
 box.showModal();icons()
}

function bvVisit(r){return r.visit===3?'Đợt khám 03 · 31/12/2026':r.visit===2?'Đợt khám 02 · 30/12/2026':'Đợt khám 01 · 29/12/2026'}
function changeVisit(){
 const dest=bvIndices()[(bvIndices().indexOf(idx)+1)%bvIndices().length]
 if(!bvSent(S.docs[idx])){
  const current=bvDraft()
  delete current.time
  if(JSON.stringify(current)!==modal.dataset.initial&&!confirm('Chuyển đợt khám và bỏ thay đổi chưa lưu?'))return
 }
 idx=dest;draw();bv16()
}
function bvSlot(r,j,p,interactive=false){
 const people=bvPeople(r),slot=j?people.length-1:p===3&&people.length===3?1:0,a=r.sign[slot],n=a?.who??people[slot].who
 return `<div class="bvSlot" data-position="${p}-${j}">
 <strong>${roles[j].toUpperCase()}</strong>
 <div>${a?ink(a.image,n)+'<small class="bvSigned">✓ Đã ký số · '+a.time+'</small>':'<i>(Ký, ghi rõ họ tên)</i>'}</div>
 <b>${names[n]}</b>
 ${interactive&&!a&&r.sign.length===j?btn('Ký số','submitBV(2)','link','pen-line'):''}</div>`
}
function bvDraft(){
 return {techCount:modal.querySelectorAll(".bvTech input").length/2,time:now(),...Object.fromEntries([...modal.querySelectorAll('[data-field]')].map(e=>[e.dataset.field,e.value]))}
}
function bvPaper(r){
 if(r.finalPreview&&!r.archived)return r.finalPreview
 const f=r.form||{},id=128+(r.ref??S.docs.indexOf(r))
 const clinical=bvVitals.map(([k,t,u,v])=>t+': '+esc(f[k]??v)+' '+u).join(' · ')
 const methods=Array.from({length:f.techCount??3},(_,i)=>esc(f['method'+i]??'Bóp bóng ambu qua mặt nạ - TT23-1.65')+' ('+esc(f['tooth'+i]??[17,43,24][i])+')').join(', ')
 const summary={course:bvHistory,...f,tests:['Tất cả kết quả trong giới hạn bình thường','Không làm xét nghiệm',f.tests??'Không'][f.lab??2],method:methods,condition:Number(f.outcome)?bvOutcomes[f.outcome]:''}
 const heading=p=>`<div class="row"><b>${branches[r.branch]}</b>${gap}CN260${id} · Trang ${p}/3</div><small>BV16 · ${r.name} · ${bvVisit(r)} · Bản mô phỏng ${r.archived?'· ĐÃ HỦY':bvCount(r)<bvPeople(r).length?'· BẢN NHÁP – CHƯA KÝ ĐỦ':'· Phiên '+(r.request?.version||1)+' · Đã ký đủ '+bvCount(r)+'/'+bvPeople(r).length}</small>`
 return `<div class="paper bvPaper"><section>${heading(1)}<h3>BỆNH ÁN NGOẠI TRÚ</h3>
 <p><b>I. HÀNH CHÍNH</b></p><p>Họ tên: ${r.name.toUpperCase()}</p><p>Số ngoại trú: ${esc(f.id)} · Nơi làm việc: ${esc(f.work)}</p><p>Đến khám: ${esc(f.arrival??'29/12/2026 08:30:00')}</p>
 <p><b>II. LÝ DO VÀO KHÁM</b><br>${esc(f.reason??'Đau vùng răng hàm dưới bên trái.')}</p><p><b>III. HỎI BỆNH</b><br>${esc(f.history)}<br>Bản thân: ${esc(f.personal??'Chưa ghi nhận bất thường')}<br>Gia đình: ${esc(f.family??'Chưa ghi nhận bất thường')}</p><p>Chẩn đoán nơi giới thiệu: ${esc(f.referral)}</p><p><b>IV. KHÁM BỆNH</b><br>${clinical}</p></section>
 <section>${heading(2)}<p><b>3. Hình vẽ mô tả tổn thương khi vào viện</b></p>${bvDiagram}<p>4. Tóm tắt bệnh án<br>${bvHistory.replaceAll('\n','<br>')}</p><p>5. Chẩn đoán: ${esc(f.diagnosis)}<br>Bệnh kèm theo: ${esc(f.other)}<br>Biến chứng: ${esc(f.prior)}</p><p>6. Đã xử lý của tuyến dưới: ${esc(f.plan??'Chưa')}</p><p>7. Điều trị ngoại trú từ ${esc(f.start??'01/12/2026')} đến ${esc(f.end)}</p>
 <div class="grid">${bvSlot(r,1,2)}${bvSlot(r,0,2)}</div></section>
 <section>${heading(3)}<p><b>C. TỔNG KẾT BỆNH ÁN</b></p>${bvSummary.map(([k,t],j)=>'<p>'+ (j+1)+'. '+t+': '+(k==='method'?methods:esc(summary[k]).replaceAll('\n','<br>'))+'</p>').join('')}
 <div class="bvHandover"><div>Hồ sơ, phim, ảnh<br>${bvFiles.map((t,i)=>t+': '+esc(f['file'+i])).join('<br>')}</div><div>Người giao hồ sơ<br>${esc(f.handover0)}<hr>Người nhận hồ sơ<br>${esc(f.handover1)}</div>${bvSlot(r,0,3)}</div></section></div>`
}
function bv16(){
 if(location.hash==='#bv16')sessionStorage.setItem(keyCA+'-visit',String(idx))
 const r=S.docs[idx],f=r.form||{},locked=bvSent(r)
 const done=bvComplete(r)
 const input=(k,def='')=>`<input class="input__text-md" data-field="${k}" value="${esc(f[k]??def)}" ${locked?'readonly':''}>`
 const title=(i,t)=>'<h4><span>'+i+'</span>'+t+'</h4>'
 modal.innerHTML=`<div class="branchTitle"><div class="bvVisit">${bvIndices().includes(idx)?btn(bvVisit(r),'changeVisit()','bvSwitch','arrow-left-right','title="Chuyển đợt khám"'):bvVisit(r)}</div><div class="bvHeading">BV 16- BỆNH ÁN NGOẠI TRÚ<span class="bvHeaderState"></span></div>${btn('','closePop()','','x','aria-label="Đóng"')}</div>
 <div class="branchScroll"><div class="bvform">${versionStrip(r,0)}
 <div class="bvtop"><div><div class="row"><b>Chi nhánh:</b><span class="branchChoice">${branches[r.branch]}${icon('chevron-down')}</span></div>-/-<br>Dental Wisere<br>Khoa: RĂNG HÀM MẶT</div>
 <div class="center"><h3>BỆNH ÁN NGOẠI TRÚ</h3>CHUYÊN KHOA RĂNG HÀM MẶT<small>Lần lưu cuối: ${f.time||'-/-'}</small></div>
 <div style="text-align:right"><b>MS: 16/BV-01</b><div class="row">Số ngoại trú: ${input('id')}</div>Số lưu trữ: <b>CN260${128+idx}</b></div></div>
 ${title('I','HÀNH CHÍNH')}
 <div class="bvgrid"><div>1. Họ và tên (In hoa): <b>${r.name.toUpperCase()}</b></div><div class="grid"><span>2. Sinh ngày:</span><span>Tuổi:</span></div>
 <div>3. Giới tính: &nbsp; ◯ &nbsp;1. Nam　 ◯ &nbsp;2. Nữ　 <b style="color:#6658f3">◉</b> &nbsp;0. Khác</div><div>4. Nghề nghiệp:</div>
 <div>5. Dân tộc:</div><div>6. Ngoại kiều:</div><div class="wide">7. Địa chỉ:</div>
 <div class="row">8. Nơi làm việc: ${input('work')}</div><div>9. Đối tượng:</div></div>
 <div class="bvgrid insurance"><div>BHYT giá trị đến ngày　<u>　DD　</u>　tháng　<u>　MM　</u>　năm　<u>　YYYY　</u></div><div>Số thẻ BHYT:</div>
 <div>Họ tên, địa chỉ người nhà khi cần báo tin:</div><div>Điện thoại số:</div>
 <div class="row">Đến khám bệnh lúc: ${input('arrival','29/12/2026 08:30:00')}</div><div>Nơi giới thiệu: ○ 1. Y tế　○ 2. Tự đến</div></div>
 ${bvEditor(r)}
 </div></div>
 <footer class="bvFooter"><div class="bvProgress" aria-live="polite"></div>${gap}
 ${done?btn('Lịch sử ký',"versionHistory(0)",'btn','history'):''}
 ${btn(locked?'Đóng':'Hủy','closePop()')}
 ${done?btn('Xem PDF đã ký',"bvDetails('pdf')",'btn outline','file-text'):locked?btn('Xem PDF','view(idx)','btn outline','file-text'):btn('Lưu','submitBV(0)','btn outline')}
 ${btn(locked?'In':'Lưu & in','submitBV(1)','btn outline','printer')}
 ${locked||!bvReady(r)?'':btn('Gửi ký số','submitBV(2)','btn primary bvSign','send')}</footer>`
 modal.showModal();modal.querySelector('.branchScroll').scrollTop=0;bvRefresh();const initial=bvDraft();delete initial.time;modal.dataset.initial=JSON.stringify(initial)
}
function submitBV(action){
 const r=S.docs[idx]
 if(action===2)return confirmBV()
 if(!bvSent(r)){r.form=bvDraft();save()}
 closePop();draw()
 if(action===1){view(idx);window.print()}
 else toast('Đã lưu bệnh án ngoại trú')
}
const accountName=i=>'09•• ••• '+(120+i)
const serialCA=(i,k)=>'DEMO-0'+(i+1)+'-'+k
const expiryCA=k=>k===2?'31/12/2028':'31/12/2027'
function certCard(){
 const i=staff,k=S.cert[i]
 return `<div class="card stack" id="certCard">
 <div class="row">${tile('shield-check')}<h3>Chứng thư số</h3>${gap}${tag(k?'Đã liên kết':'Chưa liên kết',k?'ok':'')}</div>
 ${k?facts([['Nhà cung cấp','VNPT SmartCA'],['Tài khoản',accountName(i)],['Chủ thể',names[i]],['Số sê-ri',serialCA(i,k)],['Hiệu lực','01/01/2026 – '+expiryCA(k)],['Trạng thái','Còn hiệu lực']]):`<div class="caIntro"><b>VNPT SmartCA</b><p>Liên kết tài khoản của ${names[i]} để ký số bệnh án bằng chứng thư cá nhân.</p></div>`}
 ${idNotice(i)}
 <div class="row"><small>Mô phỏng · Dữ liệu mẫu</small>${gap}${k?btn('Ngắt liên kết','unlink()','btn'):''}${btn(k?'Thay chứng thư':'Liên kết SmartCA','connect()','btn primary','link-2',S.mockId[i]?'':'disabled')}</div></div>`
}
function showCertificate(){
 requestAnimationFrame(()=>$('#certCard')?.scrollIntoView({block:'center'}))
}
function unlink(){
 pop('Ngắt liên kết?',`<p>${names[staff]} sẽ cần liên kết lại để ký phiếu mới. Các phiếu đã ký và ảnh chữ ký vẫn được giữ nguyên.</p><footer>${btn('Hủy','closePop()')}${btn('Ngắt liên kết','cert(0)','btn primary')}</footer>`,70)
}
function cert(n){
 const i=repLink?.who??staff
 if(repLink&&(![1,2].includes(n)||draft.dir!==i))return
 if(n&&(![1,2].includes(n)||proofCA?.who!==i||proofCA.id!==S.mockId[i]||compareIdentity(i)))return connect(-2)
 proofCA=null
 if(n)rejectedId.delete(i)
 S.cert[i]=n;save()
 if(repLink)director()
 else{go(2);showCertificate()}
 if(!n){toast('Đã ngắt liên kết SmartCA của '+names[i]);return}
 pop('Liên kết thành công',`<div class="stack ca"><div class="caUser good">${icon('circle-check-big')}<div><b>${names[i]}</b><p>Đã liên kết tài khoản VNPT SmartCA ${accountName(i)}.</p></div></div>
 ${facts([['Số sê-ri',serialCA(i,n)],['Hiệu lực đến',expiryCA(n)]])}
 <small>Người ký vẫn cần xác nhận khi ký bệnh án. Đây là kết quả mô phỏng.</small></div>
 <footer>${repLink?btn('Quay lại chi nhánh','endRepLink()','btn primary','check'):btn('Xem hồ sơ nhân viên','closePop();showCertificate()','btn primary','check')}</footer>`,76,repLink?.box)
}
let selectedCA=0
// Demo only: isolate the provider UI in another tab, with no real credentials.
let caSession=null
function cancelAuth(){
 const active=caSession
 caSession=null
 if(!active)return
 clearTimeout(active.timeout)
 if(active.tab&&!active.tab.closed)active.tab.close()
}
function launchAuth(i){
 cancelAuth()
 const state=crypto.randomUUID()
 const session=caSession={state,who:i,id:S.mockId[i],branch:repLink?branch:null}
 session.tab=window.open('smartca.html?demo=vnpt#'+state,'_blank')
 session.timeout=setTimeout(()=>{if(caSession===session){cancelAuth();connect(-3)}},300000)
}
window.addEventListener('message',event=>{
 const a=caSession,m=event.data
 if(!a||!a.tab||event.source!==a.tab||event.origin!==location.origin||m?.state!==a.state)return
 if(m.type==='vnpt-ready'){
  a.tab.postMessage({type:'sample-user',state:a.state,who:a.who},location.origin)
  return
 }
 if(m.type!=='vnpt-result')return
 cancelAuth()
 if(a.who!==(repLink?.who??staff)||a.id!==S.mockId[a.who]||a.branch!==(repLink?branch:null)||repLink&&draft.dir!==a.who)return connect(-3)
 if(!m.accept)return connect(-1)
 scenarioCA=m.scenario
 connect(2)
})
window.addEventListener('pagehide',cancelAuth)
function providerDemo(){
 document.title='VNPT SmartCA · Trang mô phỏng'
 const state=location.hash.slice(1)
 document.body.className='providerDemo'
 document.body.innerHTML='<section class="stack"><div class="row">'+tile('shield-check')+'<h3>VNPT SmartCA</h3>'+gap+tag('Mô phỏng')+'</div><div id="provider" class="stack">Đang mở phiên xác thực…</div><small>Minh họa bằng tài khoản mẫu. Không nhập thông tin thật. Không kết nối đến VNPT.</small></section>'
 icons()
 const box=$('#provider')
 if(!opener||!state){box.textContent='Hãy mở lại từ hồ sơ trên Wisere.';return}
 function receive(e){
  if(e.source!==opener||e.origin!==location.origin||e.data?.type!=='sample-user'||e.data.state!==state)return
  window.removeEventListener('message',receive)
  const i=e.data.who
  box.innerHTML=`<h2>Đăng nhập SmartCA</h2><div class="caUser">${av(names[i])}<div><b>${names[i]}</b><small>${accountName(i)}</small></div></div>
  <button class="btn primary" id="sampleLogin">Đăng nhập bằng tài khoản mẫu</button>`
  $('#sampleLogin').onclick=()=>{
   box.innerHTML=`<h2>Cấp quyền cho Wisere</h2><b>${names[i]} · ${accountName(i)}</b><p>Wisere cần đối chiếu CCCD và đọc thông tin chứng thư số để liên kết với hồ sơ nhân viên.</p><small>Thao tác này chưa ký hồ sơ bệnh án.</small>
   <div class="row">${gap}<button class="btn" id="deny">Từ chối</button><button class="btn primary" id="accept">Đồng ý cấp quyền</button></div>
   <details><summary>Tùy chọn kiểm thử</summary><label class="caScenario">Phản hồi VNPT mô phỏng<select class="input__text-md"><option value="ok">Theo tài khoản mẫu</option><option value="wrong">CCCD không khớp</option><option value="missing">Thiếu số CCCD</option><option value="type">Giấy tờ khác CCCD</option><option value="subject">Sai chủ thể chứng thư</option></select></label></details>`
   function finish(accept){
    if(opener&&!opener.closed)opener.postMessage({type:'vnpt-result',state,accept,scenario:box.querySelector('select').value},location.origin)
    box.textContent='Quay lại Wisere để kiểm tra kết quả.'
   }
   $('#deny').onclick=()=>finish(false)
   $('#accept').onclick=()=>finish(true)
  }
 }
 window.addEventListener('message',receive)
 opener.postMessage({type:'vnpt-ready',state},location.origin)
}
function connect(step=0){
 const i=repLink?.who??staff,k=S.cert[i],name=names[i]
 if(!S.mockId[i])return
 if(step===0){selectedCA=k===1?2:1;proofCA=null;scenarioCA='ok';launchAuth(i)}
 if(step===2){
  proofCA=null
  if(compareIdentity(i)){step=-2;rejectedId.add(i);if(repLink)director();else draw()}
  else proofCA={who:i,id:S.mockId[i]}
 }
 // Authentication and consent belong to the provider tab.
 const next=(t,act,attr='')=>btn(t,act,'btn primary','',attr)
 const person=`<div class="caUser">${av(name)}<div class="grow"><b>${name}</b><small>VNPT SmartCA · ${accountName(i)}</small></div>${tag('Tài khoản mẫu','ok')}</div>`
 let body,actions
 if(step===0||step===-3){
  body=`<h3 role="status">${step===-3?'Phiên xác thực đã hết hạn hoặc thay đổi':'Đang chờ xác thực VNPT SmartCA'}</h3>${person}<p>Vui lòng đăng nhập và cấp quyền trên trang VNPT SmartCA để tiếp tục liên kết chứng thư số.</p>${!caSession?.tab&&step===0?'<small class="err">Trình duyệt chưa mở được tab mới. Hãy cho phép mở cửa sổ rồi thử lại.</small>':''}`
  actions=btn('Hủy',repLink?'endRepLink()':'closePop()')+btn('Mở lại trang VNPT SmartCA','connect()','btn primary','external-link')
 }else if(step===-2){
 body=`<h3>Không thể liên kết</h3><p class="err" role="alert">${compareIdentity(i)||'Vui lòng xác thực lại CCCD.'}</p><p>${name} · ${maskId(i)}</p><small>Kiểm tra thông tin nhân viên và đăng nhập đúng tài khoản. Liên kết hiện tại được giữ nguyên.</small>`
 actions=btn('Đóng',repLink?'endRepLink()':'closePop()')+next('Thử lại','connect()')
 }else if(step===-1){
 body=`<h3>Đã từ chối cấp quyền</h3><p>Hồ sơ của ${name} được giữ nguyên. ${k?'Chứng thư hiện tại vẫn được liên kết.':'Tài khoản chưa được liên kết với Wisere.'}</p>`
 actions=btn('Đóng',repLink?'endRepLink()':'closePop()')+next('Thử lại','connect()')
 }else{
 body=`<h3>Chọn chứng thư số</h3>${tag("CCCD trùng khớp · "+maskId(i),"ok")}<p>Chủ thể · <b>${name}</b>　${accountName(i)}</p><div class="caOptions">${[1,2,3].map(j=>`<label><input type="radio" name="ca" value="${j}" ${j===selectedCA?'checked':''} ${j===3||k===j?'disabled':''} onchange="selectedCA=${j}"><span class="grow"><b>${j===2?'Cá nhân thuộc tổ chức':'Cá nhân'} · ${serialCA(i,j)}</b><small>Hiệu lực đến ${j===3?'31/12/2024':expiryCA(j)}</small></span>${j===3?tag('Hết hạn','err'):tag(k===j?'Đang sử dụng':'Còn hiệu lực','ok')}</label>`).join('')}</div><small>Chỉ chọn chứng thư phù hợp với phạm vi ký tại phòng khám.</small>`
 actions=btn('Hủy',repLink?'endRepLink()':'closePop()')+next('Xác nhận liên kết','cert(selectedCA)')
 }
 pop(k?'Thay chứng thư':'Liên kết VNPT SmartCA',`<div class="stack ca">${body}<div class="notice">Mô phỏng trên Wisere · Không gửi yêu cầu đến VNPT.</div></div><footer>${actions}</footer>`,82,repLink?.box)
}
S.images??={}
if(!S.docs.some(r=>r.visit===2))S.docs.push({name:S.docs[0].name,branch:S.docs[0].branch,visit:2,sign:[],td:[],form:{arrival:'30/12/2026 09:00:00',start:'30/12/2026',reason:'Tái khám'}})

const bvSecond=S.docs.findIndex(r=>r.visit===2)
if(demoStatus&&!S.docs.some(r=>r.visit===3)){
 S.docs.push({visit:3,name:S.docs[0].name,branch:0,sign:[],td:[],form:{arrival:'31/12/2026 08:30:00',start:'31/12/2026',reason:'Tái khám'}})
 for(const i of [0,bvSecond]){
  const r=S.docs[i],day=i?30:29
  r.form={...r.form,treat:i?1:0,exam:i?1:0,time:day+'/12/2026 09:10'}
  const people=bvPeople(r)
  r.request={people,time:day+'/12/2026 09:15',episodeId:i,version:1}
  r.sign=people.map((p,j)=>({who:p.who,time:day+'/12/2026 09:'+(20+j*5),at:20+j*5,image:S.images[p.who]||null}))
 }
 save()
}
const bvThird=S.docs.findIndex(r=>r.visit===3)
const ink=(src,n)=>src&&/^data:image\/png;base64,[a-z0-9+/=]+$/i.test(src)?`<img class="ink" alt="Chữ ký ${names[n]}" src="${src}">`:''
function sample(n){return '<div class="inkbox">'+(ink(S.images[n],n)||'<small>Chưa có ảnh chữ ký</small>')+'</div>'}
function inkCard(n){
 return `<div id="signatureCard" class="card stack"><div class="row">${tile('signature')}<h3>Hình ảnh chữ ký</h3>${gap}${btn('Tải ảnh lên','editor(staff,0)','btn','upload')}${btn('Vẽ chữ ký','editor(staff,1)','btn primary','pen-line')}</div><div class="row rule">${sample(n)}<div class="grow"><b>${names[n]}</b><small>Ảnh chỉ xuất hiện trên các phiếu ký thành công sau khi lưu.</small><small>Chỉ dùng chữ ký mẫu trên trình duyệt này.</small></div></div></div>`
}
function editor(n,tab){
 const box=document.createElement('dialog')
 document.body.append(box)
 box.className='editor'
 box.innerHTML=`<div class="row"><h2>Hình ảnh chữ ký</h2>${gap}<button aria-label="Đóng">${icon('x')}</button></div>
 <div class="row gap">${av(names[n])}<div><b>${names[n]}</b><small>Hồ sơ nhân viên · Dữ liệu mẫu</small></div></div>
 <div class="tabs gap"><button>Tải ảnh lên</button><button>Vẽ chữ ký</button></div>
 <div class="drop gap"><input type="file" hidden accept="image/png,image/jpeg"><button class="btn ghost">${icon('image-up')} Chọn ảnh</button><small>PNG hoặc JPG, tối đa 2 MB. Nên dùng PNG nền trong suốt.</small></div>
 <div class="drawpad gap"><canvas width="1200" height="390" aria-label="Vùng vẽ chữ ký"></canvas><div class="row"><small>Vẽ bằng chuột, bút hoặc ngón tay</small>${gap}<button class="link">${icon('eraser')} Xóa nét vẽ</button></div></div>
 <p role="alert" class="err"></p><div class="row gap"><b>Xem trước trên PDF</b>${gap}<div class="inkbox"><small>Chưa có nét ký</small></div></div>
 <footer><button class="btn">Hủy</button><button class="btn primary" disabled>Lưu chữ ký</button></footer>`
 const q=s=>box.querySelector(s),canvas=q('canvas'),ctx=canvas.getContext('2d'),file=q('input'),ok=q('footer .primary'),tabs=box.querySelectorAll('.tabs button')
 let data=['',''],active,point,version=0
 function refresh(){q('.inkbox').innerHTML=ink(data[tab],n)||'<small>Chưa có nét ký</small>';ok.disabled=!data[tab]}
 function show(t){tab=t;tabs.forEach((b,j)=>b.classList.toggle('on',t===j));q('.drop').hidden=!!tab;q('.drawpad').hidden=!tab;q('[role=alert]').textContent='';refresh()}
 function extract(c,t){
  let g=c.getContext('2d'),w=c.width,h=c.height,p=g.getImageData(0,0,w,h).data,x0=w,y0=h,x1=0,y1=0
  for(let y=0;y<h;y++)for(let x=0;x<w;x++){let k=4*(y*w+x);if(p[k+3]>30&&Math.min(p[k],p[k+1],p[k+2])<222){x0=Math.min(x,x0);y0=Math.min(y,y0);x1=Math.max(x,x1);y1=Math.max(y,y1)}}
  if(x1-x0<3||y1-y0<2)throw Error('Chưa thấy chữ ký. Hãy dùng nét đậm trên nền sáng.')
  let out=document.createElement('canvas'),s=Math.min(1,640/(x1-x0+1),240/(y1-y0+1))
  out.width=Math.ceil((x1-x0+1)*s)+10;out.height=Math.ceil((y1-y0+1)*s)+10
  out.getContext('2d').drawImage(c,x0,y0,x1-x0+1,y1-y0+1,5,5,out.width-10,out.height-10)
  data[t]=out.toDataURL();q('[role=alert]').textContent='';refresh()
 }
 q('.drop button').onclick=()=>file.click()
 file.onchange=async()=>{
  let f=file.files[0];if(!f)return
  const id=++version;data[0]='';refresh();file.value=''
  try{
   if(!['image/png','image/jpeg'].includes(f.type)||f.size>2097152)throw Error('Chọn ảnh PNG hoặc JPG tối đa 2 MB.')
   let bitmap=await createImageBitmap(f);if(id!==version){bitmap.close();return}
   let c=document.createElement('canvas'),scale=Math.min(1,1800/Math.max(bitmap.width,bitmap.height))
   c.width=Math.max(1,bitmap.width*scale);c.height=Math.max(1,bitmap.height*scale)
   c.getContext('2d').drawImage(bitmap,0,0,c.width,c.height);bitmap.close();extract(c,0)
  }catch(e){q('[role=alert]').textContent=e.name==='Error'?e.message:'Không đọc được ảnh. Vui lòng chọn tệp khác.'}
 }
 const xy=e=>{let r=canvas.getBoundingClientRect();return [(e.clientX-r.left)*canvas.width/r.width,(e.clientY-r.top)*canvas.height/r.height]}
 ctx.lineWidth=5;ctx.strokeStyle='#183f99';ctx.lineCap='round'
 canvas.onpointerdown=e=>{if(active!=null)return;active=e.pointerId;canvas.setPointerCapture(active);point=xy(e)}
 canvas.onpointermove=e=>{if(active!==e.pointerId)return;ctx.beginPath();ctx.moveTo(...point);point=xy(e);ctx.lineTo(...point);ctx.stroke()}
 canvas.onlostpointercapture=canvas.onpointerup=canvas.onpointercancel=e=>{if(active!==e.pointerId)return;active=null;try{extract(canvas,1)}catch(e){q('[role=alert]').textContent=e.message}}
 q('.drawpad button').onclick=()=>{ctx.clearRect(0,0,1200,390);data[1]='';q('[role=alert]').textContent='';refresh()}
 tabs.forEach((b,j)=>b.onclick=()=>show(j))
 q('button').onclick=q('footer button').onclick=()=>box.close()
 box.onclose=()=>box.remove()
 ok.onclick=()=>{
  const old=S.images[n];S.images[n]=data[tab]
  try{save()}catch{S.images[n]=old;q('[role=alert]').textContent='Bộ nhớ trình duyệt đầy. Hãy dùng ảnh nhỏ hơn.';return}
  box.close()
  if(modal.open&&$('#director'))director();else{draw();toast('Đã lưu chữ ký của '+names[n])}
 }
 show(tab);box.showModal();icons()
}
function director(){
 const n=draft.dir,k=S.cert[n]
 $('#signRep span').textContent=names[n]
 $('#director').innerHTML=`<div class="row">${sample(n)}<div class="grow"><b>${names[n]}</b><small>${k?'Đã liên kết VNPT SmartCA':'Chưa liên kết chứng thư'}</small>${btn('Cập nhật chữ ký','editor(draft.dir,0)','link','square-pen')}</div></div>
 ${idNotice(n)}
 <div class="row repStatus"><div class="grow">${k?tag('Còn hiệu lực','ok')+'<small>Số sê-ri · '+serialCA(n,k)+'</small><small>Hiệu lực · 01/01/2026 – '+expiryCA(k)+'</small>':'<small>Đại diện chi nhánh trực tiếp xác thực.</small>'}</div>${btn(k?'Thay chứng thư':'Liên kết VNPT SmartCA','startRepLink()','btn primary','link-2',S.mockId[n]?'':'disabled')}</div>`;icons()
}
const tdTitle='TD-01. PHIẾU THEO DÕI ĐIỀU TRỊ'
let tdDraft,tdExpanded=new Set()
const tdRooms=['Điều trị','Phòng khám 01','Phòng khám 02','Phòng phẫu thuật'],tdDx=['Chọn','Răng 38 mọc lệch','Viêm lợi trùm','Sâu răng','Khác'],soap=['S (Hỏi bệnh)','O (Kết quả khám)','A (Đánh giá)','P (Kế hoạch điều trị)','Chỉ định']
function tdEntry(id){
 const day=id===1?'2026-12-01':'2026-12-02',time=id===3?'14':'08'
 return {id,visit:String(2612019999+id),selected:id===3,doctor:0,arrival:day+'T'+time+':30',exit:day+'T'+time+':55',notes:['Đau vùng răng 38.','Lợi sưng nhẹ.','Răng 38 mọc lệch.','Tư vấn phương án điều trị.','Khám và tư vấn điều trị răng 38.']}
}
function tdModel(r){return r.follow||{number:'',room:0,bed:'không',dx:0,other:'',diff:0,detail:'',entries:[3,2,1].map(tdEntry)}}
const tdDate=v=>v.slice(0,10).split('-').reverse().join('/')
const tdSigned=(r,e)=>r.td.find(s=>(s.row??3)===e.id)
function tdLocked(){
 const r=S.docs[idx]
 return r.td.length>0||Object.keys(r.tdPending||{}).length>0||r.tdLog?.some(x=>x.status==='Đã ký')
}
function tdInput(key,val,max=50,placeholder=''){
 return `<input class="input__text-md" maxlength="${max}" value="${esc(val)}" placeholder="${placeholder}" oninput="tdDraft.${key}=this.value" ${tdLocked()?'readonly':''}>`
}
function tdField(arr,key,extra=''){return tdLocked()?'<span class="tdlocked">'+arr[tdDraft[key]]+'</span>':select(arr,tdDraft[key],'tdDraft.'+key+'=@;'+extra)}
function td01(){
 const r=S.docs[idx]
 tdDraft=structuredClone(tdModel(r));tdExpanded.clear();tdPick.clear();sessionStorage.setItem(keyCA+'-tdvisit',idx)
 modal.innerHTML=`<div class="branchTitle"><div class="bvVisit">${bvVisit(r)}</div><div class="bvHeading">${tdTitle}</div>${btn('','closePop()','','x','aria-label="Đóng"')}</div>
 <div class="branchScroll"><div class="tdform">
 <div class="tdtop"><div><div class="row"><b>Chi nhánh:</b><div class="tdbranch">${select([branches[r.branch]+' (VNPT&NVL)'],0,'')}</div></div>ĐVCQ_${branches[r.branch]}<br>Dental Wisere<br>Khoa: RĂNG HÀM MẶT</div>
 <div class="center"><h3>PHIẾU THEO DÕI ĐIỀU TRỊ</h3><div class="row"><b>Tờ số:</b>${tdInput('number',tdDraft.number,3,'Nhập')}</div><small>Lần lưu cuối: ${tdDraft.time||'-/-'}</small></div>
 <div class="tdcodes"><b>MS: 36/BV2</b><br>Số vào viện: <b>2612020002</b><br>Mã người bệnh: <b>KH000${[bvSecond,bvThird].includes(idx)?128:idx+128}</b></div></div>
 <h4>THÔNG TIN CHUNG</h4>
 <div class="tdinfo"><div>Họ tên (In hoa): &nbsp;<b>${r.name.toUpperCase()}</b></div><div>Tuổi: &nbsp;<b>-/-</b></div><div>Giới tính: &nbsp;<b>Khác</b></div></div>
 <div class="tdgeneral"><div class="row">Phòng: ${tdField(tdRooms,'room')}</div><div class="row">Giường: ${tdInput('bed',tdDraft.bed)}</div>
 <div class="row diagnosis">Chẩn đoán: ${tdField(tdDx,'dx',"document.getElementById('otherDX').hidden=tdDraft.dx!==4")}<span id="otherDX" ${tdDraft.dx===4?'':'hidden'}>${tdInput('other',tdDraft.other,100,'Nhập chẩn đoán')}</span></div>
 <div class="row diff">Chẩn đoán phân biệt: ${tdField(['Không','Có'],'diff',"document.getElementById('diffText').hidden=!tdDraft.diff")}<span id="diffText" ${tdDraft.diff?'':'hidden'}>${tdInput('detail',tdDraft.detail,100,'Nhập nội dung')}</span></div></div>
 <h4>THÔNG TIN THEO DÕI</h4><div class="row tdall"><label class="row" ${cfg(r.branch).on?'':'hidden'}><input type="checkbox" id="tdAllSign" onchange="tdPick.clear();if(this.checked)tdChoices().forEach(e=>tdPick.add(e.id));tdRows()">Chọn tất cả để ký</label>${gap}<label class="row"><input type="checkbox" id="tdAll" onchange="tdDraft.entries.forEach(e=>e.selected=this.checked);tdRows()">Chọn tất cả để in</label></div>
 <div id="entries"></div>${btn('Thêm diễn biến','tdAdd()','btn ghost','plus')}
 <p class="gap">Ghi chú: Bác sĩ ký ngay sau mỗi lần ghi chép trong phần “Diễn biến bệnh” hoặc “Chỉ định”.</p>
 </div></div><footer><div id="tdActions" class="row"></div>${gap}${btn('Hủy','closePop()')}${btn('Lưu','tdSave(0)','btn primary')}${btn('Lưu & in','tdSave(1)','btn primary')}</footer>`
 tdRows();modal.showModal();modal.querySelector('.branchScroll').scrollTop=0
}
function tdRows(){
 const r=S.docs[idx],entries=tdDraft.entries
 $('#entries').innerHTML=entries.map((e,i)=>{
 const issue=signProblem(r,e.id),open=tdExpanded.has(e.id),a=tdSigned(r,e),pending=r.tdPending?.[e.id],lock=a||pending||issue||tdLeft(r,e).length<tdDoctors(e).length?'disabled':'',ref='tdDraft.entries['+i+']'
 return `<div class="tditem" id="entry${e.id}"><div class="row tdline">
 <button class="grow" aria-expanded="${open}" onclick="tdToggle(${e.id})">${icon(open?'chevron-down':'chevron-right')}<span>Diễn biến ${e.id} <span class="visit">Công tác lần ${e.id} (${tdDate(e.arrival)})</span><small>Số vào viện: <b>${e.visit}</b> · Phiên ${ver(r,e.id)} · BS. ${tdDoctors(e).map(w=>names[w]).join(' · BS. ')}${a?' · '+a.time:''}</small></span></button>
 <div class="row tdTools">${tdBadge(r,entries,e)}
 ${a?btn('Xem PDF đã ký','tdFile('+e.id+')','link','file-text'):pending&&r.tdPending[e.id].some(p=>canRespond(r,e.id,p))?btn('Chi tiết','tdRespond('+e.id+')','link','eye'):''}
 ${cfg(r.branch).on&&!a&&!pending&&!issue?`<label class="row tdCheck"><input type="checkbox" aria-label="Chọn để ký diễn biến ${e.id}" ${tdPick.has(e.id)?'checked':''} onchange="this.checked?tdPick.add(${e.id}):tdPick.delete(${e.id});tdActions()">Chọn ký</label>`:''} 
 ${a||pending||ver(r,e.id)>1||r.tdLog?.some(x=>x.row===e.id)?btn('Lịch sử ký','tdHistory('+e.id+')','link tdHistory','history'):''}</div><label class="row"><input type="checkbox" aria-label="Chọn để in diễn biến ${e.id}" ${e.selected?'checked':''} onchange="${ref}.selected=this.checked;tdActions()">Chọn để in</label>${btn('','tdRemove('+i+')','remove','trash-2',(lock||ver(r,e.id)>1?'disabled':'')+' aria-label="Xóa diễn biến '+e.id+'"')}</div>
 ${versionStrip(r,e.id)}${open&&pending&&!issue?'<div class="versionBar">'+icon('lock-keyhole')+'Nội dung đã khóa'+gap+btn('Tạo phiên mới','revisionDialog('+e.id+')','link','square-pen')+'</div>':''}${open?`<div class="tdcontent stack"><div class="grid">${['arrival','exit'].map((k,j)=>`<label>${j?'Ngày và giờ về':'Ngày và giờ đến'}<input class="input__text-md" type="datetime-local" value="${esc(e[k])}" onchange="${ref}.${k}=this.value;tdRows()" ${lock}></label>`).join('')}</div>
 <div class="grid">${soap.map((name,j)=>`<label>${name}<textarea maxlength="${j?500:1000}" oninput="${ref}.notes[${j}]=this.value" ${lock}>${esc(e.notes[j])}</textarea></label>`).join('')}
 ${tdSignerFields(r,e,ref,lock)}</div></div>`:''}</div>`
 }).join('')
 tdActions()
}
function tdToggle(id){tdExpanded.has(id)?tdExpanded.delete(id):tdExpanded.add(id);tdRows()}
function tdAdd(){
 const e=tdEntry(Math.max(3,...(S.docs[idx].tdLog||[]).map(x=>x.row),...tdDraft.entries.map(x=>x.id))+1)
 if(demoTD)for(const k of ['arrival','exit'])e[k]='2026-12-'+(28+(S.docs[idx].visit||1))+e[k].slice(10)
 e.notes=soap.map(()=>'');e.selected=true
 tdDraft.entries.unshift(e);tdExpanded.add(e.id);tdRows();$('#entry'+e.id).scrollIntoView({block:'start'})
}
function tdRemove(i){
 if(!tdSigned(S.docs[idx],tdDraft.entries[i])&&confirm('Xóa diễn biến này khỏi bản nháp?')){tdPick.delete(tdDraft.entries[i].id);tdDraft.entries.splice(i,1);tdRows()}
}
const tdPick=new Set()
const tdState=(r,e)=>tdSigned(r,e)?(tdDoctors(e).length===2?'Đã ký đủ (2/2)':'Đã ký'):tdLeft(r,e).length===1&&tdDoctors(e).length===2?'Đã ký 1/2':r.tdPending?.[e.id]?'Chờ ký':r.tdLog?.find(x=>x.row===e.id)?.status||'Chưa gửi ký'
function tdBadge(r,entries=tdModel(r).entries,e){
 const n=entries.filter(x=>tdSigned(r,x)).length,total=entries.length
 const state=e?tdState(r,e):n&&n===total?'Đã ký đủ':n?'Đã ký một phần':entries.some(x=>r.tdPending?.[x.id])?'Chờ ký':entries.some(x=>tdState(r,x)==='Từ chối')?'Từ chối':'Chưa gửi ký'
 if(!cfg(r.branch).on&&!r.td.length&&!r.tdLog?.length)return ''
 const [kind,symbol]=state==='Đã ký'||state.startsWith('Đã ký đủ')?['complete','circle-check-big']:state==='Chưa gửi ký'?['','circle-dashed']:state==='Từ chối'?['halted','circle-alert']:['waiting','clock']
 return '<span class="bvBadge '+kind+'">'+icon(symbol)+state+(e?'':' ('+n+'/'+total+')')+'</span>'
}
function tdChoices(){
 const r=S.docs[idx]
 return tdDraft.entries.filter(e=>!tdSigned(r,e)&&!r.tdPending?.[e.id]&&!signProblem(r,e.id))
}
function tdActions(){
 const r=S.docs[idx],all=tdDraft.entries,eligible=tdChoices(),chosen=eligible.filter(e=>tdPick.has(e.id)),on=cfg(r.branch).on
 const toggle=(el,list,count)=>{el.checked=!!list.length&&count===list.length;el.indeterminate=count>0&&count<list.length;el.disabled=!list.length}
 toggle($('#tdAll'),all,all.filter(e=>e.selected).length)
 toggle($('#tdAllSign'),eligible,chosen.length)
 $('#tdAllSign').parentElement.hidden=!on||!eligible.length
 $('#tdActions').innerHTML=(on||r.td.length||r.tdLog?.length?btn('Lịch sử ký','tdHistory()','link','history'):'')+
 (r.td.length?btn('PDF đã ký ('+r.td.length+')','tdFiles()','link','files'):'')+
 (on&&eligible.length?btn('Gửi ký số ('+chosen.length+')','tdSave(2)','btn ghost','pen-line',chosen.length?'':'disabled'):'')
 icons()
}
function tdBox(title,body,width=90){
 const box=document.createElement('dialog')
 box.className='tdBox'
 document.body.append(box)
 box.onclose=()=>box.remove()
 box.innerHTML='<div class="row"><h3>'+title+'</h3>'+gap+btn('','this.closest(\'dialog\').close()','','x','aria-label="Đóng"')+'</div><small>'+S.docs[idx].name+' · TD01 · '+bvVisit(S.docs[idx])+'</small>'+body
 box.style.width='min('+width+'rem,96vw)'
 box.showModal();icons()
 return box
}
const tdBack=()=>btn('Đóng',"this.closest('dialog').close()")
function tdSave(action){
 const r=S.docs[idx],list=tdDraft.entries,chosen=tdChoices().filter(e=>tdPick.has(e.id))
 const fail=t=>tdBox('Kiểm tra phiếu TD01','<p class="err gap">'+t+'</p><footer>'+tdBack()+'</footer>',65)
 if(tdDraft.number&&!/^[1-9]\d{0,2}$/.test(tdDraft.number))return fail('Tờ số từ 1 đến 999')
 if(!list.length)return fail('Cần ít nhất một diễn biến')
 if(action===1&&!list.some(e=>e.selected))return fail('Chọn ít nhất một diễn biến để in.')
 const bad=(action===2?chosen:list).find(e=>!e.arrival||!e.exit||e.exit<e.arrival)
 if(bad)return fail('Kiểm tra giờ đến và về của diễn biến '+bad.id)
 if(action===2){
 if(!chosen.length||!cfg(r.branch).on)return
 const invalid=chosen.flatMap(e=>tdLeft(r,e).some(w=>!S.cert[w])?['Diễn biến '+e.id+' · '+names[tdLeft(r,e).find(w=>!S.cert[w])]+' chưa liên kết chứng thư.']:e.notes.some(v=>!v.trim())?['Diễn biến '+e.id+' · Cần nhập đủ SOAP và chỉ định.']:[])
 if(invalid.length)return fail(invalid.join('<br>')+'<br>Bổ sung thông tin hoặc bỏ chọn diễn biến chưa đủ điều kiện.')
 const groups=[...new Set(chosen.flatMap(e=>tdLeft(r,e)))]
 const box=tdBox('Xác nhận gửi ký số','<p class="gap">Lưu phiếu và gửi '+chosen.length+' diễn biến cho '+groups.length+' bác sĩ. Mỗi diễn biến có một PDF riêng.</p>'+groups.map(w=>'<div class="rule gap"><b>'+names[w]+'</b>'+chosen.filter(e=>tdLeft(r,e).includes(w)).map(e=>'<div class="row">Diễn biến '+e.id+gap+tdDate(e.arrival)+' · '+e.arrival.slice(11)+'</div>').join('')+'</div>').join('')+'<small class="gap">Mô phỏng VNPT SmartCA · Không gửi yêu cầu thật.</small><footer>'+tdBack()+btn('Gửi ký số','','btn primary','send','id="tdSend"')+'</footer>',76)
 $('#tdSend').onclick=()=>{
 r.tdPending??={}
 for(const e of chosen){
 tdRequest(r,e,now())
 }
 tdPick.clear();box.close();tdCommit();tdRefresh()
 }
 return
 }
 tdCommit();closePop();draw()
 if(action===1){view(idx,1);window.print();return}
 toast('Đã lưu phiếu theo dõi điều trị')
}
function tdCommit(){
 tdDraft.time=now();S.docs[idx].follow=structuredClone(tdDraft);save()
}
function tdRefresh(){
 const pos=modal.querySelector('.branchScroll').scrollTop
 draw();td01();modal.querySelector('.branchScroll').scrollTop=pos
}
function tdDoctors(e){return [...new Set([e.doctor,e.orderDoctor??e.doctor])]}
function tdRole(e,w){
 return e.orderDoctor==null?'Chỉ định':e.doctor===e.orderDoctor?'Diễn biến bệnh và Chỉ định':w===e.doctor?'Diễn biến bệnh':'Chỉ định'
}
function tdMark(r,e,w){
 const a=tdSigned(r,e)
 return r.tdLog?.find(x=>x.row===e.id&&x.who===w&&x.status==='Đã ký')||(a?.who===w?a:null)
}
function tdLeft(r,e){return tdDoctors(e).filter(w=>!tdMark(r,e,w))}
function tdRequest(r,e,time){
 const requests=tdLeft(r,e).map(w=>({row:e.id,who:w,role:tdRole(e,w),time,status:'Chờ ký',transaction:'TD-'+(ver(r,e.id)>1?'V'+ver(r,e.id)+'-':'')+(S.docs.indexOf(r)+1)+'-'+e.id+'-'+(w+1)+'-'+(1+(r.tdLog||[]).filter(x=>x.row===e.id&&x.who===w&&x.status==='Chờ ký').length)}))
 ;(r.tdPending??={})[e.id]=requests
 ;(r.tdLog??=[]).unshift(...requests)
}
function tdResult(r,e,p,ok,time){
 const id=e.id,result={...p,status:ok?'Đã ký':'Từ chối',time,image:ok?S.images[p.who]||null:null}
 r.tdLog.unshift(result)
 const rest=r.tdPending[id].filter(x=>x.who!==p.who)
 if(rest.length)r.tdPending[id]=rest
 else delete r.tdPending[id]
 if(ok&&!tdLeft(r,e).length)tdArchive(r,e,result)
}
function tdSignerFields(r,e,ref,lock){
 return [e.doctor,e.orderDoctor].map((w,i)=>{
 const role=i?'Chỉ định':e.orderDoctor==null?'Bác sĩ ký':'Diễn biến bệnh'
 if(!lock)return '<div><label>'+(!i?role:'Bác sĩ ký chỉ định (tùy chọn)')+'</label>'+(i?select(['Dùng một vị trí ký',...names],w==null?0:w+1,ref+'.orderDoctor=@?@-1:null;tdRows()'):select(names,w,ref+'.doctor=@;tdRows()'))+'</div>'
 if(w==null)return ''
 const m=tdMark(r,e,w),task=signTasks(r,e.id).find(t=>t.who===w)
 return '<div><label>'+role+'</label><div class="row"><b>'+names[w]+'</b>'+tag(m?'Đã ký':task?reportStates[taskStatus(task)]:'Chưa gửi ký',m?'ok':'')+'</div>'+(m?ink(m.image,w)+'<small>'+m.time+'</small>':'')+'</div>'
 }).join('')
}
function tdInkAt(r,e,w){
 const a=tdMark(r,e,w)
 return '<div class="center tdInk"><i>Ký và ghi rõ họ tên</i>'+(a?ink(a.image,w)+'<small>Đã ký mô phỏng · '+a.time+'</small>':'<small>Chưa ký</small>')+'<b>'+names[w]+'</b></div>'
}
function tdRespond(id,who){
 const r=S.docs[idx],requests=r.tdPending[id].filter(p=>canRespond(r,id,p)),e=tdModel(r).entries.find(x=>x.id===id)
 if(!requests.length)return
 const p=requests.find(x=>x.who===who)||requests[0]
 if(requests.some(o=>batchHold([idx,1,id,o.who,o.transaction].join('-'))))return tdBox('Đang chờ đối soát','<p>Kiểm tra giao dịch trong báo cáo ký số bệnh án trước khi ký tiếp.</p><footer>'+tdBack()+'</footer>')
 const tabs=requests.map(x=>btn(names[x.who],"this.closest('dialog').close();tdRespond("+id+","+x.who+")",x===p?'btn ghost':'btn')).join('')
 const box=tdBox('Diễn biến '+id+' · '+tdState(r,e),'<div class="notice gap">Mô phỏng xác nhận trên ứng dụng VNPT SmartCA</div>'+(requests.length>1?'<div class="row gap">'+tabs+'</div>':'')+'<p><b>'+names[p.who]+'</b> · '+p.role+' · '+p.transaction+'</p><div class="preview">'+tdSingle(r,e)+'</div><footer>'+tdBack()+btn('Từ chối','','btn danger','','id="tdReject"')+btn('Xác nhận ký','','btn primary','check','id="tdApprove"')+'</footer>')
 function finish(ok){
 if(!r.tdPending[id]?.includes(p))return
 tdResult(r,e,p,ok,now())
 save();box.close();draw();tdRows()
 }
 $('#tdApprove').onclick=()=>finish(true)
 $('#tdReject').onclick=()=>finish(false)
}
function tdSingle(r,e){
 return tdPaper({...r,follow:{...tdModel(r),entries:[{...e,selected:true}]}},S.docs.indexOf(r))
}
function tdArchive(r,e,s){
 const a={...s,row:e.id}
 r.td.push(a)
 a.preview=tdSingle(r,e)
}
function tdFile(id){
 const r=S.docs[idx],a=tdSigned(r,{id}),e=tdModel(r).entries.find(x=>x.id===id)
 if(!a)return
 const box=tdBox('PDF đã ký · Diễn biến '+id,'<div class="row gap">'+tag('Đã ký','ok')+'<b>'+tdDoctors(e).map(w=>names[w]).join(' · ')+'</b> · '+a.time+'</div><div class="preview">'+(a.preview||tdSingle(r,e))+'</div><footer>'+tdBack()+btn('In / Lưu PDF','window.print()','btn primary','printer')+'</footer>',104)
 box.classList.add('tdPrintBox')
}
function tdHistory(id){return versionHistory(id??-1)}
function tdFiles(){
 const r=S.docs[idx]
 tdBox('PDF đã ký · Toàn bộ phiếu TD01','<div class="tdEvents gap">'+tdModel(r).entries.map(e=>{
 const a=tdSigned(r,e)
 return a?'<div class="row rule"><div><b>Diễn biến '+e.id+' · '+tdDoctors(e).map(w=>names[w]).join(' · ')+'</b><small>'+a.time+'</small></div>'+gap+btn('Xem PDF đã ký','tdFile('+e.id+')','link','file-text')+'</div>':''
 }).join('')+'</div><footer>'+tdBack()+btn('In / Lưu tất cả','tdPrintAll()','btn primary','printer')+'</footer>')
}
function tdPrintAll(){
 const r=S.docs[idx]
 tdBox('Bản in tổng hợp · TD01','<div class="preview">'+tdModel(r).entries.map(e=>{const a=tdSigned(r,e);return a?a.preview||tdSingle(r,e):''}).join('')+'</div><footer>'+tdBack()+btn('In / Lưu PDF','window.print()','btn primary','printer')+'</footer>',104).classList.add('tdPrintBox')
}
function tdPaper(r,recordIndex=S.docs.indexOf(r)){
 const f=tdModel(r),selected=f.entries.filter(e=>e.selected)
 return `<div class="paper tdprint"><div class="tdSheetTop"><div><b>${branches[r.branch]}</b><br>Khoa: RĂNG HÀM MẶT</div><div class="center"><h3>PHIẾU THEO DÕI ĐIỀU TRỊ</h3>Tờ số: ${esc(f.number||'1')}</div><div>Mã người bệnh: KH000${[bvSecond,bvThird].includes(recordIndex)?128:128+recordIndex}<br>Số vào viện: ${selected.length===1?esc(selected[0].visit):'2612020002'}</div></div>
 <p>Họ tên: <b>${r.name.toUpperCase()}</b>　 Phòng: ${tdRooms[f.room]}　 Giường: ${esc(f.bed)}</p>
 <p>Chẩn đoán: ${esc(f.dx===4?f.other:f.dx?tdDx[f.dx]:'-/-')}<br>Chẩn đoán phân biệt: ${esc(f.diff?f.detail:'Không')}</p>
 ${!selected.length?'<p>Chưa chọn diễn biến để in.</p>':'<table><thead><tr><th>Thời gian<br>(Ngày, giờ)</th><th>Diễn biến bệnh<br><small>(Viết diễn biến theo cấu trúc như SOAP)</small></th><th>Chỉ định</th></tr></thead><tbody>'+selected.map(e=>{
 let a=tdSigned(r,e)
 return '<tr><td>'+tdDate(e.arrival)+'<br>Đến '+e.arrival.slice(11)+'<br>Về '+(e.exit.slice(0,10)!==e.arrival.slice(0,10)?tdDate(e.exit)+' ':'')+e.exit.slice(11)+'</td><td class="'+(e.orderDoctor!=null?'tdInd':'')+'"><b>Diễn biến '+e.id+'</b><br>'+e.notes.slice(0,4).map((v,i)=>'<b>'+soap[i][0]+': </b>'+esc(v)).join('<br>')+(e.orderDoctor!=null?tdInkAt(r,e,e.doctor):'')+'</td><td class="tdInd"><div>'+esc(e.notes[4])+'</div>'+tdInkAt(r,e,e.orderDoctor??e.doctor)+'</td></tr>'
 }).join('')+'</tbody></table>'}
 <small class="center gap">Bản minh họa · Không có giá trị khám chữa bệnh</small></div>`
}
function tdPanel(r){
 const items=tdModel(r).entries
 return `<div class="card stack"><div class="row"><h4>TD01</h4>${gap}${tdBadge(r)}</div>
 ${items.map(e=>'<div class="sign"><b>Diễn biến '+e.id+' · '+tdDoctors(e).map(w=>names[w]).join(' · ')+'</b><small>'+tdState(r,e)+' · '+(tdSigned(r,e)?.time||tdDate(e.arrival))+'</small></div>').join('')}
 ${btn('Mở phiếu TD01','td01()','btn primary','file-text')}
 ${r.td.length?btn('PDF đã ký ('+r.td.length+')','tdFiles()','btn','files'):''}
 ${btn('Lịch sử ký','tdHistory()','btn','history')}<small>VNPT SmartCA · Mô phỏng</small>${idx?'':btn('Bệnh nhân ký qua QR','openRecord(0,2)','btn','qr-code')}</div>`
}
function seedTD(){
 for(const [k,i] of bvIndices().entries()){
 const r=S.docs[i]
 if(r.follow)continue
 r.follow=tdModel(r);r.follow.number='1';r.follow.dx=1;r.follow.time=(29+k)+'/12/2026 15:00'
 for(const e of r.follow.entries){
 e.doctor=e.id===3?1:0
 for(const key of ['arrival','exit'])e[key]='2026-12-'+(29+k)+'T'+['','08','10','14'][e.id]+e[key].slice(13)
 if(!k&&e.id===3){
 e.orderDoctor=0
 tdRequest(r,e,'29/12/2026 14:56')
 tdResult(r,e,r.tdPending[e.id][0],true,'29/12/2026 14:58')
 }
 if(!k&&e.id===2)tdRequest(r,e,'29/12/2026 10:56')
 if(k===1||(!k&&e.id===1))tdArchive(r,e,{who:e.doctor,time:(29+k)+'/12/2026 '+e.exit.slice(11),image:null})
 }
 }
 const first=S.docs[0]
 if(!first.seededEntry4){
   if(!first.follow.entries.some(e=>e.id===4)&&!first.tdLog?.some(x=>x.row===4)){
     first.follow.entries.unshift({...tdEntry(4),arrival:'2026-12-29T16:00',exit:'2026-12-29T16:25',
       notes:['Tái khám răng 38.','Lợi bớt sưng.','Triệu chứng đã giảm.','Theo dõi và hẹn tái khám.','Hướng dẫn vệ sinh răng miệng.']})
     first.follow.time='29/12/2026 16:25'
   }
   first.seededEntry4=true
 }
 save()
}
// Earlier TD01 drafts kept a single pending request per entry.
for(const r of S.docs)for(const [id,req] of Object.entries(r.tdPending||{})){
 if(!Array.isArray(req))r.tdPending[id]=[{...req,role:'Chỉ định'}]
}
if(demoTD)seedTD()
if(versionDemo&&!S.demoVersions)seedVersions()
if(demoPT&&!S.ptSeeded)ptSeed()
if(demoSafe&&!S.safeSeeded)safeSeed()
if(S.reportSetup)for(const [i,r] of S.docs.entries())for(const task of r.caseTasks||[]){
 if(task.type!==4||task.checks||task.confirmed)continue
 const old=task.who
 Object.assign(task,safeNew(i,0,true))
 task.staff[4]=old
 if(old===1)task.staff[3]=0
 if(r.op?.[4])task.sigs[old]=r.op[4]
 const prev=S.activity?.[[i,4,0,old,task.version].join('-')]
 if(prev)S.activity[safeKey(task,old)]=prev
}
if(versionDemo||demoQueue||['#queue','#report'].includes(location.hash)){seedQueue();seedReport()}
// A version belongs to one visit (BV16) or one stable row id (TD01).
function archives(r,id){return (id?r.tdVersions?.[id]:r.versions)||[]}
function ver(r,id){return archives(r,id).length+1}
function signTasks(r,id){
 const i=S.docs.indexOf(r)
 if(i<0)return []
 return listTasks(i).filter(t=>id?t.type===1&&t.slot===id:t.type===0)
}
function signProblem(r,id){
 const states=signTasks(r,id).map(taskStatus)
 return [7,6,5,4].find(s=>states.includes(s))
}
function canRespond(r,id,p){
 return signTasks(r,id).some(t=>t.who===p.who&&taskStatus(t)===1)
}
function signTag(r,id){
 const issue=signProblem(r,id)
 return issue&&(issue!==6||bvCount(r))?'<span class="vTag v'+issue+'">'+reportStates[issue]+'</span>':''
}
function versionStrip(r,id){
 const issue=signProblem(r,id),v=ver(r,id)
 const complete=id?!!tdSigned(r,{id}):bvComplete(r)
 if(id&&!issue&&!complete)return ''
 if(!id&&v===1&&!bvSent(r))return ''
 if(complete)return '<div class="versionBar signedVersion">'+icon('circle-check-big')+'<div class="grow"><b>Phiên '+v+' · Đã ký đủ</b> · Bản đã ký được giữ trong lịch sử.</div>'+btn('Tạo phiên mới','revisionDialog('+id+')','btn ghost','square-pen')+'</div>'
 const tasks=signTasks(r,id),t=tasks.find(t=>taskStatus(t)===issue)
 const retry=tasks.some(t=>[4,5].includes(taskStatus(t)))
 const why=issue===6?'Cần kiểm tra lại nội dung trước khi ký.':issue===7?'Đang xác minh giao dịch.':issue===4?'Đã quá thời hạn xác nhận.':'Giao dịch ký không thành công.'
 const title=id?reportStates[issue]:'Phiên '+v
 const info=issue?names[t.who]+' · '+why:bvSent(r)?'Nội dung đã khóa':'Bản nháp mới · Cần gửi lại cho tất cả người ký'
 return '<div class="versionBar '+(issue?'alert v'+issue:'')+'">'+icon(issue?'circle-alert':'layers')+'<div class="grow"><b>'+title+'</b> · '+info+'</div>'+
 (!id?btn('Lịch sử ký','versionHistory(0)','link','history'):'')+
 (issue&&issue!==7&&retry&&bvReady(r)?btn('Gửi lại yêu cầu ký','revisionDialog('+id+',true)','link','send'):'')+
 (issue&&issue!==7?btn('Tạo phiên mới','revisionDialog('+id+')','btn primary','square-pen'):'')+'</div>'
}
function versionBox(id,title,html){
 const b=tdBox(title,html,100)
 b.querySelector('small').textContent=S.docs[idx].name+' · '+(id?'TD01':'BV16')+' · '+bvVisit(S.docs[idx])
 return b
}
function snapshotSigning(r,id){
 const e=id&&tdModel(r).entries.find(e=>e.id===id)
 const people=id?tdDoctors(e):bvPeople(r).map(p=>p.who)
 const tasks=signTasks(r,id),n=tasks.filter(t=>t.signed).length
 const events=tasks.flatMap(t=>{
  const log=S.activity?.[t.key]||[],p=t.signed
  const ref=reportId(t),who=names[t.who]+' · '+t.role
  const events=log.map(a=>({who,time:a.time,ref:a.id,status:a.text}))
  if(p)events.unshift({who,time:p.time,status:'Đã ký',ref:log[0]?.id||ref})
  else if(taskStatus(t)===6&&log[0]?.status!==6)events.unshift({who,time:id?r.tdLog.find(x=>x.row===id&&x.who===t.who)?.time:r.request.refusedAt,status:'Từ chối ký',ref})
  else if(!log.length)events.push({who,status:reportStates[taskStatus(t)]||'Tạm dừng',ref,time:t.time})
  if(t.time&&(p||log.length||taskStatus(t)===6))events.push({who,time:t.time,ref,status:'Gửi ký'})
  return events
 })
 const sent=tasks.length>0
 const preview=sent?(id?tdSigned(r,e)?.preview||tdSingle(r,e):bvPaper(r)):''
 return {events,preview,n,total:people.length,version:ver(r,id),time:now(),reason:reportStates[signProblem(r,id)]||(!sent?'Bản nháp':n===people.length?'Đã ký đủ':n?'Ký một phần':'Chờ ký')}
}
function revisionNote(s){
 const edit=s?.revision
 if(!edit)return ''
 return '<div class="revisionNote"><b>Phiên '+edit.from+' → Phiên '+edit.to+'</b> · '+esc(edit.actor)+' · '+esc(edit.time)+
  (edit.reason?'<div><b>Lý do chỉnh sửa</b><p>'+esc(edit.reason)+'</p></div>':'')+'</div>'
}
function archiveSigning(r,id,reason,revision){
 const snap=snapshotSigning(r,id)
 if(reason)snap.reason=reason
 if(revision)snap.revision=revision
 for(const a of snap.events)if(a.status==='Chờ ký')a.status='Đã dừng'
 if(id){
  r.tdVersions??={}
  ;(r.tdVersions[id]??=[]).push(snap)
  r.tdLog=(r.tdLog||[]).filter(x=>x.row!==id)
  r.td=r.td.filter(x=>(x.row??3)!==id)
  if(r.tdPending)delete r.tdPending[id]
 }else{
  ;(r.versions??=[]).push({...snap,form:r.form,request:r.request,sign:r.sign})
  delete r.finalPreview
 }
}
function revisionDialog(id,retry=false){
 const r=S.docs[idx],issue=signProblem(r,id),v=ver(r,id)
 const complete=id?!!tdSigned(r,{id}):bvComplete(r)
 if(issue===7||(!issue&&!complete&&!(id?r.tdPending?.[id]:bvSent(r))))return
 const tasks=signTasks(r,id),targets=tasks.filter(t=>[4,5].includes(taskStatus(t)))
 const info=complete?'Phiên '+v+' đã ký đủ. PDF và chữ ký của phiên này được giữ nguyên trong lịch sử. Phiên '+(v+1)+' bắt đầu từ bản nháp, mọi người cần ký lại. Báo cáo sẽ hiển thị lại hồ sơ khi gửi phiên mới.':retry?'Chỉ gửi cho '+targets.map(t=>names[t.who]).join(', ')+'. Giữ nội dung và chữ ký hiện có.':'Dừng các lượt còn chờ của phiên '+v+'. Giữ PDF và chữ ký cũ trong lịch sử. Phiên '+(v+1)+' là bản nháp. Sau khi sửa, hãy gửi ký cho tất cả người ký.'
 const reasonField=complete?`<div class="revisionField">
  <label for="revisionReason">Lý do chỉnh sửa <span aria-hidden="true">*</span></label>
  <textarea class="input__text-md" id="revisionReason" required aria-describedby="revisionError" placeholder="Nhập nội dung cần điều chỉnh và lý do"></textarea>
  <small id="revisionError" role="alert" hidden>Vui lòng nhập lý do chỉnh sửa để tạo phiên mới.</small>
 </div>`:''
 const b=versionBox(id,retry?'Gửi lại yêu cầu ký?':'Tạo phiên mới để chỉnh sửa?', '<div class="stack gap"><b>'+(id?'Diễn biến '+id:'BV16')+' · Phiên '+v+' · '+(complete?'Đã ký đủ':reportStates[issue]||(tasks.some(t=>t.signed)?'Ký một phần':'Chờ ký'))+' ('+tasks.filter(t=>t.signed).length+'/'+tasks.length+')</b>'+tasks.map(t=>'<div class="row">'+names[t.who]+gap+(reportStates[taskStatus(t)]||'Tạm dừng')+'</div>').join('')+'<div class="notice">'+info+'</div>'+reasonField+'<small>Mô phỏng SmartCA · Không gửi yêu cầu thật</small></div><footer>'+btn('Quay lại',"this.closest('dialog').close()")+btn(retry?'Xác nhận gửi lại':'Tạo phiên mới','','btn primary','','data-revise')+'</footer>')
 const field=b.querySelector('#revisionReason')
 function validateReason(){
  if(!complete)return true
  const valid=!!field.value.trim()
  field.setAttribute('aria-invalid',String(!valid))
  b.querySelector('#revisionError').hidden=valid
  if(!valid)field.focus()
  return valid
 }
 if(field){
  field.focus()
  field.oninput=()=>{if(field.getAttribute('aria-invalid')==='true')validateReason()}
 }
 b.querySelector('[data-revise]').onclick=()=>{
  if(!b.open||r!==S.docs[idx]||complete!==(id?!!tdSigned(r,{id}):bvComplete(r))||storageCA.getItem(keyCA)!==batchVersion||v!==ver(r,id)||issue!==signProblem(r,id))return b.querySelector('.notice').textContent='Trạng thái đã đổi. Vui lòng tải lại hồ sơ.'
  if(!validateReason())return
  const old=structuredClone(S)
  if(retry){
   if(!targets.length||targets.some(t=>t.reason)||!bvReady(r))return b.querySelector('.notice').textContent='Kiểm tra cấu hình chi nhánh và chứng thư người ký.'
   for(const t of targets)S.activity[t.key].unshift({status:1,text:'Đã gửi lại yêu cầu ký',retry:true,id:'WS-R'+Date.now()+'-'+t.key,time:now()})
  }else{
   archiveSigning(r,id,issue||complete?null:'Đã hủy',{
     from:v,to:v+1,actor:'Trần Minh Đức',time:now(),reason:field?.value.trim()||''
   })
   if(!id){r.sign=[];delete r.request}
  }
  try{save()}catch{S=old;b.querySelector('.notice').textContent='Không đủ bộ nhớ để lưu phiên.';return}
  b.close();draw()
  if(id){
   if(!retry){tdExpanded.add(id);tdPick.add(id)}
   tdRows();$('#entry'+id).scrollIntoView({block:'center'})
  }else bv16()
  toast(retry?'Đã gửi lại yêu cầu ký · Phiên '+v:'Đã mở phiên '+(v+1)+' để chỉnh sửa')
 }
}
function versionLabel(s){return !s.n?'PDF đã gửi':s.n===s.total?'PDF đã ký':'PDF ký một phần'}
function versionHistory(id){
 const r=S.docs[idx],rows=id===-1?tdModel(r).entries.map(e=>e.id):[id]
 const html=rows.map(row=>{
  const list=archives(r,row)
  return [snapshotSigning(r,row),...list.slice().reverse()].map((s,j)=>{
   const k=list.length-j,preview=s.preview||s.form
   const label=(row?'Diễn biến '+row:'BV16')+' · Phiên '+(k+1)
   const events=(s.events||[]).map(a=>'<div class="row vLog"><div>'+a.who+'<small>'+esc(a.time)+' · '+esc(a.ref)+'</small></div>'+gap+tag(a.status,a.status==='Đã ký'?'ok':'')+'</div>').join('')
   return '<div class="vHistory"><div class="row"><strong>'+label+'</strong>'+tag(j?'Đã thay thế':'Hiện hành',j?'':'ok')+gap+(preview?btn('Xem '+versionLabel(s),'versionPdf('+row+','+k+')','link','file-text'):'')+'</div><small>'+(s.reason||'Đã hủy')+(s.total?' · '+s.n+'/'+s.total+' chữ ký':'')+(j?' · '+s.time:'')+'</small>'+revisionNote(s)+events+'</div>'
  }).join('')
 }).join('')
 versionBox(id,'Lịch sử ký · '+(id===-1?'Toàn bộ phiếu TD01':id?'Diễn biến '+id:'BV16'),'<div class="tdEvents gap">'+html+'</div><footer>'+tdBack()+'</footer>')
}
function versionPdf(id,k){
 const r=S.docs[idx],s=archives(r,id)[k]||snapshotSigning(r,id)
 const preview=s.preview||bvPaper({...r,...s,archived:true,ref:idx})
 const b=versionBox(id,versionLabel(s)+' · '+(id?'Diễn biến '+id:'BV16')+' · Phiên '+(k+1),'<div class="preview">'+preview+'</div><footer>'+tdBack()+btn('In / Lưu PDF','window.print()','btn primary','printer')+'</footer>')
 b.classList.add('tdPrintBox')
}
function resetVersions(){
 if(!versionDemo||!confirm('Khôi phục các tình huống ban đầu và bỏ thay đổi trong bản mô phỏng phiên ký?'))return
 for(const suffix of ['','-visit','-tdvisit'])sessionStorage.removeItem(keyCA+suffix)
 location.reload()
}
function seedVersions(){
 S.activity??={}
 const first=S.docs[0]
 function issue(r,id,status,time){
  const t=signTasks(r,id).find(x=>!x.signed)
  S.activity[t.key]=[{text:reportStates[status],status,time,id:reportId(t)}]
 }
 for(const [j,i] of bvIndices().entries()){
  const r=S.docs[i],date=(29+j)+'/12/2026 '
  if(!j){
   r.form.reason='Khám lần đầu · Đau răng 38'
   archiveSigning(r,0,'Đã ký đủ · Kết quả đến muộn')
   r.versions[0].time=date+'09:24'
   r.versions[0].events.splice(3,0,{who:names[1],status:'Hết hạn ký',time:date+'09:24',ref:r.versions[0].events[2].ref})
  }
  r.sign=[];delete r.request
  r.form={...r.form,reason:'Tái khám răng 38',exam:0,treat:0,time:date+'10:00'}
  r.request={people:bvPeople(r),time:date+'10:05',version:ver(r,0),episodeId:i}
  if(!j)r.sign=[{who:0,time:date+'10:08'}]
  if(j===2){r.request.refused=0;r.request.refusedAt=date+'10:12'}
  else issue(r,0,4+j,date+'10:15')
 }
 const e=first.follow.entries.find(x=>x.id===3)
 tdResult(first,e,first.tdPending[3][0],true,'29/12/2026 15:02')
 archiveSigning(first,3,'Đã ký đủ · Kết quả đến muộn')
 const past=first.tdVersions[3][0]
 past.time='29/12/2026 15:00'
 past.events.splice(3,0,{who:names[0],status:'Hết hạn ký',time:'29/12/2026 15:00',ref:past.events[2].ref})
 e.notes[0]='Tái khám răng 38.'
 tdRequest(first,e,'29/12/2026 15:10')
 tdResult(first,e,first.tdPending[3][0],true,'29/12/2026 15:12')
 issue(first,3,4,'29/12/2026 15:25')
 issue(first,2,5,'29/12/2026 11:02')
 const fourth=first.follow.entries[0]
 tdRequest(first,fourth,'29/12/2026 16:30')
 tdResult(first,fourth,first.tdPending[4][0],false,'29/12/2026 16:32')
 S.demoVersions=true;save()
}
function route(){
 if(location.hash==='#td01')idx=bvIndices().find(i=>i===Number(sessionStorage.getItem(keyCA+'-tdvisit')))||0
 if(location.hash==='#bv16')idx=bvIndices().find(i=>i===Number(sessionStorage.getItem(keyCA+'-visit')))||0
 if(demoStatus&&location.hash==='#bv16'&&new URLSearchParams(location.search).has('visit'))idx=bvIndices()[Number(new URLSearchParams(location.search).get('visit'))-1]??0
 closePop()
 page=location.hash==='#branch'?3:location.hash==='#staff'?2:['#queue','#report'].includes(location.hash)?1:0
 doc=location.hash==='#td01'?1:0
 draw()
 if(signedExample&&page===1){const i=reportRows.findIndex(g=>g.key==='0-0-0-v2');if(i>=0)reportHistory(i)}
 if(location.hash==='#branch')edit(0)
 if(page===2&&demoCA)showCertificate()
 if(page===2&&new URLSearchParams(location.search).get('demo')==='signature')requestAnimationFrame(()=>$('#signatureCard')?.scrollIntoView({block:'center'}))
 if(location.hash==='#bv16')bv16()
 if(location.hash==='#pt012')ptOpen(idx)
 if(location.hash==='#pt04')safeOpen(idx)
 if(['#hc06','#qr'].includes(location.hash))hcOpen(0)
 if(doc===1){
  td01()
  const focusRow=Number(new URLSearchParams(location.search).get('entry'))
  if(focusRow)$('#entry'+focusRow)?.scrollIntoView({block:'center'})
 }
}
if(demoStatus)for(const r of S.docs)if(bvComplete(r)&&!r.finalPreview)r.finalPreview=bvPaper(r)
if(new URLSearchParams(location.search).get('demo')==='vnpt')providerDemo()
else{window.addEventListener('hashchange',route);route()}



// FS-007 · HC-06. All participant decisions in this demo stay in browser storage.
function hcPeople(h){return h.anes?[h.doctor,h.anesthetist]:[h.doctor]}
function hcRole(n){return n?'Bác sĩ gây mê hồi sức':'Bác sĩ thực hiện'}
function hcKey(h,w){return 'HC06-'+h.ref+'-V'+h.version+'-'+w}
function hcWho(h){return h.rep?h.agent:h.name}
function hcStatus(h,w){return h.sigs[w]?3:!h.sent?9:S.activity?.[hcKey(h,w)]?.[0]?.status||1}
function hcCount(h){return Number(!!h.confirmed)+Object.keys(h.sigs).length}
function hcTotal(h){return hcPeople(h).length+1}
function hcDone(h){return hcCount(h)===hcTotal(h)}
function hcExpired(h){return !h.confirmed&&!h.declined&&h.started&&Date.now()>=h.expires}
function hcState(h){
 if(h.declined)return 'Khách hàng từ chối'
 if(!h.started)return 'Bản nháp'
 if(hcExpired(h))return 'QR hết hạn'
 if(!h.confirmed)return 'Chờ khách hàng ký'
 if(hcDone(h))return 'Đã ký đủ'
 if(!h.sent)return 'Chờ gửi bác sĩ'
 const s=hcPeople(h).map(w=>hcStatus(h,w))
 return reportStates[[6,7,4,5].find(x=>s.includes(x))]||'Ký 1 phần'
}
function hcLog(h,text,who,ref,time=now()){h.events.unshift({text,who,ref,time})}
function hcTasks(r,i,list){
 const h=r.hc
 hcPeople(h).forEach((who,slot)=>list.push({i,r,hc:h,type:2,slot,who,role:hcRole(slot),code:'HC-06',caseTask:h,key:hcKey(h,who),version:h.version,time:h.sent||h.started,detail:'Ca '+h.ref+' · '+h.visit,signed:h.sigs[who],reason:!h.sent?'Chưa gửi bác sĩ':batchProblem(r.branch,who)}))
}
function hcDetails(){
 return {urgency:2,position:'Bác sĩ phẫu thuật',dept:'Răng hàm mặt',anesTitle:'Bác sĩ',anesDept:'Phẫu thuật Gây mê Hồi sức',consult:[0,1,2],expected:'',operation:[2],anesthesia:[7],other:'Tê tại chỗ',alternative:0,alternativeText:'',risks:[0,2,3],riskText:'',birth:'',relativeBirth:'',date:new Date().toLocaleDateString('sv-SE')}
}
function hcPick(key,n,radio){
 const h=S.docs[idx].hc
 if(h.started)return
 const d=h.detail
 const scroll=modal.querySelector('.branchScroll').scrollTop
 if(radio)d[key]=n
 else d[key]=d[key].includes(n)?d[key].filter(v=>v!==n):[...d[key],n]
 hcForm();modal.querySelector('.branchScroll').scrollTop=scroll
}
function hcDocument(h,edit=false){
 const d=h.detail,locked=!!h.started,read=!edit||locked
 const clinic=branches[h.branch]+(h.branch===0?' (VNPT&NVL)':'')
 const input=(label,key,root=false,max=90)=>{
  const value=esc((root?h:d)[key]||'')
  if(!edit)return '<span class="hcValue">'+value+'</span>'
  return '<input class="input__text-md" aria-label="'+label+'" maxlength="'+max+'" value="'+value+'" '+(read?'readonly':'')+' oninput="S.docs[idx].hc.'+(root?'':'detail.')+key+'=this.value">'
 }
 const pick=(key,items)=>read?'<span class="hcValue">'+esc(items[h[key]])+'</span>':select(items,h[key],"hcChange('"+key+"',@)")
 const choices=(key,labels,cls='',radio=false,extras={})=>'<div class="hcOpts '+cls+'">'+labels.map((label,n)=>{
  const yes=radio?d[key]===n:d[key].includes(n)
  const mark=edit?'<input type="'+(radio?'radio':'checkbox')+'" name="hc-'+key+'" '+(yes?'checked ':'')+(locked?'disabled':'')+' onchange="hcPick(\''+key+'\','+n+','+radio+')">':'<span class="hcTick">'+(yes?'X':'')+'</span>'
  return '<div><label>'+mark+label+'</label>'+(extras[n]&&yes?input(label,extras[n],false,60):'')+'</div>'
 }).join('')+'</div>'
 const date=d.date.split('-')
 const year=(l,k)=>input(l,k,false,4)
 const opt=(label,content)=>'<div class="hcInline"><span>'+label+'</span>'+content+'</div>'
 const patient=esc(h.name.toUpperCase())
 return `<section class="hcSheet hcOne">
 <div class="hcMast"><div>ĐVCQ_${branches[h.branch].toUpperCase()}<br>DENTAL WISERE</div><div>CỘNG HÒA XÃ HỘI CHỦ NGHĨA VIỆT NAM<br><span>Độc lập - Tự do - Hạnh phúc</span></div><div>MS: 01/BV2</div></div>
 <div class="hcNationalTitle">GIẤY CAM KẾT CHẤP THUẬN<br>PHẪU THUẬT, THỦ THUẬT VÀ GÂY MÊ HỒI SỨC</div>
 ${choices('urgency',['Cấp cứu','Bán cấp','Chương trình/Phiên'],'hcUrgency',true)}
 <div>Chúng tôi có tên dưới đây cùng làm Bản cam kết như sau:</div>
 <h4>I. BÁC SĨ PHẪU THUẬT/THỦ THUẬT/GÂY MÊ HỒI SỨC:</h4>
 <div class="hcStaff">${opt('Tôi tên là:',pick('doctor',names))}${edit?opt('Bác sĩ gây mê hồi sức:',pick('anes',['Không có','Có bác sĩ gây mê hồi sức'])):''}</div>
 <div class="hcStaff">${opt('Chức danh:',input('Chức danh bác sĩ thực hiện','position'))}${opt('Khoa:',input('Khoa bác sĩ thực hiện','dept'))}</div>
 <div class="hcStaff hcSecond">${opt('và Bác sĩ:',h.anes?pick('anesthetist',names):'—')}${opt('Chức danh:',h.anes?input('Chức danh bác sĩ gây mê','anesTitle'):'—')}${opt('Khoa:',h.anes?input('Khoa gây mê','anesDept'):'—')}</div>
 <div>Được phân công thực hiện phẫu thuật/thủ thuật/gây mê cho người bệnh: &nbsp;<span class="hcPatient">${patient}</span></div>
 ${opt('Chẩn đoán:',input('Chẩn đoán','diagnosis',true,150))}
 <div>Chúng tôi đã tư vấn, giải thích đầy đủ, rõ ràng những thông tin liên quan đến cuộc phẫu thuật/thủ thuật/gây mê hồi sức cho người bệnh/thân nhân người bệnh về các vấn đề sau:</div>
 ${choices('consult',['Chẩn đoán','Lý do phẫu thuật/thủ thuật','Rủi ro, nguy cơ nếu không thực hiện phẫu thuật/thủ thuật','Kết quả sau phẫu thuật/thủ thuật (dự kiến)'],'hcOneCol',false,{3:'expected'})}
 <strong>Phương pháp phẫu thuật/thủ thuật dự kiến:</strong>
 ${choices('operation',['Phẫu thuật mở','Phẫu thuật nội soi','Thủ thuật'])}
 <strong>Phương pháp gây mê hồi sức dự kiến:</strong>
 ${choices('anesthesia',['Mê nội khí quản','Mê mask thanh quản','Mê tĩnh mạch','Tê tủy sống','Tê ngoài màng cứng','Tê đám rối thần kinh','Tiền mê + Tê tại chỗ','Khác:'],'hcAna',false,{7:'other'})}
 <strong>Các phương pháp điều trị khác ngoài phẫu thuật/thủ thuật:</strong>
 ${choices('alternative',['Không','Có, cụ thể:'],'hcOther',true,{1:'alternativeText'})}
 <strong>Nguy cơ, tai biến trong và sau phẫu thuật/thủ thuật có thể xảy ra:</strong>
 ${choices('risks',['Phản ứng thuốc','Suy hô hấp - tuần hoàn','Chảy máu','Nhiễm trùng','Tử vong','Nguy cơ/rủi ro khác:'],'',false,{5:'riskText'})}
 <p>Chúng tôi đã dành đủ thời gian để người bệnh/thân nhân đặt các câu hỏi liên quan đến phẫu thuật/thủ thuật/gây mê sẽ được thực hiện hoặc các mối quan tâm khác và chúng tôi đã trả lời tất cả các câu hỏi đó.</p>
 <p>Chúng tôi cam kết phục vụ người bệnh bằng lương tâm và trách nhiệm của người thầy thuốc cùng với tất cả kiến thức, sự hiểu biết về chuyên môn và phương tiện hiện có của ${clinic} để nỗ lực đem lại kết quả tốt nhất cho người bệnh.</p>
 </section>
 <section class="hcSheet hcTwo">
 <h4>II. NGƯỜI BỆNH/THÂN NHÂN:</h4>
 ${edit?opt('Người ký cam kết:',pick('rep',['Người bệnh','Thân nhân / Người đại diện'])):''}
 <div class="hcIdentity">${opt('Họ và tên người bệnh:', '<span class="hcValue">'+patient+'</span>')}${opt('Năm sinh:',year('Năm sinh người bệnh','birth'))}</div>
 <div class="hcIdentity">${opt('Họ và tên thân nhân:',h.rep?input('Họ và tên thân nhân','agent',true):'<span class="hcValue"></span>')}${opt('Năm sinh:',h.rep?year('Năm sinh thân nhân','relativeBirth'):'<span class="hcValue"></span>')}</div>
 ${opt('Quan hệ với người bệnh:',h.rep?input('Quan hệ với người bệnh','relation',true):'<span class="hcValue"></span>')}
 <p>Tôi đã được nghe các Bác sĩ giải thích và đã trao đổi với các Bác sĩ về tất cả các thông tin của cuộc phẫu thuật/thủ thuật/gây mê, những nguy cơ thường gặp có thể xảy ra trong phẫu thuật/thủ thuật/gây mê như: phản ứng thuốc tê, chảy máu, nhiễm trùng, sưng/bầm/đau, một số rủi ro chuyên môn và mức độ thành công. Tôi đã hiểu lý do phải thực hiện phẫu thuật/thủ thuật/gây mê và đồng ý để Bác sĩ phẫu thuật/thủ thuật/gây mê cho tôi/thân nhân của tôi.</p>
 <p>Tôi đã được tư vấn những thông tin về chi phí phẫu thuật/thủ thuật/gây mê, vật tư y tế tiêu hao dự kiến sử dụng trong cuộc phẫu thuật/thủ thuật/gây mê, tôi cam kết chi trả chi phí khám bệnh, chữa bệnh ngoài phạm vi được hưởng và mức hưởng theo quy định của pháp luật về bảo hiểm y tế và các quy định khác.</p>
 <p>Tôi đồng ý để các Bác sỹ thực hiện các phẫu thuật/thủ thuật/gây mê/kiểm tra/điều trị nếu việc đó là cần thiết để cứu tính mạng hoặc ngăn ngừa tác hại nghiêm trọng cho sức khỏe của tôi/thân nhân của tôi.</p>
 <p>Tôi hiểu rằng các Bác sỹ của ${clinic} sẽ làm hết lương tâm, trách nhiệm cùng với tất cả kiến thức, sự hiểu biết và phương tiện hiện có để nỗ lực đem lại kết quả tốt nhất cho tôi/thân nhân của tôi. Tuy nhiên, cũng không thể đảm bảo hoàn toàn với tôi rằng phẫu thuật/thủ thuật sẽ cải thiện tình trạng hoặc không làm cho tình trạng của tôi/thân nhân của tôi trở nên xấu đi.</p>
 <p>Tôi đã đọc bản cam kết với tinh thần hoàn toàn minh mẫn và hiểu biết. Tôi đã hiểu các vấn đề mà Bác sỹ đã giải thích về tiến trình phẫu thuật/thủ thuật/gây mê cho tôi/thân nhân của tôi. Tôi xin hoàn toàn chịu trách nhiệm với quyết định đồng ý cho Bác sỹ phẫu thuật/thủ thuật cho tôi/thân nhân của tôi.</p>
 <p>Sau khi nghe các Bác sỹ cho biết tình trạng bệnh của tôi/thân nhân của tôi, những nguy hiểm của bệnh nếu không thực hiện phẫu thuật/thủ thuật/gây mê hồi sức và những rủi ro có thể xảy ra do bệnh tật, do khi tiến hành phẫu thuật/thủ thuật/gây mê hồi sức; tôi tự nguyện viết giấy cam đoan này:</p>
 <div class="hcStatements">1. Đồng ý xin phẫu thuật, thủ thuật, gây mê hồi sức và để giấy này làm bằng chứng.<br>2. Không đồng ý phẫu thuật, thủ thuật, gây mê hồi sức và để giấy này làm bằng chứng.<br>(Câu 1 và câu 2 do người bệnh, thân nhân của người bệnh tự viết dưới đây.)</div>
 <div class="hcWritten">${h.writing?'<img alt="Quyết định tự viết" src="'+h.writing+'">':h.decision?esc(h.decision):edit?'<small>Người ký tự viết quyết định khi mở phiếu qua QR hoặc ký tại quầy.</small>':''}</div>
 <div class="hcDate">Ngày ${date[2]} tháng ${date[1]} năm ${date[0]}</div>
 <div class="hcSign">${hcSigns(h,edit)}</div>
 </section>`
}
function hcSigns(h,edit=false){
 if(!h.detail)return hcOldSigns(h)
 function slot(label,name,sig,state){
  const image=sig?.image
  return `<div><strong>${label}</strong><em>(Ký, ghi rõ họ tên)</em><div>${image&&/^data:image\/png;base64,[a-z0-9+/=]+$/i.test(image)?'<img class="ink" alt="Chữ ký mẫu" src="'+image+'">':''}${sig?'<small class="rs3">'+(sig.qr?'Đã xác nhận':'Đã ký số')+' · '+sig.time+'</small>':edit?'<small>'+state+'</small>':''}</div><b>${esc(name)}</b></div>`
 }
 return slot('Phẫu thuật viên/Bác sĩ<br>thực hiện thủ thuật',names[h.doctor],h.sigs[h.doctor],reportStates[hcStatus(h,h.doctor)]||'Chưa gửi ký')+
 slot('Bác sĩ gây mê',h.anes?names[h.anesthetist]:'',h.anes&&h.sigs[h.anesthetist],h.anes?reportStates[hcStatus(h,h.anesthetist)]||'Chưa gửi ký':'Không phân công')+
 slot('Người bệnh/Thân nhân',hcWho(h).toUpperCase(),h.confirmed?{qr:true,image:h.ink,time:h.confirmed}:null,hcState(h))
}
function hcPaper(h){
 if(!h.detail)return hcOldPaper(h)
 return '<article class="paper hcPaper hcOfficial"><small class="hcStamp">HC-06 · '+h.ref+' · Phiên '+h.version+' · '+hcState(h)+' ('+hcCount(h)+'/'+hcTotal(h)+') · Mô phỏng</small>'+hcDocument(h)+'</article>'
}


function hcNew(i){
 const r=S.docs[i]
 return {ref:'HC-'+(1024+i),version:1,name:r.name,code:batchPatient(i),branch:r.branch,visit:bvVisit(r),detail:hcDetails(),doctor:0,anesthetist:1,anes:1,rep:0,agent:'',relation:'',diagnosis:'Răng 38 mọc lệch',procedure:'Nhổ răng 38',method:'Gây tê tại chỗ',info:'Đã trao đổi về mục đích, phương pháp, lựa chọn thay thế, rủi ro và chi phí dự kiến.',first:{},sigs:{},events:[],history:[]}
}
function hcOpen(i,history=false,pdf=false){
 idx=i
 const r=S.docs[i]
 S.activity??={}
 if(!r.hc)r.hc=hcNew(i)
 if(!r.hc.detail&&!r.hc.started)r.hc.detail=hcDetails()
 const h=r.hc
 hcForm()
 if(history)hcHistory()
 if(pdf)hcPdf()
}
function hcClose(){
 clearInterval(window.hcTimer)
 closePop()
 if(page===1)rows();else draw()
}
function hcForm(){
 clearInterval(window.hcTimer)
 const h=S.docs[idx].hc,lock=!!h.started,people=hcPeople(h),done=hcDone(h)
 const pending=people.some(w=>[1,7].includes(hcStatus(h,w)))
 const retry=people.some(w=>[4,5].includes(hcStatus(h,w)))
 const canRevise=lock&&!people.some(w=>hcStatus(h,w)===7)
 const primary=(label,act,ico)=>btn(label,act,'btn primary',ico)
 const control=!lock?btn('Lưu','hcSave()','btn outline')+primary('Tạo mã QR','hcCreate()','qr-code'):
 h.declined?'':!h.confirmed?primary(hcExpired(h)?'Tạo lại mã QR':'Xem mã QR',hcExpired(h)?'hcCreate()':'hcQR()','qr-code'):
 !h.sent?primary('Gửi ký số','hcSend(false)','send'):
 done?primary('Xem PDF đã ký','hcPdf()','file-text'):
 (retry?primary('Gửi lại yêu cầu ký','hcSend(true)','send'):'')+(pending?primary('Mô phỏng SmartCA','hcSmart()','smartphone'):'')
 modal.innerHTML=`<div class="branchTitle"><div class="bvVisit">${h.visit}</div><div class="bvHeading">HC-06. GIẤY CAM KẾT CHẤP THUẬN</div>${btn('','hcClose()','','x','aria-label="Đóng"')}</div>
 <div class="branchScroll"><div class="tdform hcForm">
 <div class="hcStrip row">${icon('file-text')}<b>Phiên ${h.version}</b>${tag(hcState(h)+' ('+hcCount(h)+'/'+hcTotal(h)+')',done?'ok':'')}${gap}${btn('Lịch sử ký','hcHistory()','link','history')}</div>
 <div class="hcContext row"><span>${h.name} · ${h.code}</span>${gap}<span>Ca ${h.ref} · ${branches[h.branch]}</span>${h.detail?btn('Đến phần ký','hcJump()','link','arrow-down'):''}</div>
 ${h.detail?hcDocument(h,true):hcOldPaper(h)}
 </div></div>
 <footer class="hcFoot">${btn('Đóng','hcClose()')}${canRevise?btn('Tạo phiên mới','hcRevise()','link','square-pen'):''}${gap}${!done?btn(h.confirmed?'Xem PDF ký một phần':'Xem trước PDF','hcPdf()','btn','file-text'):''}${control}</footer>`
 if(!modal.open)modal.showModal()
 modal.scrollTop=0;icons()
 if(lock&&!h.confirmed&&!h.declined&&!hcExpired(h))window.hcTimer=setInterval(()=>{if(hcExpired(h))hcForm()},1000)
}
function hcJump(){modal.querySelector('.hcSign').scrollIntoView({block:'end'})}
function hcChange(key,n){
 const h=S.docs[idx].hc,scroll=modal.querySelector('.branchScroll').scrollTop
 if(h.started)return
 h[key]=n
 if(key==='anes')h.method=n?'Gây mê theo kế hoạch đã tư vấn':'Gây tê tại chỗ'
 if(h.anesthetist===h.doctor&&key!=='anesthetist')h.anesthetist=(h.doctor+1)%names.length
 hcForm();modal.querySelector('.branchScroll').scrollTop=scroll
}
function hcOldSigns(h){
 const slot=(title,name,a,state)=>`<div><strong>${title}</strong><div>${a?ink(a.image,0)+'<small class="rs3">✓ '+(a.qr?'Đã xác nhận':'Đã ký số')+' · '+a.time+'</small>':'<small>'+state+'</small>'}</div><b>${esc(name)}</b></div>`
 return hcPeople(h).map((w,n)=>slot(hcRole(n),names[w],h.sigs[w],reportStates[hcStatus(h,w)]||'Chưa gửi ký')).join('')+slot(h.rep?'Người đại diện':'Khách hàng',hcWho(h),h.confirmed?{qr:true,time:h.confirmed,image:h.ink}:null,hcState(h))
}
function hcSave(){save();toast('Đã lưu bản nháp HC-06')}
function hcIssue(h){
 const d=h.detail
 if(d){
  if(!d.operation.length||!d.anesthesia.length)return 'Chọn phương pháp phẫu thuật/thủ thuật và gây mê hồi sức dự kiến.'
  if((d.alternative&&!d.alternativeText.trim())||(d.anesthesia.includes(7)&&!d.other.trim())||(d.risks.includes(5)&&!d.riskText.trim()))return 'Vui lòng ghi rõ phương pháp hoặc nguy cơ khác đã chọn.'
  if([d.birth,h.rep?d.relativeBirth:''].some(y=>y&&(!/^\d{4}$/.test(y)||+y>new Date().getFullYear()||+y<1900)))return 'Kiểm tra lại năm sinh.'
 }
 if(![h.diagnosis,h.procedure,h.method,h.info,...(h.rep?[h.agent,h.relation]:[])].every(v=>v.trim()))return 'Vui lòng điền đủ thông tin trước khi gửi ký.'
 if(h.anes&&h.doctor===h.anesthetist)return 'Vui lòng chọn hai bác sĩ khác nhau cho tình huống 3/3.'
 for(const w of hcPeople(h)){const error=batchProblem(h.branch,w);if(error)return names[w]+' · '+error}
}
function hcBox(title,body,foot,width=84,back='hcForm()'){
 clearInterval(window.hcTimer)
 pop(title,body+'<footer>'+foot+'</footer>',width)
 modal.querySelector('button').setAttribute('onclick',back)
 modal.scrollTop=0
}
function hcCreate(){
 const h=S.docs[idx].hc,err=hcIssue(h)
 if(err)return toast(err)
 if(h.declined||h.confirmed)return
 if(h.started)hcLog(h,hcExpired(h)?'QR đã hết hạn':'Thu hồi QR trước','Wisere',h.token)
 h.started=now();h.expires=Date.now()+600000;h.token='QR-'+crypto.randomUUID().slice(0,8).toUpperCase()
 hcLog(h,'Phát hành mã QR',hcWho(h),h.token)
 save();hcQR()
}
function hcQR(){
 const h=S.docs[idx].hc
 if(h.confirmed||h.declined)return hcForm()
 hcBox('Khách hàng ký qua QR',`<div class="hcQR"><div class="preview">${hcPaper(h)}</div><div class="center stack"><h4>${esc(hcWho(h))}</h4><small>HC-06 · ${h.ref} · Phiên ${h.version}</small>
 <img alt="QR minh họa" src="${hcDemoQR()}" width="180"><strong id="hcClock"></strong><small>${h.token} · Mã dùng một lần</small>
 <div class="notice">Mô phỏng trên máy này. Chọn “Mô phỏng quét QR” để mở màn hình điện thoại.</div>
 ${btn('Mô phỏng quét QR','hcPhone(false)','btn primary','scan-line','data-scan')}${btn('Ký tại quầy','hcPhone(true)','btn','pen-line','data-scan')}
 ${btn('Tạo lại mã QR','hcCreate()','link','refresh-cw')}</div></div>`,btn('Quay lại','hcForm()'),113)
 const tick=()=>{
  const n=Math.max(0,Math.ceil((h.expires-Date.now())/1000))
  $('#hcClock').textContent=n?'Còn '+Math.floor(n/60)+':'+String(n%60).padStart(2,'0'):'QR đã hết hạn'
  if(!n){clearInterval(window.hcTimer);modal.querySelectorAll('[data-scan]').forEach(b=>b.disabled=true)}
 }
 tick();if(!hcExpired(h))window.hcTimer=setInterval(tick,1000)
}
function hcPhone(counter){
 const h=S.docs[idx].hc,token=h.token
 if(hcExpired(h)||h.confirmed||h.declined)return hcForm()
 const channel=counter?'Tại quầy':'Quét QR'
 hcLog(h,'Đã mở phiếu · '+channel,hcWho(h),token);save()
 hcBox('Xác nhận HC-06',`<div class="hcPhone"><div class="notice">Mô phỏng · ${channel} · Chỉ dùng chữ ký mẫu</div>
 <p><b>${esc(hcWho(h))}</b> · ${h.rep?'Người đại diện':'Khách hàng'}</p>
 <div class="preview">${hcPaper(h)}</div>
 <label class="hcOtp">Mã xác thực mẫu <b>246810</b><input id="hcCode" class="input__text-md" maxlength="6" inputmode="numeric" autocomplete="off" placeholder="Nhập 6 số"></label>
 <div class="row"><b>Quyết định của người ký</b>${gap}<button class="link" id="hcErase">Viết lại</button></div>
 <small>Tự viết câu 1 hoặc câu 2 ở trang 2, hoặc nhập quyết định bên dưới.</small>
 <canvas id="hcWrite" width="1120" height="132" aria-label="Tự viết quyết định"></canvas>
 <input id="hcStatement" class="input__text-md" placeholder="Đồng ý… hoặc Không đồng ý…" maxlength="150">
 <label class="row"><input type="checkbox" id="hcYes">Tôi đã đọc, hiểu và tự nguyện đồng ý với nội dung trên.</label>
 <div class="row"><b>Chữ ký mẫu</b>${gap}<button class="link" id="hcClear">Vẽ lại</button></div>
 <canvas id="hcCanvas" width="840" height="216" aria-label="Vẽ chữ ký mẫu"></canvas><small role="alert" id="hcError"></small></div>`,
 btn('Trở về','hcQR()','link')+btn('Từ chối','','btn danger','','id="hcReject"')+btn('Xác nhận ký','','btn primary','','id="hcApprove"'),60,'hcQR()')
 function bindPad(selector,clear){
  const pad=$(selector),ctx=pad.getContext('2d')
  let pen=false,drawn=false
  const point=e=>{const r=pad.getBoundingClientRect();return [(e.clientX-r.left)*pad.width/r.width,(e.clientY-r.top)*pad.height/r.height]}
  ctx.lineWidth=4;ctx.lineCap='round';ctx.strokeStyle='#164796'
  pad.onpointerdown=e=>{pen=true;pad.setPointerCapture(e.pointerId);ctx.beginPath();ctx.moveTo(...point(e))}
  pad.onpointermove=e=>{if(pen){ctx.lineTo(...point(e));ctx.stroke();drawn=true}}
  pad.onpointerup=pad.onpointercancel=()=>pen=false
  $(clear).onclick=()=>{ctx.clearRect(0,0,pad.width,pad.height);drawn=false;if(selector==='#hcWrite')$('#hcStatement').value=''}
  return ()=>drawn?pad.toDataURL():''
 }
 const signature=bindPad('#hcCanvas','#hcClear'),written=bindPad('#hcWrite','#hcErase')
 function finish(yes){
  if(h.token!==token||hcExpired(h)||h.confirmed||h.declined)return hcForm()
  if($('#hcCode').value!=='246810')return $('#hcError').textContent='Nhập mã xác thực mẫu 246810.'
  const statement=$('#hcStatement').value.trim(),writing=written(),sig=signature()
  if(h.detail&&statement&&writing)return $('#hcError').textContent='Chỉ dùng một cách viết. Xóa nội dung nhập hoặc viết lại.'
  if(h.detail&&yes&&!statement&&!writing)return $('#hcError').textContent='Vui lòng tự viết hoặc nhập quyết định của bạn.'
  if(statement&&!((yes?/^(tôi )?đồng ý/i:/^(tôi )?không đồng ý/i).test(statement)))return $('#hcError').textContent='Kiểm tra quyết định và nút đã chọn.'
  if(yes&&(!sig||!$('#hcYes').checked))return $('#hcError').textContent='Hãy đánh dấu đồng ý và vẽ chữ ký mẫu.'
  if(!yes&&!confirm('Xác nhận từ chối cam kết này?'))return
  h.decision=statement||(!yes&&!writing?'Không đồng ý':'');h.writing=writing
  if(yes){h.ink=sig;h.confirmed=now()}else h.declined=now()
  hcLog(h,(yes?'Đã ký xác nhận':'Từ chối cam kết')+' · '+channel,hcWho(h),token)
  save();hcForm()
 }
 $('#hcReject').onclick=()=>finish(false);$('#hcApprove').onclick=()=>finish(true)
}
function hcSend(retry){
 const h=S.docs[idx].hc,err=hcIssue(h)
 if(err)return toast(err)
 if(!h.confirmed||!!h.sent!==retry)return
 const targets=hcPeople(h).filter(w=>!retry||[4,5].includes(hcStatus(h,w)))
 if(!targets.length)return
 hcBox(retry?'Gửi lại yêu cầu ký':'Gửi ký số VNPT SmartCA',`<div class="stack gap"><b>HC-06 · ${h.name} · Phiên ${h.version}</b>
 <div class="notice">Đã nhận xác nhận của ${esc(hcWho(h))}. Giữ nguyên nội dung và chữ ký đã có.</div>
 ${targets.map(w=>'<div class="row">'+av(names[w])+'<div><b>'+names[w]+'</b><small>'+hcRole(hcPeople(h).indexOf(w))+'</small></div></div>').join('')}
 <small>Mô phỏng gửi yêu cầu. ${targets.length===2?'Hai bác sĩ có thể xác nhận theo thứ tự bất kỳ.':''}</small></div>`,btn('Hủy','hcForm()')+btn('Xác nhận gửi','','btn primary','send','id="hcDispatch"'))
 $('#hcDispatch').onclick=()=>{
  const time=now()
  h.sent??=time
  for(const w of targets){
   const id='CA-'+crypto.randomUUID().slice(0,8).toUpperCase()
   const text=retry?'Đã gửi lại yêu cầu ký':'Gửi yêu cầu ký'
   if(retry)(S.activity[hcKey(h,w)]??=[]).unshift({time,status:1,id,retry,text})
   else h.first[w]=id
   hcLog(h,text,names[w],id,time)
  }
  save();hcForm()
 }
}
function hcSmart(){
 const h=S.docs[idx].hc
 if(!h.confirmed||!h.sent)return hcForm()
 hcBox('Mô phỏng VNPT SmartCA',`<div class="notice">HC-06 · ${h.name} · Phiên ${h.version} · ${hcCount(h)}/${hcTotal(h)} đã ký<br>Chọn kết quả trên ứng dụng của từng bác sĩ. Không gửi giao dịch thật.</div>
 ${hcPeople(h).map((w,n)=>{
 const s=hcStatus(h,w)
 return `<div class="repLog"><div class="row">${av(names[w])}<div><b>${names[w]}</b><small>${hcRole(n)} · ${S.activity[hcKey(h,w)]?.[0]?.id||h.first[w]}</small></div>${gap}<b class="rs${s}">${reportStates[s]}</b></div>
 ${[1,7].includes(s)?'<div class="repChoices">'+(s===7?[3,1,4,5,6]:[3,4,5,6,7]).map(code=>btn(code===3?'Ký thành công':reportStates[code],'hcResult('+w+','+code+')',code===3?'btn primary':'btn','','data-sign="'+w+'-'+code+'"')).join('')+'</div>':''}</div>`
 }).join('')}`,btn('Quay lại','hcForm()'),97)
}
function hcResult(w,status){
 const h=S.docs[idx].hc,k=hcKey(h,w)
 if(!h.confirmed||!h.sent||![1,7].includes(hcStatus(h,w)))return
 const id=S.activity[k]?.[0]?.id||h.first[w],time=now(),text=reportStates[status]
 if(status===3)h.sigs[w]={who:w,time,image:S.images[w]||null}
 else (S.activity[k]??=[]).unshift({id,text,status,time})
 hcLog(h,text,names[w],id,time)
 save();hcForm()
}
function hcHistory(v=-1){
 const live=S.docs[idx].hc,h=v===-1?live:live.history[v]
 const tabs=[btn('Phiên '+live.version+' · Hiện hành','hcHistory()',v===-1?'selected':''),...live.history.map((a,n)=>btn('Phiên '+a.version,'hcHistory('+n+')',v===n?'selected':'')).reverse()]
 hcBox('Lịch sử ký',`<b>HC-06 · ${h.name} · ${h.ref}</b><small>${h.visit} · ${branches[h.branch]}</small><div class="repVersions">${tabs.join('')}</div>
 <div class="row">${tag(hcState(h)+' ('+hcCount(h)+'/'+hcTotal(h)+')',hcDone(h)?'ok':'')}${v!==-1?'<small>Đã thay thế · '+esc(h.reason||'Không ghi lý do')+'</small>':''}</div>
 <div class="repScroll">${h.events.map(e=>`<div class="row repLog">${tile(e.ref.startsWith('QR')?'qr-code':'file-signature')}<div><b>${esc(e.text)}</b><small>${esc(e.who)} · ${esc(e.ref)}</small></div>${gap}<small>${e.time}</small></div>`).join('')||'<p>Chưa phát hành yêu cầu ký.</p>'}</div>`,
 btn('Đóng',page===1?'hcClose()':'hcForm()')+(page===1&&v===-1?btn('Mở HC-06','hcForm()','btn ghost'):'')+(h.started?btn(hcDone(h)?'Xem PDF đã ký':h.confirmed?'Xem PDF ký một phần':'Xem PDF đã gửi','hcPdf('+v+',true)','btn primary','file-text'):''),90,page===1?'hcClose()':'hcForm()')
}
function hcOldPaper(h){
 return `<article class="paper hcPaper"><div class="row"><b>${branches[h.branch]}</b>${gap}HC-06 · ${h.ref} · Phiên ${h.version}</div>
 <small>${h.visit} · Bản mô phỏng · ${hcState(h)} (${hcCount(h)}/${hcTotal(h)})</small>
 <h3>GIẤY CAM KẾT CHẤP THUẬN<br>PHẪU THUẬT, THỦ THUẬT VÀ GÂY MÊ HỒI SỨC</h3>
 <p>Khách hàng: <b>${h.name}</b> · ${h.code}</p><b>I. THÔNG TIN TƯ VẤN</b>
 <p>${hcPeople(h).map((w,n)=>hcRole(n)+': '+names[w]).join('<br>')}</p>
 <p>Chẩn đoán: ${esc(h.diagnosis)}<br>Phương án: ${esc(h.procedure)}<br>Phương pháp vô cảm: ${esc(h.method)}</p>
 <p>${esc(h.info)}</p>
 <b>II. QUYẾT ĐỊNH CỦA KHÁCH HÀNG HOẶC NGƯỜI ĐẠI DIỆN</b>
 <p>Người xác nhận: ${esc(hcWho(h))}${h.rep?' · '+esc(h.relation):''}</p>
 <p>Tôi đã đọc nội dung cam kết, được giải thích và có cơ hội đặt câu hỏi. Tôi tự nguyện quyết định về phương án nêu trên.</p>
 <p><b>${h.confirmed?'Đồng ý thực hiện':h.declined?'Từ chối thực hiện':'Chưa xác nhận'}</b></p>
 <div class="hcSign">${hcSigns(h)}</div><small>Dữ liệu minh họa · Không dùng trong điều trị.</small></article>`
}
function hcPdf(v=-1,back=false){
 const h=v===-1?S.docs[idx].hc:S.docs[idx].hc.history[v]
 const ret=back?'hcHistory('+v+')':page===1?'hcClose()':'hcForm()'
 hcBox((hcDone(h)?'PDF đã ký':'Xem trước PDF')+' · HC-06 · Phiên '+h.version,'<div class="preview">'+hcPaper(h)+'</div>',btn('Quay lại',ret)+(h.detail?btn('Đến phần ký','hcJump()','link','arrow-down'):'')+btn('In / Lưu PDF','window.print()','btn primary','printer'),106,ret)
}
function hcRevise(){
 const h=S.docs[idx].hc
 hcBox('Tạo phiên mới',`<p>Phiên ${h.version} được lưu vào lịch sử. Khách hàng và bác sĩ cần ký lại trên phiên mới.</p><label>Lý do chỉnh sửa ${hcDone(h)?'*':''}<input class="input__text-md" style="width:100%" id="hcReason" maxlength="200"></label><small id="hcError"></small>`,btn('Hủy','hcForm()')+btn('Tạo phiên mới','','btn primary','','id="hcNewVersion"'))
 $('#hcNewVersion').onclick=()=>{
  const reason=$('#hcReason').value.trim()
  if(hcDone(h)&&!reason)return $('#hcError').textContent='Vui lòng nhập lý do chỉnh sửa.'
  const {history,...old}=h
  old.reason=reason
  hcLog(old,'Thay thế bằng phiên '+(h.version+1),'Wisere',h.ref)
  const next=hcNew(idx)
  for(const k of ['ref','doctor','anesthetist','anes','rep','agent','relation','diagnosis','procedure','method','info'])next[k]=h[k]
  if(h.detail)next.detail=structuredClone(h.detail)
  next.detail.date=new Date().toLocaleDateString('sv-SE')
  next.version=h.version+1;next.history=[...history,old]
  S.docs[idx].hc=next;save();hcForm()
 }
}

function hcDemoQR(){return "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAASwAAAEsCAYAAAB5fY51AAAAAklEQVR4AewaftIAAAaxSURBVO3BgW0cSQADQZLY/FPmOwEZA3j0K566yv1DADAgAoAREQCMiABgRAQAIyIAGBEBwIgIAEZEADAiAoAREQCMiABgRAQAIyIAGBEBwIgIAEZEADAiAoAREQCMiABgRAQAIx59A9vC37XVTbZ1qq1usq3b2uqEbZ1qq5tsC3/XVjdFADAiAoAREQCMiABgRAQAIyIAGBEBwIgIAEZEADAiAoARj17WVp/CthbY1om2OtFWp2zrhG19krb6FLb1lggARkQAMCICgBERAIyIAGBEBAAjIgAYEQHAiAgARjwaYVtvaau32NaJtrrNtk601W1tdcK2PoltvaWtfroIAEZEADAiAoAREQCMiABgRAQAIyIAGBEBwIgIAEY8wq9jWyfa6oRtnWqrE7Z1oq1O2daJtsLPFAHAiAgARkQAMCICgBERAIyIAGBEBAAjIgAYEQHAiAgARjwCvmBbb2mrE7Z1qq2wLQKAEREAjIgAYEQEACMiABgRAcCICABGRAAwIgKAEY9GtBW+Zlun2upTtNUnaSt8LQKAEREAjIgAYEQEACMiABgRAcCICABGRAAwIgKAEY9eZlv4d211yrZOtNUJ2zrVVids60RbnbKtE211m23h30UAMCICgBERAIyIAGBEBAAjIgAYEQHAiAgARkQAMCICgBGPvkFb4f9lW6faCv+urfD/igBgRAQAIyIAGBEBwIgIAEZEADAiAoAREQCMiABgxKNvYFun2uqEbX2StjrRVids65O01U9nW5+krX66CABGRAAwIgKAEREAjIgAYEQEACMiABgRAcCICABGuH/oRbb1lrY6YVsn2uqUbZ1oq7fYFr7WVqds66a2us22TrTVWyIAGBEBwIgIAEZEADAiAoAREQCMiABgRAQAIyIAGBEBwIhH38C23tJWb7Gt22zrRFudsq0TbXWbbd3UVqds6ybbuq2t8LUIAEZEADAiAoAREQCMiABgRAQAIyIAGBEBwIgIAEY8ellb/XRt9RbbOmFbn6StbmurE7Z1oq1us63b2uom2zrVVjdFADAiAoAREQCMiABgRAQAIyIAGBEBwIgIAEZEADDi0YexrVNtdcK2bmurm9rqNtu6ra1O2NZb2uqEbd3WVrfZ1om2+ukiABgRAcCICABGRAAwIgKAEREAjIgAYEQEACMiABgRAcAI9w9dZlufpK3eYltvaaufzrZOtdUJ2zrRVqds6y1t9SkiABgRAcCICABGRAAwIgKAEREAjIgAYEQEACMiABjx6GVt9RbbOmFbv5Ft3dZWb7GtE211wrZOtdVbbOtEW52wrVNtdVMEACMiABgRAcCICABGRAAwIgKAEREAjIgAYEQEACMejbCt29oKX7OtE211m23d1la/UVudsK0TbfWWCABGRAAwIgKAEREAjIgAYEQEACMiABgRAcCICABGRAAw4tEvZltvaasTtnWirT5JW91mW2+xrZva6pRtnWirny4CgBERAIyIAGBEBAAjIgAYEQHAiAgARkQAMCICgBGPvkFb3dZWuMO2TrTVCdt6S1vd1lZvsa0TtnWqrU7Y1m1tdVMEACMiABgRAcCICABGRAAwIgKAEREAjIgAYEQEACMefQPbwt+11Ym2OmFbp9rqprY6ZVufwrZOtdVNbXXKtj5FBAAjIgAYEQHAiAgARkQAMCICgBERAIyIAGBEBAAjIgAY8ehlbfUpbOs227rNtk601Qnbuq2tTtjWW9rqLbZ1qq1usq23RAAwIgKAEREAjIgAYEQEACMiABgRAcCICABGRAAw4tEI23pLW/10bbWgrU7Y1om2OmVbJ2zrk9jWTW31lggARkQAMCICgBERAIyIAGBEBAAjIgAYEQHAiAgARjzCR7Ct29rqRFvd1lYnbOtUW30K27qtrU7Y1qm2uikCgBERAIyIAGBEBAAjIgAYEQHAiAgARkQAMCICgBERAIx4hI/QVrfZ1m1t9RbbOtFW+JkiABgRAcCICABGRAAwIgKAEREAjIgAYEQEACMiABjxaERb/UZtdcK23tJWt9nWbW31Fts60VYn2uotbfWWCABGRAAwIgKAEREAjIgAYEQEACMiABgRAcCICABGPHqZbeFrtnWirU7Z1k/XVrfZ1om2OmFbb7GtU211k22daqubIgAYEQHAiAgARkQAMCICgBERAIyIAGBEBAAjIgAYEQHACPcPAcCACABGRAAwIgKAEREAjIgAYEQEACMiABgRAcCICABGRAAwIgKAEREAjIgAYEQEACMiABgRAcCICABGRAAwIgKAEf8B1tuPYc/7PMQAAAAASUVORK5CYII="}

// FS-008 · Mỗi ca có một PT-012, một người ký và nhiều phiên.
function ptSeed(){
 // Dữ liệu minh họa độc lập với các hồ sơ trên môi trường Wisere.
 const r=S.docs[0],h=hcNew(0)
 const canvas=document.createElement('canvas')
 canvas.width=300;canvas.height=94
 const ctx=canvas.getContext('2d')
 ctx.strokeStyle=ctx.fillStyle='#163e9b';ctx.lineWidth=3
 ctx.font='italic 56px Georgia';ctx.fillText('Mẫu',88,61)
 ctx.beginPath();ctx.moveTo(16,81);ctx.quadraticCurveTo(179,58,282,72);ctx.stroke()
 S.images[0]??=canvas.toDataURL()
 Object.assign(h,{ref:'PT-1024',anes:0,started:'29/12/2026 08:25',confirmed:'29/12/2026 08:29',sent:'29/12/2026 08:31',first:{0:'CA-DEMO-1024'},sigs:{0:{who:0,time:'29/12/2026 08:34',image:S.images[0]}}})
 h.detail.date='2026-12-29'
 hcLog(h,'Đã ký xác nhận · QR',r.name,'QR-1024',h.confirmed)
 hcLog(h,'Gửi yêu cầu ký',names[0],h.first[0],h.sent)
 hcLog(h,'Đã ký số',names[0],h.first[0],h.sigs[0].time)
 r.hc=h;S.ptSeeded=true
}
function ptCreate(i,slot=0){
 const r=S.docs[i],day=batchDate(bvVisit(r)),ref='PT-'+(1024+i)+(slot?'-'+(slot+1):'')
 return {type:3,ref,slot,version:1,role:'Phẫu thuật / thủ thuật viên',who:0,history:[],fields:{
  admission:day+'T08:15',start:day+'T09:27',end:day+'T10:27',before:'Răng 38 mọc lệch',after:'Răng 38 mọc lệch',method:'Nhổ răng 38',grade:'Loại III',pain:'Gây tê tại chỗ',anes:0,drain:'Không',wick:'',removed:'',stitches:'',other:'',
  steps:'- Người bệnh nằm trên ghế nha khoa\n- Sát trùng tại chỗ bằng Povidine\n- Người bệnh được gây tê tại chỗ\n- Rạch nướu và bóc tách nướu bộc lộ vùng phẫu thuật\n- Hoàn tất ca thủ thuật. Kiểm tra vật tư đủ.'}}
}
function ptCases(r){return (r.caseTasks||[]).filter(x=>x.type===3)}
function ptOpen(i,slot=0){
 idx=i
 const r=S.docs[i]
 r.caseTasks??=[]
 let t=ptCases(r).find(x=>(x.slot||0)===slot)
 if(!t){
  t=ptCreate(i,slot)
  if(slot)Object.assign(t.fields,{method:'',before:'',after:'',steps:''})
  r.caseTasks.push(t)
 }
 if(!t.fields){
  t.fields=ptCreate(i).fields
  t.fields.method=t.note||t.fields.method
  t.mark=r.op?.[3];t.slot=0;t.history??=[]
 }
 window.ptSlot=slot
 window.ptDraft=structuredClone(t)
 ptForm()
}
function ptLive(){return ptCases(S.docs[idx]).find(x=>x.slot===window.ptSlot)}
function ptTask(t){
 const r=S.docs[idx],key=[idx,3,t.slot||0,t.who,t.version].join('-')
 const x={r,i:idx,type:3,slot:t.slot,who:t.who,caseTask:t,key,signed:t.fields?t.mark:r.op?.[3],time:t.time}
 x.status=t.time?taskStatus(x):0
 x.log=S.activity?.[key]||[]
 x.ref=x.log[0]?.id||reportId(x)
 return x
}
function ptState(t){
 const s=ptTask(t).status
 return (s===3?'Đã ký đủ':reportStates[s]&&s?reportStates[s]:'Chưa gửi ký')+' ('+(s===3?1:0)+'/1)'
}
function ptBadge(t){return '<span class="ptBadge rs'+ptTask(t).status+'">'+ptState(t)+'</span>'}
function ptTime(v){return v?v.slice(11,16)+' · '+v.slice(0,10).split('-').reverse().join('/'):'…'}
function ptSheet(t,r,i,pdf=false){
 const d=t.fields,a=t.mark,edit=!pdf&&!t.time
 const field=(k,label,type='text')=>{
  let value=d[k]
  if(type==='datetime-local'&&!edit)value=ptTime(value)
  const attr=`aria-label="${label}" oninput="ptDraft.fields.${k}=this.value" class="input__text-md"`
  const item=edit?(k==='steps'?`<textarea ${attr} maxlength="1200">${esc(value)}</textarea>`:`<input ${attr} type="${type}" maxlength="160" value="${esc(value)}">`):`<span>${esc(value)||' '}</span>`
  return `<div class="ptLine"><label>${label}</label>${item}</div>`
 }
 const doctors=['Chọn bác sĩ',...names],anes=['Không',...names]
 return `<section class="ptSheet">
 <div class="ptHead"><div>ĐVCQ_${branches[r.branch].toUpperCase()}<br><b>DENTAL WISERE</b></div><strong>PHIẾU<br>PHẪU THUẬT / THỦ THUẬT</strong><div>MS: 06/BV-02<br>Số vào viện: <b>${2612020002+i}</b><br>Mã người bệnh: <b>${batchPatient(i)}</b></div></div>
 <div class="ptBio">Họ và tên: <b>${r.name.toUpperCase()}</b> <span>Tuổi: &nbsp; –</span><span>Giới tính: &nbsp; ☐ Nam &nbsp; ☐ Nữ</span></div>
 <div>Khoa: &nbsp; Răng hàm mặt</div>
 <div class="ptPair">${field('admission','Vào viện lúc','datetime-local')}${field('start','Phẫu thuật/thủ thuật lúc','datetime-local')}</div>
 <b>Chẩn đoán</b>
 ${field('before','Trước phẫu thuật/thủ thuật')}${field('after','Sau phẫu thuật/thủ thuật')}
 ${field('method','Phương pháp phẫu thuật/thủ thuật')}
 <div class="ptPair">${field('grade','Loại phẫu thuật/thủ thuật')}${field('pain','Phương pháp vô cảm')}</div>
 <div class="ptPair"><div class="ptLine"><label>Bác sĩ phẫu thuật/thủ thuật${edit?' *':''}</label>${edit?select(doctors,t.who+1,'ptDraft.who=@-1;ptDoctor()'):'<span>'+esc(names[t.who])+'</span>'}</div>
 <div class="ptLine"><label>Bác sĩ gây mê hồi sức</label>${edit?select(anes,d.anes,'ptDraft.fields.anes=@'):'<span>'+anes[d.anes]+'</span>'}</div></div>
 <div class="ptChart"><div><b>LƯỢC ĐỒ PHẪU THUẬT / THỦ THUẬT</b><div class="ptJaw" role="img" aria-label="Lược đồ hai hàm"></div>
 ${field('drain','Dẫn lưu')}${field('wick','Bấc')}${field('removed','Ngày rút')}${field('stitches','Ngày cắt chỉ')}${field('other','Khác')}</div>
 <div><b>TRÌNH TỰ PHẪU THUẬT / THỦ THUẬT</b>${field('steps','Trình tự phẫu thuật / thủ thuật')}</div></div>
 <div class="ptSign">${field('end','Thời gian kết thúc','datetime-local')}
 <strong>Phẫu thuật / thủ thuật viên</strong><em>(Ký và ghi rõ họ tên)</em>
 <div>${a?ink(a.image,a.who)+'<small>Đã ký số · VNPT SmartCA · '+esc(a.time)+'</small>':pdf?'':ptBadge(t)}</div>
 <b id="ptDoctor">${names[t.who]||'Chưa chọn bác sĩ'}</b></div></section>`
}
function ptDoctor(){$('#ptDoctor').textContent=names[ptDraft.who]||'Chưa chọn bác sĩ'}
function ptPaper(t,r,i){
 return `<article class="paper ptPaper"><small>PT-012 · Ca ${t.ref} · Phiên ${t.version} · ${t.mark?'Đã ký đủ 1/1':'Bản chưa ký'} · Mô phỏng</small>${ptSheet(t,r,i,true)}</article>`
}
function ptHC(){
 const h=S.docs[idx].hc
 return !ptSlot&&h?.detail&&(h.ref===ptDraft.ref||h.ref==='HC-'+(1024+idx))?h:null
}
function ptForm(){
 const t=ptDraft,r=S.docs[idx],s=ptTask(t).status,h=ptHC(),enabled=bvReady(r)
 const primary=(l,a,ic)=>btn(l,a,'btn primary',ic)
 const cases=ptCases(r),pickCase=select([...cases.map(x=>'Ca '+x.ref),'+ Thêm ca mới'],ptSlot,'ptSwitch(@)')
 const action=s===3?primary('Xem PDF đã ký','ptPdf()','file-text'):!enabled?'':!s?primary('Gửi ký số','ptSend()','send'):
 [4,5].includes(s)?primary('Gửi lại yêu cầu ký','ptSend(true)','send'):s===1||s===7?primary('Mô phỏng SmartCA','ptSmart()','smartphone'):''
 modal.innerHTML=`<div class="branchTitle"><div class="bvVisit">${bvVisit(r)}</div><div class="bvHeading">PT-012. PHIẾU PHẪU THUẬT / THỦ THUẬT</div>${btn('','hcClose()','','x','aria-label="Đóng"')}</div>
 <div class="branchScroll"><div class="tdform hcForm ptForm">
 <div class="hcStrip row">${icon('file-text')}<b>Phiên ${t.version}</b>${ptBadge(t)}${gap}${btn('Lịch sử ký','ptHistory()','link','history')}</div>
 <div class="hcContext row">${pickCase}<span>${r.name} · ${batchPatient(idx)} · ${branches[r.branch]}</span>${gap}${btn('Đến phần ký','ptJump()','link','arrow-down')}</div>
 <div class="ptRef row">${icon('file-signature')} Giấy cam kết HC-06 ${h?tag(hcState(h)+' ('+hcCount(h)+'/'+hcTotal(h)+')',hcDone(h)?'ok':''):'<small>Chưa có giấy cam kết cho ca này</small>'}${gap}${h?btn('Xem giấy cam kết','ptViewHC()','link','eye'):''}</div>
 ${ptSheet(t,r,idx)}</div></div>
 <footer class="hcFoot">${btn('Đóng','hcClose()')}${s&&s!==7?btn('Tạo phiên mới','ptRevise()','link','square-pen'):''}${gap}
 ${s!==3?btn('Xem trước PDF','ptPdf()','btn','file-text'):''}${!s?btn('Lưu','ptSave()','btn outline')+btn('Lưu & in','ptSave(true)'):s===1&&enabled?btn('Nhắc ký','ptRemind()','btn','bell'):''}${action}</footer>`
 if(!modal.open)modal.showModal()
 modal.scrollTop=0;icons()
}
function ptJump(){modal.querySelector('.ptSign').scrollIntoView({block:'end'})}
function ptBox(title,body,foot,back='ptForm()',width=83){hcBox(title,body,foot,width,back)}
function ptViewHC(){ptBox('Giấy cam kết HC-06','<div class="preview">'+hcPaper(ptHC())+'</div>',btn('Quay lại','ptForm()'),'ptForm()',106)}
function ptSwitch(n){
 if(!ptDraft.time&&JSON.stringify(ptDraft)!==JSON.stringify(ptLive()))return ptBox('Chuyển ca','Bạn có muốn lưu thay đổi trước khi chuyển ca?',btn('Hủy','ptForm()')+btn('Bỏ thay đổi','ptOpen(idx,'+n+')')+btn('Lưu và chuyển ca','if(ptCommit())ptOpen(idx,'+n+')','btn primary'))
 ptOpen(idx,n)
}
function ptCommit(){
 if(storageCA.getItem(keyCA)!==batchVersion){toast('Dữ liệu đã thay đổi. Vui lòng tải lại trang.');return false}
 const list=S.docs[idx].caseTasks,pos=list.indexOf(ptLive()),old=list[pos]
 list[pos]=structuredClone(ptDraft)
 try{save();return true}catch{list[pos]=old;toast('Không đủ bộ nhớ để lưu phiên.');return false}
}
function ptSave(print=false){if(ptCommit()){toast('Đã lưu phiếu PT-012');if(print){ptPdf();window.print()}else ptForm()}}

function ptIssue(t){
 if(t.who<0)return 'Vui lòng chọn bác sĩ phẫu thuật/thủ thuật.'
 const issue=batchProblem(S.docs[idx].branch,t.who)
 if(issue)return names[t.who]+' · '+issue
 if(!S.mockId[t.who]||rejectedId.has(t.who))return 'Kiểm tra lại CCCD và liên kết chứng thư của bác sĩ.'
 if(new Date()>new Date(S.cert[t.who]===2?'2029-01-01T00:00':'2028-01-01T00:00'))return 'Chứng thư đã hết hiệu lực. Vui lòng liên kết lại.'
 const d=t.fields
 if(['admission','start','end','before','after','method','steps'].some(k=>!d[k].trim()))return 'Cần điền thời gian, chẩn đoán trước và sau, phương pháp và trình tự thực hiện.'
 if(d.start<d.admission||d.end<d.start)return 'Kiểm tra thứ tự thời gian vào viện, bắt đầu và kết thúc.'
}
function ptSend(retry=false){
 const t=ptDraft,x=ptTask(t),h=ptHC(),issue=ptIssue(t)
 if(issue)return ptBox('Chưa thể gửi ký',`<div class="ptWarn">${issue}</div>`,btn('Quay lại','ptForm()'))
 if(retry?![4,5].includes(x.status):x.status)return
 ptBox(retry?'Gửi lại yêu cầu ký':'Gửi ký số VNPT SmartCA',`<div class="stack"><b>PT-012 · ${t.ref} · ${S.docs[idx].name} · Phiên ${t.version}</b>
 <div class="row">${av(names[t.who])}<div><b>${names[t.who]}</b><small>Phẫu thuật / thủ thuật viên · ${serialCA(t.who,S.cert[t.who])}</small></div>${gap}${S.images[t.who]?sample(t.who):''}</div>
 ${!S.images[t.who]?'<small>Chưa có ảnh chữ ký. PDF sẽ hiển thị tên bác sĩ và thông tin ký số.</small>':''}
 ${!retry&&(!h||!hcDone(h))?'<div class="ptWarn">HC-06 '+(h?hcState(h).toLowerCase():'chưa được lập')+'. Vui lòng kiểm tra giấy cam kết trước khi tiếp tục.</div>':''}
 <div class="notice">${retry?'Giao dịch mới giữ nguyên phiên và nội dung phiếu.':'Sau khi gửi, nội dung phiên này sẽ được khóa.'} Chỉ mô phỏng, không gửi đến VNPT.</div></div>`,btn('Hủy','ptForm()')+btn('Xác nhận gửi',retry?'ptEvent(1,true)':'ptDispatch()','btn primary','send'))
}
function ptDispatch(){
 if(ptDraft.time||ptIssue(ptDraft))return
 ptDraft.time=now()
 if(!ptCommit()){delete ptDraft.time;return}
 ptForm();toast('Đã gửi yêu cầu ký mô phỏng')
}
function ptRemind(){
 ptBox('Nhắc ký','Nhắc '+names[ptDraft.who]+' ký phiếu '+ptDraft.ref+' trên giao dịch hiện tại?',btn('Hủy','ptForm()')+btn('Xác nhận nhắc ký','ptEvent(1,false,true)','btn primary'))
}
function ptEvent(status,retry=false,remind=false){
 const t=ptDraft,x=ptTask(t),time=now()
 if(retry?![4,5].includes(x.status):remind?x.status!==1:![1,7].includes(x.status))return
 if(ptIssue(t))return toast(ptIssue(t))
 const id=retry?'WS-R'+Date.now()+'-'+x.key:x.ref
 const text=retry?'Đã gửi lại yêu cầu ký':remind?'Đã nhắc ký':status===1?'Đối soát xong · Chờ ký':reportStates[status]
 S.activity??={}
 if(status===3)t.mark={who:t.who,time,image:S.images[t.who]||null}
 else (S.activity[x.key]??=[]).unshift({status,retry,id,text,time})
 if(!ptCommit()){if(status===3)delete t.mark;else S.activity[x.key].shift();return}
 ptForm();toast(text+' · '+t.ref)
}
function ptSmart(){
 const x=ptTask(ptDraft),check=x.status===7
 ptBox('Mô phỏng VNPT SmartCA',`<div class="stack"><div class="notice">PT-012 · ${ptDraft.ref} · Phiên ${ptDraft.version} · ${S.docs[idx].name}<br>Chọn kết quả mô phỏng. Không gửi giao dịch thật.</div>
 <div class="row">${av(names[x.who])}<div><b>${names[x.who]}</b><small>Phẫu thuật / thủ thuật viên · ${x.ref}</small></div>${gap}${ptBadge(ptDraft)}</div>
 <div class="repChoices">${(check?[3,1,4,5,6]:[3,6,4,5,7]).map(n=>btn(n===3?'Ký thành công':n===1?'Vẫn chờ ký':reportStates[n],'ptEvent('+n+')',n===3?'btn primary':'btn')).join('')}</div></div>`,btn('Quay lại','ptForm()'))
}
function ptEvents(t){
 const x=ptTask(t)
 return [...(t.mark?[{text:'Đã ký',time:t.mark.time,id:x.ref,status:3}]:[]),...x.log,{text:'Gửi yêu cầu ký',time:t.time,id:reportId(x),status:1}]
}
function ptHistory(v=-1){
 const t=ptDraft,old=t.history[v],current=v===-1,x=ptTask(t)
 const tabs=btn('Phiên '+t.version+' · Hiện hành','ptHistory()',current?'selected':'')+t.history.map((o,n)=>btn('Phiên '+(n+1),'ptHistory('+n+')',v===n?'selected':'')).reverse().join('')
 const events=current?t.time?reportTransactions(x,ptEvents(t)):'<p>Chưa gửi yêu cầu ký.</p>':revisionNote(old)+(old.events||[]).map(e=>`<div class="repLog"><b>${esc(e.status)}</b> · ${esc(e.who)}<small>${esc(e.time)} · ${esc(e.ref)}</small></div>`).join('')
 ptBox('Lịch sử ký',`<b>PT-012 · ${S.docs[idx].name} · ${t.ref}</b><small>${bvVisit(S.docs[idx])} · ${branches[S.docs[idx].branch]}</small>
 <div class="repVersions">${tabs}</div><div class="row">${current?ptBadge(t):tag('Đã thay thế · '+old.reason)} ${current?names[t.who]||'':''}</div>
 <div class="repScroll">${events}</div>`,btn('Quay lại','ptForm()')+((current?t.mark:old.preview)?btn((current||old.n)?'Xem PDF đã ký':'Xem PDF đã gửi','ptPdf('+v+',true)','btn primary','file-text'):''),'ptForm()',94)
}
function ptPdf(v=-1,history=false){
 const t=ptDraft,old=t.history[v],back=history?'ptHistory('+v+')':'ptForm()'
 const title=old?versionLabel(old):t.mark?'PDF đã ký':'Xem trước PDF'
 ptBox(title+' · PT-012 · Phiên '+(old?v+1:t.version),'<div class="preview">'+(old?old.preview:ptPaper(t,S.docs[idx],idx))+'</div>',btn('Quay lại',back)+(!old||old.preview.includes('ptSign')?btn('Đến phần ký','ptJump()','link','arrow-down'):'')+btn('In / Lưu PDF','window.print()','btn primary','printer'),back,108)
}
function ptRevise(){
 const t=ptDraft
 if(!t.time||ptTask(t).status===7)return
 ptBox('Tạo phiên mới',`<div class="stack">Phiên ${t.version} sẽ được lưu vào lịch sử. ${t.mark?'PDF đã ký được giữ nguyên.':'Giao dịch cũ sẽ ngừng nhận kết quả.'} Bác sĩ cần ký lại phiên mới.
 <label>Lý do chỉnh sửa ${t.mark?'*':''}<input id="ptReason" class="input__text-md" maxlength="250"></label><small id="ptError" role="alert"></small></div>`,btn('Hủy','ptForm()')+btn('Tạo phiên mới','ptNext()','btn primary'))
}
function ptNext(){
 const t=ptDraft,reason=$('#ptReason').value.trim(),time=now()
 if(t.mark&&!reason){$('#ptReason').setAttribute('aria-invalid','true');$('#ptError').textContent='Vui lòng nhập lý do chỉnh sửa.';return}
 const revision={from:t.version,to:t.version+1,actor:'Nhân viên Wisere',reason,time}
 const old={time,version:t.version,n:Number(!!t.mark),total:1,reason:ptState(t),revision,preview:ptPaper(t,S.docs[idx],idx),events:ptEvents(t).map(e=>({who:names[t.who],time:e.time,status:e.text,ref:e.id}))}
 window.ptDraft={...t,version:t.version+1,history:[...t.history,old]}
 delete ptDraft.mark;delete ptDraft.time
 if(!ptCommit()){window.ptDraft=t;return}
 ptForm();toast('Đã tạo phiên '+ptDraft.version)
}


// FS-009 · PT-04. Dữ liệu và giao dịch chỉ dùng trong mockup.
function safeRoles(){return ['ĐD chạy ngoài/vòng ngoài','ĐD dụng cụ/vòng trong','KTV/ĐD phụ mê','Bác sĩ gây mê','Phẫu thuật viên']}
function safeSections(){
 return [
 ['Trước gây tê, gây mê','Bác sĩ gây mê, KTV/điều dưỡng gây mê',[
 ['Người bệnh đã được kiểm tra, xác nhận',['Họ và tên, tuổi, giới tính, mã người bệnh','Vị trí phẫu thuật','Phương pháp phẫu thuật dự kiến','Giấy cam kết chấp nhận phẫu thuật, thủ thuật, GMHS']],
 ['Vùng mổ được đánh dấu',['Có','Không áp dụng'],0],
 ['Thuốc và thiết bị gây mê đã đủ và sẵn sàng',['Có']],
 ['Máy đo bão hòa oxy trong máu gắn trên người bệnh và hoạt động bình thường',['Có']],
 ['Người bệnh có tiền sử dị ứng/say tàu xe',['Có','Không'],1],
 ['Người bệnh có khó thở hoặc có nguy cơ sặc',['Không','Có (thiết bị/dụng cụ hỗ trợ)'],0],
 ['Người bệnh có nguy cơ mất > 500ml máu (7ml/kg ở trẻ em)',['Không','Có, và có sẵn 2 đường truyền/tĩnh mạch trung tâm và dịch truyền/máu.'],0]]],
 ['Trước khi rạch da','Điều dưỡng phòng mổ, Bác sĩ gây mê, PTV',[
 ['',['Các thành viên trong kíp giới thiệu tên, nhiệm vụ','Xác nhận lại họ tên người bệnh và vị trí rạch da bằng lời']],
 ['Kháng sinh dự phòng',['Có','Không áp dụng'],1],
 ['Dự kiến · Đối với phẫu thuật viên (PTV)',['Những chú ý trong phẫu thuật hoặc diễn biến bất ngờ','Thời gian phẫu thuật','Dụng cụ đặc biệt dùng cho phẫu thuật','Tiên lượng mất máu']],
 ['Đối với Bác sĩ gây mê',['Điều cần chú ý trong gây mê ở người bệnh']],
 ['Đối với nhóm điều dưỡng',['Xác nhận tình trạng vô khuẩn bằng lời với các loại dụng cụ dùng cho phẫu thuật']],
 ['Thiết bị bị hỏng, bị thiếu',['Có','Không'],1],
 ['Chẩn đoán hình ảnh thiết yếu được chiếu',['Có','Không áp dụng'],0]]],
 ['Trước khi rời khỏi phòng mổ','Điều dưỡng phòng mổ, Bác sĩ gây mê, PTV',[
 ['Điều dưỡng viên xác nhận lại bằng lời',['Tên của phương pháp mổ','Hoàn thành đếm gạc, kim và dụng cụ phẫu thuật','Các vấn đề về dụng cụ cần giải quyết']],
 ['Dán nhãn bệnh phẩm (đọc to cả nhãn bệnh phẩm bao gồm cả tên người bệnh)',['Có','Không áp dụng'],1]]]
 ]
}
function safeNew(i,slot=0,example=false){
 const r=S.docs[i],a=ptCases(r).find(p=>(p.slot||0)===slot),ref=a?.ref||'PT-'+(1024+i)+(slot?'-'+(slot+1):'')
 const checks=safeSections().map(section=>section[2].map(([,opts,pick])=>opts.map((v,n)=>example&&(pick===undefined||pick===n))))
 return {type:4,slot,ref,version:1,checks,staff:example?[3,4,5,1,0]:[-1,-1,-1,a?.fields?.anes?a.fields.anes-1:-1,a?.who??-1],date:batchDate(bvVisit(r)),room:example?'Điều trị':'',diagnosis:a?.fields?.before||(example?'Răng 38 mọc lệch':''),note:'',sigs:{},history:[]}
}
function safeInk(w){
 const c=document.createElement('canvas');c.width=320;c.height=105
 const ctx=c.getContext('2d')
 ctx.fillStyle=ctx.strokeStyle='#17469a';ctx.lineWidth=3;ctx.textAlign='center'
 ctx.font='italic 54px Georgia';ctx.fillText(names[w].split(' ').slice(-2).join(' '),160,66)
 ctx.beginPath();ctx.moveTo(30,87);ctx.quadraticCurveTo(112+w*15,59,278,77);ctx.stroke()
 return c.toDataURL()
}
function safeSeed(){
 const r=S.docs[0]
 if(!S.ptSeeded)ptSeed()
 const h=r.hc
 h.anes=1;h.anesthetist=1
 for(let w=0;w<6;w++)S.images[w]=safeInk(w)
 h.sigs[0].image=S.images[0]
 h.first[1]='CA-DEMO-1024B';h.sigs[1]={who:1,time:'29/12/2026 08:36',image:S.images[1]}
 hcLog(h,'Gửi yêu cầu ký',names[1],h.first[1],h.sent)
 hcLog(h,'Đã ký số',names[1],h.first[1],h.sigs[1].time)
 const p=ptCreate(0);p.fields.anes=2;p.time='29/12/2026 10:31';p.mark={who:0,time:'29/12/2026 10:36',image:S.images[0]}
 const t=safeNew(0,0,true)
 r.caseTasks=[p,t]
 if(['partial','signed'].includes(safeExample)){
  t.time='29/12/2026 10:40'
  for(const w of safeExample==='partial'?[0,3,4]:t.staff)t.sigs[w]={time:'29/12/2026 10:4'+(1+w),image:S.images[w]}
  if(safeExample==='partial'){
   const k=safeKey(t,1)
   S.activity??={};S.activity[k]=[{id:'WS-'+k,text:'Hết hạn ký',time:'29/12/2026 11:00',status:4}]
  }
 }
 S.safeSeeded=true
}
function safeKey(t,w){return 'PT04-'+t.ref+'-V'+t.version+'-'+w}
function safeList(r){return (r.caseTasks||[]).filter(t=>t.type===4&&t.checks)}
function safePeople(t){return [...new Set(t.staff.filter(w=>w>=0))]}
function safeRole(t,w){return safeRoles().filter((a,j)=>t.staff[j]===w).join(' + ')}
function safeTasks(t,r,i){
 if(!t.time)return []
 return safePeople(t).map(w=>{
  const key=safeKey(t,w),log=S.activity?.[key]||[],signed=t.sigs[w]
  return {i,r,type:4,slot:t.slot,who:w,role:safeRole(t,w),code:'PT-04',detail:'Ca '+t.ref+' · '+bvVisit(r),caseTask:t,safe:t,key,log,signed,ref:log[0]?.id||'WS-'+key,version:t.version,time:t.time,reason:signed?'':batchProblem(r.branch,w),status:signed?3:log[0]?.status||1}
 })
}
function safeProgress(t){
 const tasks=safeTasks(t,S.docs[idx],idx),done=tasks.filter(x=>x.signed).length,total=safePeople(t).length+t.staff.filter(w=>w<0).length
 const flags=[...new Set(tasks.map(x=>x.status).filter(s=>s>3))]
 const state=!t.time?0:done===total?3:done?2:flags.includes(6)&&!tasks.some(x=>x.status===1)?6:1
 const text=['Chưa gửi ký','Chờ ký','Ký một phần','Đã ký đủ'][state]||reportStates[state]
 return {state,done,total,flags,tasks,title:text+' ('+done+'/'+total+')'}
}
function safeBadges(t){
 const p=safeProgress(t)
 return tag(p.title,p.state===3?'ok':'rs'+p.state)+p.flags.filter(n=>n!==p.state).map(n=>tag(reportStates[n],'rs'+n)).join('')
}
function safeCases(r){
 const refs=new Set(['PT-'+(1024+S.docs.indexOf(r)),...ptCases(r).map(a=>a.ref),...safeList(r).map(a=>a.ref)])
 return [...refs].sort((a,b)=>a.localeCompare(b, "vi",{numeric:true}))
}
function safeOpen(i=idx,slot=0,mode=''){
 idx=i
 const r=S.docs[i],live=safeList(r).find(t=>t.slot===slot)
 window.safeDraft=structuredClone(live||safeNew(i,slot))
 window.safeInitial=JSON.stringify(safeDraft)
 window.safeScroll=0
 window.safeFromReport=!!mode
 if(mode==='history')return safeHistory()
 if(mode==='pdf')return safePdf()
 safeForm()
}
function safeChange(slot){
 if(!safeDraft.time&&safeInitial!==JSON.stringify(safeDraft)){
  return safeBox('Chuyển ca','Bạn có muốn lưu bảng kiểm trước khi chuyển ca?',btn('Hủy','safeForm()')+btn('Bỏ thay đổi','safeOpen(idx,'+slot+')')+btn('Lưu và chuyển ca','if(safePersist())safeOpen(idx,'+slot+')','btn primary'))
 }
 safeOpen(idx,slot)
}
function safePersist(){
 if(batchVersion!==storageCA.getItem(keyCA)){toast('Phiếu đã thay đổi. Vui lòng tải lại trang.');return false}
 const r=S.docs[idx],old=r.caseTasks
 r.caseTasks=[...(old||[]).filter(t=>t.type!==4||t.ref!==safeDraft.ref),structuredClone(safeDraft)]
 try{save();window.safeInitial=JSON.stringify(safeDraft);return true}
 catch{r.caseTasks=old;toast('Không đủ bộ nhớ để lưu bảng kiểm.');return false}
}
function safeStage(t,j){
 const groups=safeSections()[j][2]
 const required=t.checks[j].map((answers,k)=>groups[k][2]===undefined?answers.every(Boolean):answers.some(Boolean))
 return required.every(Boolean)?'Hoàn thành':t.checks[j].flat().some(Boolean)?'Đang kiểm tra':'Chưa kiểm tra'
}
function safeTick(el,j,k,n,exclusive){
 const row=safeDraft.checks[j][k]
 if(exclusive)row.fill(false)
 row[n]=el.checked
 const label=document.getElementById('safeStage'+j)
 label.textContent=safeStage(safeDraft,j);label.classList.toggle('ok',label.textContent==='Hoàn thành')
 el.closest('.safeGroup').classList.remove('missing')
}
function safeColumn(t,j,pdf){
 const [title,role,groups]=safeSections()[j],stage=safeStage(t,j)
 return `<section><div class="safeTitle"><b>${title}</b>${pdf?'':'<span id="safeStage'+j+'" class="tag '+(stage==='Hoàn thành'?'ok':'')+'">'+stage+'</span>'}</div><em>(${role})</em>
 ${groups.map(([caption,opts,radio],k)=>`<div class="safeGroup" id="sg${j}-${k}">${caption?'<b>'+caption+':</b>':''}
 <div class="${radio===undefined?'':'safeRadio'}">${opts.map((opt,n)=>{
  const checked=t.checks[j][k][n]
  return `<label>${pdf?'<span class="safeTick">'+(checked?'✓':'')+'</span>':`<input type="${radio===undefined?'checkbox':'radio'}" name="safe${j}-${k}" ${checked?'checked':''} ${t.time?'disabled':''} onchange="safeTick(this,${j},${k},${n},${radio!==undefined})">`}<span>${opt}</span></label>`
 }).join('')}</div></div>`).join('')}
 ${j===2?`<div class="safeGroup safeNote"><b>Đối với PTV, BS gây mê, điều dưỡng:</b>Những vấn đề cần lưu ý đặc biệt về hồi tỉnh và chăm sóc sau mổ${pdf||t.time?'<div>'+esc(t.note)+'</div>':'<textarea class="input__text-md" aria-label="Lưu ý sau mổ" placeholder="Nhập nội dung lưu ý" maxlength="500" oninput="safeDraft.note=this.value">'+esc(t.note)+'</textarea>'}</div>`:''}</section>`
}
function safeSheet(t,pdf=false){
 const r=S.docs[idx],p=safeProgress(t)
 const field=(k,label)=>pdf||t.time?'<b>'+esc(k==='date'?t.date.split('-').reverse().join('/'):t[k])+'</b>':`<input class="input__text-md" aria-label="${label}" type="${k==='date'?'date':'text'}" maxlength="140" value="${esc(t[k])}" oninput="safeDraft.${k}=this.value">`
 return `<div class="safeSheet"><div class="safeHead"><div>PHÒNG KHÁM RĂNG HÀM MẶT<br>${branches[r.branch].toUpperCase()}</div><strong>BẢNG KIỂM AN TOÀN PHẪU THUẬT</strong><div>MS: PT-04</div></div>
 <div class="safeInfo"><span>Họ và tên: &nbsp;<b>${r.name}</b></span><span>Tuổi: &nbsp; –</span><span>Giới tính: &nbsp; ☐ Nam &nbsp; ☐ Nữ</span><span>Mã NB: &nbsp;<b>${batchPatient(idx)}</b></span></div>
 <div class="safeInputs"><label>Chẩn đoán: ${field('diagnosis','Chẩn đoán')}</label><label>Phòng mổ: ${field('room','Phòng mổ')}</label><label>Ngày: ${field('date','Ngày phẫu thuật')}</label></div>
 <div class="safeGrid">${[0,1,2].map(j=>safeColumn(t,j,pdf)).join('')}</div>
 <div class="safeSign">${safeRoles().map((role,j)=>{
  const w=t.staff[j],a=t.sigs[w],x=p.tasks.find(z=>z.who===w)
  return `<div><b>${role}</b>${pdf?'<em>(Ký, ghi rõ họ tên)</em>':''}
  ${!pdf&&!t.time?select(['Chọn nhân viên',...names],w+1,'safeDraft.staff['+j+']=@-1;safeAssign()'):`<div class="safeMark">${a?ink(a.image,w)+'<small>Đã ký số · '+esc(a.time)+'</small>':pdf?'':tag(reportStates[x?.status]||'Chưa gửi ký','rs'+x?.status)}</div><strong>${names[w]||''}</strong>`}
  ${!pdf&&x&&!a&&bvReady(r)&&(x.status===1||[4,5].includes(x.status))?btn(x.status===1?'Nhắc ký':'Gửi lại','safeSend('+(x.status===1?1:2)+','+w+')','link',x.status===1?'bell':'send'):''}</div>`
 }).join('')}</div></div>`
}

function safeRefDoc(){
 const r=S.docs[idx],t=safeDraft
 return [r.hc&&(r.hc.ref===t.ref||(!t.slot&&r.hc.ref==='HC-'+(1024+idx)))?r.hc:null,ptCases(r).find(x=>x.ref===t.ref)]
}
function safeReference(n){
 const a=safeRefDoc()[n]
 if(!a)return
 const paper=n?ptPaper(a.fields?a:{...a,fields:ptCreate(idx).fields,mark:S.docs[idx].op?.[3]},S.docs[idx],idx):hcPaper(a)
 safeBox(n?'Phiếu PT-012':'Giấy cam kết HC-06','<div class="preview">'+paper+'</div>',btn('Quay lại','safeForm()'),110)
}
function safeAssign(){
 $('#safeCount').innerHTML=safeBadges(safeDraft)
 const n=safePeople(safeDraft).length
 $('#safeStaffNote').textContent=safeDraft.staff.includes(-1)?'Chưa phân công đủ 5 vị trí':n===5?'5 người ký · 5 vị trí':n+' người ký · 5 vị trí · Cần xác nhận kiêm nhiệm'
}
function safeForm(){
 window.safeFromReport=false
 const t=safeDraft,p=safeProgress(t),r=S.docs[idx],can=bvReady(r),lock=!!t.time
 const cases=safeCases(r);if(!cases.includes(t.ref))cases.push(t.ref)
 const primary=(l,a,ic)=>btn(l,a,'btn primary',ic)
 const wait=p.tasks.some(x=>x.status===1),check=p.flags.includes(7),retry=p.flags.some(s=>[4,5].includes(s))
 const pdf=p.state===3?'Xem PDF đã ký':p.done?'Xem PDF ký một phần':'Xem trước PDF'
 const refs=safeRefDoc().map((a,n)=>{
  const done=a&&(n?a.mark||(!a.fields&&r.op?.[3]):hcDone(a))
  return `<div>${icon(n?'file-text':'file-signature')}<b>${n?'PT-012':'HC-06'}</b>${a?tag(n?ptState(a):hcState(a)+' ('+hcCount(a)+'/'+hcTotal(a)+')',done?'ok':'')+btn(n?'Xem phiếu':'Xem giấy cam kết','safeReference('+n+')','link'):'<small>Chưa lập</small>'}</div>`
 }).join('')
 modal.innerHTML=`<div class="branchTitle"><div class="bvVisit">${bvVisit(r)}</div><div class="bvHeading">PT-04. BẢNG KIỂM AN TOÀN PHẪU THUẬT</div>${btn('','safeClose()','','x','aria-label="Đóng"')}</div>
 <div class="branchScroll"><div class="tdform hcForm safeForm">
 <div class="hcStrip row">${icon('file-text')}<b>Phiên ${t.version}</b><div id="safeCount">${safeBadges(t)}</div>${gap}${btn('Lịch sử ký','safeHistory()','link','history')}</div>
 <div class="hcContext row">${select([...cases.map(v=>'Ca '+v),'+ Thêm ca mới'],t.slot,'safeChange(@)')}<span>${r.name} · ${batchPatient(idx)} · ${branches[r.branch]}</span>${gap}${btn('Đến phần ký','safeJump()','link','arrow-down')}</div>
 <div class="ptRef safeRefs">${refs}${gap}<small><a href="smartca-demo.html">Danh sách demo SmartCA</a></small></div>
 ${safeSheet(t)}<small id="safeStaffNote"></small></div></div>
 <footer class="hcFoot safeFoot">${btn('Đóng','safeClose()')}${lock&&!check?btn('Tạo phiên mới','safeRevise()','link','square-pen'):''}${gap}
 ${btn(pdf,'safePdf()',p.state===3?'btn primary':'btn','file-text')}
 ${!lock?btn('Lưu','safeSave()','btn outline')+btn('Lưu & in','safeSave(true)')+(can?primary('Gửi ký số','safeSend(0)','send'):''):
 (can&&wait?btn('Nhắc ký','safeSend(1)','btn','bell'):'')+(can&&retry?btn('Gửi lại yêu cầu ký','safeSend(2)','btn outline','send'):'')+(can&&(wait||check)?primary('Mô phỏng SmartCA','safeSmart()','smartphone'):'')}</footer>`
 if(!modal.open)modal.showModal()
 icons();if(!lock){
  safeAssign()
  if(window.safeMissing)document.getElementById(safeMissing)?.classList.add('missing')
  window.safeMissing=''
 }
 modal.querySelector('.branchScroll').scrollTop=window.safeScroll||0
}
function safeJump(){modal.querySelector('.safeSign').scrollIntoView({block:'end'})}
function safeClose(){
 if(!safeDraft.time&&JSON.stringify(safeDraft)!==safeInitial)return safeBox('Thay đổi chưa lưu','Bạn muốn lưu bảng kiểm trước khi đóng?',btn('Hủy','safeForm()')+btn('Bỏ thay đổi','hcClose()')+btn('Lưu và đóng','if(safePersist())hcClose()','btn primary'))
 hcClose()
}
function safeBox(title,body,foot,width=91,back='safeForm()'){
 const scroll=modal.querySelector('.branchScroll')
 if(scroll)window.safeScroll=scroll.scrollTop
 hcBox(title,body,foot,width,back)
}
function safeSave(print=false){
 if(!safePersist())return
 toast('Đã lưu bảng kiểm · '+safeDraft.ref)
 if(print){safePdf();window.print()}
}
function safeValidate(){
 const t=safeDraft
 if(!t.date||!t.room.trim()||!t.diagnosis.trim())return 'Vui lòng nhập chẩn đoán, phòng mổ và ngày phẫu thuật.'
 for(const [j,sec] of safeSections().entries()){
  const k=t.checks[j].findIndex((ans,n)=>sec[2][n][2]===undefined?!ans.every(Boolean):!ans.some(Boolean))
  if(k>=0){
   const el=$('#sg'+j+'-'+k)
   window.safeMissing=el?.id;el?.classList.add('missing');el?.scrollIntoView({block:'center'})
   return 'Chưa hoàn thành “'+sec[0]+'”. Hãy kiểm tra mục được đánh dấu.'
  }
 }
 const j=t.staff.indexOf(-1)
 if(j>=0){safeJump();return 'Chưa phân công '+safeRoles()[j]+'.'}
}
function safeIssue(w){
 const problem=batchProblem(S.docs[idx].branch,w)
 if(problem)return problem
 if(!S.mockId[w]||rejectedId.has(w))return 'Cần kiểm tra lại CCCD'
 if(new Date()>new Date(S.cert[w]===2?'2029-01-01T00:00':'2028-01-01T00:00'))return 'Chứng thư đã hết hiệu lực'
 return ''
}
function safeTargets(mode,who){
 const t=safeDraft
 if(!mode)return t.time?[]:safePeople(t)
 return safeProgress(t).tasks.filter(x=>(who<0||who===x.who)&&(mode===1?x.status===1:[4,5].includes(x.status))).map(x=>x.who)
}
function safeSend(mode,who=-1){
 const t=safeDraft
 if(!mode){
  const issue=safeValidate()
  if(issue)return safeBox('Chưa thể gửi ký','<div class="ptWarn">'+issue+'</div>',btn('Quay lại','safeForm()'))
 }
 const team=safeTargets(mode,who),title=['Gửi ký số VNPT SmartCA','Nhắc ký','Gửi lại yêu cầu ký'][mode]
 if(!team.length)return
 const multi=!mode&&team.length<5,blocked=team.some(w=>safeIssue(w))
 const desc=['Một lần gửi cho toàn bộ ê-kíp. Mỗi người xác nhận độc lập, theo bất kỳ thứ tự nào. Sau khi gửi, nội dung và phân công của phiên này sẽ được khóa.','Chỉ nhắc người đang chờ ký. Giữ nguyên mã giao dịch.','Tạo giao dịch mới cho người hết hạn hoặc thất bại. Giữ nguyên phiên và chữ ký đã có.'][mode]
 safeBox(title,`<b>PT-04 · ${t.ref} · ${S.docs[idx].name} · Phiên ${t.version}</b>
 <div class="notice gap">${desc}</div><div class="repScroll"><b>Người ký (${team.length})</b>
 ${team.map(w=>`<div class="row repLog">${av(names[w])}<div><b>${names[w]}</b><small>${safeRole(t,w)}</small></div>${gap}${safeIssue(w)?'<span class="rs5">'+safeIssue(w)+'</span>':tag('Đã liên kết','ok')}</div>`).join('')}</div>
 ${multi?'<label class="ptWarn row"><input type="checkbox" id="safeDual" onchange="document.getElementById(\'safeConfirm\').disabled=!this.checked">Xác nhận phân công kiêm nhiệm đã được phê duyệt. Mỗi người ký một lần cho các vị trí được giao.</label>':''}
 ${!mode&&team.some(w=>!S.images[w])?'<small>Vị trí chưa có ảnh chữ ký sẽ hiện tên và thời gian ký số.</small>':''}
 <small>Chỉ mô phỏng, không gửi giao dịch thật đến VNPT.</small>`,btn('Hủy','safeForm()')+(blocked?'':btn(mode===1?'Xác nhận nhắc ký':'Xác nhận gửi','safeDispatch('+mode+','+who+')','btn primary','send','id="safeConfirm" '+(multi?'disabled':''))))
}
function safeDispatch(mode,who){
 const t=safeDraft,team=safeTargets(mode,who),time=now()
 if(!team.length||team.some(w=>safeIssue(w))||(!mode&&team.length<5&&!$('#safeDual')?.checked))return
 S.activity??={}
 if(!mode){
  t.time=time;t.images=Object.fromEntries(team.map(w=>[w,S.images[w]||null]))
 }else for(const w of team){
  const k=safeKey(t,w),log=S.activity[k]??=[]
  log.unshift({id:mode===2?'WS-R'+Date.now()+'-'+k:log[0]?.id||'WS-'+k,retry:mode===2,status:1,time,text:mode===1?'Đã nhắc ký':'Đã gửi lại yêu cầu ký'})
 }
 if(!safePersist()){
  if(!mode){delete t.time;delete t.images}else for(const w of team)S.activity[safeKey(t,w)].shift()
  return
 }
 safeForm();toast(['Đã gửi ký','Đã nhắc ký','Đã gửi lại'][mode]+' cho '+team.length+' người · '+t.ref)
}
function safeSmart(){
 const t=safeDraft,p=safeProgress(t)
 safeBox('Mô phỏng VNPT SmartCA',`<div class="row"><b>PT-04 · ${t.ref} · Phiên ${t.version}</b>${gap}${safeBadges(t)}</div>
 <div class="notice gap">Chọn người xác nhận trên SmartCA. Mỗi thao tác chỉ cập nhật kết quả của người đó.</div>
 <div class="repScroll">${p.tasks.map(x=>`<div class="repLog" data-member="${x.who}"><div class="row">${av(names[x.who])}<div><b>${names[x.who]}</b><small>${x.role}</small></div>${gap}${tag(reportStates[x.status],'rs'+x.status)}</div>
 ${[1,7].includes(x.status)?'<div class="repChoices">'+(x.status===7?[3,1,4,5,6]:[3,6,4,5,7]).map(s=>btn(s===3?'Ký thành công':s===1?'Vẫn chờ ký':reportStates[s],'safeResult('+x.who+','+s+')',s===3?'btn primary':'btn')).join('')+'</div>':''}</div>`).join('')}</div>`,btn('Quay lại','safeForm()'),99)
}
function safeResult(w,status){
 const t=safeDraft,x=safeProgress(t).tasks.find(a=>a.who===w)
 if(!x||![1,7].includes(x.status))return
 if(status===3&&safeIssue(w))return toast(safeIssue(w))
 const time=now()
 if(status===3)t.sigs[w]={time,image:t.images?.[w]||null}
 else (S.activity[x.key]??=[]).unshift({time,status,text:status===1?'Đối soát xong · Chờ ký':reportStates[status],id:x.ref})
 if(!safePersist()){if(status===3)delete t.sigs[w];else S.activity[x.key].shift();return}
 safeForm();safeJump();toast(names[w]+' · '+reportStates[status])
}

function safePaper(t){
 return `<article class="safePaper"><div class="safeStamp">PT-04 · ${t.ref} · Phiên ${t.version} · ${safeProgress(t).title} · Mô phỏng</div>${safeSheet(t,true)}</article>`
}
function safePdf(v=-1,back=false){
 const t=safeDraft,old=t.history[v],state=safeProgress(t)
 const title=old?versionLabel(old):state.state===3?'PDF đã ký':state.done?'PDF ký một phần':'Xem trước PDF'
 const ret=back?'safeHistory('+v+')':safeFromReport?'hcClose()':'safeForm()'
 safeBox(title+' · PT-04 · Phiên '+(old?v+1:t.version),'<div class="preview">'+(old?old.preview:safePaper(t))+'</div>',btn('Quay lại',ret)+btn('Đến phần ký','safeJump()','link','arrow-down')+btn('In / Lưu PDF','window.print()','btn primary','printer'),154,ret)
}
function safeLogs(t){
 return safeProgress(t).tasks.map(x=>`<div class="repLog"><div class="row">${av(names[x.who])}<div><b>${names[x.who]}</b><small>${x.role}</small></div>${gap}${tag(reportStates[x.status],'rs'+x.status)}</div>
 ${reportTransactions(x,[...(x.signed?[{text:'Đã ký',time:x.signed.time,id:x.ref}]:[]),...x.log,{text:'Gửi yêu cầu ký',time:t.time,id:reportId(x)}])}</div>`).join('')
}
function safeHistory(v=-1){
 const t=safeDraft,old=t.history[v],p=safeProgress(t)
 const tabs=btn('Phiên '+t.version+' · Hiện hành','safeHistory()',old?'':'selected')+t.history.map((o,n)=>btn('Phiên '+o.version,'safeHistory('+n+')',v===n?'selected':'')).reverse().join('')
 const label=old?versionLabel(old):p.state===3?'PDF đã ký':p.done?'PDF ký một phần':''
 const exit=safeFromReport?'hcClose()':'safeForm()'
 const nav=safeFromReport?btn('Đóng',exit)+btn('Mở PT-04','safeForm()','btn ghost','square-pen'):btn('Quay lại',exit)
 safeBox('Lịch sử ký',`<b>PT-04 · ${t.ref} · ${S.docs[idx].name}</b><small>${bvVisit(S.docs[idx])} · ${branches[S.docs[idx].branch]}</small>
 <div class="repVersions">${tabs}</div><div class="row">${old?tag('Đã thay thế · '+old.reason):safeBadges(t)}</div>
 <div class="repScroll">${old?revisionNote(old)+old.logs:safeLogs(t)||'<p>Chưa gửi yêu cầu ký.</p>'}</div>`,nav+(label?btn('Xem '+label,'safePdf('+v+',true)','btn primary','file-text'):''),98,exit)
}
function safeRevise(){
 const t=safeDraft,p=safeProgress(t)
 if(!t.time||p.flags.includes(7))return
 safeBox('Tạo phiên mới',`<div class="stack">Phiên ${t.version} và PDF hiện tại sẽ được giữ trong lịch sử. Tất cả người được phân công phải ký lại trên phiên mới.
 <label>Lý do chỉnh sửa ${p.state===3?'*':''}<input id="safeReason" class="input__text-md" maxlength="250"></label><small role="alert" id="safeError"></small></div>`,btn('Hủy','safeForm()')+btn('Tạo phiên mới','safeNewVersion()','btn primary'))
}
function safeNewVersion(){
 const t=safeDraft,p=safeProgress(t),time=now(),reason=$('#safeReason').value.trim()
 if(!t.time||p.flags.includes(7))return
 if(p.state===3&&!reason){$('#safeReason').setAttribute('aria-invalid','true');$('#safeError').textContent='Vui lòng nhập lý do chỉnh sửa.';return}
 const old={version:t.version,time,reason:p.title,n:p.done,total:p.total,preview:safePaper(t),logs:safeLogs(t),revision:{time,from:t.version,to:t.version+1,reason,actor:'Nhân viên Wisere'}}
 window.safeDraft={...t,history:[...t.history,old],version:t.version+1,sigs:{}}
 delete safeDraft.time;delete safeDraft.images
 if(!safePersist()){window.safeDraft=t;return}
 window.safeScroll=0;safeForm();toast('Đã tạo phiên '+safeDraft.version)
}

