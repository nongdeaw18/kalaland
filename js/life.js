// V17: story keys and the NPC/choice bindings live in seed-data.json.
const pathKey=n=>'life'+n
const chapter=()=>cfg.paths?.[p.ev]?Number(p.ev.slice(4)):0
const dual=n=>[9,11,13,16].includes(n)
const privateRoom=n=>[26,27,29,30,32].includes(n)
function life(){
 return p.life??={karma:0,lowest:0,proof:0,help:0,classes:0,lang:0,streak:0,school:[],wage:0,worked:0,actions:0,seen:{},queue:[],log:[],cast:[]}
}
function logLife(text){
 const s=life();s.log.unshift([p.day,text]);s.log.length=Math.min(80,s.log.length)
}
function changeK(v){
 const s=life();s.karma=Math.max(-100,Math.min(100,s.karma+v));s.lowest=Math.min(s.lowest,s.karma)
}
function moodPath(){
 const s=life(),k=s.karma
 return s.lowest<=-20&&k>=20?'ชีวิตยังเริ่มใหม่ได้เสมอ':k>=80?'ชีวิตรุ่งโรจน์':k>=40?'คนดีมีอนาคต':k>=10?'เริ่มสร้างตัว':k<=-80?'เส้นทางมืด':k<=-40?'ชีวิตตกต่ำ':k<=-10?'เริ่มถลำลึก':'ชีวิตทั่วไป'
}
function plan(n,delay,from=0){
 const s=life()
 if(!n||!cfg.events[pathKey(n)]?.[0]||s.queue.some(q=>q.n===n)||p.day+delay>100)return
 s.queue.push({n,due:p.day+delay,from})
}
function workStory(o){
 const s=life()
 s.actions++
 if(privateInvite(o)){s.private=true;plan([26,27,29][rand(3)],1)}
 else if(o.kind==='danger'){s.hazard=p.day;plan([8,25,28][rand(3)],2)}
 else if(o.kind==='gold')plan(50,3)
 else if(s.actions===1)plan(2,1)
}
function studyLadderTier(){
 const s=life();
 const cls=Number(s.classes||0), iq=Number(p?.iq||0), hasDeg=!!s.degree;
 if((cls>=20||hasDeg)&&iq>=98){
  return {tier:5,name:'ขั้น 5 · ปัญญาชนระดับท็อป',nextText:'ถึงระดับสูงสุดแล้ว!',payBonusPct:25,goldChanceBonus:40,scamReducePct:50,goodEvBonus:40,badEvReduce:25,dailyRiskDrop:4,consultChance:30,consultMin:2500,consultMax:5500,summary:'ค่าจ้าง +25% · งานทอง +40% · ลดบิด -50% · ลดเสี่ยง -4%/วัน · งานที่ปรึกษา +2,500–5,500 K$'};
 }
 if(cls>=14&&iq>=92){
  return {tier:4,name:'ขั้น 4 · ผู้เชี่ยวชาญระดับสูง',nextText:'ขั้นต่อไป: เรียน 20 ครั้ง (หรือจบ ป.ตรี) + 🧠 ≥ 98',payBonusPct:18,goldChanceBonus:30,scamReducePct:45,goodEvBonus:30,badEvReduce:20,dailyRiskDrop:3,consultChance:25,consultMin:1600,consultMax:3600,summary:'ค่าจ้าง +18% · งานทอง +30% · ลดบิด -45% · ลดเสี่ยง -3%/วัน · มีสิทธิ์รับคูปองเคลียร์เสี่ยงฟรี'};
 }
 if(cls>=9&&iq>=80){
  return {tier:3,name:'ขั้น 3 · มืออาชีพสายความรู้',nextText:'ขั้นต่อไป: เรียน 14 ครั้ง + 🧠 ≥ 92',payBonusPct:12,goldChanceBonus:25,scamReducePct:30,goodEvBonus:24,badEvReduce:15,dailyRiskDrop:2,consultChance:22,consultMin:1200,consultMax:2800,summary:'ค่าจ้าง +12% · งานทอง +25% · ลดเสี่ยง -2%/วัน · งานที่ปรึกษา +1,200–2,800 K$'};
 }
 if(cls>=5&&iq>=65){
  return {tier:2,name:'ขั้น 2 · เด็กทุนเฉพาะทาง',nextText:'ขั้นต่อไป: เรียน 9 ครั้ง + 🧠 ≥ 80',payBonusPct:6,goldChanceBonus:18,scamReducePct:25,goodEvBonus:18,badEvReduce:12,dailyRiskDrop:0,consultChance:0,consultMin:0,consultMax:0,summary:'ค่าจ้าง +6% · อีเวนต์ดี +18% · อีเวนต์ร้าย -12% · ลุ้นรับของขวัญ/ไอเทมเสริมฟรี'};
 }
 if(cls>=2||iq>=50){
  return {tier:1,name:'ขั้น 1 · ผู้ใฝ่รู้',nextText:'ขั้นต่อไป: เรียน 5 ครั้ง + 🧠 ≥ 65',payBonusPct:0,goldChanceBonus:15,scamReducePct:20,goodEvBonus:10,badEvReduce:8,dailyRiskDrop:0,consultChance:0,consultMin:0,consultMax:0,summary:'งานทอง/สายขาว +15% · ลดโดนบิด -20% · ลุ้นทุนคืน/โบนัสดวงตอนเรียน'};
 }
 return {tier:0,name:'ขั้น 0 · เริ่มต้น',nextText:'ขั้นต่อไป: เรียน 2 ครั้ง หรือ 🧠 ≥ 50',payBonusPct:0,goldChanceBonus:0,scamReducePct:0,goodEvBonus:0,badEvReduce:0,dailyRiskDrop:0,consultChance:0,consultMin:0,consultMax:0,summary:'เริ่มเรียนหนังสือเพื่อสะสม 🧠 และปลดล็อกงานดี/ของดีเป็นขั้นบันได'};
}
function lifeMorning(locked){
 const s=life()
 if(s.lastStudy<p.day-1)s.streak=0
 if(s.house&&!locked)p.energy=clamp(p.energy+3)
 if(s.wage&&!locked&&!noWork()&&!p.fainted){
  p.cash+=s.wage;s.worked++;p.note+=' • งานประจำ +'+num(s.wage)+' K$'
  if(s.worked%5===0)changeK(3)
  if(s.worked===3)plan(45,1)
  if(s.worked===5)plan(60,1)
 }
 if(!locked&&!p.done&&!p.fainted){
  const st=studyLadderTier();
  if(st.dailyRiskDrop>0&&(p.risk||0)>0){
   p.risk=clamp(p.risk-st.dailyRiskDrop);
   p.note=(p.note?p.note+' · ':'')+'🎓 '+st.name+' · ⚠️ −'+st.dailyRiskDrop+'%';
  }
  if(st.consultChance>0&&!noWork()&&rand(100)<st.consultChance){
   const bonus=Math.round((st.consultMin+rand(Math.max(100,st.consultMax-st.consultMin)))/100)*100;
   p.cash+=bonus;
   p.note=(p.note?p.note+' · ':'')+'🎓 งานที่ปรึกษา ('+st.name+') +'+num(bonus)+' K$';
  }
 }
}
function greyLink(){return p.lovers.find(j=>career(j)?.grey)}
function eligible(n,queued=false){
 const s=life(), k=s.karma
 if(!cfg.events[pathKey(n)]?.[0])return false
 if(dual(n))return p.lovers.length>=2
 if(n===31)return greyLink()!=null
 if(n===60&&p.rose)return false
 if(n===37)return !s.seen[n]
 if(n>=38&&k<10)return false
 switch(n){
 case 1:case 6:case 25:return p.venue>0||queued
 case 12:case 14:return queued||p.lovers.length>0
 case 19:case 22:return queued||p.cash>=cfg.scamMin
 case 26:case 27:case 29:return queued||s.private||p.venue>=4||p.risk>=45
 case 15:case 20:case 23:case 24:case 30:case 32:case 36:return queued
 case 38:return s.actions>=3||p.streak>=3
 case 39:return s.lang>=3
 case 40:return s.cleared
 case 41:return k>=15
 case 42:return s.best>=7
 case 43:return s.lang>=10
 case 44:return p.iq>=50&&s.classes>=2&&!s.wage
 case 45:return s.worked>=3
 case 46:return s.worked>=1
 case 47:return !!(s.school[4]||s.school[6])
 case 48:return s.shop
 case 49:return s.help>0
 case 50:return k>=20
 case 51:return s.help>0||s.classes>=4
 case 52:return s.wage>0&&p.cash>=30000&&!s.house
 case 53:return p.lovers.length===1&&p.links[p.lovers[0]].kind==='lover'&&p.day-p.links[p.lovers[0]].start>=7
 case 54:return s.lang>=10&&k>=30
 case 55:return s.actions>=8||s.shop||s.cleared
 case 56:return s.shop&&p.cash>=2500
 case 57:return k>=40&&s.help>=2
 case 58:return s.classes>=10&&!!s.school[7]&&!s.degree
 case 59:return s.brand||s.shop&&s.worked>=4
 case 60:return p.day>=90&&k>=40&&s.wage>=600&&s.worked>=5&&!!s.degree&&p.lovers.length>=1
 default:return true
 }
}
function castLife(n,from=0){
 const entry=cfg.paths?.[pathKey(n)];
 if(!entry)return '';
 const s=life(),id=entry[0]
 s.cast=dual(n)?p.lovers.slice(0,2):n===31?[greyLink()]:n===53?[p.lovers[0]]:[100+id]
 if(n===36)s.cast.push(100+(cfg.paths[pathKey(from)]?.[0]||37))
 s.origin=from;s.seen[n]=p.day
 return pathKey(n)
}
function pickLife(){
 if(!cfg.paths||!Object.keys(cfg.paths).length)return ''
 const s=life()
 if(p.played||noWork())return ''
 const open=n=>!cfg.events[pathKey(n)]?.[4]||p.day-p.last>1||p.risk>=cfg.stormRisk
 s.queue=s.queue.filter(q=>q.due>=p.day-10)
 const q=s.queue.find(v=>v.due<=p.day&&eligible(v.n,true)&&open(v.n))
 if(q){s.queue.splice(s.queue.indexOf(q),1);return castLife(q.n,q.from)}
 if(rand(100)>=Math.min(85,50+Math.abs(s.karma)*.35))return ''
 const choices=[]
 const roughMode=(typeof hasRoughPartner==="function"&&hasRoughPartner())||(p.roughJobs||0)>=2||!!p.onlyfans
 for(let n=1;n<=60;n++){
  if(!eligible(n)||!open(n)||s.seen[n]&&(n>=37||p.day-s.seen[n]<12))continue
  const bad=!!cfg.events[pathKey(n)]?.[4]
  const st=studyLadderTier()
  let weight=bad?(roughMode?12:4):(p.luck>95?9:4)
  if(bad&&p.iq>=90)weight*=0.8
  if(bad&&st.badEvReduce>0)weight*=Math.max(0.65,1-st.badEvReduce/100)
  if(!bad&&st.goodEvBonus>0)weight*=1+(st.goodEvBonus/100)
  if(bad&&p.armor)weight*=Math.max(0,1-cfg.armor/100)
  if(n>=25&&n<=32&&(roughMode||greyLink()!=null))weight*=3
  if([8,20,23,24].includes(n)&&roughMode)weight*=3
  if(s.seen[n])weight/=2
  choices.push([n,weight])
 }
 let x=Math.random()*choices.reduce((v,a)=>v+a[1],0)
 const selected=choices.find(a=>(x-=a[1])<0)
 return selected?castLife(selected[0]):''
}
function lifeAct(n,i){
 const s=life(),[delta,next,action]=cfg.paths[p.ev][1][i]
 changeK(delta)
 let msg=''
 if(action==='proof')s.proof++,msg='เก็บหลักฐานแล้ว'
 if(action==='help')s.help++,msg='มีคนจดจำความช่วยเหลือ'
 if(action==='study')p.iq=clamp(p.iq+4),msg='🧠 +4'
 if(action==='split'||action==='leave'){
  const id=s.cast[action==='split'?1:0]
  if(p.lovers.includes(id)){msg='แยกทางกับ '+p.links[id].name;removePartner(id)}
 }
 if(n===36)s.cleared=false;
 if(n===36&&i!==2){
  s.cleared=s.proof>0
  if(s.cleared){p.risk=clamp(p.risk-10);msg='หลักฐานช่วยยืนยันเรื่องราว • ⚠️ −10%'}
  else {p.risk=clamp(p.risk+10);msg='หลักฐานไม่พอ • ⚠️ +10%'}
 }
 if(action==='house')s.house=true,msg='มีบ้าน • เช้าวันใหม่ ❤️ +3'
 if(action==='love')s.love=true,msg='วางแผนอนาคตร่วมกันแล้ว'
 if(action==='shop'||action==='brand')s.shop=true
 if(action==='brand')s.brand=true
 if(action==='degree')s.degree=true
 if(['shop','job','raise','brand','degree'].includes(action)){
  s.wage=Math.min(3000,Math.max(600,s.wage+({shop:300,job:300,raise:450,brand:700,degree:600})[action]))
  msg='รายได้ประจำ '+num(s.wage)+' K$/วัน'
 }
 if(action==='retire'){
  if(p.day>=90){p.done=100;p.note='คุณได้พบกับชีวิตใหม่ บทเรียนนี้จะสอนให้คุณรู้ว่าชีวิตต้องใช้อย่างมีคุณค่า';s.retired=true}
  else{p.cash+=15000;p.risk=0;p.note='สำเร็จการศึกษาและงานมั่นคง (ต้องอยู่ถึงวันที่ 90+ จึงจะจบเส้นทางนี้ได้)'}
 }
 if(next&&(![40].includes(next)||s.cleared))plan(next,3+rand(3),n)
 if([26,29].includes(n)&&i===2&&!p.rose&&(!p.roseCooldownUntil||p.day>=p.roseCooldownUntil)&&p.day>=35&&rand(100)<5){p.rose=p.day;msg='กุหลาบดำ • ซื้อยารักษาได้ที่เมนูสุขภาพภายใน 35 วัน'}
 if(msg)p.note+=' • '+msg
 logLife((cfg.events[p.ev]?.[1]||p.ev)+' — '+p.note)
}
const courses=['การศึกษานอกระบบ','ภาษาอังกฤษ','ภาษาจีน','คอมพิวเตอร์','การตลาดออนไลน์','การเงินและบัญชี','บริหารธุรกิจ','มหาวิทยาลัย']
const fees=[2500,6000,10000,12000,20000,25000,50000,120000]
const dailyTuition=[300,600,900,1200,1800,2400,3500,6000]
function dailyStudyCost(){
 const s=life()
 if(!s.classes||s.degree)return 0
 let maxIdx=-1
 for(let i=0;i<courses.length;i++)if(s.school[i]>0)maxIdx=i
 const base=maxIdx>=0?dailyTuition[maxIdx]:0
 return (typeof hasAcademicPartner==='function'&&hasAcademicPartner())?Math.round(base*0.8):base
}
function courseRule(j){
 const s=life()
 switch(j){
  case 0:return [true,'']
  case 1:return [p.tier>=2||s.classes>=1,'ต้องคลาส 2 หรือเรียนแล้ว 1 ครั้ง']
  case 2:return [p.tier>=2&&((p.unlockedVenue||0)>=2||p.lovers.length>=1),'ต้องคลาส 2 และปลดล็อกด่าน 3 หรือมีConnection']
  case 3:return [p.iq>=48,'ต้อง 🧠 ≥ 48']
  case 4:return [(p.unlockedVenue||0)>=3||(p.contacts||0)>=8,'ต้องปลดล็อกด่าน 4 หรือคอนเนคชั่น ≥ 8']
  case 5:return [p.tier>=3&&(p.lovers.some(k=>(career(k)?.tier||0)>=3)||s.classes>=4),'ต้องคลาส 3 และมีคู่ระดับ 3+ หรือเรียน 4 ครั้ง']
  case 6:return [(p.unlockedVenue||0)>=4&&p.lovers.length>=1,'ต้องปลดล็อกด่าน 5 และมีConnectionอย่างน้อย 1 คน']
  case 7:return [p.day>=90&&s.classes>=6&&p.lovers.some(k=>lv(k)>=4),'ต้องถึงวันที่ 90+, เรียน 6 ครั้ง และมีคู่เลเวล +4']
  default:return [true,'']
 }
}
function learn(j){
 if(catchUp())return render()
 const s=life(),feeList=cfg?.courseFees||fees,nameList=cfg?.courseNames||courses
 const cost=j===8?0:(feeList[j]??fees[j])
 const [unlocked]=courseRule(j)
 if(p.done||p.ev==='jail'||s.actionDay===p.day||p.energy<=4||cost>p.cash||cost==null||!unlocked)return
 p.energy-=4;p.cash-=cost;s.actionDay=p.day
 if(j===8){
  s.help++;
  changeK(8);
  p.communityWealth=Math.min(35,Number(p.communityWealth||0)+1.5);
  p.note='🤝 อาสาช่วยชุมชน · 💎 มั่งคั่ง +1.5% (สะสม +'+p.communityWealth.toFixed(1)+'%)';
  if(s.help===1)plan(49,4);
 }
 else{
  s.classes++;s.school[j]=(s.school[j]||0)+1
  s.streak=s.lastStudy===p.day-1?s.streak+1:1;s.lastStudy=p.day;s.best=Math.max(s.best||0,s.streak)
  p.iq=clamp(p.iq+(j===3?6:4));changeK(j===1||j===2?5:3)
  const riskDrop=j===5?6:3
  p.risk=clamp((p.risk||0)-riskDrop)
  if(j===1||j===2)s.lang++
  let perkNote=''
  const st=studyLadderTier()
  if(st.tier>=1&&rand(100)<28){
   if(rand(100)<50){
    const refund=Math.min(1500,Math.round(cost*0.15/50)*50);
    if(refund>0){p.cash+=refund;perkNote=' · 🎓 ทุนคืน +'+num(refund)+' K$'}
   }else{
    p.luck=clamp((p.luck||0)+2);perkNote=' · 🎓 โบนัสตั้งใจเรียน 🎲 +2'
   }
  }
  if(st.tier>=2&&rand(100)<18){
   p.protection=(p.protection||0)+1;
   perkNote+=' · 🎁 รับของขวัญสุขภาพ +1'
  }
  if(st.tier>=4&&rand(100)<18){
   p.riskCoupons??=[0,0,0,0];
   p.riskCoupons[0]=Number(p.riskCoupons[0]||0)+1;
   perkNote+=' · 🕶️ รับคูปองเคลียร์เสี่ยงฟรี +1 ใบ'
  }
  if(st.tier>=5){
   p.communityWealth=Math.min(35,Number(p.communityWealth||0)+0.5);
   perkNote+=' · 💎 มั่งคั่ง +0.5%'
  }
  p.note='เรียน'+(nameList[j]||courses[j])+' • ครั้งที่ '+s.school[j]+' · ⚠️ −'+riskDrop+'%'+perkNote
  if(s.lang===3)plan(39,1)
  if(s.lang===10)plan(43,1)
  if(s.streak===7)plan(42,1)
  if(j===4||j===6)plan(47,2)
  if(s.classes>=10&&s.school[7]&&!s.degree)plan(58,1)
  if(eligible(44))plan(44,2)
 }
 logLife(p.note);render();journal()
}
const STUDY_NPCS=[
 'assets/npcs/f_gov_state_1.png',
 'assets/npcs/f_corp_2.png',
 'assets/npcs/f_media_trend_2.png',
 'assets/npcs/f_corp_4.png',
 'assets/npcs/f_gov_state_3.png',
 'assets/npcs/f_faith_2.png',
 'assets/npcs/f_corp_5.png',
 'assets/npcs/f_gov_state_5.png',
 'assets/npcs/f_faith_4.png'
]
function journal(){
 const s=life(),feeList=cfg?.courseFees||fees,nameList=cfg?.courseNames||courses,studyCost=dailyStudyCost()
 const cm=cfg?.courseMedia||{}
 const roomBg=cm.bg||'assets/pvp/room_gov_state.jpg'
 const doneToday=s.actionDay===p.day
 const studyCards=[...courses,'อาสาช่วยชุมชน'].map((label,i)=>{
  const isVol=i===8
  const title=isVol?'🤝 อาสาช่วยชุมชน':(nameList[i]||label)
  const cost=isVol?0:(feeList[i]??fees[i])
  const [ok,why]=courseRule(i)
  const npcImg=STUDY_NPCS[i%STUDY_NPCS.length]
  const desc=isVol
   ?'💎 มั่งคั่ง +1.5% · ช่วยสังคม'
   :(ok
    ?('🧠 +'+(i===3?6:4)+' · ⚠️ −'+(i===5?6:3)+'%'+(dailyTuition[i]?' · รายวัน '+num(dailyTuition[i])+' K$':''))
    :('🔒 '+why))
  const disabled=p.done||doneToday||p.energy<=4||p.cash<cost||!ok
  return '<button type="button" class="pvpFloatBubble '+(isVol?'buffBubble':'actionBubble')+'" style="animation-delay:'+(i*0.16).toFixed(2)+'s" onclick="learn('+i+')" '+(disabled?'disabled':'')+'>'+
   '<img src="'+esc(npcImg)+'" alt="">'+
   '<span><b>'+esc(title)+'</b><small>'+esc(desc)+'</small><em>'+(cost?num(cost)+' K$':'ฟรี · ❤️ −4')+'</em></span></button>'
 }).join('')
 const customCards=(cfg?.customCourses||[]).filter(c=>c&&c.enabled!==false).map((c,idx)=>{
  const fee=Number(c.fee||0),eCost=Number(c.energyCost??6)
  const reqs=[]
  if((c.reqTier||1)>1&&p.tier<c.reqTier)reqs.push('คลาส '+c.reqTier)
  if((c.reqDay||1)>1&&p.day<c.reqDay)reqs.push('วันที่ '+c.reqDay+'+')
  if((c.reqClasses||0)>0&&s.classes<c.reqClasses)reqs.push('เรียน '+c.reqClasses+' ครั้ง')
  const ok=!reqs.length
  const stats=formatStatTags({iq:c.iq,beauty:c.beauty,luck:c.luck,risk:c.risk})
  const npcImg=c.img||STUDY_NPCS[(idx+2)%STUDY_NPCS.length]
  const disabled=p.done||doneToday||p.energy<=eCost||p.cash<fee||!ok
  return '<button type="button" class="pvpFloatBubble actionBubble" onclick="learnCustomCourse(\''+esc(c.id)+'\')" '+(disabled?'disabled':'')+'>'+
   '<img src="'+esc(npcImg)+'" alt="">'+
   '<span><b>'+(c.icon||'📚')+' '+esc(c.name)+'</b><small>'+esc(ok?(stats||'เพิ่มความรู้'):('🔒 ต้อง '+reqs.join(', ')))+'</small><em>'+(fee?num(fee)+' K$':'ฟรี')+'</em></span></button>'
 }).join('')
 const st=studyLadderTier()
 show(
  '📚 เรียนหนังสือ & การศึกษา',
  '<div class="bizRoomBanner" style="background-image:linear-gradient(rgba(8,12,26,.48),rgba(8,12,26,.92)),url(\''+esc(roomBg)+'\');background-size:cover;background-position:center;border-radius:14px;padding:10px;border:1px solid rgba(253,224,71,.45);">'+
   '<div class="pvpInfoCard" style="margin-bottom:8px;border-color:rgba(96,165,250,.55);">'+
    '<div style="display:flex;justify-content:space-between;align-items:center;gap:6px;flex-wrap:wrap;"><strong>🎓 '+esc(st.name)+'</strong><span style="font-size:11.5px;color:#93c5fd;">ขั้น '+st.tier+'/5</span></div>'+
    '<div style="font-size:11.5px;color:#cbd5e1;margin-top:4px;line-height:1.45;">✦ '+esc(st.summary)+'</div>'+
    '<div style="font-size:11px;color:#fde68a;margin-top:3px;">'+esc(st.nextText)+'</div>'+
   '</div>'+
   '<div class="pvpInfoCard" style="margin-bottom:8px;">'+
    '<strong>🎓 หมวดการศึกษาทั้งหมด · วันที่ '+p.day+'</strong>'+
    '<div style="font-size:12px;color:#cbd5e1;margin-top:4px;line-height:1.45;">'+
     '🧠 ฉลาด <b>'+p.iq+'</b> · เรียนแล้ว <b>'+s.classes+'</b> ครั้ง · ภาษา <b>'+s.lang+'/10</b> · ต่อเนื่อง <b>'+s.streak+'/7</b> วัน'+
     (studyCost?'<br>📚 ค่าเรียนรายวัน '+num(studyCost)+' K$/วัน':'')+
     (p.communityWealth?'<br>🤝 อาสาช่วยชุมชน: 💎 มั่งคั่งสะสม <b>+'+Number(p.communityWealth).toFixed(1)+'%</b>':'')+
    '</div>'+
    '<div style="font-size:11.5px;color:#fde68a;margin-top:4px;">'+(doneToday?'✅ วันนี้เรียน/ทำกิจกรรมแล้ว (รอวันพรุ่งนี้)':p.energy<=4?'⚠️ พักเพิ่ม ❤️ ก่อน (ต้องใช้ ❤️ −4)':'เลือกเรียนหรืออาสาได้วันละ 1 กิจกรรม · ❤️ −4')+'</div>'+
   '</div>'+
   '<div class="pvpSectionLbl" style="margin:6px 0;">🔵 เลือกวิชาเรียนและกิจกรรมอาสา (2 คอลัมน์)</div>'+
   '<div class="pvpBubbleGrid">'+studyCards+customCards+'</div>'+
  '</div>'
 )
 if(typeof modalToast==='function')modalToast('📚 ยิ่งเรียนมาก ยิ่งฉลาดและถูกหลอกยาก')
}
function migrateLife(c){
 if(!c?.events)return
 if(!c.paths){
  if(c.careers?.length>=77&&!c.careers.some(x=>x.id===80||x.id===81))c.careers.splice(77,0,...structuredClone(seed.careers.slice(77,79)))
  c.paths=structuredClone(seed.paths)
  for(const k of Object.keys(seed.paths))c.events[k]=structuredClone(seed.events[k])
 }
 for(const [k,v] of Object.entries(seed.paths)){
  const [npcID,opts]=c.paths[k]
  if(npcID!==v[0]||opts.length!==3||!opts.every(([delta,target,action],i)=>Number.isInteger(delta)&&Math.abs(delta)<=100&&Number.isInteger(target)&&target>=0&&target<=60&&v[1][i][2]===action))throw Error('Invalid path')
 }
}
function lifeDemo(n){
 if(!previewMode)return
 scenario(0)
 const s=life()
 if(dual(n)||n===53||n===31){
  p.lovers=dual(n)?[126,101]:[n===31?146:155]
  p.lovers.forEach((id,i)=>p.links[id]={name:i?'บาส':'นนท์',kind:i?'fling':'lover',slot:i,start:1,place:0})
 }
 if(n>=38)Object.assign(s,{karma:55,classes:10,lang:10,worked:7,wage:900,help:3,shop:true})
 if(n===36)s.proof=1
 p.ev=castLife(n);render()
}
function episodeList(group=0){
 if(!previewMode)return
 const sets=[1,9,17,25,33,41,51,61]
 const tabs=['หน้าร้าน','ความรัก','การเงิน','อิทธิพล','กระแส','โอกาส','อนาคต']
 show('ทดลองอีเวนต์ V17','<small>ไม่บันทึกผล • กด ☰ ข้างวันที่เพื่อเลือกเรื่องใหม่</small><div class="epTabs">'+tabs.map((s,i)=>button(s,'episodeList('+i+')',false,i===group?'gold':'')).join('')+'</div>'+
 Array.from({length:sets[group+1]-sets[group]},(_,i)=>{
  const n=sets[group]+i,k=pathKey(n)
  return button((n===36?eventGuest('host'):personIcon(100+(cfg.paths[k][0]||26)))+'<span>'+esc(cfg.events[k]?.[1]||k)+'</span>','lifeDemo('+n+')',!cfg.events[k]?.[0],'epRow')
 }).join('')+button('ย้อนกลับ','demoList()'))
}
function eventGuest(key){return '<div class="head artNPC" style="background-image:url('+portraitURL('assets/npcs/'+key+'.webp')+')"></div>'}
function showCast(){
 const n=chapter(),s=life(),e=cfg.events[p.ev]
 if(!e)return
 const cast=n?s.cast:p.ev==='collision'?bonds().pair:['pressure','milestone','adultery_suit'].includes(p.ev)&&p.source!=null?[p.source]:[{audit:156,jail:126,gift:113,lotto:122,scam:147,faith:153,danger:144,mule:146,share:122,adultery_suit:140}[p.ev]??p.lovers[0]??140]
 const mood=n===36?'live':n===9||n===16||p.ev==='collision'?'angry':privateRoom(n)||p.ev==='pressure'?'dark':e[4]?'alert':'happy'
 $('scene').dataset.emotion=mood
 const symbol={live:'● LIVE',angry:'💢',dark:'⚠',alert:'⁉',happy:'✦'}[mood]
 const names=cast.map(id=>p.links?.[id]?.name||career(id)?.name||cfg.jobs[id]||'แขก')
 html('bubble','<div class="npcArt">'+(n===36?eventGuest('host')+personIcon(cast[1]):cast.map(id=>personIcon(id)).join('')+([10,15].includes(n)?eventGuest('wife'):''))+'<b>'+symbol+'</b></div><div class="npcLine"><b>'+esc(n===36?'พิธีกร • วันนี้มีเรื่องมาเคลียร์':names.join(' · '))+'</b><br>'+esc(e[2])+'</div>')
 if(n===36)$('story').textContent=(s.origin&&cfg.events[pathKey(s.origin)]?'จากเรื่อง “'+cfg.events[pathKey(s.origin)][1]+'” • ':'')+$('story').textContent
 if(n===36)$('story').textContent+=' • หลักฐาน '+s.proof+' ชิ้น'
}

