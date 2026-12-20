const $=s=>document.querySelector(s)
const answer=$('#answer'),statusLine=$('#status'),dialog=$('dialog'),content=$('#content')
const speech=window.SpeechRecognition||window.webkitSpeechRecognition
const saved=new Set(JSON.parse(localStorage.getItem('triet.saved')||'[]'))
const done=new Set(JSON.parse(localStorage.getItem('triet.done')||'[]'))
let bank=[],i=0,busy=false,rec,timer,follow='',applied=false
let exam=null
let theoryIndex=0
$('#variant').onclick=()=>show(i,'',(theoryIndex+1)%bank[i].theory.length)
function examMode(on){
 for(const selector of ['nav','#saved','.bottom','#apply','#variant','#probe'])$(selector).hidden=on
 $('#exam').textContent=on?'Thoát thi thử':'Thi thử · 2 câu chính'
 $('#round').textContent=on?'Mục '+exam.pair.map(n=>bank[n].number).join(' và ')+' · Hỏi phụ sau hai câu':''
}
function leaveExam(){
 const original=exam.original
 exam=null
 examMode(false)
 show(original)
}
$('#exam').onclick=()=>{
 if(exam)return leaveExam()
 const first=Math.floor(Math.random()*bank.length)
 const second=(first+1+Math.floor(Math.random()*(bank.length-1)))%bank.length
 exam={original:i,pair:[first,second],results:new Map(),asked:new Set()}
 examMode(true)
 show(first)
}
function advanceExam(data){
 const actions=$('#examActions')
 actions.replaceChildren()
 actions.hidden=false
 const button=(label,action)=>{add(actions,'button',label).onclick=action}
 if(!applied)exam.results.set(i,data)
 else exam.asked.add($('#question').textContent)
 if(exam.results.size===1){
  button('Sang câu chính 2',()=>show(exam.pair[1]))
  return
 }
 for(const n of exam.pair){
  const result=exam.results.get(n)
  for(const [label,q] of [['Hỏi phụ',result.probe],['Vận dụng AI',result.next]]){
   if(!exam.asked.has(q))button(label+' · Mục '+bank[n].number,()=>show(n,q))
  }
 }
 button('Kết thúc thi',()=>{
  modal('Hoàn thành 2 câu chính · '+exam.asked.size+' câu phụ')
  for(const n of exam.pair){
   add(content,'h3','Mục '+bank[n].number+' · '+bank[n].title)
   add(content,'p',exam.results.get(n).tip)
  }
  leaveExam()
 })
}
function add(parent,tag,text){
 const el=document.createElement(tag)
 el.textContent=text
 parent.append(el)
 return el
}
function lock(){
 for(const b of document.querySelectorAll('button'))b.disabled=busy||!!rec&&b.id!=='mic'
 $('#mic').disabled=busy||!speech
 $('#submit').disabled=busy||!!rec||!answer.value.trim()
 $('#hear').disabled=busy||!!rec||!window.speechSynthesis
 answer.readOnly=busy||!!rec
}
function track(){
 const count=bank.filter(x=>done.has(x.id+'@'+x.version)).length
 $('#progress').textContent=count+' / '+bank.length+' mục đã luyện'
 $('progress').max=bank.length
 $('progress').value=count
 $('#star').textContent=saved.has(bank[i].id)?'★ Đã lưu':'☆ Lưu câu'
 $('#saved').textContent='Ôn lại ('+bank.filter(x=>saved.has(x.id)).length+')'
}
function stopTimer(){clearInterval(timer);$('#timer').hidden=true}
function show(n,q='',variant){
 stopTimer()
 window.speechSynthesis?.cancel()
 i=(n+bank.length)%bank.length
 const item=bank[i]
 applied=!!q
 $('#examActions').hidden=true
 if(!applied)theoryIndex=variant??(exam?Math.floor(Math.random()*item.theory.length):0)
 const probe=item.probes.includes(q)
 const label=applied?(probe?'Hỏi phụ · AI biên soạn theo đề cương':'Vận dụng · Tình huống giả định do AI tạo'):'Lý thuyết '+(theoryIndex+1)+'/3 · AI biên soạn theo đề cương'
 $('#tag').textContent=(exam?(applied?'Thi thử':'Câu chính '+(exam.pair.indexOf(i)+1)+'/2')+' · ':'')+'Mục '+item.number+' · '+label
 $('#question').textContent=q||item.theory[theoryIndex]
 $('#ref').textContent=item.source+' · tr. '+item.page
 $('#source').textContent='Ý chính · tr. '+item.page
 $('#mainQ').hidden=!applied
 answer.value=''
 $('article').hidden=true
 statusLine.textContent=speech?'':'Trình duyệt chưa hỗ trợ nhận giọng nói. Thử mở bằng Google Chrome hoặc nhập bằng bàn phím.'
 track();lock();window.scrollTo(0,0)
}
function modal(title){
 $('dialog h2').textContent=title
 content.replaceChildren()
 dialog.showModal()
 dialog.scrollTop=0
}
function list(onlySaved){
 modal(onlySaved?'Câu đã lưu':'Ngân hàng câu hỏi')
 bank.forEach((x,n)=>{
 if(onlySaved&&!saved.has(x.id))return
 const b=add(content,'button',(done.has(x.id+'@'+x.version)?'✓ ':'')+x.number+'. '+x.title+' · tr. '+x.page)
 b.title=x.source
 if(n===i)b.className='current'
 b.onclick=()=>{dialog.close();show(n)}
 })
 if(!content.children.length)content.textContent='Chọn ☆ Lưu câu để ôn lại tại đây.'
}
$('#list').onclick=()=>list(false)
$('#saved').onclick=()=>list(true)
$('#close').onclick=()=>dialog.close()
$('#star').onclick=()=>{
 const id=bank[i].id
 if(saved.has(id))saved.delete(id);else saved.add(id)
 localStorage.setItem('triet.saved',JSON.stringify([...saved]));track()
}
$('#source').onclick=async()=>{
 const item=bank[i]
 modal('Ý chính · '+item.source)
 add(content,'strong',item.title)
 add(content,'p','Ý chấm được biên soạn theo ảnh. Chỉ xét ý liên quan đến câu đang hỏi.')
 if(item.note)add(content,'p','Lưu ý · '+item.note)
 const ul=add(content,'ul','')
 for(const point of item.points)add(ul,'li',point)
 const details=add(content,'details','')
 add(details,'summary','Trích nguyên văn từ ảnh · trang '+item.page)
 try{
 const pages=await (await fetch('/source/'+encodeURIComponent(item.id))).json()
 for(const p of pages){
  add(details,'small','Mục '+item.number+' · Trang '+p.page)
  add(details,'blockquote',p.quote)
 }
 }catch{add(details,'p','Không tải được bản trích.')}
}
$('#draw').onclick=()=>{
 show(Math.floor(Math.random()*bank.length))
 const end=Date.now()+300000
 $('#timer').hidden=false
 function tick(){
 const t=Math.max(0,Math.ceil((end-Date.now())/1000))
 $('#timer span').textContent=t?'Chuẩn bị trên giấy · '+Math.floor(t/60)+':'+String(t%60).padStart(2,'0'):'Hết giờ chuẩn bị'
 if(!t)clearInterval(timer)
 }
 tick();timer=setInterval(tick,1000)
}
$('#ready').onclick=()=>{stopTimer();answer.focus()}
$('#next').onclick=()=>show(i+1)
$('#back').onclick=()=>show(i-1)
$('#mainQ').onclick=()=>show(i,'',theoryIndex)
$('#hear').onclick=()=>{
 speechSynthesis.cancel()
 const msg=new SpeechSynthesisUtterance($('#question').textContent)
 msg.lang='vi-VN';msg.rate=.92
 msg.onerror=()=>{statusLine.textContent='Không phát được giọng đọc. Hãy xem câu hỏi trên màn hình.'}
 speechSynthesis.speak(msg)
}
let micFinish
const speechErrors={
 'no-speech':'Không phát hiện lời nói (no-speech).',
 'audio-capture':'Không thu được âm thanh từ mic (audio-capture).',
 'not-allowed':'Quyền micro bị từ chối (not-allowed).',
 'service-not-allowed':'Dịch vụ nhận giọng nói bị chặn (service-not-allowed).',
 'network':'Lỗi mạng khi nhận giọng nói (network).',
 'language-not-supported':'Ngôn ngữ vi-VN chưa được hỗ trợ (language-not-supported).',
 'aborted':'Phiên nhận giọng nói đã bị hủy (aborted).'
}
$('#mic').onclick=()=>{
 if(rec){
  const active=rec
  try{active.stop()}catch{micFinish?.();try{active.abort()}catch{};return}
  setTimeout(()=>{if(rec===active){micFinish?.();try{active.abort()}catch{}}},1200)
  return
 }
 window.speechSynthesis?.cancel()
 stopTimer()
 const draft=answer.value,before=draft.trim()
 let error=false,hasResult=false,hasFinal=false,current,startTimer,idleTimer
 const chromeHint=' Thử mở bằng Google Chrome hoặc nhập bằng bàn phím.'
 const clearStart=()=>{clearTimeout(startTimer);startTimer=null}
 function finish(){
  if(rec!==current)return
  clearStart()
  clearTimeout(idleTimer)
  rec=null;micFinish=null;$('#mic').classList.remove('active');$('#mic span').textContent='Nhấn để nói'
  if(!error){
   statusLine.textContent=hasResult
    ?(hasFinal?'Kiểm tra bản ghi trước khi gửi.':'Chỉ có bản tạm, chưa chốt. Kiểm tra bản ghi trước khi gửi.'+chromeHint)
    :'Mic đã chạy nhưng không nhận được kết quả giọng nói.'+chromeHint
  }
  lock()
 }
 try{
  current=rec=new speech()
  micFinish=finish
  current.lang='vi-VN';current.continuous=true;current.interimResults=true
  function listening(message){
   if(rec!==current||hasResult)return
   clearStart()
   statusLine.textContent=message
   clearTimeout(idleTimer)
   idleTimer=setTimeout(()=>{
    if(rec!==current||hasResult)return
    statusLine.textContent='Đã khởi động nhưng sau 10 giây vẫn chưa có chữ. Nhấn Dừng nói rồi thử lại.'+chromeHint
   },10000)
  }
  current.onstart=()=>listening('Đã khởi động nhận giọng. Đang chờ âm thanh…')
  current.onaudiostart=()=>listening('Đang thu âm. Hãy nói tiếng Việt…')
  current.onspeechstart=()=>listening('Đã phát hiện lời nói. Đang chờ chuyển thành chữ…')
  current.onresult=e=>{
   if(rec!==current)return
   clearStart()
   let finalText='',interimText=''
   for(const r of e.results){
    const t=(r[0]?.transcript||'').trim()
    if(!t)continue
    if(r.isFinal)finalText+=(finalText?' ':'')+t
    else interimText+=(interimText?' ':'')+t
   }
   const spoken=[finalText,interimText].filter(Boolean).join(' ')
   if(!spoken)return
   hasResult=true;hasFinal=!!finalText&&!interimText
   clearTimeout(idleTimer)
   answer.value=(before?before+' '+spoken:spoken).slice(0,3500)
   statusLine.textContent=interimText?'Đang nghe (tạm)…':'Đang nghe (đã chốt)…'
  }
  current.onerror=e=>{
   if(rec!==current)return
   clearStart()
   error=true
   const code=e?.error||'unknown'
   const detail=speechErrors[code]||('Lỗi nhận giọng nói ('+code+').')
   statusLine.textContent=detail+chromeHint
   finish()
  }
  current.onend=finish
  current.start();lock();$('#mic').classList.add('active');$('#mic span').textContent='Dừng nói'
  statusLine.textContent='Đang chờ trình duyệt khởi động mic…'
  startTimer=setTimeout(()=>{
   if(rec!==current)return
   error=true
   statusLine.textContent='Không nhận được sự kiện khởi động từ SpeechRecognition (hết 4 giây chờ). Chưa thể kết luận thiếu quyền mic.'+chromeHint
   finish()
   try{current.abort()}catch{}
  },4000)
 }catch(err){
  error=true;finish()
  statusLine.textContent='Không bật được mic ('+(err?.name||'start-failed')+').'+chromeHint
 }
}
answer.oninput=lock
$('#retry').onclick=()=>{$('article').hidden=true;$('#examActions').hidden=true;answer.focus();answer.select();statusLine.textContent='Sửa câu trả lời rồi gửi lại.'}
$('#apply').onclick=()=>show(i,follow)
$('#submit').onclick=async()=>{
 if(busy||rec||!answer.value.trim())return
 busy=true;lock();stopTimer();$('article').hidden=true
 $('#examActions').hidden=true
 statusLine.textContent='AI đang đối chiếu với ý chính…'
 try{
 const item=bank[i]
 const res=await fetch('/grade',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({id:item.id,answer:answer.value,question:$('#question').textContent})})
 const {data,usage,error,model,provider,failures}=await res.json()
 if(!res.ok){statusLine.textContent=error||'Chưa chấm được. Hãy thử lại.';return}
 const box=$('#feedback')
 box.replaceChildren()
 for(const [key,label,empty] of [['right','Điểm đúng','Chưa ghi nhận ý đúng.'],['missing','Còn thiếu','Không ghi nhận ý thiếu.'],['wrong','Cần sửa','Không phát hiện ý sai.'],['tip','Gợi ý nói lại','']]){
 add(box,'h3',label);add(box,'div',data[key]||empty)
 }
 follow=data.next
 $('#probe').onclick=()=>show(i,data.probe)
 if(exam)advanceExam(data)
 $('#apply').textContent=applied&&!item.probes.includes($('#question').textContent)?'Tình huống khác':'Luyện vận dụng'
 $('#usage').textContent=usage?'Token lượt này · vào '+usage.input_tokens+' (đã lưu đệm '+usage.cached_input_tokens+') · ra '+usage.output_tokens:'Không có số liệu token.'
 $('article').hidden=false
 statusLine.textContent=[...(failures||[]),provider,model,'Đối chiếu lại với đề cương.'].filter(Boolean).join(' · ')
 done.add(item.id+'@'+item.version);localStorage.setItem('triet.done',JSON.stringify([...done]));track()
 $('article').scrollIntoView({block:'nearest'})
 }catch{statusLine.textContent='Mất kết nối máy chủ. Câu trả lời vẫn còn, chưa có đánh giá mới.'}
 finally{busy=false;lock()}
}
busy=true;lock()
fetch('/bank',{cache:'no-store'}).then(r=>r.json()).then(data=>{
 if(data.map(x=>x.number).join(',')!=='3,4,5,6,8,10,11,13'||data.some(x=>!x.theory||!x.probes)){
  statusLine.textContent='Máy chủ đang dùng sai đề cương. Hãy khởi động lại OralExam và tải lại trang.'
  return
 }
 bank=data;busy=false;show(0)
}).catch(()=>{statusLine.textContent='Không tải được ngân hàng câu. Hãy kiểm tra máy chủ và tải lại.'})
