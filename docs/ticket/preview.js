
const $=id=>document.getElementById(id)
const screens=['Travel choice','Bus modes','Bus search','Bus results','Seat map','Bus review','Bus ticket','Train goal','Stations','Train search','Train results','Passenger','Train review','Train ticket']
$('jump').innerHTML=screens.map((s,i)=>`<option value="${i}">${s}</option>`).join('')
$('switcher').onclick=()=>{$('switcher').textContent=$('pair').classList.toggle('alt')?'Show A':'Show B'}
const buses=[
 ['Sooraj Kiran Bus','07:30','13:45','6 h 15 min','AC seater',480],
 ['Neela Tara Bus','09:00','15:30','6 h 30 min','Non-AC seater',390],
 ['Hari Patti Bus','11:15','17:15','6 h','AC seater',450]]
const trains=[
 ['Savera Mail','06:40','11:05','4 h 25 min','02141',300,755],
 ['Nahar Express','10:20','14:35','4 h 15 min','02157',335,800]]
const cities=['Jaipur','Ajmer','Delhi','Agra','Lucknow','Rampur']
const states=['Rajasthan','Rajasthan','Delhi','Uttar Pradesh','Uttar Pradesh','Uttar Pradesh']
const people=['Sunita Devi','Meena Joshi']
const dates=Array.from({length:30},(_,i)=>new Date(2026,11,28+i))
const full=i=>dates[i].toLocaleDateString('en-GB',{weekday:'long',day:'numeric',month:'long'})
const short=i=>dates[i].toLocaleDateString('en-GB',{weekday:'short',day:'numeric',month:'short'})
const position=n=>[0,1].includes(n%4)?'Window':'Aisle'
let page,rail,day,mode,from,to,station,service,seat,person,ac,month,picker,more,msg,extra
function start(n){
  page=n; rail=n>=7; day=[2,9].includes(n)?0:5;mode=0;from=4;to=5;station=n===8?null:0
  service=[3,10].includes(n)?null:1;seat=n===4?null:4;person=n===11?null:0;ac=0
  picker='';extra=false;more=false;msg='';draw()
}
$('jump').onchange=e=>start(+e.target.value)
$('reset').onclick=()=>start(0)
const btn=(label,act,cls='',disabled=false,aria='')=>`<button class="${cls}" data-act="${act}" ${disabled?'disabled':''} ${aria?`aria-label="${aria}"`:''}>${label}</button>`
const pair=(a,b,cls='')=>`<div class="between ${cls}">${a}${b}</div>`
const pick=v=>v?' picked':''
const offset=()=>mode?from*6+to:0
const diff=()=>mode?(offset()%5-2)*40:0
const occupied=()=>[1,2,6,7,12,13,14,19,24,27].map(n=>(n+offset()-1)%28+1)
const goal=()=>mode===1?1:5
const city=()=>rail&&station===1?'Rampur Hat':cities[to]
const route=()=>cities[from]+' → '+city()
const info=()=>(rail?trains:buses)[service??1]
const fare=()=>info()[5+ac]+diff()+(extra?49:0)
const wait=()=>rail&&service===0&&!ac
const travelClass=()=>ac?'AC three-tier · 3A':'Sleeper · SL'
const caption=()=>mode===2?'Choose your route and date':rail?'Rampur · Sat, 2 Jan · Sunita · Sleeper ≤ ₹400':'Goal · '+cities[from]+' to '+cities[to]+' · '+short(goal())
function times(t){
 return `<div class="time"><b>${t[1]}${rail?'<small>LKO</small>':''}</b><small>${t[3]}</small><b>${t[2]}${rail?`<small>${station?'RPH':'RMU'}</small>`:''}</b></div>`
}
const option=(name,desc,yes,action)=>btn(pair(`<div><strong>${name}</strong><small>${desc}</small></div>`,`<strong class="green">${yes?'✓':'○'}</strong>`),action,'option'+pick(yes))
const editRow=(k,v,i)=>pair(`<div><small>${k}</small><b>${v}</b></div>`,btn('Edit','edit:'+i,'link',false,'Edit '+k),'line rule')
function entry(){
 if(page===-1)return `<div class="welcome">${sun}<h3>What would you like to practise?</h3>${btn(vehicle(false)+'Book a ticket','home','tile')}</div>`
 return `<div class="backdrop" aria-hidden="true"></div><div class="sheet"><h3>How would you like to travel?</h3><div class="choices">${btn(vehicle(false)+'Bus','bus','tile')}${btn(vehicle(true)+'Train','rail','tile railChoice')}</div>${btn('Close','close','outline full')}</div>`
}
function calendar(){
 const first=new Date(2026,11+month,1)
 return '<div class="between">'+btn('‹','month:0','outline',!month,'Previous month')+`<b>${month?'January 2027':'December 2026'}</b>`+btn('›','month:1','outline',!!month,'Next month')+'</div>'+
 '<div class="cal">'+['Su','Mo','Tu','We','Th','Fr','Sa'].map(d=>`<small>${d}</small>`).join('')+'<span></span>'.repeat(first.getDay())+Array.from({length:31},(_,i)=>{
  const k=i+(month?4:-27)
  return btn(i+1,'day:'+k,(k===0?'today':'')+pick(k===day),k<0||k>29,k>=0&&k<30?full(k):'Unavailable')
 }).join('')+'</div><p>Today is underlined. Choose within 30 days.</p><b>'+full(day)+'</b>'
}
function locations(){
 const rows=rail?['Rampur','Rampur Hat']:cities
 return `<input type="search" aria-label="Search" placeholder="${rail?'Station name or code':'City or state'}"><div class="locations">`+rows.map((name,i)=>{
  const code=rail?['RMU','RPH'][i]:''
  const selected=rail?station===i:(picker==='from'?from:to)===i
  return btn(pair(`<div><strong>${name}</strong><small>${rail?['Uttar Pradesh','West Bengal'][i]:states[i]}</small></div>`,`<b>${code}　${selected?'✓':'○'}</b>`),'loc:'+i,'line'+pick(selected))
 }).join('')+'<p hidden>No match. Try a shorter name.</p></div>'
}
function search(){
 const loc=(k,v)=>mode===2||rail&&k==='To'?btn(`<small>${k}</small><strong>${v}</strong>　⌄`,rail?'edit:8':'open:'+k.toLowerCase(),'line'):`<div class="line"><small>${k}</small><strong>${v}</strong></div>`
 return `<div class="route"><i class="track"></i><div>${loc('From',cities[from]+(rail?' · LKO':''))}${loc('To',city()+(rail?station?' · RPH':' · RMU':''))}</div>${mode===2?btn('⇅ Swap','swap','outline'):vehicle(rail,true)}</div>`+
 pair(`<div><small>Travel date</small><b>${full(day)}</b></div>`,btn('Calendar','calendar','link'))+
 '<div class="choices classes">'+btn('Today','day:0','outline'+pick(day===0))+btn('Tomorrow','day:1','outline'+pick(day===1))+'</div>'+
 '<div class="dates">'+dates.map((d,i)=>btn(`<small>${d.toLocaleDateString('en-GB',{weekday:'short'})}</small><strong>${d.getDate()}</strong><small>${i<4?'Dec':'Jan'}</small>`,'day:'+i,'day'+pick(day===i),false,full(i))).join('')+'</div>'
}