// Fictional time-limited story. No link to any actual illness.
function roseDay(){return p.rose?p.day-p.rose+1:0}
function healer(){
 return p.lovers.find(j=>{
  const c=career(j);
  return c&&([80,81].includes(c.id)||['gov_state','corp'].includes(c.track))&&lv(j)>=3&&!p.links?.[j]?.away;
 });
}
function roseCurePrice(){
 let base=18000;
 if(p.insured)base=Math.round(base*0.5);
 if(healer()!=null)base=Math.round(base*0.75);
 return base;
}
function roseTick(){
 const day=roseDay()
 if(!day)return
 if(day>=8)p.beauty=clamp(p.beauty-(day<18?2:day<25?4:6))
 p.note+=' • 🥀 กุหลาบดำ วันที่ '+day+'/35'
 if(day>=35){
  const hospFee=Math.min(Math.max(0,p.cash||0),10000);
  p.cash-=hospFee;
  p.day+=5;
  p.rose=0;
  p.roseCooldownUntil=p.day+30;
  p.health=4;
  p.energy=Math.max(20,Math.min(p.energy||20,35));
  p.note='🏥 ส่งโรงพยาบาลฉุกเฉินรักษากุหลาบดำ (+5 วัน · ค่ารักษา −'+num(hospFee)+' K$ · พักฟื้น 1 วันแล้วสู้ต่อได้!)';
 }
}
function roseMenu(){
 const day=roseDay()
 const cureCost=roseCurePrice()
 const discTags=[]
 if(p.insured)discTags.push('ประกัน −50%')
 if(healer()!=null)discTags.push('Connection ช่วย −25%')
 const discLine=discTags.length?' ('+discTags.join(' + ')+')':''
 return '<div class="pvpInfoCard" style="margin-top:8px;border-color:rgba(244,63,94,.45);"><b>🥀 กุหลาบดำ • โรคพิเศษในเกม</b><div style="font-size:12px;color:#cbd5e1;margin-top:3px;">'+(day?'อาการวันที่ <b>'+day+'/35</b> · '+(day>=25?'งดงานชั่วคราว':day>=15?'ลูกค้าลดลง':day>=8?'เริ่มอ่อนเพลีย':'ระยะเริ่มต้น — ซื้อยารักษาหายขาดได้ทันที'):'ยังไม่พบอาการกุหลาบดำ (ซื้อยาเตรียมไว้ก่อนได้)')+'<br>💊 ยาสารพัดนึก: <b>'+num(cureCost)+' K$</b>'+esc(discLine)+'</div></div>'+
 '<div class="pvpBubbleGrid" style="margin-top:6px;">'+
  '<button type="button" class="pvpFloatBubble buffBubble" onclick="roseCare(false)" '+((!!p.panacea||p.cash<cureCost)?'disabled':'')+'><img src="assets/npcs/f_gov_state_4.png" alt=""><span><b>'+(p.panacea?'✅ มียาสารพัดนึกแล้ว':'💊 ซื้อยาสารพัดนึก')+'</b><small>รักษากุหลาบดำหายขาดทันที'+esc(discLine)+'</small><em>'+(p.panacea?'พร้อมใช้':num(cureCost)+' K$')+'</em></span></button>'+
  (day?'<button type="button" class="pvpFloatBubble actionBubble" onclick="roseCare(true)" '+(!p.panacea?'disabled':'')+'><img src="assets/npcs/f_faith_1.png" alt=""><span><b>✨ ใช้ยารักษาทันที</b><small>หายขาดจากกุหลาบดำและกันติดซ้ำ 30 วัน</small><em>'+(p.panacea?'กดรักษาเลย':'ต้องซื้อยาก่อน')+'</em></span></button>':'')+
 '</div>'+
 (day>=15&&!p.panacea&&p.cash<cureCost?'<div style="margin-top:6px;">'+button('🏥 คลินิกฉุกเฉินฟรี (หายขาด · ❤️ −10 · พักฟื้น 1 วัน)','roseFreeCare()',false,'gold')+'</div>':'')
}
function roseFreeCare(){
 if(catchUp())return render()
 if(!p.rose||p.done||p.ev==='jail')return
 p.rose=0;p.health=4;p.energy=Math.max(15,(p.energy||20)-10);p.roseCooldownUntil=p.day+30;
 p.note='🏥 รักษากุหลาบดำที่คลินิกฉุกเฉินฟรีเรียบร้อย (พักฟื้น 1 วัน)'
 logLife(p.note);render();healthShop()
}
function roseCare(cure){
 if(catchUp())return render()
 if(p.done||p.ev==='jail')return
 const cureCost=roseCurePrice()
 if(cure){
  if(!p.rose||!p.panacea)return
  p.rose=0;p.panacea=false;p.roseCooldownUntil=p.day+30;p.note='💊 รักษากุหลาบดำหายขาดแล้ว! (กันติดซ้ำ 30 วัน)'
 }else{
  if(p.panacea||p.cash<cureCost)return
  p.cash-=cureCost;p.panacea=true;if(p.insured)p.insured=false;p.note='💊 ซื้อยาสารพัดนึกเรียบร้อย (−'+num(cureCost)+' K$)'
 }
 logLife(p.note);render();healthShop()
}
function roseDemo(){
 if(!previewMode)return
 scenario(0);p.rose=5;p.cash=180000;p.lovers=[181];p.links[181]={slot:0,kind:'lover',name:'นัท',start:1,place:0};p.levels={181:8}
 render();healthShop()
}
