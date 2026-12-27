// IDs 0–99 are reserved for previous saves. The new IDs use the original art brief numbers +100.
function career(j){return cfg.careers?.find(c=>c.id+100===j%1000)}
const nicknames="นัท วิน ซัน บาส นนท์ ต้น เจมส์ คิว มิกซ์ ธีร์ โอม เป้ ฟิวส์ ปาล์ม ไนท์ บอย อาร์ม ภพ ท็อป เจ".split(" ");
const DEFAULT_CIRCLES=["gov_state","corp","craft_contractor","media_trend","faith","grey_under"];
const DEFAULT_TRACK_ICONS=["🛡️","🏢","🔧","📷","🃏","😈"];
const circles=[...DEFAULT_CIRCLES];
function trackList(c=typeof cfg!=="undefined"?cfg:null){
 return Array.isArray(c?.tracks)&&c.tracks.length?c.tracks:DEFAULT_CIRCLES;
}
const TRACK_ICON_IMGS={
 gov_state:"assets/track_gov_state.png",
 corp:"assets/track_corp.png",
 craft_contractor:"assets/track_craft_contractor.png",
 media_trend:"assets/track_media_trend.png",
 faith:"assets/track_faith.png",
 grey_under:"assets/track_grey_under.png"
};
function trackIconImgSrc(track){
 const tr=(typeof cfg!=="undefined"&&Array.isArray(cfg?.kalalandTracks))?cfg.kalalandTracks.find(t=>t.trackKey===track):null;
 return tr?.logoImg||TRACK_ICON_IMGS[track]||"";
}
function trackIconHtml(track,size=32){
 const src=trackIconImgSrc(track);
 if(src)return '<img class="trackIconImg" src="'+esc(src)+'" alt="" style="width:'+size+'px;height:'+size+'px;">';
 return '<span style="font-size:'+Math.round(size*0.75)+'px;line-height:1;">'+esc(trackIcon(track))+'</span>';
}
function trackIcon(track,c=typeof cfg!=="undefined"?cfg:null){
 const list=trackList(c),idx=list.indexOf(track);
 const icons=Array.isArray(c?.trackIcons)?c.trackIcons:DEFAULT_TRACK_ICONS;
 return (idx>=0&&icons[idx])||DEFAULT_TRACK_ICONS[idx]||"✦";
}
function defaultTrackCounters(tracks=DEFAULT_CIRCLES){
 const out={};
 tracks.forEach(t=>{out[t]=[]});
 if(tracks.length>=5){
  out[tracks[0]]=[tracks[1]];
  out[tracks[1]]=[tracks[3]];
  out[tracks[3]]=[tracks[2]];
  out[tracks[2]]=[tracks[4]];
  out[tracks[4]]=[tracks[0]];
 }
 return out;
}
function getTrackCounters(c=typeof cfg!=="undefined"?cfg:null){
 if(c?.trackCounters&&typeof c.trackCounters==="object")return c.trackCounters;
 return defaultTrackCounters(trackList(c));
}
function syncTrackGlobals(c=typeof cfg!=="undefined"?cfg:null){
 circles.splice(0,circles.length,...trackList(c));
}
function trackMatchup(trackA,trackB){
 if(!trackA||!trackB||trackA===trackB)return 0;
 const map=getTrackCounters();
 const aLoses=Array.isArray(map[trackA])&&map[trackA].includes(trackB);
 const bLoses=Array.isArray(map[trackB])&&map[trackB].includes(trackA);
 if(aLoses&&!bLoses)return -1;
 if(bLoses&&!aLoses)return 1;
 return 0;
}
function careerIcon(c,variant=0){
 if(!c)return '<div class="head markNPC">😈</div>'
 const src=(c.avatarImage && !c.avatarImage.startsWith('blob:') ? c.avatarImage : null)||(/^data:image\/(png|jpeg|webp);base64,[a-zA-Z0-9+/=]+$/.test(c.photo)?c.photo:null)
 return src?'<img class="head artNPC" src="'+esc(src)+'" alt="" style="object-fit:cover" onerror="this.onerror=null;this.src=\'assets/npcs/face_01.png\'">':'<div class="head markNPC">'+esc(c.trackLogo||trackIcon(c.track||c.category))+'</div>'
}
function personIcon(j){
 const customAv=p?.links?.[j]?.avatar;
 if(customAv&&!customAv.startsWith('blob:'))return '<img class="head artNPC" src="'+esc(customAv)+'" alt="" style="object-fit:cover" onerror="this.onerror=null;this.src=\'assets/npcs/face_01.png\'">';
 return career(j)?careerIcon(career(j),Math.floor(j/1000)):npc(j%14);
}
function syncPartners(){
 p.links??={}
 for(const j of Object.keys(p.links))if(!p.lovers.includes(+j)){delete p.links[j];if(p.levels)delete p.levels[j]}
 for(const j of p.lovers)if(!p.links[j]){
  const used=Object.values(p.links).map(v=>v.slot)
  p.links[j]={name:cfg.names?.[j]||clientNames[j]||"คนคุ้นเคย",kind:"lover",slot:[0,1,2,3,4].find(i=>!used.includes(i))}
 }
}
function legalFee(cost){return Math.round(cost*(1-hasPair(2)/100))}
const B=()=>cfg.bond, lv=j=>p.levels?.[j]||0
function partnerItemBuff(track){
 const owned=p.kalalandItems||{};
 let bonusPct=0;
 (cfg?.kalalandItems||[]).forEach(it=>{
  const lv=owned[it.id];
  if(lv>=0&&it.enabled!==false&&(it.connectionTracks||[]).includes(track)){
   bonusPct+=5+(lv*4);
  }
 });
 return bonusPct;
}
const AUTH_AMULET_ITEM={id:'auth_amulet',name:'🙏 พระเครื่องโบราณ',price:15000,img:'assets/items/auth_amulet.jpg',desc:'ซื้อครั้งเดียวติดตัว · ปลดล็อกสิทธิ์สุ่มเจอ 7 NPC สายพิเศษทุกสถานที่ + 🎲 ดวง +5'};
const WINE_ITEM={id:'auth_wine',name:'🍷 ไวน์นำเข้าพรีเมียม',price:6500,img:'assets/items/auth_wine.jpg',desc:'ซื้อเก็บไว้ได้ · เปิดใช้มีผล 7 วัน ชี้พิกัดและดึงดูดนายหน้าโลกมืดให้เจอง่ายขึ้น'};
function wineBuffDaysLeft(){return p?.wineBuffUntil?Math.max(0,p.wineBuffUntil-(p.day||1)):0;}
function buyPremiumWine(){
 if(catchUp())return render();
 if(p.done||p.ev==='jail'||p.cash<WINE_ITEM.price)return gameNotice('💰 เงินสด K$ ไม่พอ (ต้องใช้ '+num(WINE_ITEM.price)+' K$)');
 p.cash-=WINE_ITEM.price;
 p.wineBottles=(p.wineBottles||0)+1;
 p.note='🍷 ซื้อไวน์นำเข้าพรีเมียมเก็บไว้แล้ว (มี '+p.wineBottles+' ขวด)';
 sound('coin');save();render();openAuthorityGiftShop();
}
function usePremiumWine(){
 if(catchUp())return render();
 if(p.done||p.ev==='jail'||!(p.wineBottles>0))return;
 p.wineBottles-=1;
 p.wineBuffUntil=Math.max(p.day||1,p.wineBuffUntil||0)+7;
 const b=ensureDarkBrokerState(true);
 const vName=typeof venueName==='function'?venueName(b.venue):('สถานที่ #'+(b.venue+1));
 p.note='🍷 เปิดไวน์นำเข้าพรีเมียม! (มีผล '+wineBuffDaysLeft()+' วัน) · พิกัดนายหน้าโลกมืดตอนนี้อยู่ที่ '+vName;
 sound('coin');save();render();openAuthorityGiftShop();
}
function ensureDarkBrokerState(forcePull=false){
 p.darkBroker??={nextDay:15,venue:0,cost:22000,statKey:'iq',statReq:60,lastMoveDay:0};
 const b=p.darkBroker;
 const maxV=Math.max(0,Number(p.unlockedVenue||0));
 const wineOn=wineBuffDaysLeft()>0;
 if(b.lastMoveDay!==p.day||forcePull){
  b.lastMoveDay=p.day;
  if(wineOn&&(forcePull||rand(100)<65)){
   b.venue=p.venue||0;
  }else{
   b.venue=maxV>0?rand(maxV+1):0;
  }
  if(!b.cost||b.cost<15000){
   b.cost=18000+rand(15)*1000;
   b.statKey=['iq','beauty','luck'][rand(3)];
   b.statReq=55+rand(21);
  }
 }
 if(b.venue>maxV)b.venue=maxV;
 return b;
}
function isDarkBrokerHere(){
 if(!p||p.done||p.ev==='jail')return false;
 const b=ensureDarkBrokerState(false);
 const wineOn=wineBuffDaysLeft()>0;
 const readyDay=wineOn?Math.min(b.nextDay||15,Math.max(5,(b.lastUsedDay||0)+15)):(b.nextDay||15);
 return (p.day||1)>=readyDay && b.venue===(p.venue||0);
}
function openDarkBrokerModal(){
 if(catchUp())return render();
 if(!p||p.done||p.ev==='jail')return;
 const b=ensureDarkBrokerState(false);
 const statNames={iq:'🧠 ฉลาด',beauty:'✨ เสน่ห์',luck:'🎲 ดวง'};
 const sLabel=statNames[b.statKey]||'🧠 ฉลาด';
 const curStat=Number(p[b.statKey]||0);
 const statOk=curStat>=b.statReq;
 const cashOk=(p.cash||0)>=b.cost;
 const freeSlot=(p.lovers||[]).length<slots();
 const canHire=statOk&&cashOk&&freeSlot;
 show(
  '🕶️ นายหน้าโลกมืด (รอบทุก 15 วัน)',
  '<div class="bizRoomBanner" style="background-image:linear-gradient(rgba(18,10,28,.6),rgba(8,10,22,.95)),url(\'assets/pvp/room_grey_under.jpg\');background-size:cover;background-position:center;border-radius:14px;padding:12px;border:1.5px solid #c084fc;">'+
   '<div style="display:flex;align-items:center;gap:12px;margin-bottom:10px;">'+
    '<img src="assets/npcs/vip_broker.jpg" alt="" style="width:76px;height:76px;border-radius:50%;object-fit:cover;border:2.5px solid #fde047;flex-shrink:0;">'+
    '<div style="text-align:left;"><strong style="color:#fde68a;font-size:15px;">🕶️ นายหน้าโลกมืด</strong><div style="font-size:12px;color:#f1f5f9;margin-top:3px;line-height:1.45;">"ฉันไม่อยู่กับที่หรอกนะ เจอตัวฉันได้แสดงว่ามีวาสนา... ถ้าเงินถึงและสเตตัสผ่าน ฉันมีโอกาส <b>30%</b> ที่จะดึง 1 ใน 7 สายพิเศษระดับท็อปมาให้คุณทันที!"</div></div>'+
   '</div>'+
   '<div class="pvpInfoCard" style="margin-bottom:10px;">'+
    '<div>💰 ค่าประสานงาน: <b style="color:'+(cashOk?'#4ade80':'#f87171')+';">'+num(b.cost)+' K$</b> (คุณมี '+num(p.cash)+' K$)</div>'+
    '<div>🎯 เงื่อนไขสเตตัสสุ่มรอบนี้: <b style="color:'+(statOk?'#4ade80':'#f87171')+';">'+sLabel+' ≥ '+b.statReq+'</b> (คุณมี '+curStat+')</div>'+
    '<div>👥 ช่อง Connection: <b style="color:'+(freeSlot?'#4ade80':'#f87171')+';">'+(p.lovers?.length||0)+'/'+slots()+'</b>'+(freeSlot?' (ว่างพร้อมรับ)':' (เต็มแล้ว ต้องว่างอย่างน้อย 1 ช่อง)')+'</div>'+
    '<div style="font-size:11.5px;color:#fde68a;margin-top:4px;">🎲 โอกาสได้ NPC สายพิเศษ: <b>30%</b> (ใช้บริการได้ทุก 15 วัน)</div>'+
   '</div>'+
   '<div class="pvpTwoBtn">'+
    button('ไว้รอบหน้า','modal.close()',false,'')+
    button('🤝 จ้างประสานงาน ('+num(b.cost)+' K$)','hireDarkBroker()',!canHire,'gold')+
   '</div>'+
  '</div>'
 );
}
function hireDarkBroker(){
 if(catchUp())return render();
 if(!p||p.done||p.ev==='jail')return;
 const b=ensureDarkBrokerState(false);
 if((p.cash||0)<b.cost||Number(p[b.statKey]||0)<b.statReq||(p.lovers||[]).length>=slots())return;
 p.cash-=b.cost;
 b.lastUsedDay=p.day;
 b.nextDay=p.day+15;
 b.cost=18000+rand(15)*1000;
 b.statKey=['iq','beauty','luck'][rand(3)];
 b.statReq=55+rand(21);
 b.venue=rand(Math.max(1,(p.unlockedVenue||0)+1));
 const success=rand(100)<30;
 if(success){
  const pool=(cfg.careers||[]).filter(c=>c&&c.enabled&&isSpecialAuthority(c));
  const cObj=pool.length?pool[rand(pool.length)]:null;
  if(cObj){
   let id=cObj.id+100;
   while(p.lovers.includes(id))id+=1000;
   const used=Object.values(p.links||{}).map(v=>v.slot);
   const slot=Array.from({length:slots()},(_,i)=>i).find(i=>!used.includes(i));
   const rawPool=cfg?.npcNamesMale?.length?cfg.npcNamesMale:nicknames;
   const nm=rawPool[rand(rawPool.length)]||'นายท่าน';
   const rule=AUTH_REQ_MAP[cObj.id];
   const pick1=rule?rule.sig:AUTH_GIFT_ITEMS[0].id;
   const subPool=rule?rule.pool:AUTH_GIFT_ITEMS.map(x=>x.id).filter(x=>x!==pick1);
   const pick2=subPool[rand(subPool.length)];
   p.lovers.push(id);
   p.links[id]={slot,kind:'lover',name:nm,gender:'male',avatar:cObj.avatarImage||'assets/npcs/vip_police.jpg',start:p.day,place:p.venue||0,reqGifts:[pick1,pick2],giftVerified:false,giftDueDay:p.day+1};
   p.note='🎉 นายหน้าโลกมืดดีลสำเร็จ (30%)! ได้ '+nm+' ('+cObj.name+') เข้าช่อง Connection แล้ว!';
   sound('lottery');modal.close();save();render();
   setTimeout(()=>openAuthorityRequestModal(id),120);
   return;
  }
 }
 p.contacts=(p.contacts||0)+5;
 p.luck=clamp((p.luck||0)+3);
 p.note='🕶️ นายหน้าโลกมืดดีลไม่ติดรอบนี้ (โอกาส 30%) · ได้ข่าวกรองปลอบใจ 🤝 +5 · 🎲 +3 · เจอกันใหม่วันที่ '+b.nextDay;
 sound('alert');modal.close();save();render();
}
const AUTH_GIFT_ITEMS=[
 {id:'auth_tactical',name:'🔫 ปืนพกแต่งทอง & แว่นดำ',price:11500,img:'assets/items/auth_tactical.jpg',pvpAtk:5,pvpDef:4,pvpNote:'+5% โอกาสชนะ PvP · กันบ้าน PvP −4%'},
 {id:'auth_emblem',name:'🎖️ ตรายศและเหรียญอำนาจ',price:12000,img:'assets/items/auth_emblem.jpg',pvpAtk:4,pvpDef:5,pvpNote:'+4% โอกาสชนะ PvP · กันบ้าน PvP −5%'},
 {id:'auth_dossier',name:'📜 แฟ้มรับรองตำแหน่ง',price:9500,img:'assets/items/auth_dossier.jpg',pvpAtk:4,pvpNote:'+4% โอกาสชนะ PvP · ลดเสี่ยงแพ้ศึก −15%'},
 {id:'auth_envelope',name:'💵 ซองเงินใต้โต๊ะ',price:11000,img:'assets/items/auth_envelope.jpg',pvpAtk:5,pvpNote:'+5% โอกาสชนะ PvP · ลดค่าปรับแพ้ศึก −15%'},
 {id:'auth_vipcard',name:'🎫 บัตรเชิญเลานจ์ VIP',price:8500,img:'assets/items/auth_vipcard.jpg',pvpAtk:4,pvpNote:'+4% โอกาสชนะ PvP · แย่ง K$ เพิ่ม +12%'},
 {id:'auth_rooster',name:'🐓 ไก่ชนแชมป์เปี้ยน',price:13000,img:'assets/items/auth_rooster.jpg',pvpAtk:5,pvpNote:'+5% โอกาสชนะ PvP · แต้ม PvP +15%'},
 {id:'auth_lukkrok',name:'👻 ลูกกรอกศักดิ์สิทธิ์',price:14000,img:'assets/items/auth_lukkrok.jpg',pvpAtk:6,pvpNote:'+6% โอกาสชนะ PvP · เสริมดวงพลิกศึก'},
 {id:'auth_livestream',name:'🎥 อุปกรณ์ไลฟ์สด',price:12500,img:'assets/items/auth_livestream.jpg',pvpAtk:5,pvpNote:'+5% โอกาสชนะ PvP · เพิ่มรายได้สื่อ/OF +15%'}
];
const AUTH_REQ_MAP={
 851:{sig:'auth_tactical',pool:['auth_envelope','auth_dossier','auth_rooster']},
 852:{sig:'auth_emblem',pool:['auth_dossier','auth_envelope','auth_rooster']},
 853:{sig:'auth_dossier',pool:['auth_envelope','auth_vipcard','auth_livestream']},
 854:{sig:'auth_envelope',pool:['auth_dossier','auth_emblem','auth_vipcard']},
 855:{sig:'auth_rooster',pool:['auth_envelope','auth_emblem','auth_vipcard']},
 856:{sig:'auth_lukkrok',pool:['auth_rooster','auth_envelope','auth_dossier']},
 857:{sig:'auth_livestream',pool:['auth_vipcard','auth_envelope','auth_dossier']}
};
function buyAncientAmulet(){
 if(catchUp())return render();
 if(p.done||p.ev==='jail'||p.hasAncientAmulet)return;
 if(p.cash<AUTH_AMULET_ITEM.price)return gameNotice('💰 เงินสด K$ ไม่พอ (ต้องใช้ '+num(AUTH_AMULET_ITEM.price)+' K$)');
 p.cash-=AUTH_AMULET_ITEM.price;
 p.hasAncientAmulet=true;
 p.luck=clamp((p.luck||0)+5);
 p.note='🙏 บูชาพระเครื่องโบราณแล้ว! ปลดล็อกสุ่มเจอ 7 NPC สายพิเศษทุกสถานที่ (🎲 +5)';
 sound('coin');save();render();openAuthorityGiftShop();
}
function getAuthGiftItem(id){return AUTH_GIFT_ITEMS.find(x=>x.id===id)||AUTH_GIFT_ITEMS[0];}
function authGiftCount(id){return Math.max(0,Number(p?.authGifts?.[id]||0));}
function buyAuthorityGift(id){
 if(catchUp())return render();
 const it=getAuthGiftItem(id);
 if(!it||p.done||p.ev==='jail'||p.cash<it.price)return gameNotice('💰 เงินสด K$ ไม่พอ');
 p.cash-=it.price;
 p.authGifts??={};
 p.authGifts[id]=(p.authGifts[id]||0)+1;
 p.note='🎖️ ซื้อ '+it.name+' (−'+num(it.price)+' K$ · มี '+p.authGifts[id]+' ชิ้น)';
 sound('coin');save();render();openAuthorityGiftShop();
}
function openAuthorityGiftShop(){
 if(p.done||p.ev==='jail')return;
 const hasAm=!!p.hasAncientAmulet;
 const amCard='<button type="button" class="pvpFloatBubble '+(hasAm?'buffBubble':'actionBubble')+'" style="width:100%;margin-bottom:8px;" onclick="buyAncientAmulet()" '+(hasAm||p.cash<AUTH_AMULET_ITEM.price?'disabled':'')+'>'+
  '<img src="'+esc(AUTH_AMULET_ITEM.img)+'" alt="">'+
  '<span><b>'+esc(AUTH_AMULET_ITEM.name)+(hasAm?' ✅ มีแล้ว':'')+'</b><small>'+esc(AUTH_AMULET_ITEM.desc)+'</small><em>'+(hasAm?'ปลดล็อก 7 NPC พิเศษแล้ว':num(AUTH_AMULET_ITEM.price)+' K$')+'</em></span></button>';
 const wineCnt=Number(p.wineBottles||0), wineDays=wineBuffDaysLeft();
 const bk=ensureDarkBrokerState(false);
 const bkVenueTxt=typeof venueName==='function'?venueName(bk.venue):('สถานที่ #'+(bk.venue+1));
 const wineHtml='<div class="pvpSectionLbl" style="margin:6px 0;">🍷 ไวน์นำเข้าพรีเมียม & นายหน้าโลกมืด (รอบทุก 15 วัน)</div>'+
  '<div class="pvpBubbleGrid" style="margin-bottom:8px;">'+
   '<button type="button" class="pvpFloatBubble actionBubble" onclick="buyPremiumWine()" '+(p.cash<WINE_ITEM.price?'disabled':'')+'><img src="'+esc(WINE_ITEM.img)+'" alt=""><span><b>'+esc(WINE_ITEM.name)+(wineCnt>0?' (เก็บ '+wineCnt+')':'')+'</b><small>ซื้อเก็บไว้ได้ · เปิดใช้มีผล 7 วัน</small><em>'+num(WINE_ITEM.price)+' K$</em></span></button>'+
   '<button type="button" class="pvpFloatBubble buffBubble" onclick="usePremiumWine()" '+(wineCnt<=0?'disabled':'')+'><img src="assets/npcs/vip_broker.jpg" alt=""><span><b>🍷 เปิดใช้ไวน์ (มี '+wineCnt+' ขวด)</b><small>'+(wineDays>0?'✅ กำลังทำงาน (เหลือ '+wineDays+' วัน) · พิกัดนายหน้า: '+esc(bkVenueTxt):'เปิดเพื่อชี้พิกัด & ดึงดูดนายหน้าโลกมืด 7 วัน')+'</small><em>'+(wineCnt>0?'กดเปิดใช้ 1 ขวด':'ยังไม่มีขวด')+'</em></span></button>'+
  '</div>';
 const pending=(p.lovers||[]).filter(j=>isSpecialAuthority(career(j))&&p.links?.[j]&&!p.links[j].giftVerified);
 const pendingHtml=pending.length
  ? '<div class="pvpInfoCard" style="margin-bottom:8px;border-color:rgba(253,224,71,.65);"><strong style="color:#fde68a;">⏳ รายการที่สายพิเศษขอไว้ (ต้องซื้อก่อนพักผ่อนข้ามวัน):</strong>'+
    pending.map(j=>{
     const l=p.links[j], reqs=l.reqGifts||[];
     const reqTxt=reqs.map(rid=>{const gi=getAuthGiftItem(rid);return gi.name+(authGiftCount(rid)>0?' ✅':' ❌');}).join(' + ');
     return '<div style="font-size:12px;color:#f8fafc;margin-top:4px;">• <b>'+esc(l.name)+'</b>: '+reqTxt+'</div>';
    }).join('')+'</div>'
  : '';
 const cards=AUTH_GIFT_ITEMS.map((it,idx)=>{
  const cnt=authGiftCount(it.id);
  const dis=p.cash<it.price;
  return '<button type="button" class="pvpFloatBubble '+(cnt>0?'buffBubble':'actionBubble')+'" style="animation-delay:'+(idx*0.1).toFixed(2)+'s" onclick="buyAuthorityGift(\''+it.id+'\')" '+(dis?'disabled':'')+'>'+
   '<img src="'+esc(it.img)+'" alt="">'+
   '<span><b>'+esc(it.name)+(cnt>0?' (มี '+cnt+')':'')+'</b><small>'+esc(it.pvpNote)+'</small><em>'+num(it.price)+' K$</em></span></button>';
 }).join('');
 show(
  '🎖️ ของกำนัลสายพิเศษ & พระเครื่อง',
  '<div class="bizRoomBanner" style="background-image:linear-gradient(rgba(10,16,34,.52),rgba(8,12,26,.94)),url(\'assets/pvp/room_gov_state.jpg\');background-size:cover;background-position:center;border-radius:14px;padding:10px;border:1px solid rgba(253,224,71,.45);">'+
   '<div class="pvpSectionLbl" style="margin:2px 0 6px;">🙏 เงื่อนไขปลดล็อกสุ่ม 7 NPC พิเศษ (ต้องซื้อก่อน)</div>'+
   amCard+
   wineHtml+
   pendingHtml+
   '<div class="pvpSectionLbl" style="margin:6px 0;">🔵 ของกำนัลประจำสาย & บัฟ PvP (8 ชิ้น)</div>'+
   '<div class="pvpBubbleGrid">'+cards+'</div>'+
  '</div>'
 );
}
function openAuthorityRequestModal(j){
 const l=p.links?.[j], c=career(j);
 if(!l||!c||!Array.isArray(l.reqGifts))return;
 const img=(l.avatar&&!l.avatar.startsWith('blob:'))?l.avatar:(c.avatarImage||'assets/npcs/vip_police.jpg');
 const itemBoxes=l.reqGifts.map(rid=>{
  const gi=getAuthGiftItem(rid), has=authGiftCount(rid)>0;
  return '<div style="display:flex;align-items:center;gap:8px;background:rgba(15,23,42,.88);padding:8px;border-radius:12px;border:1.5px solid '+(has?'#4ade80':'#fde047')+';">'+
   '<img src="'+esc(gi.img)+'" alt="" style="width:52px;height:52px;border-radius:10px;object-fit:cover;flex-shrink:0;">'+
   '<div style="text-align:left;min-width:0;"><strong style="font-size:12.5px;color:#fde68a;display:block;">'+esc(gi.name)+'</strong><small style="font-size:11px;color:'+(has?'#86efac':'#fca5a5')+';">'+(has?'✅ มีในคลังแล้ว ('+authGiftCount(rid)+' ชิ้น)':'❌ ยังไม่มี · '+num(gi.price)+' K$')+'</small></div>'+
  '</div>';
 }).join('');
 show(
  '💬 คำขอจาก '+esc(l.name),
  '<div class="bizRoomBanner" style="background-image:linear-gradient(rgba(10,16,34,.58),rgba(8,12,26,.94)),url(\'assets/pvp/room_gov_state.jpg\');background-size:cover;background-position:center;border-radius:14px;padding:12px;border:1.5px solid #fde047;">'+
   '<div style="display:flex;align-items:center;gap:12px;margin-bottom:10px;">'+
    '<img src="'+esc(img)+'" alt="" style="width:72px;height:72px;border-radius:50%;object-fit:cover;border:2.5px solid #fde047;flex-shrink:0;">'+
    '<div style="text-align:left;"><strong style="color:#fde68a;font-size:15px;">'+esc(l.name)+' · '+esc(c.name)+'</strong><div style="font-size:12px;color:#f1f5f9;margin-top:3px;line-height:1.45;">"ถ้าอยากให้พี่ดูแลจริงจัง เอาของ 2 ชิ้นนี้จากร้านค้ามาให้พี่ก่อนพักผ่อนวันพรุ่งนี้นะ! วันนี้ยังไม่เปิดสิทธิ์ล้างหนี้ให้ ต้องผ่านไป 1 วันและได้ของครบก่อน ถ้าไม่มีของพรุ่งนี้พี่ไปเลยนะ"</div></div>'+
   '</div>'+
   '<div style="display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-bottom:10px;">'+itemBoxes+'</div>'+
   '<div class="pvpTwoBtn">'+
    button('รับทราบ (ไปเตรียมทีหลัง)','modal.close()',false,'')+
    button('🛒 ไปร้านค้าซื้อของเลย','openAuthorityGiftShop()',false,'gold')+
   '</div>'+
  '</div>'
 );
}
function isSpecialAuthority(c){
 return !!c&&(!!c.specialAuthority||[851,852,853,854,855,856,857].includes(Number(c.id)));
}
function specialAuthorityLinks(){
 return (p?.lovers||[]).map(j=>{
  const c=career(j), l=p.links?.[j];
  if(!c||!l||l.away||!isSpecialAuthority(c)||!l.giftVerified)return null;
  return {j,c,l,lv:Math.min(5,lv(j)),isLover:l.kind==='lover'};
 }).filter(Boolean);
}
function specialAuthorityPvpDefense(){
 const list=specialAuthorityLinks();
 const fromAuth=list.length?list.reduce((s,x)=>s+Math.max(1,x.lv)*4,0):0;
 const fromItems=(authGiftCount('auth_emblem')>0?5:0)+(authGiftCount('auth_tactical')>0?4:0);
 return Math.min(25,fromAuth+fromItems);
}
function hasDarkPartner(){
 return (p?.lovers||[]).some(j=>{
  const c=career(j), l=p.links?.[j];
  return c&&l&&!l.away&&(c.track==='grey_under'||c.grey);
 });
}
function hasHighMafiaPartner(){
 return (p?.lovers||[]).some(j=>{
  const c=career(j), l=p.links?.[j];
  return c&&l&&!l.away&&(c.track==='grey_under'||c.grey)&&((c.tier||1)>=4||lv(j)>=4);
 });
}
function partnerIncome(j){
 const l=p.links[j],c=career(j)
 const itemBuff=c?partnerItemBuff(c.track):0
 const authMult=(isSpecialAuthority(c)&&l?.giftVerified)?1.25:1
 return l.away?0:Math.floor(c.income[l.kind]*(1+(B().plus[lv(j)]+itemBuff)/100)*authMult)
}
function matchRow(rows,a,b){return rows.find(([x,y])=>x===a&&y===b||x===b&&y===a)}
function duo(j,k,kind=p.links[k]?.kind){
 const a=career(j),b=career(k)
 if(!a||!b)return {risk:0}
 const e=matchRow(B().enemies,a.id,b.id),combo=matchRow(B().combos,a.id,b.id)
 const both=p.links[j]?.kind==='lover'&&kind==='lover'
 const counter=trackMatchup(a.track,b.track)
 return {combo,blocked:both&&e?.[2],risk:(e?e[both?3:4]:a.id===b.id?B().same:0)+(counter?8:0),counter}
}
function hasPair(n){
 const row=B()?.combos?.[n];
 if(!Array.isArray(row))return 0;
 const [x,y,,,]=row;
 return [x,y].every(id=>p.lovers.some(j=>career(j)?.id===id&&!p.links?.[j]?.away))?row[3]:0
}
function bonds(){
 const serious=p.lovers.filter(j=>p.links?.[j]?.kind!=='fling')
 let score=B().base[serious.length]||0,worst=-1,pair=[],notes=[]
 if(serious.length<2)return {chance:0,pair,notes}
 const tracks=new Set(serious.map(j=>career(j)?.track))
 score+=(tracks.size-1)*B().cross+Math.floor(serious.reduce((s,j)=>s+lv(j),0)/2)-Math.floor(p.iq/40)
 for(let i=0;i<serious.length;i++)for(let k of serious.slice(i+1)){
  const j=serious[i],d=duo(j,k),a=p.links[j],b=p.links[k]
  const extra=d.risk+(a.place!=null&&a.place===b.place?B().place:0)
  score+=extra
  if(extra>worst){worst=extra;pair=[j,k]}
  if(d.risk)notes.push("⚠ "+a.name+" × "+b.name+" +"+d.risk+"%")
  if(d.counter)notes.push("⚡ "+(d.counter<0?a.name+" แพ้ทาง "+b.name:b.name+" แพ้ทาง "+a.name))
  if(d.combo)notes.push("✦ "+d.combo[2]+(a.away||b.away?" (พัก)":""))
 }
 return {chance:cfg.events.collision?.[0]?Math.min(B().cap,Math.max(1,score)):0,pair,notes}
}
function influence(j){
 const l=p.links[j]
 if(!career(j)?.grey)return 0
 const days=p.day-(l.start??p.day)+1
 return clamp(B().control[[3,7,14,21,30,Infinity].findIndex(n=>days<=n)]+lv(j)*2)
}
function buffs(j,kind){
 const c=career(j)
 if(!c)return [0,0,0,0]
 const t=trackList().indexOf(c.track)
 if(t<0||!B().buffs[t])return [0,0,0,0]
 const arr=[...B().buffs[t][kind==='lover'?0:1]]
 if(t===4)arr[2]=Math.round(arr[2]*({70:2,71:2,53:3,72:3,73:4,74:4,75:5,76:5,54:6,77:7,78:8,79:10}[c.id]||5)/5)
 return arr.map(x=>lv(j)>=4?Math.round(x*1.5):x)
}
function effect(j,k){return buffs(j,k).map((v,i)=>v?['❤️','🧠','🎲','✨'][i]+(v>0?' +':' ')+v:'').filter(Boolean).join(' · ')}
function academicPull(){
 return p.iq>=85?4:p.iq>=65||(p.life?.classes||0)>=3?2:0
}
function hasAcademicPartner(){
 return (p.lovers||[]).some(j=>!p.links?.[j]?.away&&career(j)?.track===circles[3])
}
function hiddenConnectionStrength(j){
 const c=career(j);
 const relLv=Math.min(5,lv(j));
 const itemPts=c?(cfg?.kalalandItems||[]).reduce((sum,it)=>{
  const ilv=(p.kalalandItems||{})[it.id];
  if(ilv>=0&&it.enabled!==false&&(it.connectionTracks||[]).includes(c.track))return sum+6+ilv*4;
  return sum;
 },0):0;
 return relLv*18+Math.min(36,itemPts);
}
function hiddenTrackStrength(trackKey){
 const norm=typeof normalizeBizTrack==="function"?normalizeBizTrack(trackKey):trackKey;
 const matching=(p.lovers||[]).filter(j=>{
  const c=career(j);
  if(!c||p.links?.[j]?.away)return false;
  const ct=typeof normalizeBizTrack==="function"?normalizeBizTrack(c.track):c.track;
  return c.track===trackKey||ct===norm;
 });
 if(!matching.length)return 0;
 return Math.max(...matching.map(j=>hiddenConnectionStrength(j)));
}
function rollHiddenDealBetrayal(trackKey,payout){
 if(!p||p.done||p.ev==='jail'||p.day<3)return null;
 if(p.lastBetrayalDay&&p.day-p.lastBetrayalDay<3)return null;
 const str=hiddenTrackStrength(trackKey);
 if(str>=85)return null;
 const isDark=trackKey==='grey_under'||trackKey==='ธุรกิจมืด'||trackKey==='ธุรกิจสีเทา';
 const baseChance=str===0?(isDark?12:7):Math.max(1,Math.round((isDark?15:9)*(1-str/90)));
 if(rand(100)>=baseChance)return null;
 p.lastBetrayalDay=p.day;
 const cutPct=35+rand(36);
 const lost=Math.min(payout,Math.max(250,Math.round((payout*cutPct/100)/50)*50));
 const riskAdd=6+rand(7);
 const lines=[
  "โดนคนในหักหลัง! ข้อมูลดีลรั่วก่อนปิดงาน ถูกหักส่วนแบ่งกลางทาง",
  "คนประสานงานแอบขายข่าวให้คู่แข่ง โดนตัดราคาและปั่นเสี่ยง",
  "ถูกหักหลังหน้างาน! ฝ่ายตรงข้ามรู้ทันและบีบให้ยอมแบ่งส่วนต่าง",
  "โดนคนคุ้นเคยแทงข้างหลัง แอบอมเงินค่าส่วนแบ่งแล้วชิ่งหาย"
 ];
 return {lost,riskAdd,msg:lines[rand(lines.length)]};
}
function partnerDay(){
 syncPartners()
 const delta=[hasPair(0),hasPair(3),hasPair(1),0]
 let betrayedToday=false;
 for(const j of [...p.lovers]){
  const l=p.links[j],c=career(j)
  if(!c||!l)continue
  if(isSpecialAuthority(c)&&!l.giftVerified&&p.day>=(l.giftDueDay||0)){
   const reqs=Array.isArray(l.reqGifts)?l.reqGifts:[];
   const hasAll=reqs.length===2&&reqs.every(rid=>authGiftCount(rid)>=1);
   if(hasAll){
    p.authGifts??={};
    reqs.forEach(rid=>{p.authGifts[rid]=Math.max(0,(p.authGifts[rid]||0)-1);});
    l.giftVerified=true;
    p.note=(p.note?p.note+' · ':'')+'🎖️ ส่งมอบของกำนัลครบ 2 ชิ้นให้ '+l.name+' แล้ว! ปลดล็อกสิทธิ์ล้างหนี้และบัฟสายอำนาจสมบูรณ์';
   }else{
    const nm=l.name, rn=c.name;
    removePartner(j);
    p.note=(p.note?p.note+' · ':'')+'💔 ไม่ได้ซื้อของกำนัลครบ 2 ชิ้นให้ '+nm+' ('+rn+') · หายออกจากช่อง Connection ทันที!';
    continue;
   }
  }
  l.start??=p.day-1
  l.away=l.kind==='fling'&&rand(100)<40
  if(l.away)continue
  const daysTogether=p.day-(l.start||1);
  const str=hiddenConnectionStrength(j);
  const canBetray=!betrayedToday && daysTogether>=2 && str<88 && (!p.lastBetrayalDay || p.day-p.lastBetrayalDay>=4);
  if(canBetray){
   const baseOdds=c.grey?17:10;
   const chance=Math.max(1,Math.round(baseOdds*(1-str/92)));
   if(rand(100)<chance){
    betrayedToday=true;
    p.lastBetrayalDay=p.day;
    const skim=Math.min(Math.max(0,p.cash),Math.max(1200,Math.min(22000,Math.round((p.cash*(0.10+rand(11)/100))/100)*100)));
    const rAdd=8+rand(9);
    p.cash=Math.max(0,p.cash-skim);
    p.risk=clamp(p.risk+rAdd);
    const severe=lv(j)===0&&rand(100)<35;
    const bMsg=severe
     ? l.name+" ("+c.name+") หักหลังฉกเงิน "+num(skim)+" K$ แล้วตัดขาดหายตัวไปทันที!"
     : l.name+" ("+c.name+") แอบหักหลังขายข้อมูลและยักยอกเงินไป "+num(skim)+" K$!";
    if(severe){removePartner(j);}
    else{l.away=true;p.beauty=clamp(p.beauty-3);}
    p.betrayalPopup={name:l.name,role:c.name,msg:bMsg,skim,riskAdd:rAdd};
    p.note=(p.note?p.note+' · ':'')+'🗡️ '+bMsg;
    continue;
   }
  }
  buffs(j,l.kind).forEach((v,i)=>{
   const countered=v>0&&p.lovers.some(k=>k!==j&&!p.links?.[k]?.away&&trackMatchup(c.track,career(k)?.track)===-1)
   delta[i]+=countered?Math.floor(v*.5):v
  })
  if(c.track===circles[3]&&(p.iq>=65||(p.life?.classes||0)>=3)){
   delta[1]+=2
   p.cash+=500
  }
  if(rand(100)<(l.kind==='lover'?55:25)+(lv(j)>=2?10:0))p.contacts=(p.contacts||0)+c.tier
  if(lv(j)&&rand(100)<15){p.cash+=100*lv(j);if(lv(j)>=7)p.charges=(p.charges||0)+1}
  if(lv(j)>=5&&rand(100)<12)book().referral=rand(3)
  if(l.holdCashAuto){
   const lastB=Number(l.holdCashLastBill||p.day);
   if(p.day-lastB>=3){
    const cFee=Number(l.holdCashCost||(1500+(c.tier||1)*800));
    if(p.cash>=cFee){
     p.cash-=cFee;
     l.holdCashLastBill=p.day;
     l.hold=Math.min(100,(l.hold||0)+28);
     p.note=(p.note?p.note+' · ':'')+'💰 หักออโต้ค่าบังคับอยู่ '+l.name+' −'+num(cFee)+' K$ (รอบ 3 วัน)';
    }else{
     l.holdCashAuto=false;
     p.note=(p.note?p.note+' · ':'')+'⚠️ เงินไม่พอหักค่าบังคับอยู่ '+l.name+' (หยุดหักออโต้)';
    }
   }
  }
  if(l.hold>0){
   const tierLv=Math.max(1,Number(c.tier||1))+Math.floor(Math.min(5,lv(j))/2);
   const decay=l.kind==='lover'?(5+tierLv*2):(3+tierLv);
   l.hold=Math.max(0,Math.round(l.hold-decay));
  }
 }
 let synHoldBonus=0;
 for(let a=0;a<p.lovers.length;a++){
  for(let b=a+1;b<p.lovers.length;b++){
   const ca=career(p.lovers[a]), cb=career(p.lovers[b]);
   const la=p.links?.[p.lovers[a]], lb=p.links?.[p.lovers[b]];
   if(!ca||!cb||!la||!lb||la.away||lb.away)continue;
   if(trackMatchup(ca.track,cb.track)===1){
    const avgHold=((la.hold||0)+(lb.hold||0))/2;
    if(avgHold>=20)synHoldBonus+=Math.max(1,Math.round(avgHold/28));
   }
  }
 }
 if(synHoldBonus>0){
  delta[0]+=synHoldBonus;
  delta[1]+=synHoldBonus;
  delta[2]+=Math.max(1,Math.floor(synHoldBonus*0.8));
  delta[3]+=synHoldBonus;
 }
 const authList=specialAuthorityLinks();
 if(authList.length>=5){
  const cashLoss=Math.min(Math.max(0,p.cash||0),Math.max(25000,Math.round((p.cash||0)*0.30)));
  p.cash=Math.max(0,(p.cash||0)-cashLoss);
  p.gloryPenalty=Math.min(40,Number(p.gloryPenalty||0)+15);
  const shuffled=[...authList].sort(()=>Math.random()-0.5);
  const toDrop=shuffled.slice(2);
  const lostNames=toDrop.map(x=>x.l.name+' ('+x.c.name+')');
  toDrop.forEach(x=>removePartner(x.j));
  p.authFalloutPopup={lostNames,cashLoss};
  p.note=(p.note?p.note+' · ':'')+'💥 5 สายพิเศษทะเลาะแตกหัก! เสีย −'+num(cashLoss)+' K$ · 💎 −15% · เหลือแค่ 2 คน!';
 }
 const authNow=specialAuthorityLinks();
 if(authNow.length){
  let eDrain=0;
  for(const a of authNow){
   eDrain+=(a.isLover?6:3);
   delta[2]+=(a.c.id===856?6:(a.isLover?3:2));
   delta[3]+=(a.c.id===857?6:(a.isLover?4:2));
  }
  delta[0]-=Math.min(12,eDrain);
  const loverAuthCount=authNow.filter(a=>a.isLover).length;
  const corrCooldown=!p.lastCorruptionDay||(p.day-p.lastCorruptionDay>=3);
  const corrChance=Math.min(45,authNow.length*10+(loverAuthCount>=2?15:0));
  if(!p.authFalloutPopup&&corrCooldown&&rand(100)<corrChance){
   const target=authNow[rand(authNow.length)];
   const tLv=target.lv;
   const cost=(tLv<=2&&(p.day||1)<30)?(30000+tLv*15000):(100000+Math.max(0,tLv-2)*16000);
   p.lastCorruptionDay=p.day;
   p.corruptionPopup={j:target.j,cost};
  }
 }
 ;['energy','iq','luck','beauty'].forEach((k,i)=>p[k]=clamp(p[k]+delta[i]))
 p.lastBuff=delta
 const buffSummary=['❤️','🧠','🎲','✨'].map((lbl,i)=>delta[i]?lbl+(delta[i]>0?' +':' ')+delta[i]:'').filter(Boolean).join(' · ')
 if(buffSummary)p.note=(p.note?p.note+' · ':'')+'Connection: '+buffSummary
}
function rollState(){
 if(p.rolls?.day!==p.day)p.rolls={day:p.day,used:0,cards:{}}
 return p.rolls
}
function maxCurrentPartnerLevel(){
 return (p.lovers||[]).reduce((m,j)=>Math.max(m,Math.min(5,lv(j))),0);
}
function allowedConnectionTiers(){
 const v=p.venue||0;
 const maxLv=maxCurrentPartnerLevel();
 let tiers=[1];
 if(v===0)tiers=(p.unlockedVenue>=1&&maxLv>=1)?[1,2]:[1];
 else if(v===1)tiers=[1,2];
 else if(v===2||v===3)tiers=[2,3];
 else if(v===4)tiers=maxLv>=2?[3,4]:[2,3];
 else if(v===5)tiers=maxLv>=3?[3,4,5]:maxLv>=2?[3,4]:[3];
 else tiers=maxLv>=3?[4,5]:maxLv>=2?[3,4]:[3];
 return tiers;
}
function meetPool(){
 const all=(cfg.careers||[]).filter(c=>c&&c.enabled);
 const tiers=allowedConnectionTiers();
 const filtered=all.filter(c=>tiers.includes(c.tier||c.rankTier||1));
 return filtered.length?filtered:all.filter(c=>(c.tier||1)<=Math.max(...tiers));
}
function rollNPC(slot){
 if(catchUp())return render()
 const r=rollState()
 if(p.done||p.ev==='jail'||slot>=slots()||p.lovers.some(j=>p.links[j].slot===slot)||r.used>=B().limit)return
 const pool=meetPool()
 if(!pool.length)return gameNotice("ไม่มีอาชีพที่เปิดใช้ในระดับสถานที่นี้")
 let list=[...pool]
 const old=r.cards[slot]
 if(list.length>1)list=list.filter(c=>c.id!==old?.id)
 const specialAuthPool=p.hasAncientAmulet?(cfg.careers||[]).filter(c=>c&&c.enabled&&isSpecialAuthority(c)&&c.id!==old?.id):[];
 const rollSpecialAuth=specialAuthPool.length&&rand(100)<14;
 const trackPull=typeof partnerTrackCounts==='function'?partnerTrackCounts():{}
 const acadBonus=academicPull()
 const normalList=list.filter(c=>!isSpecialAuthority(c));
 const baseList=normalList.length?normalList:list;
 const darkLureOn=!!(p?.darkLureUntil&&(p.day||1)<p.darkLureUntil);
 const darkPool=darkLureOn?baseList.filter(c=>c.track==='grey_under'||c.grey):[];
 const rollDarkLure=!rollSpecialAuth&&darkPool.length&&rand(100)<30;
 const weightedList=baseList.flatMap(c=>Array(1+Math.min(3,p.venueTracks?.[c.track]||0)+(trackPull[c.track]||0)*2+(c.track===circles[3]?acadBonus:0)).fill(c))
 const c=rollSpecialAuth?specialAuthPool[rand(specialAuthPool.length)]:(rollDarkLure?darkPool[rand(darkPool.length)]:weightedList[rand(weightedList.length)])
 let id=c.id+100
 while(p.lovers.includes(id))id+=1000
 const femaleChance=["male","tomboy","lesbian"].includes(p?.gender)?60:45
 const gender=isSpecialAuthority(c)?"male":(rand(100)<femaleChance?"female":"male")
 const rawPool=gender==="female"
  ? (cfg?.npcNamesFemale?.length?cfg.npcNamesFemale:(typeof FEMALE_NPC_NAMES!=="undefined"?FEMALE_NPC_NAMES:["แพรวา","ใบเฟิร์น","น้ำหวาน","พลอย"]))
  : (cfg?.npcNamesMale?.length?cfg.npcNamesMale:nicknames)
 const namePool=rawPool.filter(n=>n!==old?.name&&!p.lovers.some(j=>p.links[j].name===n))
 const avatar=gender==="female"
  ? (typeof pickFemaleNpcPortrait==="function"?pickFemaleNpcPortrait(c.track,c.tier||c.rankTier||1,old?.avatar):"assets/npcs/f_gov_state_1.png")
  : (c.avatarImage&&!c.avatarImage.startsWith('blob:')?c.avatarImage:'assets/npcs/face_01.png')
 r.cards[slot]={id:c.id,j:id,name:namePool[rand(namePool.length)]||rawPool[0],gender,avatar,place:p.venue}
 r.used++;save();relationships(slot,true)
}
function isOnlyFansAllowedTrack(j){
 const c=career(j);
 if(!c)return false;
 const t=typeof normalizeBizTrack==="function"?normalizeBizTrack(c.track):c.track;
 return t==="ธุรกิจสีเทา"||t==="ธุรกิจมืด"||t==="ท้องถิ่นและอิทธิพล"||t==="สายลุย"||t==="grey_under";
}
function onlyFansBlocked(j,kind='lover'){
 if(!p.onlyfans)return false;
 if(!isOnlyFansAllowedTrack(j))return true;
 const count=p.lovers.filter(v=>(p.links?.[v]?.kind||'lover')===kind).length;
 return count>=1;
}
function relationships(slot=0,animate=false){
 syncPartners()
 if(p.done||p.ev==='jail')return
 const r=rollState(),b=bonds(),j=p.lovers.find(v=>p.links[v].slot===slot)
 const tab=Array.from({length:slots()},(_,i)=>{
 const n=p.lovers.find(v=>p.links[v].slot===i)
 return button(n===undefined?"＋ "+(i+1):personIcon(n),"relationships("+i+")",false,i===slot?"selected":"")
 }).join("")
 const loveCls=b.chance>=46?"loveDanger":b.chance>=21?"loveWarn":"loveSafe"
 const tiersNow=allowedConnectionTiers();
 const tierText=tiersNow.length>1?("Lv."+Math.min(...tiersNow)+"–"+Math.max(...tiersNow)):("Lv."+tiersNow[0]);
 const maxLvNow=maxCurrentPartnerLevel();
 const gateHint=Math.max(...tiersNow)<5?" (ปลดล็อกด่านสูง & เพิ่มความสัมพันธ์คู่ +"+(Math.max(...tiersNow)>=4?3:2)+" เพื่อเจอระดับสูงกว่า)":"";
 show("Connection　"+p.lovers.length+" / "+slots(),'<div class="matchTabs">'+tab+'</div><div class="where">📍 '+esc(venueName(p.venue))+' · 🎯 '+tierText+' · 🎲 '+Math.max(0,B().limit-r.used)+'/'+B().limit+'<br><small style="opacity:.85;">คู่สูงสุด: +'+maxLvNow+'/5'+gateHint+'</small>'+(p.onlyfans?' · ⭐ OnlyFans':'')+'</div><div class="loveBar '+loveCls+'"><div>💔 ⚠️ '+b.chance+'% / วัน</div><progress max="100" value="'+b.chance+'"></progress><br>'+esc(b.notes.join(" • ")||"ไม่มีคู่ขัดแย้ง")+'<br>🤝 '+(p.contacts||0)+' · นั่งประจำ '+(p.streak||0)+' วัน</div><div id="matchBody"></div>')
 if(j!==undefined)return showLink(j)
 const a=r.cards[slot],c=a&&career(a.j),left=B().limit-r.used
 let content='<div class="meet emptyMatch"><strong>✦ ช่องที่ '+(slot+1)+'</strong><p>กดสุ่มเพื่อพบคนใหม่ ('+tierText+')</p><small>สิทธิ์จะกลับมาเมื่อเริ่มวันใหม่</small></div>'
 if(c?.enabled&&a.place===p.venue){
  const options=['lover','fling'].map(kind=>{
   const ds=p.lovers.map(v=>({...duo(v,a.j,kind),v}))
   const ofLock=onlyFansBlocked(a.j,kind)
   const block=ds.find(d=>d.blocked),risk=ds.reduce((s,d)=>s+d.risk,0)
   const ofReason=!isOnlyFansAllowedTrack(a.j)?'⭐ ดาว OnlyFans คบได้เฉพาะกลุ่มทุนเทา':(kind==='fling'?'⭐ ดาว OnlyFans มีเส้นสายได้สูงสุด 1 คน':'⭐ ดาว OnlyFans มีคนวงในได้สูงสุด 1 คน')
   const info=ofLock?ofReason:block?'🔒 ขัดแย้งกับช่อง '+(p.links[block.v].slot+1):effect(a.j,kind)+(risk?' • ⚠️ +'+risk+'%':'')+(ds.some(d=>d.counter)?' · ⚡ แพ้ทาง':'')+ds.map(d=>d.combo?' ✦ '+esc(d.combo[2]):'').join('')
   return button((kind==='lover'?'❤️ คนวงใน ':'💕 เส้นสาย ')+num(c.income?.[kind]||500)+(kind==='lover'?' K$/วัน':' K$/ครั้ง')+'<small>'+info+'</small>',"bindNPC("+slot+",'"+kind+"')",ofLock||!!block||p.date,kind==='lover'?'gold':'')
  }).join('')
  const bigImg=(a.avatar&&!a.avatar.startsWith('blob:')?a.avatar:(c.avatarImage&&!c.avatarImage.startsWith('blob:')?c.avatarImage:'assets/npcs/face_01.png'));
  const gMark=a.gender==='female'?'♀':'♂';
  content='<div class="meet '+(animate?'spinIn':'')+'" style="display:grid;grid-template-columns:1fr 118px;gap:12px;align-items:center;text-align:left;padding:12px;">'+
   '<div style="min-width:0;">'+
    '<h3 style="margin:0 0 2px;">'+esc(a.name)+' '+gMark+' · '+(c.age||25)+' ปี</h3>'+
    '<div style="font-weight:700;color:#fde68a;margin-bottom:4px;">'+esc(c.name)+'</div>'+
    '<div style="font-size:.92em;display:flex;align-items:center;gap:6px;">'+trackIconHtml(c.track,34)+'<span><b>Lv.'+(c.tier||1)+'</b>'+(c.grey?' · ⚠️':'')+'</span></div>'+
   '</div>'+
   '<img class="bigNpcArt" src="'+esc(bigImg)+'" alt="" onerror="this.onerror=null;this.src=\'assets/npcs/face_01.png\'">'+
  '</div><div class="matchActions">'+options+'</div><div class="flingRedBox">'+(p.date?'วันนี้คบคนใหม่แล้ว':'เส้นสายมีโอกาสมา 60% ต่อวัน')+'</div>'
 }
 html('matchBody',content+button(left?'🎲 สุ่มคนใหม่ · ใช้ 1 สิทธิ์':'สิทธิ์หมดแล้ววันนี้','rollNPC('+slot+')',!left,'nextNPC'))
}
function bindNPC(slot,kind){
 if(catchUp())return render()
 const a=rollState().cards[slot]
 if(!a||a.place!==p.venue||p.date||p.done||slot>=slots()||!career(a.j)?.enabled||onlyFansBlocked(a.j,kind)||p.lovers.some(j=>p.links[j].slot===slot||duo(j,a.j,kind).blocked))return
 p.lovers.push(a.j);p.links[a.j]={slot,kind,name:a.name,gender:a.gender||'male',avatar:a.avatar||'',start:p.day,place:p.venue}
 const cObj=career(a.j);
 if(isSpecialAuthority(cObj)){
  const rule=AUTH_REQ_MAP[cObj.id];
  const pick1=rule?rule.sig:AUTH_GIFT_ITEMS[0].id;
  const subPool=rule?rule.pool:AUTH_GIFT_ITEMS.map(x=>x.id).filter(x=>x!==pick1);
  const pick2=subPool[rand(subPool.length)];
  p.links[a.j].reqGifts=[pick1,pick2];
  p.links[a.j].giftVerified=false;
  p.links[a.j].giftDueDay=p.day+1;
  p.date=true;p.rolls.cards={};save();render();
  setTimeout(()=>openAuthorityRequestModal(a.j),80);
  return;
 }
 p.date=true;p.rolls.cards={};save();relationships(slot)
}
function showLink(j){
 const c=career(j),l=p.links[j],level=p.levels?.[j]||0
 const canBaby=c&&(["grey_under","gov_state","corp"].includes(c.track)||level>=6)&&level>=5&&!l.away
 const kindLabel=l.kind==="lover"?"❤️ คนวงใน ":"💕 เส้นสาย "
 const talkSub=effect(j,l.kind)+(l.talk===p.day?" · คุยแล้ววันนี้":"")
 const relLv=Math.min(5,level)
 const bigImg=(l.avatar&&!l.avatar.startsWith('blob:')?l.avatar:(c?.avatarImage&&!c.avatarImage.startsWith('blob:')?c.avatarImage:'assets/npcs/face_01.png'));
 const gMark=l.gender==='female'?'♀':'♂';
 const holdVal=Math.max(0,Math.min(100,Number(l.hold||0)));
 const holdCostCash=1500+(c?.tier||1)*800;
 html("matchBody",'<div class="meet" style="display:grid;grid-template-columns:1fr 118px;gap:12px;align-items:center;text-align:left;padding:12px;">'+
  '<div style="min-width:0;">'+
   '<h3 style="margin:0 0 2px;">'+esc(l.name)+' '+gMark+' · '+(l.kind==="lover"?"คนวงใน":"เส้นสาย")+' +'+(relLv)+'/5</h3>'+
   '<div style="font-weight:700;color:#fde68a;margin-bottom:4px;">'+esc(c?.name||cfg.jobs[j])+'</div>'+
   '<div style="font-size:.92em;display:flex;align-items:center;gap:6px;flex-wrap:wrap;">'+trackIconHtml(c?.track,34)+'<span><b>Lv.'+(c?.tier||1)+'</b>'+(l.away?" · ไม่มาวันนี้":" · "+num(incomeDM(j))+" K$/วัน")+(influence(j)?' · ⚡ '+influence(j)+'%':'')+' · 🔒 '+holdVal+'%</span></div>'+
   (isSpecialAuthority(c)?(l.giftVerified?'<div style="font-size:11px;color:#93c5fd;margin-top:4px;">🛡️ สายอำนาจพิเศษ (ยืนยันแล้ว) · รายได้ +25% · กัน PvP −'+(Math.max(1,relLv)*4)+'% · '+(l.kind==='lover'?'ล้างหนี้ 100%':'ลดหนี้ 50%')+'</div>':'<div style="font-size:11px;color:#fde047;margin-top:4px;">⏳ รอส่งมอบของกำนัล 2 ชิ้นก่อนพรุ่งนี้ (ยังไม่เปิดสิทธิ์ล้างหนี้) · <a href="#" style="color:#93c5fd;text-decoration:underline;" onclick="openAuthorityRequestModal('+j+');return false;">ดูรายการของ</a></div>'):'')+
  '</div>'+
  '<img class="bigNpcArt" src="'+esc(bigImg)+'" alt="" onerror="this.onerror=null;this.src=\'assets/npcs/face_01.png\'">'+
 '</div><div class="matchActions">'+
 (c?button(kindLabel+(l.away?"ไม่มาวันนี้":num(incomeDM(j))+" K$/วัน")+'<small>'+talkSub+'</small>',"linkStory("+j+")",l.talk===p.day||l.away,"gold"):"")+
 button(relLv>=5?"เพิ่มความสัมพันธ์เต็ม +5/5":"เพิ่มความสัมพันธ์ +1 · "+rule("plusPrice")+" K$<small>เพิ่มความสัมพันธ์ (ปัจจุบัน +"+relLv+"/5 · เพิ่มรายได้และสเตตัส)</small>","sideAction("+j+")",relLv>=5||p.cash<rule("plusPrice"))+
 "</div>"+
 (canBaby?button("👶 ขอมีลูกด้วย","haveBaby("+j+")",false,"gold"):"")+
 button("เลิกคบ","unlinkNPC("+j+")",false,"nextNPC")+
 '<div class="pvpInfoCard" style="margin-top:8px;">'+
  '<div style="display:flex;justify-content:space-between;align-items:center;font-size:12px;margin-bottom:6px;"><strong>🔒 บังคับอยู่ ('+holdVal+'%)</strong><small style="color:#94a3b8;">'+(l.holdCashAuto?'💰 หักออโต้ทุก 3 วัน':'กันหลุดตอนคู่ขัดแย้ง')+'</small></div>'+
  '<div class="holdBtnRow">'+
   button("🧠<small>−4 · +24%</small>","holdConnection("+j+",'iq')",holdVal>=100||(p.iq||0)<15)+
   button("💰<small>"+(l.holdCashAuto?"ออโต้ 3 วัน ✓":num(holdCostCash)+" K$/3วัน")+"</small>","holdConnection("+j+",'cash')",!l.holdCashAuto&&p.cash<holdCostCash,"gold")+
   button("✨<small>−4 · +24%</small>","holdConnection("+j+",'beauty')",holdVal>=100||(p.beauty||0)<15)+
  '</div>'+
 '</div>')
}
function holdConnection(j,mode){
 if(catchUp())return render();
 const l=p.links?.[j], c=career(j);
 if(!l||!c||p.done||p.ev==='jail')return;
 const cur=Number(l.hold||0);
 const cashCost=1500+(c.tier||1)*800;
 if(mode==='cash'){
  if(l.holdCashAuto){
   l.holdCashAuto=false;
   p.note="💰 ยกเลิกหักเงินออโต้ค่าบังคับอยู่ของ "+l.name+" แล้ว";
   save();render();showLink(j);return;
  }
  if(p.cash<cashCost)return gameNotice("💰 เงินสด K$ ไม่พอ");
  p.cash-=cashCost;
  l.hold=Math.min(100,cur+28);
  l.holdCashAuto=true;
  l.holdCashLastBill=p.day;
  l.holdCashCost=cashCost;
  p.note="🔒 ใช้ 💰 บังคับอยู่กับ "+l.name+" ("+l.hold+"% · หักออโต้ "+num(cashCost)+" K$ ทุก 3 วัน)";
  sound("coin");save();render();showLink(j);return;
 }
 if(cur>=100)return;
 if(mode==='iq'){
  if((p.iq||0)<15)return gameNotice("🧠 ฉลาดไม่พอ");
  p.iq=clamp(p.iq-4);
  l.hold=Math.min(100,cur+24);
  p.note="🔒 ใช้ 🧠 บังคับอยู่กับ "+l.name+" ("+l.hold+"%)";
 }else if(mode==='beauty'){
  if((p.beauty||0)<15)return gameNotice("✨ เสน่ห์ไม่พอ");
  p.beauty=clamp(p.beauty-4);
  l.hold=Math.min(100,cur+24);
  p.note="🔒 ใช้ ✨ บังคับอยู่กับ "+l.name+" ("+l.hold+"%)";
 }
 sound("coin");save();render();showLink(j);
}
async function haveBaby(j){
 if(catchUp())return render()
 const c=career(j),l=p.links[j],level=p.levels?.[j]||0
 if(!c||!l||(!["grey_under","gov_state","corp"].includes(c.track)&&level<6)||level<5||l.away||p.done||p.singleMom)return
 if(!await gameConfirm("ตัดสินใจขอมีลูกกับ "+l.name+" ("+c.name+") ใช่ไหม?"))return
 p.singleMom=true
 p.singleMomPending=true
 removePartner(j)
 p.note="👶 กำลังจะกลายเป็นแม่เลี้ยงเดี่ยว (เมื่อจบวันนี้)"
 render()
}
async function unlinkNPC(j){
 if(!await gameConfirm("เลิกคบกับ"+p.links[j].name+" และคืนช่องนี้ให้ว่าง?")||!p.lovers.includes(j))return
 const slot=p.links[j].slot
 p.lovers=p.lovers.filter(x=>x!==j);syncPartners();render();relationships(slot)
}
function linkStory(j){
 const c=career(j),l=p.links[j]
 const ask=["ช่วยจัดงานแข่งรถการกุศลไหม?","ไปช่วยงานชุมชนด้วยกันไหม?","มีงานเปิดตัวคืนนี้ สนใจมาช่วยไหม?","ไปเวิร์กช็อปด้วยกันไหม?","ไปงานพยากรณ์กันไหม?"][trackList().indexOf(c.track)]
 const msg=({80:"วันนี้ไปช่วยคลินิกชุมชนด้วยกันไหม?",81:"ช่วยเตรียมของเยี่ยมคนไข้ไหม?",1:"คืนนี้ไปเจอเพื่อนที่สนามแข่งไหม?",2:"ร้านจัดงานเลี้ยง ช่วยดูแลแขกได้ไหม?",3:"ร้านล้างรถจัดโปร ช่วยดูคิวหน่อยไหม?",4:"ช่วยจัดเส้นทางส่งของหน่อยไหม?",13:"ไปเจอทีมโครงการใหม่ด้วยกันไหม?"})[c.id]||ask||"สนใจออกไปทำกิจกรรมพิเศษด้วยกันไหม?"
 show("ข้อความจาก"+l.name,'<div class="meet">'+personIcon(j)+'<h3>'+esc(c.name)+'</h3>'+esc(msg)+'</div>'+
 button("ไปด้วย · ลุ้นรายได้และคอนเนคชั่น<br><small>💰 เสี่ยงเสียเงิน · ⚠️ "+linkOdds(j)+"%</small>","linkPick("+j+",0)",false,"gold")+
 button("ช่วยวางแผน · 🧠 +"+(2+hasPair(4))+" · ❤️ −3","linkPick("+j+",1)",p.energy<=3)+
 button("ขอพัก · ⚠️ −2","linkPick("+j+",2)"))
}
function linkOdds(j){
 const c=career(j)
 return Math.min(90,Math.max(5,10+c.danger*10+Math.floor(p.risk/5)-(p.levels?.[j]||0)*2))
}
function linkPick(j,i){
 if(catchUp())return render()
 const l=p.links[j],c=career(j)
 if(!l||l.talk===p.day||l.away||p.done||p.ev==="jail")return
 l.talk=p.day
 if(i===0){
  if(rand(100)<linkOdds(j)){
   const cost=Math.min(p.cash,150*c.tier)
   p.cash-=cost;p.risk=clamp(p.risk+4+c.danger);p.note="งานมีปัญหา −"+num(cost)+" K$ • ⚠️ +"+(4+c.danger)+"%"
  }else{
   const n=c.tier*(l.kind==="lover"?2:1)
   p.contacts=(p.contacts||0)+n;p.cash+=c.income[l.kind]*2;p.note="งานสำเร็จ +"+num(c.income[l.kind]*2)+" K$ • 🤝 +"+n
  }
 }else if(i===1){p.iq=clamp(p.iq+2+hasPair(4));p.energy=clamp(p.energy-3);p.note="ช่วยวางแผน • 🧠 +"+(2+hasPair(4))+" ❤️ −3"}
 else{p.risk=clamp(p.risk-2);p.note="พักหนึ่งวัน • ⚠️ −2%"}
 check();render()
}