function results(b){
 const top=pair(`<div><b>${route()}</b><small>${full(day)}</small></div>`,btn('Edit date','edit:'+(rail?9:2),'link'))
 if(rail)return top+trains.map((t,i)=>{
  const cls=[0,1].map(j=>{
    const yes=service===i&&ac===j,waiting=!i&&!j
    return btn(`<b>${yes?'✓ ':''}${j?'3A · AC three-tier':'SL · Sleeper'}</b><strong>₹${t[5+j]}</strong><span class="${waiting?'warn':'green'}">${waiting?'WL 24 · Waiting list':[[18,6],[12,4]][i][j]+' available'}</span>`,'class:'+(2*i+j),'class'+pick(yes))
  }).join('')
  return `<div class="trip">${pair(`<b>${t[0]}</b>`,`<small>${t[4]}</small>`)}${b?`<div>LKO ${t[1]} → ${t[2]} ${station?'RPH':'RMU'} · ${t[3]}</div>`:times(t)}<div class="choices classes">${cls}</div></div>`
 }).join('')
 return top+buses.map((t,i)=>{
  const price=i===2?'Sold out':'₹'+(t[5]+diff())
  const name=(service===i?'✓ ':'')+t[0]
  const title=pair(`<b>${name}</b>`,`<strong>${price}</strong>`)
  return btn((b?pair(`<strong>${t[1]} → ${t[2]}</strong>`,`<strong>${price}</strong>`)+`<b>${name} · ${t[3]}</b>`:title+times(t))+pair(`<small>${t[4]}</small>`,`<b class="green">${i===2?'Full':(28-occupied().length)+' seats free'}</b>`),'service:'+i,'trip'+pick(service===i))
 }).join('')
}
function seatMap(){
 return pair(`<b>${info()[0]}</b>`,`<b>${info()[1]} · ₹${fare()}</b>`)+`<div class="between note"><b>□ Free</b><b>× Taken</b><b>✓ Selected</b></div>`+
 '<div class="bus">'+pair('<b>↑ Front</b>','<b>Driver ⊕</b>')+Array.from({length:7},(_,i)=>'<div class="row">'+Array.from({length:4},(_,j)=>{
  const n=i*4+j+1,taken=occupied().includes(n)
  return btn((taken?'×':seat===n?'✓':'')+n,'seat:'+n,'seat'+(taken?' taken':'')+pick(seat===n),false,`Seat ${n}, ${position(n)}, ${taken?'taken':seat===n?'selected':'free'}`)
 }).join('')+'</div>').join('')+'</div>'
}
function review(){
 const t=info()
 return `<strong>${route()}</strong>`+editRow('Travel date',full(day),rail?9:2)+editRow(rail?'Train':'Bus',t[0]+(rail?' · '+t[4]:'')+`<br>${t[1]} → ${t[2]}`,rail?10:3)+
 (rail?editRow('Boarding at Lucknow · LKO',travelClass()+' · '+(wait()?'WL 24':'Available'),10)+editRow('Passenger',people[person],11):editRow('One passenger','Seat '+seat+' · '+position(seat),4))+
 pair('Base fare','₹'+(fare()-(rail?20:extra?49:0)),'line rule')+
 (rail?pair('Booking fee','₹20'):btn(pair((extra?'☑':'☐')+' Optional insurance','₹49'),'insurance','line'+pick(extra)))+
 pair('<strong>Total</strong>',`<strong>₹${fare()}</strong>`,'line rule')
}
const brand=()=>rail?'Meri Rail':'Chalo Bus'
function ticket(){
 const t=info()
 return `<div class="ticket"><div class="hero">${pair(`<div><b>${brand()}</b><h3>${route()}</h3></div>`,vehicle(rail,true))}<b>${full(day)}</b>${times(t)}</div><div>${pair('<b>✓ Confirmed</b>',`<strong>₹${fare()}</strong>`)}${pair(rail?'Train':'Bus',`<b>${t[0]}${rail?' · '+t[4]:''}</b>`)}${rail?pair('Passenger','<b>Sunita Devi</b>')+pair('Class','<b>Sleeper · SL</b>'):''}</div><div class="stub"><small>${rail?'Coach and berth':'Your seat'}</small><h3>${rail?service?'S2 · Berth 42':'S3 · Berth 36':seat+' · '+position(seat)}</h3><small>${rail?'Practice PNR MR-SIM-'+t[4]:'Reference CB-SIM-'+seat}</small></div></div><b class="block">Practice only · Not valid for travel</b>`
}
function mistake(){
 if(rail&&station===1)return ['Rampur Hat is in West Bengal. Your destination is Rampur in Uttar Pradesh.',8]
 if(mode!==2&&day!==goal())return [`That ticket would be for ${full(day)}. Your journey is on ${full(goal())}.`,rail?9:2]
 if(wait())return ['WL 24 means 24th on the waiting list. A berth isn’t guaranteed.',10]
 if(ac)return ['This fare is above ₹400. Compare Sleeper fares.',10]
 if(rail&&person===1)return ['The ticket would be for Meena Joshi. Sunita Devi is travelling.',11]
 if(extra&&mode===0)return ['You would pay ₹49 extra for insurance.',5]
}
function scene(b){
 const total='₹'+fare()
 if(picker==='calendar')return ['Choose a travel date',calendar(),'Use the arrows to change the month.','Close calendar']
 if(picker||page===8)return [rail?'Where are you going?':picker==='from'?'From city':'To city',locations(),rail?'Look for Rampur in Uttar Pradesh.':'Choose a city to update your route.',rail?'Choose date':'','',station===null]
 switch(page){
 case 1:return ['How would you like to practise?',['Teach me','Give me a task','Let me explore'].map((name,i)=>option(name,['A good first trip. I’ll guide you.','Try a route and check it together.','Choose the cities and travel day.'][i],mode===i,'mode:'+i)).join('')+`<div class="box"><small>Your journey</small><strong>${route()}</strong>${mode===2?'':`<div>${full(goal())}</div>`}</div>`,'You can choose how much help you get.','Start']
 case 7:return ['Your train journey',`<div class="ticket"><div class="hero">${vehicle(true)}<h3>Lucknow → Rampur</h3>Uttar Pradesh · Saturday, 2 January</div><div><strong>Sunita Devi</strong><br>One confirmed Sleeper berth<br>Up to ₹400 including fees</div></div>`,'Look for a seat that’s available.','Choose station']
 case 2:case 9:return ['Plan your journey',search(),mode===2?'Any day in the next 30 days is fine.':day===goal()?'That’s the day for this journey.':'Your trip is on '+full(goal())+'.',rail?'Search trains':'Search buses']
 case 3:case 10:return [rail?'Choose a travel class':'Choose a bus',results(b),rail?(ac?'This fare is above ₹400. Compare Sleeper.':wait()?'WL 24 means 24th on the waiting list. A berth isn’t confirmed.':'WL means waiting list. A berth isn’t guaranteed.'):'Compare the departure time and fare.',rail?'Choose passenger':'Choose seat',service===null?'':total,service===null]
 case 4:return ['Choose your seat',seatMap(),'Seats beside the blue windows are window seats.','Continue',seat?`Seat ${seat} · ${position(seat)}<br>${total}`:total,!seat]
 case 11:return ['Who is travelling?',`<div class="route"><div><strong>${info()[0]}</strong><br>${travelClass()} · ${total}</div></div>`+people.map((p,i)=>option(p,'Saved practice passenger',person===i,'person:'+i)).join(''),'This journey is for Sunita Devi.','Review journey','',person===null]
 case 5:case 12:return ['Check your booking',review(),extra?'Insurance adds ₹49 to your total.':'You can edit a choice before paying.','Continue to payment',total]
 case 14:return ['Seekho Pay',`<div class="box"><small>Paying</small><strong>${brand()}</strong><p>${route()}</p><div class="line rule">Amount</div><h3>${total}</h3><div class="line rule">Practice Bank •• 4821</div></div><p>This preview skips the practice keypad. No money moves.</p>`,'Check the name and the amount.','Simulate payment · '+total]
 case 15:return ['What would have happened?',`<div class="box"><strong>${mistake()[0]}</strong><p>You can go back and change that choice.</p></div>`,'This was practice. Nothing was booked.','Go back and change it']
 default:return ['Your ticket is ready',ticket(),'Check your travel date and departure time.','Practise again']
 }
}


