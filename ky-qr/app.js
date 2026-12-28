const $=s=>document.querySelector(s),icons=()=>lucide.createIcons()
async function api(path,body){
 const res=await fetch(path,body?{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(body)}:{})
 if(!res.ok)throw Error(await res.text())
 return res.json()
}
function error(e){$('#error').textContent=e.message==='Failed to fetch'?'Mất kết nối. Kiểm tra Internet và máy chủ Wisere.':e.message}
const para=s=>s.paragraphs.map(([h,p],i)=>`<div class="para"><b>${i+1}. ${h}</b><p>${p}</p></div>`).join('')
const icon=n=>`<i data-lucide="${n}"></i>`
const endpoint=(op,key='')=>'/api/wisere-qr?op='+op+'&key='+encodeURIComponent(key)
if($('#menu')){
 $('#menu').innerHTML=['Biểu đồ','Lịch hẹn','POS','Kinh doanh','Tiếp thị','Khách hàng','Danh mục','Vận chuyển','Nhân sự','Nhà cung cấp','Báo cáo','Labo'].map((label,i)=>`<div class="item ${i===5?'current':''}">${icon(['chart-pie','calendar-days','monitor','briefcase-business','megaphone','users','boxes','truck','contact','building-2','chart-no-axes-combined','flask-conical'][i])}${label}</div>`).join('')
 let last='',busy=false,watch=true
 let session=JSON.parse(sessionStorage.getItem('session')||'null')
 const history=()=>JSON.parse(sessionStorage.getItem('records')||'[]').filter(r=>r.until>Date.now()&&/^[a-f0-9]{48}$/.test(r.key))
 icons()
 $('#login')?.remove()
 async function update(fresh=false,initial=false){
 if(busy)return
 busy=true
 try{
 let state
 if(!fresh && session){
   try{state=await api(endpoint('state',session.key))}
   catch(e){if(!/hết hạn|mã mới/.test(e.message))throw e}
 }
 if(!state || (initial && state.state!=='waiting') || (state.state==='expired'&&!state.open)){
   session=await api(endpoint('new'),{previous:session?.key})
   sessionStorage.setItem('session',JSON.stringify(session))
   state=await api(endpoint('state',session.key))
 }
 $('#loading')?.remove()
 const s={...session,...state}
 watch=s.state==='waiting'
 if(s.state==='signed'&&!history().some(r=>r.key===s.key)){
   const row={key:s.key,time:s.time,id:s.id,until:s.until}
   sessionStorage.setItem('records',JSON.stringify([row,...history()]))
 }
 $('#error').textContent=''
 $('#workspace').hidden=!$('#history').hidden
 const hash=s.id+s.state+s.open
 if(hash!==last){
 last=hash
 const done=s.state==='signed',link=s.url
 $('#filename').textContent=s.title+' · '+s.id
 $('#preview').href=endpoint('pdf',s.key)
 $('#paper').hidden=done
 $('iframe').hidden=!done
 $('iframe').src=done?endpoint('pdf',s.key)+'#zoom=page-width':'about:blank'
 $('#paper').innerHTML=`<div class="row"><b>WISERE</b><div class="spacer"></div><small>BẢN THỬ NGHIỆM / ${s.id}</small></div>
 <h3>${s.title}</h3><div class="meta">${s.clinic} &nbsp; • &nbsp; ${s.created}</div>
 <div class="info"><b><span>Người bệnh</span>${s.name}</b><b><span>Mã hồ sơ</span>KH000128</b><b><span>Ngày sinh</span>12/04/1992</b></div>
 ${para(s)}<div class="signs"><b>BÁC SĨ PHỤ TRÁCH<p>Trần Minh Đức</p></b><b>NGƯỜI BỆNH<p>${s.name}</p></b></div>`
 $('#panel').innerHTML=done?`${icon('circle-check-big')}<h3>Đã nhận chữ ký</h3><span class="status ok">${s.name}</span><p class="hint">${s.time}<br>PDF tải được trong 60 phút. Tải về để giữ bản sao.</p>
 <a class="btn primary" target="_blank" href="${endpoint('pdf',s.key)}">${icon('file-text')} Xem PDF đã ký</a>
 <a class="btn" href="${endpoint('pdf',s.key)}" download="${s.id}.pdf">${icon('download')} Tải PDF</a>`:
 s.state==='waiting'?`<h3>Quét mã để ký</h3><span class="status ${s.open?'ok':''}">${s.open?'Đã mở trên thiết bị ký':'Chờ người bệnh ký'}</span>
 <img id="qr" src="${s.qr}" alt="QR mở phiếu trên điện thoại">
 <b id="time"></b><p class="hint">Dùng camera quét mã trên điện thoại có <b>4G, 5G hoặc Wi-Fi</b>.</p>
 <a class="btn primary" href="${link}" target="_blank">${icon('pen-line')} Ký trên máy tính này</a>
 <button class="btn" id="copy">${icon('copy')} Sao chép liên kết ký</button>`:
 `<h3>${({declined:'Người bệnh đã từ chối',expired:'Mã QR đã hết hạn',saving:'Đang lưu PDF…'})[s.state]}</h3>`
 if(done) icons()
 if(done) $('#panel svg').classList.add('big')
 if(s.state!=='saving')$('#panel').insertAdjacentHTML('beforeend',`<button class="text" id="renew">${icon('refresh-cw')} ${done?'Tạo phiếu thử mới':'Tạo mã QR mới'}</button><p class="hint">Chỉ vẽ nét thử. Không dùng dữ liệu thật. PDF tải được trong 60 phút, dữ liệu lưu một ngày.</p>`)
 if($('#renew'))$('#renew').onclick=()=>update(true)
 if($('#copy'))$('#copy').onclick=async()=>{try{await navigator.clipboard.writeText(s.url);$('#message').textContent='Đã sao chép liên kết'}catch{$('#message').textContent=s.url}}
 $('#message').textContent=''
 icons()
 }
 if($('#time'))$('#time').textContent='Còn '+Math.floor(s.left/60)+':'+String(s.left%60).padStart(2,'0')
 }catch(e){
   $('#loading')?.remove()
   error(e)
   if(!session||fresh||!last||/nhiều mã/.test(e.message)){
     watch=false
     const retry=document.createElement('button')
     retry.className='text';retry.textContent='Thử lại'
     retry.onclick=()=>update(fresh)
     $('#error').append(retry)
   }
 }finally{busy=false}
 }
 $('#active').onclick=()=>{$('#workspace').hidden=false;$('#history').hidden=true;$('#past').className='';$('#active').className='on';update()}
 $('#past').onclick=async()=>{
 $('#workspace').hidden=true;$('#history').hidden=false;$('#past').className='on';$('#active').className=''
 try{const records=history()
 $('#history').innerHTML=records.map(({id,key,time})=>`<div class="row">${icon('file-check')}<div><h4>Phiếu cam kết nhổ răng · ${id}</h4><small>Nguyễn Văn An · ${time}</small></div><div class="spacer"></div><span class="status ok">Đã ký</span><a href="${endpoint('pdf',key)}" target="_blank">Xem PDF</a><a href="${endpoint('pdf',key)}" download>Tải về</a></div>`).join('')||'Chưa có phiếu đã ký.'
 icons()}catch(e){error(e)}
 }
 update(false,true)
 setInterval(()=>{if(session&&watch&&!document.hidden)update()},3000)
}else{
 const key=location.hash.slice(1).split(/[?&/]/)[0],box=$('#mobile')
 const view=(text='Xem bản PDF')=>`<a href="${endpoint('pdf',key)}" target="_blank">${icon('file-text')} ${text}</a>`
 function render(s){
 if(s.state!=='waiting'){
 box.innerHTML=`<article class="center">${s.state==='signed'?'<h3>Đã ký thành công</h3><p class="hint">'+s.name+' · '+s.time+'</p>'+view('Xem PDF đã ký'):s.state==='declined'?'Đã từ chối ký.':'Phiên đã đóng hoặc đang xử lý.'}</article>`
 icons();return
 }
 box.innerHTML=`<article><small>${s.clinic} · ${s.id}</small><h3>${s.title}</h3>
 <p class="hint">${s.name} · 12/04/1992<br>KH000128 · ${s.created}</p>${para(s)}${view()}</article>
 <article><div class="row"><b>Chữ ký người bệnh</b><div class="spacer"></div><button id="clear">Xóa ký lại</button></div>
 <div class="pad"><canvas width="900" height="400"></canvas><span>Ký vào đây</span></div>
 <small>Chỉ vẽ nét thử, không dùng chữ ký thật.</small>
 <label><input type="checkbox" id="agree">Tôi đã đọc và đồng ý với nội dung phiếu này.</label>
 <button class="btn primary" id="submit" disabled>Xác nhận và ký</button>
 <button class="text danger" id="decline">Từ chối ký</button></article>`
 icons()
 const c=$('canvas'),ctx=c.getContext('2d'),submit=$('#submit'),agree=$('#agree')
 let lines=[],pointer=null,sending=false
 function refresh(){
 submit.disabled=sending||!agree.checked||!lines.some(l=>l.length>1)
 $('.pad span').hidden=lines.length>0
 $('#decline').disabled=sending
 }
 function point(e){
 const r=c.getBoundingClientRect()
 return [Math.max(0,Math.min(900,Math.round((e.clientX-r.left)*900/r.width))),Math.max(0,Math.min(400,Math.round((e.clientY-r.top)*400/r.height)))]
 }
 ctx.lineWidth=6;ctx.lineCap='round';ctx.strokeStyle='#183f99'
 c.onpointerdown=e=>{if(pointer!==null||sending)return;pointer=e.pointerId;c.setPointerCapture(pointer);lines.push([point(e)]);refresh()}
 c.onpointermove=e=>{
 if(pointer!==e.pointerId)return
 const l=lines.at(-1),p=point(e),prev=l.at(-1)
 if(Math.hypot(p[0]-prev[0],p[1]-prev[1])<2)return
 ctx.beginPath();ctx.moveTo(...prev);ctx.lineTo(...p);ctx.stroke();l.push(p);refresh()
 }
 c.onlostpointercapture=c.onpointercancel=c.onpointerup=e=>{if(pointer===e.pointerId){pointer=null;lines=lines.filter(l=>l.length>1);refresh()}}
 $('#clear').onclick=()=>{pointer=null;lines=[];ctx.clearRect(0,0,900,400);refresh()}
 agree.onchange=refresh
 async function send(action){
 if(sending)return
 sending=true;refresh();$('#error').textContent=''
 try{render(await api(endpoint(action,key),action==='sign'?{lines:lines.filter(l=>l.length>1),agree:agree.checked}:{}))}
 catch(e){sending=false;refresh();error(e)}
 }
 submit.onclick=()=>send('sign')
 $('#decline').onclick=()=>{if(confirm('Bạn muốn từ chối ký phiếu này?'))send('decline')}
 }
 api(endpoint('open',key),{}).then(render).catch(e=>{box.textContent='';error(e)})
}
