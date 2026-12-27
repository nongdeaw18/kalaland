// Art windows sample the original concept sheets. Labels, prices and controls use live game data.
const view=$("pageView");
function artTile(sheet,x,y,w,h){
 const W=sheet==="start"?1671:1672,H=sheet==="start"?705:941;if(sheet==="start"){y-=236;sheet="entry"}
 return '<div class="tile" style="aspect-ratio:'+w+'/'+h+';background-image:url(assets/'+sheet+'.png);background-size:'+100*W/w+'% '+100*H/h+'%;background-position:'+100*x/(W-w)+'% '+100*y/(H-h)+'%"></div>'
}
function screen(name,content,close="render()"){
 modal.close();view.className=name;view.hidden=false;view.style.backgroundImage="";
 view.innerHTML=(close?button("×",close,false,"back"):"")+content;
 view.scrollTop=0;
}
let draftLook;
const GENDER_OPTIONS=[
 {id:"female",label:"👩 ผู้หญิง",bodyType:"female",statType:"female",icon:"assets/npcs/f_media_trend_2.png",energyDelta:0,iqDelta:0,luckDelta:0,beautyDelta:5,incomeBonusPct:10,riskDelta:0,cashDelta:0,enabled:true},
 {id:"trans_f",label:"✨ สาวสอง",bodyType:"female",statType:"female",icon:"assets/npcs/f_media_trend_5.png",energyDelta:0,iqDelta:0,luckDelta:0,beautyDelta:5,incomeBonusPct:10,riskDelta:0,cashDelta:0,enabled:true},
 {id:"gay",label:"🌈 เกย์",bodyType:"male",statType:"female",icon:"assets/npcs/36.webp",energyDelta:0,iqDelta:0,luckDelta:0,beautyDelta:5,incomeBonusPct:10,riskDelta:0,cashDelta:0,enabled:true},
 {id:"male",label:"👨 ผู้ชาย",bodyType:"male",statType:"male",icon:"assets/npcs/14.webp",energyDelta:5,iqDelta:2,luckDelta:0,beautyDelta:0,incomeBonusPct:0,riskDelta:0,cashDelta:0,enabled:true},
 {id:"tomboy",label:"🧥 สาวหล่อ",bodyType:"male",statType:"male",icon:"assets/npcs/f_grey_under_3.png",energyDelta:5,iqDelta:2,luckDelta:0,beautyDelta:0,incomeBonusPct:0,riskDelta:0,cashDelta:0,enabled:true},
 {id:"lesbian",label:"💜 เลสเบี้ยน",bodyType:"female",statType:"male",icon:"assets/npcs/f_gov_state_2.png",energyDelta:5,iqDelta:2,luckDelta:0,beautyDelta:0,incomeBonusPct:0,riskDelta:0,cashDelta:0,enabled:true}
];
function getIdentityList(){
 const list=(typeof cfg!=="undefined"&&Array.isArray(cfg?.identities)&&cfg.identities.length)?cfg.identities:GENDER_OPTIONS;
 const enabled=list.filter(x=>x&&x.enabled!==false);
 return enabled.length?enabled:GENDER_OPTIONS;
}
function formatIdentitySub(opt){
 if(!opt)return "";
 const parts=[opt.bodyType==="male"?"ร่างชาย":"ร่างหญิง"];
 const add=(ico,val,suf="")=>{const n=Number(val||0);if(n)parts.push(ico+" "+(n>0?"+":"")+n+suf);};
 add("❤️",opt.energyDelta);
 add("🧠",opt.iqDelta);
 add("🎲",opt.luckDelta);
 add("✨",opt.beautyDelta);
 add("💰",opt.incomeBonusPct,"%");
 add("⚠️",opt.riskDelta,"%");
 if(Number(opt.cashDelta||0))parts.push("💵 "+(Number(opt.cashDelta)>0?"+":"")+num(Number(opt.cashDelta))+"K$");
 return parts.join(" · ");
}
const MALE_OUTFIT_NAMES=['สตรีทเสื้อยืดยีนส์','สูทผู้บริหารกรมท่า','สูทดำ VIP','ชุดวอร์มสปอร์ตเขียว','สตรีทออลแบล็ก','สปอร์ตไนท์มิดไนท์'];
const BLANK_GIF='data:image/gif;base64,R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7';
function packCellTile(imgUrl,cols,rows,idx,extraCls='',skinIdx){
 if(cols===3&&rows===2){
  const sk=skinIdx!==undefined?skinIdx:(draftLook?.skin??p?.skin??0);
  return '<img class="tile skinSyncedThumb '+extraCls+'" data-sheet="'+esc(imgUrl)+'" data-slot="'+idx+'" data-skin="'+sk+'" src="'+BLANK_GIF+'" alt="" style="object-fit:contain;background:transparent;">';
 }
 const col=idx%cols,row=Math.floor(idx/cols)%rows;
 const xPct=cols>1?(col*100/(cols-1)):0;
 const yPct=rows>1?(row*100/(rows-1)):0;
 return '<div class="tile '+extraCls+'" style="background-image:url(\''+esc(imgUrl)+'\');background-size:'+(cols*100)+'% '+(rows*100)+'%;background-position:'+xPct+'% '+yPct+'%;background-repeat:no-repeat;"></div>';
}
function getGenderObj(id){const list=getIdentityList();return list.find(x=>x.id===id)||list[0]||GENDER_OPTIONS[0];}
function outfitName(j){
 if(j<6&&p?.bodyType==='male')return MALE_OUTFIT_NAMES[j]||cfg.items[j];
 return cfg.items[j];
}
function selectCharPack(packId){
 if(!draftLook)return;
 draftLook.headPack=packId;
 draftLook.dressPack=packId;
 const bodyStep=view.classList.contains('bodyStep');
 creator(bodyStep?2:1);
}
function creator(step=0){
 const curGender=p?.bodyType||'female';
 const defPackId=curGender==='male'?'pack_male_1':'pack_female_1';
 if(!step)draftLook={frame:1,tint:0,eyeStyle:1,bodyType:curGender,headPack:p?.headPack||defPackId,dressPack:p?.dressPack||defPackId,...p};
 const d=draftLook, body=step===2, isMale=(d.bodyType||curGender)==='male';
 const packs=typeof getCharacterPacks==='function'?getCharacterPacks(isMale?'male':'female'):[];
 const activePack=typeof getPackById==='function'?getPackById(d.headPack||d.dressPack,isMale?'male':'female'):null;
 if(activePack&&activePack.gender!==(isMale?'male':'female')){
  const fixed=packs[0];
  if(fixed){d.headPack=fixed.id;d.dressPack=fixed.id;}
 }
 const curPack=typeof getPackById==='function'?getPackById(d.headPack||d.dressPack,isMale?'male':'female'):null;
 function row(label,k,opts,names){
   return '<div class="styles '+k+'"><strong>'+label+'</strong><div>'+opts.map((o,j)=>'<button type="button" aria-label="'+names[j]+'" title="'+names[j]+'" aria-pressed="'+(d[k]===j)+'" class="'+(d[k]===j?'on':'')+'" onclick="changeStyle(\''+k+'\','+j+')">'+o+'</button>').join("")+'</div></div>'
 }
 const colors=a=>a.map(x=>'<div class="swatch" style="background-color:#'+x+'"></div>');
 const frames=['ตัวเล็ก','ปกติ','อวบ'];
 const activeHairNames=(curPack?.hairNames?.length===10)?curPack.hairNames:(isMale&&typeof maleHairNames!=='undefined'?maleHairNames:hairNames);
 const headSheetSrc=curPack?.headsImg||(isMale?'assets/heads_male.png':'assets/heads.png');
 const useLegacyHeads=(!isMale && headSheetSrc==='assets/heads.png');
 const hairChoices=useLegacyHeads
  ? heads.map(([x,y,r,b,ex,ey,fx,fy,chin,n])=>{
      const top=Math.max(y,chin-278);
      return '<div class="cut" style="background-position:'+100*(n-131)/(1774-262)+'% '+100*top/(887-278)+'%"></div>';
    })
  : activeHairNames.map((nm,idx)=>packCellTile(headSheetSrc,5,2,idx,'cutMale'));
 const packRail=packs.length?'<div class="packRail" aria-label="ชุดรูปลักษณ์"><span class="packRailLbl">ชุด</span>'+
  packs.map((pk,idx)=>'<button type="button" title="ชุดที่ '+(pk.setNo||(idx+1))+'" class="'+(curPack?.id===pk.id?'on':'')+'" onclick="selectCharPack(\''+esc(pk.id)+'\')">'+(pk.setNo||(idx+1))+'</button>').join('')+
  '</div>':'';
 const bodyThumbs=[curPack?.slimImg,curPack?.normalImg,curPack?.curveImg].map((src,i)=>{
  if(!isMale && curPack?.id==='pack_female_1')return artTile("start",1389+94*i,418,69,82)+frames[i];
  const img=src||(isMale?['assets/slim_male.png?v=3','assets/normal_male.png?v=3','assets/curve_male.png?v=3'][i]:['assets/slim.png','assets/normal.png','assets/curve.png'][i]);
  const scaleT=['scaleX(0.88) scaleY(0.95)','scaleX(1)','scaleX(1.16)'][i]||'scaleX(1)';
  return '<img class="skinSyncedThumb" data-sheet="'+esc(img)+'" data-slot="'+(d.dress||0)+'" data-skin="'+(d.skin||0)+'" src="'+BLANK_GIF+'" alt="" style="width:36px;height:52px;margin:0 auto 2px;object-fit:contain;display:block;transform:'+scaleT+';"><span style="font-size:11px;line-height:1.1;display:block;">'+frames[i]+'</span>';
 });
 const customChars=(cfg.customChars||[]).filter(x=>x&&x.enabled!==false&&x.img);
 const customCharRow=customChars.length?'<div class="styles customChar"><strong>รูปตัวละครพิเศษ</strong><div>'+
  '<button type="button" data-cid="" class="'+(!d.customChar?'on':'')+'" onclick="selectCustomChar(\'\')">ลุคปกติ</button>'+
  customChars.map(ch=>'<button type="button" data-cid="'+esc(ch.id)+'" title="'+esc(ch.name)+'" class="'+(d.customChar===ch.id?'on':'')+'" onclick="selectCustomChar(\''+esc(ch.id)+'\')"><img src="'+esc(ch.img)+'" alt="'+esc(ch.name)+'" style="width:100%;height:100%;object-fit:cover"></button>').join('')+
  '</div></div>':'';
 screen('creator '+(body?'bodyStep':''),'<h2 class="ribbon">✦ '+(body?'ปรับรูปร่าง ('+(isMale?'ชาย':'หญิง')+')':'สร้างตัวละคร ('+(isMale?'ชาย':'หญิง')+')')+' ✦</h2>'+packRail+'<canvas id="model"></canvas><img id="customCharPreview" hidden alt="" style="max-height:42%;margin:0 auto;object-fit:contain">'+
 (body?'<div class="bodyPanel">'+row('รูปร่าง','frame',bodyThumbs,frames)+
 row("สีผิว","skin",colors(complexions),complexions.map((_,i)=>'โทนผิว '+(i+1)))+customCharRow+'</div>':
 '<div class="stylists">'+row("ทรงผม","hair",hairChoices,activeHairNames)+
 row("สีผม","tint",colors(hairPalette),['น้ำตาล','น้ำตาลเข้ม','ดำ','ทอง','แดง'])+
 row("สีดวงตา","eye",[0,4,3,2,1].map(i=>artTile("start",698+80*i,754,59,58)),["น้ำตาล","ฟ้า","เขียว","ม่วง","เทา"])+customCharRow+'</div>')+
 '<div class="actions">'+button(body?"‹ กลับ":"‹ เปลี่ยนตัวละคร",body?"creator(1)":"genderSelectScreen()",false,"purple")+button(body?"เลือกอาชีพ ›":"ปรับรูปร่าง ›",body?"applyStyle(false,true)":"creator(2)",false,"sun")+'</div>',"applyStyle(true)");
 $("dock").inert=true;
 if(d.customChar&&customChars.some(x=>x.id===d.customChar))selectCustomChar(d.customChar);
 else paint($("model"),8,false,d);
 if(typeof hydrateBodyThumbs==='function')hydrateBodyThumbs(view,d.skin||0);
}
function changeStyle(k,v){
 draftLook[k]=v;
 view.querySelectorAll('.styles.'+k+' button').forEach((b,i)=>{b.classList.toggle('on',i===v);b.setAttribute('aria-pressed',i===v)});
 paint($("model"),8,false,draftLook);
 if(k==='skin'&&typeof hydrateBodyThumbs==='function'){
  view.querySelectorAll('img.skinSyncedThumb').forEach(el=>el.dataset.skin=v);
  hydrateBodyThumbs(view,v);
 }
}
function shuffleStyle(){
 Object.assign(draftLook,{hair:rand(10),tint:rand(5),skin:rand(8),eye:rand(5),eyeStyle:rand(3),frame:rand(3)});creator(1)
}
const STARTER_CAREERS=[
 {track:"gov_state",icon:"🛡️",title:"เจ้าหน้าที่รัฐเริ่มต้น",itemId:"item_01",itemImg:"assets/item_01.png",itemName:"ตราประทับประจำตำแหน่ง",stats:{energy:5,iq:8,luck:0,beauty:2},desc:"มั่นคง ไหวพริบดี ได้เปรียบงานเอกสารและโครงการ"},
 {track:"corp",icon:"🏢",title:"พนักงานบริษัทเริ่มต้น",itemId:"item_06",itemImg:"assets/item_06.png",itemName:"โน้ตบุ๊กทำงานเร่งด่วน",stats:{energy:3,iq:10,luck:2,beauty:5},desc:"ฉลาดสูง คอนเนคชั่นองค์กรแน่น เติบโตไว"},
 {track:"craft_contractor",icon:"🔧",title:"ช่างและผู้รับเหมาเริ่มต้น",itemId:"item_11",itemImg:"assets/item_11.png",itemName:"หมวกนิรภัยคุมหน้างาน",stats:{energy:12,iq:4,luck:2,beauty:0},desc:"อดทนสูงมาก รับงานหนักได้ต่อเนื่อง"},
 {track:"media_trend",icon:"📷",title:"สื่อและครีเอเตอร์เริ่มต้น",itemId:"item_16",itemImg:"assets/item_16.png",itemName:"ชุดไฟวงแหวนไลฟ์สด",stats:{energy:0,iq:4,luck:5,beauty:12},desc:"เสน่ห์พุ่ง ปั่นกระแสและปิดดีลงานง่าย"},
 {track:"faith",icon:"🃏",title:"นักพยากรณ์และผู้ศรัทธา",itemId:"item_21",itemImg:"assets/item_21.png",itemName:"สร้อยเครื่องรางคู่ศรัทธา",stats:{energy:2,iq:4,luck:14,beauty:3},desc:"ดวงสูงเป็นพิเศษ ลุ้นงานใหญ่และโชคลาภ"},
 {track:"grey_under",icon:"😈",title:"นักวิ่งงานโลกมืดเริ่มต้น",itemId:"item_26",itemImg:"assets/item_26.png",itemName:"เงินสดมัดปึกสำรอง",stats:{energy:5,iq:3,luck:8,beauty:6},desc:"เงินหมุนไว รู้ช่องทางลัด แต่ต้องคุมเสี่ยง"}
];
let draftStart={gender:"female",track:"gov_state"};
function pickGenderFirst(g){
 const obj=getGenderObj(g);
 draftStart.gender=obj.id;
 p.gender=obj.id;
 p.bodyType=obj.bodyType;
 p.statType=obj.statType;
 const defPack=obj.bodyType==="male"?"pack_male_1":"pack_female_1";
 p.headPack=defPack;
 p.dressPack=defPack;
 genderSelectScreen();
}
function genderSelectScreen(){
 const list=getIdentityList();
 const g=draftStart.gender||p.gender||list[0]?.id||"female";
 const curObj=getGenderObj(g);
 draftStart.gender=curObj.id;
 p.gender=curObj.id;
 p.bodyType=curObj.bodyType;
 p.statType=curObj.statType;
 const htmlBody=
  '<div style="display:grid;grid-template-columns:1fr 1fr;gap:8px;max-height:62vh;overflow-y:auto;padding:2px;">'+
   list.map(opt=>
    '<button type="button" onclick="pickGenderFirst(\''+esc(opt.id)+'\')" class="'+(curObj.id===opt.id?'sun':'')+'" style="padding:10px 8px;display:flex;flex-direction:column;align-items:center;gap:5px;text-align:center;">'+
     '<img src="'+esc(opt.icon)+'" alt="" style="width:56px;height:56px;border-radius:50%;object-fit:cover;border:2px solid '+(opt.bodyType==='male'?'#38bdf8':'#fde047')+'">'+
     '<strong style="font-size:1em;">'+esc(opt.label)+'</strong>'+
     '<small style="line-height:1.2;">'+esc(formatIdentitySub(opt))+'</small>'+
    '</button>'
   ).join('')+
  '</div>'+
  '<div class="actions" style="margin-top:12px;">'+
   button('แต่งตัว ›','creator(0)',false,'sun')+
  '</div>';
 screen('genderStep','<h2 class="ribbon">✦ เลือกตัวละคร ✦</h2>'+htmlBody,'creator(0)');
 $("dock").inert=true;
}
function selectStarterGender(g){pickGenderFirst(g);starterCareerScreen();}
function selectStarterTrack(t){draftStart.track=t;starterCareerScreen();}
function starterCareerScreen(){
 const curObj=getGenderObj(draftStart.gender||p.gender||"female");
 const sel=draftStart.track||"gov_state";
 const cardsHtml='<div style="display:grid;grid-template-columns:1fr 1fr;gap:8px;max-height:58vh;overflow-y:auto;padding:2px;">'+
  STARTER_CAREERS.map(sc=>{
   const on=sc.track===sel;
   const stText=['❤️ +'+sc.stats.energy,'🧠 +'+sc.stats.iq,'🎲 +'+sc.stats.luck,'✨ +'+sc.stats.beauty].filter(x=>!x.endsWith('+0')).join(' · ');
   const trBadge=typeof trackIconHtml==='function'?trackIconHtml(sc.track,56):'<span style="font-size:38px;">'+sc.icon+'</span>';
   return '<button type="button" onclick="selectStarterTrack(\''+sc.track+'\')" class="'+(on?'sun':'')+'" style="display:flex;flex-direction:column;align-items:center;justify-content:center;gap:5px;text-align:center;padding:10px 8px;">'+
    trBadge+
    '<small style="font-weight:700;line-height:1.2;">'+esc(stText)+'</small>'+
    '<small style="font-size:0.78em;opacity:.92;line-height:1.25;">'+esc(sc.desc)+'</small>'+
    '</button>';
  }).join('')+'</div>';
 screen('starterCareer','<h2 class="ribbon">✦ เลือกอาชีพ ✦</h2>'+
  '<div class="caption" style="margin-bottom:8px;">ตัวละคร: '+esc(curObj.label)+' ('+esc(formatIdentitySub(curObj))+')</div>'+cardsHtml+
  '<div class="actions" style="margin-top:10px;">'+button('‹ กลับเลือกหุ่น','creator(2)',false,'purple')+button('✅ ยืนยันและเริ่มเกม','confirmStarterCareer()',false,'sun')+'</div>',
  'confirmStarterCareer()');
 $("dock").inert=true;
}
function confirmStarterCareer(){
 const sc=STARTER_CAREERS.find(x=>x.track===draftStart.track)||STARTER_CAREERS[0];
 const curObj=getGenderObj(draftStart.gender||p.gender||"female");
 p.gender=curObj.id;
 p.bodyType=curObj.bodyType;
 p.statType=curObj.statType;
 p.incomeBonusPct=Number(curObj.incomeBonusPct||0);
 p.startTrack=sc.track;
 p.startCareerTitle=sc.title;
 p.energy=clamp((p.energy||80)+Number(curObj.energyDelta||0)+sc.stats.energy);
 p.iq=clamp((p.iq||40)+Number(curObj.iqDelta||0)+sc.stats.iq);
 p.luck=clamp((p.luck||35)+Number(curObj.luckDelta||0)+sc.stats.luck);
 p.beauty=clamp((p.beauty||70)+Number(curObj.beautyDelta||0)+sc.stats.beauty);
 if(Number(curObj.riskDelta||0))p.risk=clamp((p.risk||0)+Number(curObj.riskDelta));
 if(Number(curObj.cashDelta||0))p.cash=Math.max(0,(p.cash||0)+Number(curObj.cashDelta));
 p.kalalandItems??={};
 p.kalalandItems[sc.itemId]=0;
 if(p.clients)p.clients.date=0;
 p.note='เริ่มเส้นทาง '+sc.title+' ('+curObj.label+') · รับ '+sc.itemName;
 $("dock").inert=false;
 save();
 render();
}
function applyStyle(cancel,goCareer){
 if(!cancel){
  for(const k of ["hair","eye","skin","tint","frame","eyeStyle","headPack","dressPack"])if(draftLook[k]!==undefined)p[k]=draftLook[k];
  p.customChar=draftLook.customChar||"";
 }
 if(!p.startTrack && (goCareer || !cancel)) return starterCareerScreen();
 $("dock").inert=false;
 render()
}
function venues(i=p.venue){
 if(catchUp())return render();
 unlockVenues();
 const prevScroll=view.querySelector(".places")?.scrollTop||0;
 const total=allVenueCount();
 if(i>=total)i=p.venue;
 const rules=venueRules();
 screen("travel",'<h2>🌴 เลือกสถานที่ทำงาน</h2><div class="places">'+Array.from({length:total},(_,j)=>{
 const locked=j>p.unlockedVenue;
 const img=venueImg(j);
 const pay=seatIncome(j);
 const art=img?'<div class="tile venueArt" style="background-image:url('+esc(img)+');background-size:cover;background-position:center"></div>':(j<2?'<div class="tile venueArt '+(j?"karaoke":"beach")+'"></div>':artTile("map",1320,226+Math.min(6,j)*79,262,59));
 return button(art+'<strong><b>'+(j+1)+'</b> '+esc(j?venueName(j):"ชายหาด")+'</strong><span>'+(locked?'🔒':j===i?'✅':num(pay)+' K$')+'</span>',"venues("+j+")",false,i===j?"chosen":"")
 }).join("")+'</div><div class="caption">'+esc(i>p.unlockedVenue?(i>p.unlockedVenue+1?"ผ่านระดับก่อนหน้า • ":"")+(rules[i]?.[1]||""):!venueDressCheck(i)[0]?"👗 ชุดไม่ตรงกติกา: "+venueDressCheck(i)[1]:i?"นั่งประจำ "+num(seatIncome(i))+" K$/วัน • วันที่รับเงิน DM งดค่าประจำร้าน":"เลือกรับงานจาก DM")+(p.unlockedVenue>0?'<br>🛡️ ถอยกลับด่านเก่าได้ เพื่อลดความรุนแรงของเหตุการณ์อันตราย':'')+'</div>'+button(travelCost(i)?"➤ เดินทาง · "+num(travelCost(i))+" K$":"อยู่ที่นี่แล้ว","chooseSeat("+i+")",i>p.unlockedVenue||!venueDressCheck(i)[0]||p.cash<travelCost(i)||i===p.venue,"sun"));
 const pl=view.querySelector(".places");if(pl&&prevScroll)pl.scrollTop=prevScroll;
}
const COFFEE_PRICE=300,COFFEE_ENERGY=20,COFFEE_BEAUTY_LOSS=8;
function buyCoffee(tab=0){
 const cPrice=Math.round(COFFEE_PRICE*(typeof onlyfansPriceMult==="function"?onlyfansPriceMult():1));
 if(p.done||p.energy>=10||p.cash<cPrice)return;
 p.cash-=cPrice;
 p.coffee=(p.coffee||0)+1;
 p.beauty=clamp(p.beauty-COFFEE_BEAUTY_LOSS);
 p.note="☕ ซื้อกาแฟ 1 แก้ว (−"+num(cPrice)+" K$) · ✨ −"+COFFEE_BEAUTY_LOSS+" · เหลือ "+p.coffee+" แก้ว";
 sound("coin");
 render();
 shop(tab);
}
function drinkCoffee(tab=0){
 if(p.done||!(p.coffee>0)||p.energy>=100)return;
 const before=p.energy;
 p.coffee--;
 p.energy=clamp(p.energy+COFFEE_ENERGY);
 p.note="☕ ดื่มกาแฟ · ❤️ +"+(p.energy-before)+" (เหลือ "+p.coffee+" แก้ว)";
 sound("tap");
 render();
 shop(tab);
}
const shopTabs=tab=>'<div class="tabs">'+["🛒 ร้านค้า","📦 คลัง","👗 แต่งตัว"].map((n,j)=>button(n,"shop("+j+")",false,tab===j?"sun":"")).join("")+'</div>';
function services(){
 const cPrice=Math.round(COFFEE_PRICE*(typeof onlyfansPriceMult==="function"?onlyfansPriceMult():1));
 return '<div class="services">'+
 button("📚 เรียนหนังสือ","journal()",false,"gold")+
 button("🕶️ Connection ลับถาวร","openSecretConnections()",p.ev==="jail","gold")+
 button("🎖️ ของกำนัลสายอำนาจ","openAuthorityGiftShop()",p.ev==="jail","gold")+
 button("🩺 สุขภาพ • "+(p.rose?"กุหลาบดำ":healthNames[p.health||0]),"healthShop()")+
 button("✨ ปรับลุค","creator()")+
 button("🏥 ศัลยกรรมและความงาม","openClinicModal()",p.ev==="jail")+
 button("🎟️ มินิเกม","lotto()",p.ev==="jail","gold")+
 button("📸 ดาว OnlyFans"+(p.onlyfans?" (เปิด)":""),"onlyfansMenu()",false,"gold")+
 button("☕ ซื้อกาแฟ "+num(cPrice)+" K$","buyCoffee(0)",p.energy>=10||p.cash<cPrice)+
 button("☕ ดื่มกาแฟ +"+COFFEE_ENERGY+" ("+(p.coffee||0)+")","drinkCoffee(0)",!(p.coffee>0)||p.energy>=100)+
 "</div>"
}
function shop(tab=0,group=0){
 const mult=typeof onlyfansPriceMult==="function"?onlyfansPriceMult():1;
 const baseItems=cfg.items.map((s,j)=>{
 const labelName=outfitName(j);
 const owned=p.owned.includes(j),active=(j<6?p.dress===j&&!p.customDress:p.acc===j)||j===7&&p.armor,buy=!owned||j===6&&!p.charges;
 if(tab===1&&!owned||tab===0&&(group===0?j>=6:j<6))return "";
 const itemPrice=Math.round(cfg.prices[j]*mult);
 const customImg=cfg.itemMedia?.[j]?.img;
 const photo=customImg?'<img class="tile itemCustomImg" src="'+esc(customImg)+'" alt="">':(j<6?(p.bodyType==='male'?packCellTile('assets/normal_male.png?v=3',3,2,j,'itemCustomImg',p.skin||0):artTile("fashion",579+179*(j%3),216+309*Math.floor(j/3),159,170)):'<div class="item" style="background-position:'+((j%3)*50)+'% 100%"></div>');
 return button(photo+'<strong>'+esc(labelName)+'</strong><small>'+(j<6?(owned?"มีแล้ว":"💰 "+num(itemPrice)+" K$"):["กันเตือน 3 ครั้ง","ลดเหตุร้าย "+cfg.armor+"%","✨ +10"][j-6])+'</small><b>'+(buy?(j<6?"🛒 ซื้อ":num(itemPrice)+" K$"):active?(j<6?"สวมอยู่":"ถอด"):"สวมใส่")+'</b>',"equip("+j+","+tab+")",buy&&p.cash<itemPrice,"product")
 }).join("");
 const curBodyType=p.bodyType||'female';
 const extraItems=(cfg.customItems||[]).filter(it=>it&&it.enabled!==false&&(!it.gender||it.gender===curBodyType)).map(it=>{
 const owned=(p.customOwned||[]).includes(it.id);
 if(tab===1&&!owned)return "";
 if(tab===0&&((group===0&&it.kind==="acc")||(group===1&&it.kind!=="acc")))return "";
 const active=it.kind==="acc"?p.customAcc===it.id:p.customDress===it.id;
 const photo=it.sheetImg?packCellTile(it.sheetImg,3,2,it.dressIndex||0,'itemCustomImg'):(it.img?'<img class="tile itemCustomImg" src="'+esc(it.img)+'" alt="">':'<div class="actIcon">'+(it.kind==="acc"?"💍":"👗")+'</div>');
 const sub=it.desc||formatStatTags(it)||(owned?"มีแล้ว":"💰 "+num(it.price)+" K$");
 return button(photo+'<strong>'+esc(it.name)+'</strong><small>'+esc(sub)+'</small><b>'+(!owned?"🛒 "+num(it.price)+" K$":active?"สวมอยู่":"สวมใส่")+'</b>',"equipCustomItem('"+esc(it.id)+"',"+tab+")",!owned&&p.cash<Number(it.price||0),"product");
 }).join("");
 const kalaItemsHtml=(tab===0&&group===1)?(cfg.kalalandItems||[]).filter(it=>it&&it.enabled!==false).map((it,idx)=>{
  const lv=(p.kalalandItems||{})[it.id];
  const isOwned=lv!==undefined;
  const curLv=isOwned?Math.max(0,Math.min(5,Number(lv))):0;
  const maxLv=5;
  const upCost=Math.round((it.price||3000)*(0.6+curLv*0.4));
  const actionCost=isOwned?upCost:Number(it.price||3000);
  const label=!isOwned?("🛒 "+num(actionCost)+" K$"):(curLv>=maxLv?"เพิ่มระดับ +5/5 เต็ม":"⬆ เพิ่มระดับ +"+(curLv+1)+" ("+num(upCost)+" K$)");
  const disabled=(isOwned&&curLv>=maxLv)||p.cash<actionCost;
  const sub="⚡ +"+(it.powerBonus||0)+" · 💎 +"+num(it.wealthBonus||0)+(it.riskDelta?" · ⚠️ "+(it.riskDelta>0?"+":"")+it.riskDelta+"%":"");
  const fallbackImg=/สร้อย|คริสตัล/.test(it.name||"")?"assets/item_29.png":("assets/item_"+String((idx%30)+1).padStart(2,"0")+".png");
  const itemImg=(it.img&&!String(it.img).startsWith("blob:"))?it.img:fallbackImg;
  return button('<img class="tile itemCustomImg" src="'+esc(itemImg)+'" alt="" onerror="this.onerror=null;this.src=\''+fallbackImg+'\'"><strong>'+esc(it.name)+(isOwned?' (+'+curLv+'/5)':'')+'</strong><small>'+esc(sub)+'</small><b>'+label+'</b>',"buyOrUpgradeKalalandItem('"+esc(it.id)+"')",disabled,"product");
 }).join(""):"";
 const items=baseItems+extraItems+kalaItemsHtml;
 if(tab===2)return wardrobe(p.dress);
 const pastBanner=typeof onlyfansPastBanner==="function"?onlyfansPastBanner():"";
 screen("boutique",shopTabs(tab)+pastBanner+(tab===0?services():"")+(tab===1?'<div class="ownedLook"><canvas id="inventoryFace" width="480" height="480"></canvas><div>✦ ชุดที่สวมอยู่<h2>'+esc(p.customDress?((cfg.customItems||[]).find(x=>x.id===p.customDress)?.name||outfitName(p.dress)):outfitName(p.dress))+'</h2>'+button("เปลี่ยนชุด","shop(2)",false,"sun")+'</div></div><div class="caption">☕ กาแฟเสริมพลัง • มี '+(p.coffee||0)+' แก้ว '+button("ดื่มกาแฟ ❤️ +"+COFFEE_ENERGY,"drinkCoffee(1)",!(p.coffee>0)||p.energy>=100,"sun")+'</div>':"")+(tab===0?'<div class="groups">'+button("ชุดแฟชั่น","shop(0)",false,!group?"sun":"")+button("เครื่องประดับ","shop(0,1)",false,group?"sun":"")+button("ตัวช่วย","helpers()")+'</div>':'<div class="caption">เครื่องประดับ • '+esc(cfg.items[p.acc]||"ว่าง")+'　กันเตือน '+p.charges+' ครั้ง</div>')+'<div class="shelf">'+items+'</div>');if(tab===1)paint($('inventoryFace'),7);if(typeof hydrateBodyThumbs==='function')hydrateBodyThumbs(view,p.skin||0);
}
function wardrobe(j,packId){
 const curGender=p.bodyType||'female';
 const defPack=curGender==='male'?'pack_male_1':'pack_female_1';
 const activePack=packId||p.dressPack||defPack;
 const baseOwned=p.owned.filter(x=>x<6).map(x=>({dress:x,packId:defPack,customId:'',name:outfitName(x),tile:curGender==='male'?packCellTile('assets/normal_male.png?v=3',3,2,x,'itemCustomImg',p.skin||0):artTile("fashion",579+179*(x%3),216+309*Math.floor(x/3),159,170)}));
 const packOwned=(cfg.customItems||[]).filter(it=>it&&it.kind==='dress'&&it.packId&&(p.customOwned||[]).includes(it.id)&&(!it.gender||it.gender===curGender)).map(it=>({dress:it.dressIndex||0,packId:it.packId,customId:it.id,name:it.name,tile:packCellTile(it.sheetImg||'assets/normal.png',3,2,it.dressIndex||0,'itemCustomImg',p.skin||0)}));
 const all=[...baseOwned,...packOwned];
 let curIdx=all.findIndex(o=>o.dress===j&&o.packId===activePack);
 if(curIdx<0)curIdx=0;
 const cur=all[curIdx]||baseOwned[0];
 const prev=all[(curIdx+all.length-1)%all.length];
 const next=all[(curIdx+1)%all.length];
 screen("closet",shopTabs(2)+'<canvas width="480" height="480" id="model"></canvas><div class="rack">'+all.map((o,idx)=>button(o.tile,"wardrobe("+o.dress+",'"+esc(o.packId)+"')",false,idx===curIdx?"chosen":"")).join("")+'</div><div class="actions">'+button("❮","wardrobe("+prev.dress+",'"+esc(prev.packId)+"')")+button("บันทึก • "+esc(cur.name),"wear("+cur.dress+",'"+esc(cur.packId)+"','"+esc(cur.customId)+"')",false,"sun")+button("❯","wardrobe("+next.dress+",'"+esc(next.packId)+"')")+'</div>');
 paint($("model"),8,false,{...p,dress:cur.dress,dressPack:cur.packId});
 if(typeof hydrateBodyThumbs==='function')hydrateBodyThumbs(view,p.skin||0);
}
function wear(j,packId,customId){
 const defPack=(p.bodyType||'female')==='male'?'pack_male_1':'pack_female_1';
 if(customId){
  if((p.customOwned||[]).includes(customId)){p.dress=j;p.dressPack=packId||defPack;p.customDress=customId;}
 }else if(p.owned.includes(j)){
  p.dress=j;p.dressPack=defPack;p.customDress="";
 }
 if(typeof enforceVenueDress==="function")enforceVenueDress();
 render();
}
function lotto(){
 const lm=cfg.minigameMedia||{};
 const art=lm.lottoImg?'<img class="lottoHero" src="'+esc(lm.lottoImg)+'" alt="">':'<div style="font-size:56px;text-align:center;margin:10px 0 4px;">🎟️</div>';
 const luckBonus=Math.round(Math.min(28,Math.max(0,(p.luck||35)-20)*0.32));
 screen("raffle",art+'<div class="slip"><strong>🎟 หวยลุ้นโชคกะลาแลนด์</strong><small style="display:block;margin-bottom:6px;">🎲 ดวงของคุณ: '+(p.luck||0)+' (โบนัสเพิ่มโอกาสถูกรางวัล +'+luckBonus+'%)</small>'+(cfg.tickets||[500,2000,5000,15000]).map((v,j)=>button(num(v)+" K$","draw("+j+")",p.cash<v||p.ticket,"green")).join("")+button("ดูโอกาสถูกรางวัล","lottoDetails()")+'</div>');
 if(lm.lottoBg){view.style.backgroundImage='linear-gradient(rgba(14,12,28,.55),rgba(14,12,28,.82)),url('+lm.lottoBg+')';view.style.backgroundSize='cover';view.style.backgroundPosition='center';}
 else view.style.backgroundImage='';
}
function helpers(){
 const accPrice=cfg.rules?.accountantPrice??25000;
 const accRisk=cfg.rules?.accountantRisk??15;
 const bgPrice=Math.round((cfg.prices?.[7]||18000)*(typeof onlyfansPriceMult==="function"?onlyfansPriceMult():1));
 const lawStock=Number(p.lawyerStock||0);
 const accStock=Number(p.accountantStock||0)+(p.accountant?1:0);
 const bgStock=Number(p.guardStock||0)+(p.armor?1:0);
 const riskStock=(p.riskCoupons||[]).reduce((a,b)=>a+Number(b||0),0);
 const cards=[
  {
   name:"⚖️ ทนายความ",
   img:"assets/items/helper_lawyer.png",
   desc:"ลดวันขัง · ซื้อเก็บไว้ล่วงหน้าได้ ("+(lawStock?"มี "+lawStock+" สิทธิ์":"4 ระดับ")+")",
   em:"เลือก 4 ระดับ",
   act:"lawInfo()",
   dis:p.done,
   gold:true
  },
  {
   name:"📊 สำนักงานบัญชี",
   img:"assets/items/helper_accountant.png",
   desc:"⚠️ −"+accRisk+"% · ซื้อเก็บไว้ได้ ("+(accStock?"มี "+accStock+" สิทธิ์":"ลดเสี่ยง")+")",
   em:num(accPrice)+" K$",
   act:"accountHelp()",
   dis:p.done||p.ev==="jail"||p.cash<accPrice,
   gold:true
  },
  {
   name:"🛡️ บอดี้การ์ด",
   img:"assets/items/helper_bodyguard.png",
   desc:"ลดเหตุร้าย "+cfg.armor+"% · ซื้อเก็บไว้ได้ ("+(bgStock?"คุ้มกัน "+bgStock+" ชั้น":"คุ้มกันตัว")+")",
   em:num(bgPrice)+" K$",
   act:"buyBodyguard()",
   dis:p.done||p.ev==="jail"||p.cash<bgPrice,
   gold:true
  },
  {
   name:"🕶️ นายหน้าเคลียร์เสี่ยง",
   img:"assets/items/helper_risk_broker.png",
   desc:"ลด ⚠️ & มืด · ซื้อเก็บไว้ได้ ("+(riskStock?"คูปอง "+riskStock+" ใบ":"4 ระดับ")+")",
   em:"เลือก 4 ระดับ",
   act:"riskBrokerModal()",
   dis:p.done||p.ev==="jail",
   gold:true
  },
  {
   name:"🏛️ ใบสั่งตัดขาดพันธะลับ",
   img:"assets/items/secret_sever_pass.jpg",
   desc:"ลบคอนเนคชั่นลับถาวร · ราคาขึ้นตาม ⚠️, OnlyFans และ ×2 สำหรับโลกมืด",
   em:"เลือกตัดขาด ("+Object.keys(p.secretConns||{}).filter(k=>p.secretConns[k]).length+")",
   act:"openSeverSecretModal()",
   dis:p.done||p.ev==="jail",
   gold:true
  }
 ];
 const extraCards=(cfg.customHelpers||[]).filter(h=>h&&h.enabled!==false).map(h=>{
  const used=!h.repeatable&&(p.usedHelpers||[]).includes(h.id);
  const price=Number(h.price||0);
  const info=[h.desc,formatStatTags(h)].filter(Boolean).join(" · ");
  return {
   name:h.name,
   img:h.img||"assets/items/helper_risk_broker.png",
   desc:info||"ตัวช่วยพิเศษ",
   em:used?"ใช้แล้ว":(price>0?num(price)+" K$":"รับฟรี"),
   act:"buyCustomHelper('"+esc(h.id)+"')",
   dis:used||p.cash<price,
   gold:false
  };
 });
 const gridHtml=[...cards,...extraCards].map((c,i)=>
  '<button type="button" class="pvpFloatBubble '+(c.gold?"buffBubble":"actionBubble")+'" style="animation-delay:'+(i*0.16).toFixed(2)+'s" onclick="'+c.act+'" '+(c.dis?"disabled":"")+'>'+
  '<img src="'+esc(c.img)+'" alt="">'+
  '<span><b>'+esc(c.name)+'</b><small>'+esc(c.desc)+'</small><em>'+esc(c.em)+'</em></span></button>'
 ).join("");
 screen("helpers",
  '<div class="bizRoomBanner" style="background-image:linear-gradient(rgba(8,12,26,.48),rgba(8,12,26,.92)),url(\'assets/pvp/room_gov_state.jpg\');background-size:cover;background-position:center;border-radius:14px;padding:10px;border:1px solid rgba(253,224,71,.45);">'+
   '<div class="pvpInfoCard" style="margin-bottom:8px;"><strong>🛡 ตัวช่วยลดเสี่ยง & คุ้มกัน</strong><div style="font-size:12px;color:#cbd5e1;margin-top:3px;">สามารถซื้อเก็บไว้ล่วงหน้าได้ทุกหมวด และส่งผลช่วยในศึก PvP ด้วย · ⚠️ ปัจจุบัน '+p.risk+'%</div></div>'+
   '<div class="pvpSectionLbl" style="margin:6px 0;">🟡 เลือกตัวช่วยที่ต้องการ</div>'+
   '<div class="pvpBubbleGrid">'+gridHtml+'</div>'+
  '</div>'
 );
}
const LAWYER_NPCS=["assets/items/helper_lawyer.png","assets/pvp/npc_lawsuit.jpg","assets/pvp/npc_bribe.jpg","assets/pvp/npc_mole.jpg"];
function lawInfo(){
  const list=Array.isArray(cfg.lawyers)&&cfg.lawyers.length?cfg.lawyers:[[4000,2],[9000,4],[16000,7],[28000,12]];
  const stock=Number(p.lawyerStock||0);
  const grid=list.map(([c,d],i)=>
    '<button type="button" class="pvpFloatBubble buffBubble" style="animation-delay:'+(i*0.16).toFixed(2)+'s" onclick="buyLawyerRetainer('+i+')" '+(p.cash<c||p.done?'disabled':'')+'>'+
    '<img src="'+esc(LAWYER_NPCS[i%LAWYER_NPCS.length])+'" alt="">'+
    '<span><b>⚖️ ทนายระดับ '+(i+1)+'</b><small>ลดวันขัง '+d+' วัน · ซื้อเก็บไว้ล่วงหน้าได้</small><em>'+num(c)+' K$</em></span></button>'
  ).join("");
  show(
    "⚖️ จ้างทนายความล่วงหน้า",
    '<div class="bizRoomBanner" style="background-image:linear-gradient(rgba(8,12,26,.48),rgba(8,12,26,.92)),url(\'assets/pvp/room_gov_state.jpg\');background-size:cover;background-position:center;border-radius:14px;padding:10px;border:1px solid rgba(253,224,71,.45);">'+
      '<div class="pvpInfoCard" style="margin-bottom:8px;"><b>⚖️ สิทธิ์ทนายเก็บไว้: '+stock+' สิทธิ์</b><br><small>ซื้อเก็บไว้ล่วงหน้าได้ ใช้ลดวันขังทันทีเมื่อโดนจับ และช่วยลดค่าปรับในศึก PvP</small></div>'+
      '<div class="pvpBubbleGrid">'+grid+'</div>'+
    '</div>'+
    button("‹ กลับหน้าตัวช่วย", "modal.close();helpers()", false, "gold")
  );
}
function buyLawyerRetainer(idx){
  const list=Array.isArray(cfg.lawyers)&&cfg.lawyers.length?cfg.lawyers:[[4000,2],[9000,4],[16000,7],[28000,12]];
  const row=list[idx];
  if(!row||p.done||p.cash<row[0])return;
  p.cash-=row[0];
  p.lawyerStock=(p.lawyerStock||0)+1;
  p.lawyerPower=Math.max(Number(p.lawyerPower||0),Number(row[1]||2));
  if(!p.owned.includes(6))p.owned.push(6);
  p.charges=(p.charges||0)+1;
  p.risk=clamp(p.risk-Math.min(10,2+idx*2));
  p.note="⚖️ จ้างทนายความระดับ "+(idx+1)+" เก็บไว้ล่วงหน้า (มี "+p.lawyerStock+" สิทธิ์ · ⚠️ "+p.risk+"%)";
  sound("coin");save();render();lawInfo();
}
function accountHelp(){
  const price=cfg.rules?.accountantPrice??25000,drop=cfg.rules?.accountantRisk??15;
  if(p.cash>=price&&!p.done&&p.ev!=="jail"){
    p.accountant=true;
    p.accountantStock=(p.accountantStock||0)+1;
    p.cash-=price;
    p.risk=clamp(p.risk-drop);
    p.note="📊 จ้างสำนักงานบัญชีแล้ว (สะสม "+p.accountantStock+" สิทธิ์ · ⚠️ −"+drop+"%)";
    sound("coin");save();render();helpers();
  }
}
function buyOrUpgradeKalalandItem(id){
  const it=(cfg.kalalandItems||[]).find(x=>x.id===id);
  if(!it||p.done)return;
  p.kalalandItems??={};
  const isOwned=p.kalalandItems[id]!==undefined;
  const curLv=isOwned?Math.max(0,Math.min(5,Number(p.kalalandItems[id]))):0;
  if(isOwned&&curLv>=5)return;
  const cost=isOwned?Math.round((it.price||3000)*(0.6+curLv*0.4)):Number(it.price||3000);
  if(p.cash<cost)return;
  p.cash-=cost;
  const nextLv=isOwned?curLv+1:0;
  p.kalalandItems[id]=nextLv;
  if(it.stats){
    if(it.stats.endurance)p.energy=clamp(p.energy+it.stats.endurance);
    if(it.stats.intelligence)p.iq=clamp(p.iq+it.stats.intelligence);
    if(it.stats.luck)p.luck=clamp(p.luck+it.stats.luck);
    if(it.stats.charm)p.beauty=clamp(p.beauty+it.stats.charm);
  }
  if(it.wealthBonus)p.cash+=Math.round(it.wealthBonus*0.25*(nextLv+1));
  if(it.riskDelta)p.risk=clamp(p.risk+it.riskDelta);
  p.note=(isOwned?"เพิ่มระดับ "+it.name+" เป็น +"+nextLv+"/5":"ซื้อ "+it.name+" แล้ว (+0/5)");
  sound("coin");render();shop(0,1);
}
function buyBodyguard(){
  const price=Math.round((cfg.prices?.[7]||18000)*(typeof onlyfansPriceMult==="function"?onlyfansPriceMult():1));
  if(p.cash<price||p.done||p.ev==="jail")return;
  p.cash-=price;
  if(!p.owned.includes(7))p.owned.push(7);
  p.armor=true;
  p.guardStock=(p.guardStock||0)+1;
  p.note="🛡️ จ้างบอดี้การ์ดคุ้มกันเก็บไว้แล้ว (คุ้มกัน "+p.guardStock+" ชั้น)";
  sound("coin");save();render();helpers();
}