const mic='<i class="mic"><svg aria-hidden="true" viewBox="0 0 24 24" width="24" fill="none" stroke="#17302b" stroke-width="2"><rect x="9" y="2" width="6" height="13" rx="3"/><path d="M5 11a7 7 0 0 0 14 0M12 18v4"/></svg></i>'
function book(b){
 if(page<=0)return entry()
 const [title,body,hint,label,summary,disabled]=scene(b)
 const detail=page===10?'SL is Sleeper. 3A is air-conditioned three-tier. Prices include the ₹20 fee.':page===4?'The two middle seats in each row are next to the aisle.':page===9||page===2?'The green date is your selection. Calendar shows the whole month.':'Tap Back to revisit your choice. This preview uses written guidance.'
 const foot=label?`<div class="foot">${summary?`<b>${summary}</b>`:''}${btn(label,'next','primary',disabled)}</div>`:''
 return `<div class="bar">${btn('← Back','back')}<b>Practice only</b>${btn('Close','home')}</div>
 ${[1,6,7,13,14,15].includes(page)?'':`<div class="goal">${caption()}</div>`}
 <div class="brand"><b>${title}</b>${b||[2,6,7,9,13].includes(page)||page>=14?'':vehicle(rail,true)}</div>
 <div class="content">${body}</div>${foot}
 ${btn(sun+`<span aria-live="polite">${msg||hint}${more?`<small>${detail}</small>`:''}</span>`+mic,'hint','help')}`
}
function draw(keep=false){
 $('jump').value=page>13?rail?12:5:Math.max(0,page)
 document.querySelectorAll('article').forEach((el,i)=>{
  const scroll=keep?el.querySelector('.content')?.scrollTop:0
  const focus=el.contains(document.activeElement)?document.activeElement.dataset.act:null
  el.className=[i?'b':'a',rail?'rail':'',page===0?'sheetOpen':'',page===14?'pay':''].join(' ')
  el.innerHTML=book(i)
  if(el.querySelector('.content'))el.querySelector('.content').scrollTop=scroll||0
  const dates=el.querySelector('.dates')
  if(dates)dates.scrollLeft=day*64-96
  if(focus&&keep)el.querySelector(`[data-act="${focus}"]`)?.focus({preventScroll:true})
 })
}
$('pair').oninput=e=>{
 if(e.target.type!=='search')return
 document.querySelectorAll('.locations').forEach(list=>{
  list.previousElementSibling.value=e.target.value
  let count=0
  for(const row of list.querySelectorAll('button')){
   row.hidden=!row.textContent.toLowerCase().includes(e.target.value.toLowerCase().trim())
   if(!row.hidden)count++
  }
  list.querySelector('p').hidden=!!count
 })
}
$('pair').onclick=e=>{
 const button=e.target.closest('button')
 if(!button)return
 const [act,value]=button.dataset.act.split(':'),n=Number(value)
 const prev=page
 msg=''
 if(act!=='hint')more=false
 switch(act){
 case 'home':return start(0)
 case 'close':return start(-1)
 case 'rail':start(7);station=null;person=null;day=0;service=null;break
 case 'bus':start(1);day=0;seat=null;service=null;break
 case 'hint':more=!more;break
 case 'back':
  if(picker)picker=''
  else if([1,7,6,13].includes(page))return start(0)
  else if(page>=14)page=rail?12:5
  else page--
  break
 case 'next':
  if(picker)picker=''
  else if([6,13].includes(page))return start(0)
  else if([5,12].includes(page))page=14
  else if(page===14)page=mistake()?15:rail?13:6
  else if(page===15)page=mistake()[1]
  else page++
  break
 case 'edit':page=n;break
 case 'mode':mode=n;[from,to]=[[4,5],[0,1],[2,0]][mode];seat=null;day=0;service=null;extra=false;break
 case 'open':picker=value;break
 case 'swap':[from,to]=[to,from];seat=null;service=null;break
 case 'loc':
  if(rail){station=n;if(n)msg='Rampur Hat is in West Bengal.'}
  else{
   if(picker==='from'){if(to===n)to=from;from=n}
   else{if(from===n)from=to;to=n}
   picker='';seat=null;service=null
  }
  break
 case 'calendar':month=day>3?1:0;picker='calendar';break
 case 'month':month=n;break
 case 'day':day=n;picker='';break
 case 'service':
  if(n===2)msg='That bus is full. Both earlier buses have seats.'
  else{if(service!==n)seat=null;service=n}
  break
 case 'class':service=Math.floor(n/2);ac=n%2;break
 case 'seat':if(occupied().includes(n))msg='That seat is taken. Try one without a cross.';else seat=n;break
 case 'person':person=n;if(n)msg='Meena is selected. The journey is for Sunita Devi.';break
 case 'insurance':extra=!extra;break
 }
 draw(prev===page)
}
start(Number(location.hash.slice(1))||0)

