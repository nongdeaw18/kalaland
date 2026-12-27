const main = document.querySelector("main"),
  modal = $("modal"),
  panel = $("panel"),
  html = (id, v) => {
    const unit = typeof getGameCurrencyUnit === "function" ? getGameCurrencyUnit() : "K$";
    const s = String(v ?? "");
    $(id).innerHTML = unit !== "K$" ? s.replaceAll("K$", unit) : s;
  };
const button = (label, action, disabled = false, cls = "") =>
  '<button class="' +
  cls +
  '" onclick="' +
  action +
  '" ' +
  (disabled ? "disabled" : "") +
  ">" +
  label +
  "</button>";
const originalIcon = (j) =>
  '<div class="head" style="background-position:' +
  ((j % 4) * 100) / 3 +
  "% " +
  (Math.floor(j / 4) * 100) / 3 +
  '%"></div>';
function npc(j){
 const customPhoto=typeof cfg!=="undefined"?cfg?.personPhotos?.[j]:"";
 if(customPhoto)return '<img class="head" src="'+esc(customPhoto)+'" alt="" style="object-fit:cover">';
 const c=typeof cfg!=="undefined"&&Array.isArray(cfg?.careers)&&cfg.careers.length?cfg.careers[j%cfg.careers.length]:null;
 return c?careerIcon(c):'<div class="head markNPC">🎭</div>'
}
function gameNotice(message, ask=false){
  const dialog=document.createElement("dialog");
  dialog.className="notice";
  dialog.innerHTML='<h2>'+(ask?"ยืนยันการเลือก":"แจ้งเตือน")+'</h2><p></p><form method="dialog">'+
    (ask?'<button value="cancel" autofocus>ยกเลิก</button>':'')+
    '<button class="gold" value="yes">'+(ask?"ยืนยัน":"ตกลง")+'</button></form>';
  dialog.querySelector("p").textContent=message;
  document.body.append(dialog);
  return new Promise(resolve=>{
    dialog.onclose=()=>{dialog.remove();resolve(dialog.returnValue==="yes")};
    dialog.showModal();
  });
}
const gameConfirm=message=>gameNotice(message,true);
function show(title, body, wide = false) {
  modal.className = wide ? "wide" : "";
  panel.innerHTML =
    button("×", "modal.close()", false, "close") +
    "<h2>" +
    esc(title) +
    "</h2>" +
    body;
  if (!modal.open) modal.showModal();
  modal.scrollTop = 0;
}
const music = new Audio();
music.loop = true;
music.volume = 0.18;
function playCustomSound(src) {
  if (localStorage.quiet === "1" || !src) return;
  const a = new Audio(src);
  a.volume = 0.32;
  a.play().catch(() => {});
}
function sound(name) {
  if (localStorage.quiet !== "1") {
    const custom = typeof cfg !== "undefined" ? cfg?.charAudio?.[name] : "";
    let a = new Audio(custom || ("assets/audio/sfx/" + name + ".mp3"));
    a.volume = 0.28;
    a.play().catch(() => {});
  }
}
document.addEventListener("click", (e) => {
  if (e.target.closest("button")) sound("tap");
});
function bgm() {
  const isCrisis = eventVisible() && cfg.events[p.ev]?.[4];
  const venueTrack = !isCrisis && typeof cfg !== "undefined" ? cfg?.venueBgm?.[p?.venue] : "";
  const custom = venueTrack || (typeof cfg !== "undefined" ? cfg?.charAudio?.[isCrisis ? "bgm_crisis" : "bgm_day"] : "");
  let file = custom || ("assets/audio/bgm/bgm_" + (isCrisis ? "crisis" : "day") + ".mp3");
  if (!music.src.endsWith(file) && music.src !== file) music.src = file;
  if (localStorage.quiet === "1") music.pause();
  else music.play().catch(() => {});
}
function blink() {
  if (
    p &&
    !matchMedia("(prefers-reduced-motion: reduce)").matches &&
    !document.hidden &&
    !modal.open &&
    $("gif").hidden
  ) {
    let c = $("face");
    paint(c, +c.dataset.pose, true);
    setTimeout(() => paint(c, +c.dataset.pose), 115);
  }
  setTimeout(blink, 2400 + rand(3800));
}
const DEFAULT_EVENT_BG_POOL = [
  "assets/backgrounds/Gemini_Generated_Image (12).jpeg",
  "assets/backgrounds/Gemini_Generated_Image (13).jpeg",
  "assets/backgrounds/Gemini_Generated_Image (14).jpeg",
  "assets/backgrounds/Gemini_Generated_Image (15).jpeg",
  "assets/backgrounds/Gemini_Generated_Image (16).jpeg",
  "assets/backgrounds/Gemini_Generated_Image (17).jpeg",
  "assets/backgrounds/Gemini_Generated_Image (18).jpeg",
  "assets/backgrounds/Gemini_Generated_Image (19).jpeg",
  "assets/backgrounds/Gemini_Generated_Image (20).jpeg",
  "assets/backgrounds/Gemini_Generated_Image (21).jpeg",
  "assets/backgrounds/Gemini_Generated_Image (22).jpeg",
  "assets/backgrounds/Gemini_Generated_Image (23).jpeg",
  "assets/backgrounds/Gemini_Generated_Image (24).jpeg",
  "assets/backgrounds/Gemini_Generated_Image (25).jpeg",
  "assets/backgrounds/Gemini_Generated_Image (26).jpeg",
  "assets/backgrounds/Gemini_Generated_Image (27).jpeg",
  "assets/backgrounds/Gemini_Generated_Image (28).jpeg",
  "assets/backgrounds/Gemini_Generated_Image (29).jpeg",
  "assets/backgrounds/Gemini_Generated_Image (30).jpeg",
  "assets/backgrounds/Gemini_Generated_Image (31).jpeg",
  "assets/backgrounds/Gemini_Generated_Image (32).jpeg",
  "assets/backgrounds/beach.webp",
  "assets/backgrounds/grey_finance.jpg",
  "assets/backgrounds/karaoke.webp",
  "assets/backgrounds/media_agency.jpg",
  "assets/backgrounds/night_lounge.jpg",
  "assets/backgrounds/room.jpeg",
  "assets/backgrounds/special.webp",
];
let eventBgQueue = [];
let eventBgWindowStamp = "";
const eventBgByStamp = new Map();
function shuffleCopy(arr) {
  const out = arr.slice();
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
}
function pickRandomEventBg(stamp) {
  const key = String(stamp || ("ev_" + Date.now()));
  if (eventBgByStamp.has(key)) return eventBgByStamp.get(key);
  const rawPool = Array.isArray(cfg?.eventBgPool) && cfg.eventBgPool.length ? cfg.eventBgPool : DEFAULT_EVENT_BG_POOL;
  const dirCfg = cfg?.eventDirector;
  let winTag = "";
  let seedSalt = "";
  if (typeof EventDirector !== "undefined" && dirCfg?.enabled !== false && dirCfg?.applyTo?.backgrounds !== false) {
    const wi = EventDirector.getWindowInfo(dirCfg);
    winTag = wi.windowId + ":" + (dirCfg?.manualNonce || 0);
    seedSalt = (p?.name || "guest") + "|" + winTag;
    if (eventBgWindowStamp && eventBgWindowStamp !== winTag) {
      eventBgQueue = [];
    }
    eventBgWindowStamp = winTag;
  }
  if (!eventBgQueue.length) {
    const geminiFirst = [];
    const others = [];
    for (const pth of rawPool) {
      if (!pth) continue;
      const base = String(pth).split("/").pop().toLowerCase();
      if (base.startsWith("gemini")) geminiFirst.push(pth);
      else others.push(pth);
    }
    if (typeof EventDirector !== "undefined" && seedSalt) {
      const s1 = EventDirector.hashStr("bgG|" + seedSalt + "|" + eventBgByStamp.size);
      const s2 = EventDirector.hashStr("bgO|" + seedSalt + "|" + eventBgByStamp.size);
      eventBgQueue = [...EventDirector.seededShuffle(geminiFirst, s1), ...EventDirector.seededShuffle(others, s2)];
    } else {
      eventBgQueue = [...shuffleCopy(geminiFirst), ...shuffleCopy(others)];
    }
  }
  const chosen = eventBgQueue.shift() || rawPool[0] || "assets/backgrounds/room.jpeg";
  if (eventBgByStamp.size > 80) eventBgByStamp.delete(eventBgByStamp.keys().next().value);
  eventBgByStamp.set(key, chosen);
  return chosen;
}
function applyEventRoomBg(pop, stamp, customBg = "") {
  const hasExplicit = customBg && !customBg.includes("rooms.webp") && (customBg.startsWith("data:") || customBg.startsWith("assets/backgrounds/"));
  const bgUrl = hasExplicit ? customBg : pickRandomEventBg(stamp);
  const safeUrl = bgUrl.startsWith("data:") ? bgUrl : encodeURI(bgUrl);
  if (pop) {
    pop.style.backgroundImage = "";
    pop.dataset.eventBg = bgUrl;
  }
  if ($("room")) {
    $("room").style.backgroundImage = 'url("' + safeUrl + '")';
    $("room").style.backgroundSize = "cover";
    $("room").style.backgroundPosition = "center";
  }
  return bgUrl;
}
function art() {
  const anySpecialOpen = eventVisible() || (typeof activeBizEvent !== "undefined" && !!activeBizEvent) || (typeof activeLifeEvent !== "undefined" && !!activeLifeEvent);
  main.dataset.mode=eventVisible()?p.ev:p.venue===1?"karaoke":p.venue?"venue":"beach";
  let k = eventVisible() ? p.ev : "dm",
    e = cfg.events[k] || cfg.events.dm,
    bad = e[4],
    happy =
      (chapter()&&!bad)||k === "gift" || upgrade || (p.played && p.note.includes("+") && !bad);
  let pose = p.rose&&roseDay()>=4?6:happy ? 7 : bad ? 6 : 8,
    area = p.venue&&k==="dm"?1:e[5],
    file = ["day", "night", "jail", "closet"][area];
  const customVenueBg = !anySpecialOpen && typeof venueBg === "function" ? venueBg(p.venue) : "";
  if (!anySpecialOpen) {
    if (customVenueBg) {
      $("room").style.backgroundImage = 'url("' + encodeURI(customVenueBg) + '")';
      $("room").style.backgroundSize = "cover";
      $("room").style.backgroundPosition = "center";
    } else {
      $("room").style.backgroundImage = "url('assets/backgrounds/room.jpeg')";
      $("room").style.backgroundSize = "cover";
      $("room").style.backgroundPosition = "center";
    }
  }
  let bg = new Image();
  bg.onload = () => {
    if ((eventVisible()?p.ev:"dm") === k && !customVenueBg) {
      $("room").style.backgroundImage = "url(" + bg.src + ")";
      $("room").style.backgroundSize = "cover";
    }
  };
  if(window.useCustomBackgrounds && !customVenueBg) bg.src = "assets/backgrounds/bg_" + file + ".png";
  const moodKey = k === "jail" ? "hurt" : happy ? "happy" : bad ? "crisis" : "idle";
  const customMood = cfg?.moodMedia?.[moodKey];
  const dressCharImg = p.customDress
    ? (cfg?.customItems || []).find((x) => x.id === p.customDress)?.charImg
    : cfg?.itemMedia?.[p.dress]?.charImg;
  const selectedCharImg = p.customChar
    ? (cfg?.customChars || []).find((x) => x.id === p.customChar && x.enabled !== false)?.img
    : "";
  const stageImg = customMood || dressCharImg || selectedCharImg || cfg?.uiCustom?.playerAvatar;
  if (stageImg) {
    $("gif").src = stageImg;
    $("gif").hidden = false;
  } else {
    $("gif").hidden = true;
    paint($("face"), pose);
  }
  $("actor").style.animation =
    "breathe 4s ease-in-out infinite, " +
    (bad
      ? "shake .13s 4"
      : happy
        ? "win .5s 2"
        : "pace 14s ease-in-out infinite");
  if (k === "jail") sound("siren");
}
let changingDay=false;
function tick() {
  if(changingDay)return;
  if (!$("ring").hidden) return;
  if (!p || p.done) return;
  if (catchUp()) return render();
  if ($("clock")) $("clock").textContent = "";
}
function card(a, i, fn = "act", disabled = false) {
  let [icon, label, m, r, en, iq, luck, beauty, end] = a;
  let info =
    typeof m === "string"
      ? m
      : [m, r, en, iq, luck, beauty]
          .map((v, j) =>
            v
              ? ["💰 ", "⚠️ ", "❤️ ", "🧠 ", "🎲 ", "✨ "][j] +
                (v > 0 ? "+" : "") +
                num(v) +
                (j === 1 ? "%" : "")
              : "",
          )
          .filter(Boolean)
          .join(" · ") || "ไม่มีค่าใช้จ่าย";
  return button(
    "<em>" +
      icon +
      "</em><strong>" +
      esc(label) +
      "</strong><small class='" + (end?"fatal":"") + "'>" +
      esc(end ? "จบเกมทันที" : info) +
      "</small>",
    fn + "(" + i + ")",
    disabled,
  );
}
function pendingSpecial(){
  return !p.done && (p.ev==="jail" || (!p.played && p.ev!=="dm" && cfg.events[p.ev]?.[0]));
}
function eventVisible(){
  return pendingSpecial() && (p.ev==="jail" || p.deferredEvent!==p.day+":"+p.ev);
}
function laterEvent(){
  if(["jail","pressure","collision"].includes(p.ev) || forcedWorstChoice()>=0 || !eventVisible())return;
  p.deferredEvent=p.day+":"+p.ev;
  render();
}
function resumeEvent(){
  delete p.deferredEvent;
  render();
}
let receiptTimer,lastReceipt;
function drawSpecial(){
  const pop=$("eventPop"),jail=p.ev==="jail",visible=!!eventVisible();
  pop.hidden=!visible;
  $("scene").dataset.emotion="";
  pop.classList.toggle("lifeStage",visible&&!jail);
  pop.classList.toggle("purpleRoom",!!chapter()&&privateRoom(chapter()));
  pop.querySelector(".episode").scrollTop=0;
  $("resume").hidden=visible||!pendingSpecial();
  $("receipt").hidden=true;
  $("dmList").hidden=visible;
  for(const id of ["workBar","dock","fight"])$(id).inert=visible;
  $("seatInfo").hidden=!p.venue || visible || !!p.done;
  $("seatInfo").textContent=p.venue?seatStatus():"";
  for(const id of ["tag","story","bubble","cards"])html(id,"");
  clearTimeout(receiptTimer);
  const stamp=p.day+":"+p.note;
  if(!visible){
    if(typeof drawBizSpecial==="function"&&drawBizSpecial())return;
    if(typeof drawLifeSpecial==="function"&&drawLifeSpecial())return;
    if(!p.done && p.note && stamp!==lastReceipt){
      $("receipt").textContent=p.note;
      $("receipt").hidden=false;
      receiptTimer=setTimeout(()=>$("receipt").hidden=true,3100);
      lastReceipt=stamp;
    }
    return;
  }
  const e=cfg.events[p.ev];
  if(!e)return;
  const colStory=p.ev==="collision"&&typeof activeCollisionStory==="function"?activeCollisionStory():null;
  const baseMedia=cfg.eventMedia?.[p.ev]||{};
  const media={...baseMedia,img:colStory?.img||baseMedia.img,bg:colStory?.bg||baseMedia.bg};
  const forced=forcedWorstChoice();
  const req=specialStatReq();
  pop.dataset.tone=media.bubbleTone||(e[4]||forced>=0?"bad":"good");
  if(!jail){
    applyEventRoomBg(pop, "sp:" + p.day + ":" + p.ev + ":" + (p.played ? 1 : 0), media.bg);
  }else{
    pop.style.backgroundImage='';
  }
  $("later").hidden=jail||["pressure","collision"].includes(p.ev)||forced>=0;
  $("tag").textContent=colStory?.title||e[1];
  const evObj = (cfg.kalalandEvents || []).find((x) => x.id === p.ev);
  const evTrack = evObj?.synergyTracks?.[0] || evObj?.counterTracks?.[0] || "";
  const evFallbackLogo = evTrack ? (typeof getKalalandTrackLogo === "function" ? getKalalandTrackLogo(evTrack) : "🎭") : (evObj?.type === "unexpected" ? "🚨" : (e[4] ? "⚠️" : "✨"));
  const evImgSrc=(media.img&&!media.img.startsWith('blob:'))?media.img:'assets/npcs/face_01.png';
  const evArt='<img class="head" src="'+esc(evImgSrc)+'" alt="" style="object-fit:cover" onerror="this.onerror=null;this.src=\'assets/npcs/face_01.png\'">';
  html("bubble", evArt+esc(colStory?.bubble||e[2]));
  if(media.sound)playCustomSound(media.sound);
  const courtRound = jail && p.arrests === 5;
  const tm = typeof eventTrackMod === "function" ? eventTrackMod() : 1;
  const trackHint = !jail && p.eventTrack && tm !== 1 ? (tm < 1 ? " • 🛡️ Connection ชนะทาง (-28%)" : " • ⚡ แพ้ทาง (+25%)") : "";
  $("story").textContent=(courtRound?"⚖️ คุณต้องไปขึ้นศาลและเคลียร์คดี (โดนจับครบ 5 ครั้ง เสีย 10 วันโดยไม่มีเงื่อนไข)":storyText()+(jail?" • ⚖️ โดนจับ "+((p.arrests||0)>5?(p.arrests-5)+"/5 (รอบที่ 2/2)":(p.arrests||0)+"/5 (รอบที่ 1/2)"):"")+trackHint)+(forced>=0?" • ⚠️ ค่าพลังไม่พอ (ต้อง ✨ "+req.beauty+" · ❤️ "+req.energy+" · 🧠 "+req.iq+" · 🎲 "+req.luck+") บังคับเลือกทางที่เสี่ยงที่สุด!":"");
  if(!jail)showCast();
  const options=courtRound?[["⚖️","คุณต้องไปขึ้นศาลและเคลียร์คดี","เสีย 10 วัน (ไม่มีเงื่อนไข)"]]:jail?[["⚖️","จ้างทนาย","เลือก 4 ระดับ"],["💸","ประกันตัว",num(legalFee(15000))+" K$ · ฉลาด ≥40"],["🔒","รอปล่อยตัว","ข้าม 8 วัน"]]:
    p.ev==="lotto"?cfg.tickets.map(n=>["🎟️","ซื้อสลาก",num(n)+" K$"]):eventOptions();
  html("cards",options.map((a,i)=>card(a,i,jail?"jailChoice":"act",
     forced>=0 ? i!==forced : ((chapter()&&p.cash+a[2]<0)||(p.ev==="wife_hunt"&&((i===0&&!canGuardWifeHunt())||(i===1&&p.cash<wifeHuntLawyerCost())))||(p.ev==="exposure"&&i===0&&!p.protection)||(p.ev==="audit"&&p.cash+a[2]<0)||(jail&&i===1&&(p.iq<40||p.cash<legalFee(15000)))||(p.ev==="lotto"&&p.cash<cfg.tickets[i])))).join(""));
}
function render() {
  modal.close();
  $("pageView").hidden=true;
  /* โหมดทดลองย้ายไปอยู่ใน admin.html แยกแล้ว */
  book();
  unlockVenues();
  save();
  soundState();
  workBar();
  bgm();
  if (typeof enforceVenueDress === "function") enforceVenueDress();
  if (!cfg.events[p.ev]) p.ev = "dm";
  let k = p.ev,
    e = cfg.events[k],
    jail = k === "jail";
  if (!p.done && staleStory() && !p.played) {
    p.ev = "dm";
    return render();
  }
  const themeInfo = typeof currentTheme === "function" && currentTheme().id !== "normal" ? "<small>" + esc(currentTheme().label) + "</small>" : "";
  const arrestInfo = (p.arrests || 0) > 0 ? "<small>⚖️ จับ " + (p.arrests >= 5 ? (p.arrests - 5) + "/5 รอบ 2" : p.arrests + "/5") + "</small>" : "";
  html("day", p.day + themeInfo + arrestInfo);
  if ($("hudPlayerAv")) $("hudPlayerAv").src = getPlayerAvatarUrl();
  $("fight").hidden=previewMode||!rule("pvp")||!!p.done;$("fight").innerHTML="⚔ PvP"+(p.badge?"<small>"+esc(p.badge)+"</small>":"");
  html("cash", num(p.cash) + " K$");
  drawGauge();
  html(
    "stats",
    [
      (cfg.uiCustom?.statIcons?.[0]||"❤️") + " อดทน " + p.energy,
      (cfg.uiCustom?.statIcons?.[1]||"🧠") + " ฉลาด " + p.iq,
      (cfg.uiCustom?.statIcons?.[2]||"🎲") + " ดวง " + p.luck,
      (cfg.uiCustom?.statIcons?.[3]||"✨") + " เสน่ห์ " + p.beauty,
    ]
      .map((s) => "<div>" + s + "</div>")
      .join(""),
  );
  clientNotice();
  drawSpecial();
  html(
    "dock",
    [
      p.rose?"🥀 สุขภาพ":p.health?"🩺 "+healthNames[p.health]:"💼 รับงาน",
      "❤️ Connection",
      (typeof isBizMode==="function"&&isBizMode())?"✦ เลือกธุรกิจ":"👗 ร้านค้า",
      "🌙 พักผ่อน",

    ]
      .map((s, i) =>
        button(
          "<span>" + s.split(" ")[0] + "</span>" + s.slice(s.indexOf(" ") + 1),
          "menu(" + i + ")",
          jail && i < 4,
        ),
      )
      .join(""),
  );
  art();
  if (p.done) {
    upgrade = false;
    $("clock").textContent = "จบเกม";

    return ending();
  }
  if (upgrade) {
    upgrade = false;
    show(
      "👑 เลื่อนคลาส · Tier " + p.tier,
      '<div class="fit"><canvas width="480" height="480" id="up"></canvas></div><h2>ปลดล็อก ' +
        slots() +
        " ช่อง</h2>🧠 +5 · 🎲 +3 · 💰 +" +
        (p.tier - 1) * 7.5 +
        "%" +
        button("เล่นต่อ", "modal.close()", false, "gold"),
    );
    paint($("up"), 7);
  }
  if (p.singleMomPopup && !p.done && !modal.open) {
    delete p.singleMomPopup;
    if (typeof gameNotice === "function") {
      gameNotice("👶 สุดท้ายเราก็เป็นแม่เลี้ยงเดี่ยว\nต้องทำงานหาเงินเลี้ยงลูกต่อไป! (ค่าเลี้ยงดูลูกเพิ่ม +50% ของค่าใช้จ่ายปกติ)");
    }
  }
  if (p.betrayalPopup && !p.done && !modal.open) {
    const bp = p.betrayalPopup;
    delete p.betrayalPopup;
    if (typeof gameNotice === "function") {
      gameNotice("🗡️ โดนหักหลัง!\n" + bp.msg + (bp.skim ? "\n💰 เสียหาย " + num(bp.skim) + " K$" : "") + (bp.riskAdd ? " · ⚠️ +" + bp.riskAdd + "%" : ""));
    }
  }
  tick();
}
function ending() {
  const endImg = p.done > 0 && p.done <= 8 ? cfg.endingMedia?.[p.done - 1] : "";
  show(
    "บทสรุป · วันที่ " + p.day,
    (endImg ? '<img class="dashPreview" src="' + esc(endImg) + '" alt="" style="max-height:220px;margin:0 auto 10px">' : "") +
    "<h2>" +
      esc(p.note) + " • "+moodPath() +
      "</h2>"+(p.done===100&&p.future?"เส้นทางใหม่กับ"+esc(p.future)+"<br>":"") +
      esc(rank()) +
      " · " +
      score() +
      " คะแนน" +
      button("กลับหน้าล็อกอิน", "leaveGame()", false, "gold") +
      button("เริ่มรอบใหม่", "restart()"),
  );
}
async function restart() {
  if (await gameConfirm("เริ่มรอบใหม่แทนเซฟนี้?")) {
    p = {...fresh(p.name),badge:p.badge};
    render();creator();
  }
}
function jailChoice(i) {
  if (p.arrests === 5) return release(10, 0);
  if (i === 2) return release(8, 0);
  if (i === 1 && p.iq >= 40) return release(2, legalFee(15000));
  const lawyerProfiles = [
    { title: "ทนายฝึกหัด (ระดับ 1)", img: "assets/items/helper_lawyer.png", desc: "ช่วยยื่นประกันเบื้องต้น" },
    { title: "ทนายอาวุโส (ระดับ 2)", img: "assets/pvp/npc_lawsuit.jpg", desc: "ต่อรองลดวันคุมขัง" },
    { title: "ทนายความดัง (ระดับ 3)", img: "assets/npcs/f_gov_state_3.png", desc: "ปิดคดีไวด้วยช่องกฎหมาย" },
    { title: "ทีมทนาย VIP (ระดับ 4)", img: "assets/pvp/npc_bribe.jpg", desc: "เคลียร์คดีด่วนพิเศษ" },
  ];
  const lawyerCards = cfg.lawyers
    .map(([c, n]) => [legalFee(c), n])
    .map(([cost, n], j) => {
      const prof = lawyerProfiles[j % lawyerProfiles.length];
      const daysLeft = Math.max(0, 8 - n);
      const dis = p.cash < cost;
      return (
        '<button type="button" class="pvpFloatBubble buffBubble" style="animation-delay:' +
        (j * 0.14).toFixed(2) +
        's" onclick="release(' +
        daysLeft +
        "," +
        cost +
        ')" ' +
        (dis ? "disabled" : "") +
        ">" +
        '<img src="' +
        esc(prof.img) +
        '" alt="">' +
        "<span><b>" +
        esc(prof.title) +
        "</b><small>" +
        esc(prof.desc) +
        " · เหลือ " +
        daysLeft +
        " วัน</small><em>" +
        num(cost) +
        " K$</em></span></button>"
      );
    })
    .join("");
  const escFakeDis = p.escaped || p.cash < 65000;
  const escAbroadDis = p.escaped || p.cash < 95000;
  const emergencyCards =
    '<button type="button" class="pvpFloatBubble actionBubble" style="animation-delay:0.12s" onclick="escapeCase(true)" ' +
    (escFakeDis ? "disabled" : "") +
    '><img src="assets/pvp/npc_blackmail.jpg" alt=""><span><b>📜 ใบมรณบัตรปลอม</b><small>เสียคู่ 60% · ล้างเสี่ยง 0%</small><em>65,000 K$</em></span></button>' +
    '<button type="button" class="pvpFloatBubble actionBubble" style="animation-delay:0.26s" onclick="escapeCase(false)" ' +
    (escAbroadDis ? "disabled" : "") +
    '><img src="assets/pvp/npc_eliminate.jpg" alt=""><span><b>✈️ หนีออกนอกประเทศ</b><small>เสียคู่ทั้งหมด · คะแนน −35%</small><em>95,000 K$</em></span></button>';
  show(
    "⚖️ เลือกทนาย",
    '<div class="bizRoomBanner" style="background-image:linear-gradient(rgba(10,16,34,.52),rgba(8,12,26,.94)),url(\'assets/pvp/room_gov_state.jpg\');background-size:cover;background-position:center;border-radius:14px;padding:10px;border:1px solid rgba(253,224,71,.45);">' +
      '<div class="pvpInfoCard" style="margin-bottom:8px;">' +
        '<strong>⚖️ จัดการคดีความ · โดนจับครั้งที่ ' + (p.arrests || 1) + '</strong>' +
        '<div style="font-size:12px;color:#cbd5e1;margin-top:3px;">💰 เงินสดปัจจุบัน: <b>' + num(p.cash) + ' K$</b> · เลือกทนายหรือทางเลือกฉุกเฉินเพื่อพ้นการควบคุม</div>' +
      "</div>" +
      '<div class="pvpSectionLbl" style="margin:6px 0;">🔵 เลือกทีมทนายว่าความ (4 ระดับ)</div>' +
      '<div class="pvpBubbleGrid">' +
      lawyerCards +
      "</div>" +
      '<div class="pvpSectionLbl" style="margin:10px 0 6px;">🔴 ทางเลือกฉุกเฉินในเกม' +
      (p.escaped ? " (ใช้สิทธิ์แล้ว)" : " (ใช้ได้ 1 ครั้งตลอดเกม)") +
      "</div>" +
      '<div class="pvpBubbleGrid">' +
      emergencyCards +
      "</div>" +
    "</div>",
  );
}
function restPreview() {
  const after = restedRisk(), drop = p.risk - after;
  return `<div class="restCard">
    <div>🌙 ⚠️ หลังพักผ่อน <b>${drop ? "−" + drop : "ต่ำสุดแล้ว"}</b></div>
    <strong>${p.risk}%　→　<em>${after}%</em></strong>
    <div class="restTrack"><div style="width:${after}%"></div><i style="width:${drop}%"></i></div>
  </div>`;
}
const careCost = () => 500 + (p.tier - 1) * 500 + (p.unlockedVenue || 0) * 250;
function rest(i) {
  if(changingDay || p.ev==="jail" || p.done)return;
  if(catchUp())return render();
  if (i === 1) {
    const cost = careCost();
    if (p.care || p.cash < cost) return;
    p.care = true;
    p.cash -= cost;
    p.beauty = clamp(p.beauty + 12);
    p.note = "ดูแลตัวเองแล้ว";
    render();
    return menu(3);
  }
  if (i === 3) {
    if (p.ritual) return;
    p.ritual = true;
    p.luck = clamp(p.luck + 8);
    p.iq = clamp(p.iq - 4);
    p.note = "🔮 เสริมมู · 🎲 +8 · 🧠 −4";
    render();
    return menu(3);
  }
  if (i === 4) {
    if (p.readNight || p.energy <= 5) return;
    p.readNight = true;
    p.iq = clamp(p.iq + 8);
    p.energy = clamp(p.energy - 5);
    p.beauty = clamp(p.beauty - 4);
    p.note = "📖 อ่านหนังสือก่อนนอน · 🧠 +8 · ❤️ −5 · ✨ −4";
    render();
    return menu(3);
  }
  return nightfall(i);
}
async function nightfall(i){
  const before=p.risk;
  changingDay=true;
  modal.close();
  main.inert=true;
  const shade=document.createElement("div");
  shade.id="nightfall";
  shade.setAttribute("role","status");
  document.body.append(shade);
  const short=matchMedia("(prefers-reduced-motion: reduce)").matches;
  const fade=async(a,b,ms)=>{
    shade.style.opacity=b;
    if(shade.animate)await shade.animate([{opacity:a},{opacity:b}],{duration:short?70:ms,easing:"ease-in-out"}).finished.catch(()=>{});
  };
  try{
    await fade(0,1,520);
    advance(i===2);
    p.next=Date.now()+period();
    render();
    if(modal.open){
      modal.inert=true;
      modal.append(shade);
    }
    shade.innerHTML='<div>✦<br><strong>'+(p.done?'สิ้นสุดการเดินทาง':'วันที่ '+p.day)+'</strong><br>'+(p.done?'':i===2?'ผ่านคืนที่ไม่ได้นอน':'เช้าวันใหม่')+(p.lastDailyCosts?'<br><small style="font-size:.78em;opacity:.9">'+esc(p.lastDailyCosts)+'</small>':'')+'</div>';
    await new Promise(resolve=>setTimeout(resolve,short?220:700));
    await fade(1,0,650);
  }finally{
    shade.remove();
    modal.inert=main.inert=changingDay=false;
    if (p.singleMomPopup && !p.done && !modal.open) {
    delete p.singleMomPopup;
    if (typeof gameNotice === "function") {
      gameNotice("👶 สุดท้ายเราก็เป็นแม่เลี้ยงเดี่ยว\nต้องทำงานหาเงินเลี้ยงลูกต่อไป! (ค่าเลี้ยงดูลูกเพิ่ม +50% ของค่าใช้จ่ายปกติ)");
    }
  }
  if (p.betrayalPopup && !p.done && !modal.open) {
    const bp = p.betrayalPopup;
    delete p.betrayalPopup;
    if (typeof gameNotice === "function") {
      gameNotice("🗡️ โดนหักหลัง!\n" + bp.msg + (bp.skim ? "\n💰 เสียหาย " + num(bp.skim) + " K$" : "") + (bp.riskAdd ? " · ⚠️ +" + bp.riskAdd + "%" : ""));
    }
  }
  if (p.ofForgottenCutscene && !p.done && !modal.open) {
    delete p.ofForgottenCutscene;
    show(
      "อดีตของฉันทุกคนได้ลืมไปหมดแล้ว",
      '<div class="bizFateCard"><img class="bizFateArt" src="assets/backgrounds/room.jpeg" alt="">' +
        '<p class="bizFateQuote">“อดีตของฉันทุกคนได้ลืมไปหมดแล้ว”</p>' +
        '<div class="lifeSummary">ครบ 20 วันแล้ว — ราคาสินค้า กิจการ และค่ากินอยู่กลับมาเป็นราคาปกติ (×1.0)</div>' +
        button("ก้าวเดินต่อไป", "modal.close()", false, "gold") +
        "</div>",
    );
  }
  tick();
  }
  if (i === 0 && before > p.risk && !p.done && !matchMedia("(prefers-reduced-motion: reduce)").matches) {
    $("risk").querySelector(".risk-now")?.animate(
      [{width:before+"%"},{width:p.risk+"%"}],{duration:1150,easing:"ease-out"});
    $("risk").querySelector("span")?.animate([{color:"#71ffcc"},{color:"#71ffcc"},{color:"#ffad94"}],2500);
  }
}
function menu(i) {
  $("pageView").hidden=true;
  if (p.done) return ending();
  if(previewMode&&i===4)return demoList();
  if (i === 0) return p.health||p.rose?healthShop():dmInbox();
  if(i===1)return relationships();
  if (i === 2) return (typeof isBizMode === "function" && isBizMode()) ? bizEntry() : shop(0);
  if (i === 3) {
    const sm = cfg.sleepMedia || {};
    const sleepBanner = (sm.bg || sm.img)
      ? '<div class="activityBanner"' + (sm.bg ? ' style="background-image:linear-gradient(rgba(12,16,36,.52),rgba(12,16,36,.84)),url(' + esc(sm.bg) + ')"' : '') + '>' + (sm.img ? '<img class="bannerArt" src="' + esc(sm.img) + '" alt="">' : '') + '<div class="bannerMeta"><strong>🌙 พักผ่อนก่อนจบวัน</strong></div></div>'
      : '';
    const customSleepHtml = (cfg.customSleepActions || []).filter((a) => a && a.enabled !== false).map((a) => {
      const done = a.oncePerDay && p.sleepDone?.[a.id] === p.day;
      const cost = Number(a.price || 0);
      const stats = formatStatTags(a);
      return button((a.icon || "🌙") + " " + esc(a.name) + (cost ? " · " + num(cost) + " K$" : "") + (stats ? " · " + esc(stats) : ""), "runCustomSleep('" + esc(a.id) + "')", done || p.cash < cost);
    }).join("");
    return show(
      "🌙 พักผ่อน",
      sleepBanner +
      (p.venue?esc(venueName(p.venue))+" • "+seatStatus()+"<br>":"")+"<div>เมื่อเปลี่ยนวัน อีเวนต์ที่ค้างอยู่จะถูกข้าม</div>" +
        button("ดูแลตัวเอง · " + num(careCost()) + " K$ · ✨ +12", "rest(1)", p.care || p.cash<careCost()) +
        button("🔮 เสริมมู · 🎲 +8 · 🧠 −4", "rest(3)", p.ritual) +
        button("📖 อ่านหนังสือก่อนนอน<small>🧠 +8 · ❤️ −5 · ✨ −4</small>", "rest(4)", p.readNight || p.energy<=5) +
        customSleepHtml +
      restPreview() + '<p style="font-size:.82em;margin:.25em 0">💸 จบวันจ่าย: ' + (!p.life?.house ? '🏠 ค่าหอพัก ' + num(dailyDormCost()) + ' K$ · ' : '') + '🍱 ค่ากินอยู่ ' + num(dailyPersonalCost()) + ' K$' + (p.singleMom ? ' · 👶 ค่าเลี้ยงดูลูก ' + num(dailyChildCost()) + ' K$' : '') + (typeof dailyStudyCost === 'function' && dailyStudyCost() > 0 ? ' · 📚 ค่าเรียนรายวัน ' + num(dailyStudyCost()) + ' K$' : '') + '</p>' + button("เข้านอน (จบวัน) · ❤️ +15", "rest(0)", false, "gold") +
        button("อดนอน · ลูกค้า +2 · ⚠️ สลบ 30%<small>ไม่ลด ⚠️</small>", "rest(2)"),
    );
  }
  show(
    "เมนูเกม",
    button("📖 สมุดชีวิต • การเรียน","journal()",false,"gold")+'<div class="profile"><canvas width="480" height="480" id="profileArt"></canvas></div><h3>'+esc(p.name)+'</h3><p>' +
      esc(rank()) +
      " · " +
      score() +
      ' คะแนน</p><div class="grid">' +
      button("ออกจากเกม", "leaveGame()",false,"gold") +
      button("เริ่มรอบใหม่", "restart()") +
      button("⚙ แดชบอร์ดแอดมิน", "openAdminAuth()") +
      "</div>",
  );
  paint($("profileArt"),7);
}
const loanGangs = [
  { name: "🏍️ แก๊งหมวกกันน็อก", img: "assets/npcs/loan_helmet.jpg" },
  { name: "🛻 กระบะเก็บหนี้", img: "assets/npcs/loan_pickup.jpg" },
  { name: "🕶️ มาเฟียประจำถิ่น", img: "assets/npcs/loan_mafia.jpg" },
  { name: "💋 ทรงซ้อลายล้น", img: "assets/npcs/loan_songsor.jpg" },
];
const LOAN_FALLBACK_IMGS = [
  "assets/npcs/loan_helmet.jpg",
  "assets/npcs/loan_pickup.jpg",
  "assets/npcs/loan_mafia.jpg",
  "assets/npcs/loan_songsor.jpg",
];
function resolveLoanGangImg(name, idx = 0) {
  const s = String(name || "");
  if (/ทรงซ้อลายล้น/.test(s)) return "assets/npcs/loan_songsor.jpg";
  if (/หมวกกันน็อก/.test(s)) return "assets/npcs/loan_helmet.jpg";
  if (/กระบะเก็บหนี้/.test(s)) return "assets/npcs/loan_pickup.jpg";
  if (/มาเฟียประจำถิ่น/.test(s)) return "assets/npcs/loan_mafia.jpg";
  return LOAN_FALLBACK_IMGS[idx % LOAN_FALLBACK_IMGS.length];
}
function getLoanGangLines(name, daysLeft, dueDay) {
  const s = String(name || "");
  if (/ทรงซ้อลายล้น/.test(s)) {
    return {
      offer: "เงินในกระเป๋าเริ่มไม่พอใช้แล้วใช่ไหมจ๊ะ? มาเอาเงินสดด่วนกับซ้อไปหมุนก่อนสิ",
      collect: "อย่าคิดเบี้ยวซ้อนะจ๊ะ ซ้อจำหน้าแม่น! เหลือเวลาคืนอีก " + daysLeft + " วัน (ครบกำหนดวันที่ " + dueDay + ")",
    };
  }
  if (/หมวกกันน็อก/.test(s)) {
    return {
      offer: "ช็อตอยู่เหรอตัว? บิดมอไซค์มาส่งเงินสดให้ถึงที่เลยนะ เอาไปหมุนก่อนสิ",
      collect: "อย่าหายเงียบนะ เดี๋ยวพี่ขี่ไปเบิ้ลเครื่องรอหน้าห้อง! เหลือเวลาคืนอีก " + daysLeft + " วัน (ครบกำหนดวันที่ " + dueDay + ")",
    };
  }
  if (/กระบะเก็บหนี้/.test(s)) {
    return {
      offer: "พี่สายกตัญญูแต่เรื่องเงินไม่เข้าใครออกใครนะน้อง! ขาดเงินก็มาเอาไปหมุนก่อน เดี๋ยวขับกระบะไปส่ง",
      collect: "เอากระบะจอดรอหน้าซอยแล้วนะน้อง! อย่าให้พี่ต้องเบ่งกล้ามทวง เหลือเวลาคืนอีก " + daysLeft + " วัน (ครบกำหนดวันที่ " + dueDay + ")",
    };
  }
  if (/มาเฟียประจำถิ่น/.test(s)) {
    return {
      offer: "เงินขาดมือเหรอ? ระดับเสี่ยอย่างฉันมีให้หมุนไม่อั้น เอาไปก่อนแล้วค่อยคุยเรื่องดอก",
      collect: "เงินเสี่ยไม่ได้ให้ยืมฟรีๆ นะหนู อย่าคิดลองดีกับคนพื้นที่ เหลือเวลาคืนอีก " + daysLeft + " วัน (ครบกำหนดวันที่ " + dueDay + ")",
    };
  }
  return {
    offer: "เงินในกระเป๋าเริ่มไม่พอจ่ายค่าใช้จ่ายวันพรุ่งนี้แล้วใช่ไหม? เอาเงินสดด่วนไปหมุนก่อนสิ",
    collect: "อย่าคิดเบี้ยวนะ เหลือเวลาคืนอีก " + daysLeft + " วัน (ครบกำหนดวันที่ " + dueDay + ")",
  };
}
function activeLoanGangs(){
  const lc = typeof defaultLoanConfig === "function" ? defaultLoanConfig(cfg) : null;
  if (lc?.gangs?.length) {
    return lc.gangs.map((g, i) => {
      const nm = g.name || loanGangs[i % loanGangs.length].name;
      return {
        name: nm,
        img: g.img || resolveLoanGangImg(nm, i),
      };
    });
  }
  return loanGangs;
}
function currentLenderObj(){
  const list = activeLoanGangs();
  const names = list.map((g) => g.name);
  if (p.loan?.lender) {
    const found = list.find((g) => g.name === p.loan.lender);
    if (found) return found;
    return { name: p.loan.lender, img: resolveLoanGangImg(p.loan.lender, 1) };
  }
  if (!p.loanOfferName || !names.includes(p.loanOfferName)) {
    p.loanOfferName = typeof drawFromBag === "function" ? drawFromBag("lenders", names) : names[rand(names.length)];
  }
  return list.find((g) => g.name === p.loanOfferName) || list[0];
}
function currentLender(){
  return currentLenderObj().name;
}
function getLoanClearOption(){
  if (!p?.loan) return null;
  const auths = typeof specialAuthorityLinks === "function" ? specialAuthorityLinks() : [];
  const authLover = auths.find((x) => x.isLover);
  if (authLover) return { mode: "free", cost: 0, label: "🛡️ " + authLover.l.name + " (" + authLover.c.name + ") เคลียร์หนี้ฟรี 100%" };
  if (typeof hasHighMafiaPartner === "function" && hasHighMafiaPartner()) {
    return { mode: "free", cost: 0, label: "🕶️ มาเฟียระดับสูงเคลียร์หนี้ฟรี 100%" };
  }
  const authFling = auths.find((x) => !x.isLover);
  if (authFling) {
    const half = Math.round((p.loan.debt || 0) * 0.5);
    return { mode: "half", cost: half, label: "🤝 " + authFling.l.name + " ลดหนี้ 50% (จ่าย " + num(half) + " K$)" };
  }
  return null;
}
function clearDebtWithConnection(){
  if (catchUp()) return render();
  const opt = getLoanClearOption();
  if (!p?.loan || !opt || p.done) return;
  const lender = p.loan.lender || "เจ้าหนี้นอกระบบ";
  if (opt.mode === "free") {
    delete p.loan;
    p.loanBanUntil = p.day + 15;
    p.note = "🛡️ " + opt.label + " สำเร็จ! (แก๊งนอกระบบแบนคุณ 15 วัน)";
    sound("coin");
    modal.close();
    render();
    return;
  }
  if (p.cash < opt.cost) return gameNotice("💰 เงินสดไม่พอ (ต้องใช้ " + num(opt.cost) + " K$)");
  p.cash -= opt.cost;
  delete p.loan;
  p.note = "🤝 ใช้เส้นสายลดหนี้" + lender + " 50% · จ่าย " + num(opt.cost) + " K$ ปิดหนี้เรียบร้อย!";
  sound("coin");
  modal.close();
  render();
}
function openAuthorityFalloutModal(lostNames, cashLoss){
  if (!p || p.done) return;
  show(
    "💥 5 สายพิเศษแตกหักทะเลาะกันเอง!",
    '<div class="bizRoomBanner" style="background-image:linear-gradient(rgba(40,8,12,.62),rgba(8,12,26,.95)),url(\'assets/pvp/room_grey_under.jpg\');background-size:cover;background-position:center;border-radius:14px;padding:12px;border:2px solid #f87171;">' +
      '<div class="pvpInfoCard" style="margin-bottom:10px;border-color:rgba(248,113,113,.6);">' +
        '<strong style="color:#fca5a5;font-size:15px;">🔥 ศึกชิงอำนาจกลางวง! เหลือรอดแค่ 2 คน</strong>' +
        '<div style="font-size:12.5px;color:#f1f5f9;margin-top:6px;line-height:1.55;">' +
          'การเลี้ยงสายพิเศษพร้อมกันครบ 5 คนทำให้ผลประโยชน์ชนกันอย่างรุนแรง!<br>' +
          '• <b>💸 เสียเงินสดเคลียร์เรื่อง:</b> <span style="color:#f87171;">−' + num(cashLoss) + ' K$</span><br>' +
          '• <b>💎 เสียความรุ่งเรือง/มั่งคั่ง:</b> <span style="color:#f87171;">−15%</span><br>' +
          '• <b>💔 แยกย้ายหายไป (' + lostNames.length + ' คน):</b> ' + esc(lostNames.join(", ")) + '<br>' +
          '• <b>🛡️ คงเหลือในช่อง Connection:</b> เหลือเพียง <b>2 คน</b>' +
        '</div>' +
      '</div>' +
      button("รับทราบและจัดทัพใหม่", "modal.close();render()", false, "danger") +
    '</div>'
  );
}
function openCorruptionCaseModal(j, cost){
  if (!p || p.done || !p.lovers?.includes(j)) return;
  const l = p.links?.[j], c = career(j);
  if (!l || !c) return;
  const img = (l.avatar && !l.avatar.startsWith("blob:")) ? l.avatar : (c.avatarImage || "assets/npcs/vip_police.jpg");
  const canPay = (p.cash || 0) >= cost;
  show(
    "⚖️ คดีทุจริตเข้าตัว!",
    '<div class="bizRoomBanner" style="background-image:linear-gradient(rgba(28,10,16,.58),rgba(8,12,26,.94)),url(\'assets/pvp/room_gov_state.jpg\');background-size:cover;background-position:center;border-radius:14px;padding:12px;border:1.5px solid #f87171;">' +
      '<div style="display:flex;align-items:center;gap:12px;margin-bottom:10px;">' +
        '<img src="' + esc(img) + '" alt="" style="width:74px;height:74px;border-radius:50%;object-fit:cover;border:2.5px solid #fde047;flex-shrink:0;">' +
        '<div style="text-align:left;">' +
          '<strong style="color:#fde68a;font-size:15px;">' + esc(l.name) + ' · ' + esc(c.name) + '</strong>' +
          '<div style="font-size:12px;color:#fecaca;margin-top:3px;line-height:1.45;">"งานเข้าแล้ว! ป.ป.ช. กับชุดสืบกำลังไล่เช็กเส้นทางเงินของเรา ถ้าไม่มีเงินอุดเรื่องด่วน พี่คงต้องหายตัวไปก่อนนะ!"</div>' +
        '</div>' +
      '</div>' +
      '<div class="pvpInfoCard" style="margin-bottom:10px;border-color:rgba(248,113,113,.5);">' +
        '<b>💰 ค่าเคลียร์คดีทุจริต: <span style="color:#fca5a5;">' + num(cost) + ' K$</span></b>' +
        '<div style="font-size:11.5px;color:#cbd5e1;margin-top:3px;">เงินสดของคุณตอนนี้: <b>' + num(p.cash) + ' K$</b> · หากไม่จ่าย ' + esc(l.name) + ' จะถูกสั่งย้ายและหายไปทันที</div>' +
      '</div>' +
      '<div class="pvpTwoBtn">' +
        button("✂️ ปล่อยหายตัว (+6% เสี่ยง)", "resolveCorruptionCase(" + j + "," + cost + ",false)", false, "danger") +
        button("💰 จ่ายเคลียร์ " + num(cost) + " K$", "resolveCorruptionCase(" + j + "," + cost + ",true)", !canPay, "gold") +
      '</div>' +
    '</div>'
  );
}
function resolveCorruptionCase(j, cost, pay){
  if (!p || p.done) return;
  const l = p.links?.[j], c = career(j);
  const nm = l?.name || "สายอำนาจ";
  if (pay) {
    if ((p.cash || 0) < cost) return gameNotice("💰 เงินสดไม่พอเคลียร์คดี!");
    p.cash -= cost;
    p.risk = clamp((p.risk || 0) - 4);
    p.note = "⚖️ จ่ายเงินอุดคดีทุจริตให้ " + nm + " (−" + num(cost) + " K$) ยังคงคบต่อได้!";
    sound("coin");
  } else {
    if (typeof removePartner === "function") removePartner(j);
    p.risk = clamp((p.risk || 0) + 6);
    p.note = "⚖️ เงินไม่ถึงเคลียร์คดีทุจริต · " + nm + " (" + (c?.name || "") + ") ถูกสั่งย้ายและหายไปทันที! (⚠️ +6%)";
    sound("alert");
  }
  modal.close();
  save();
  render();
}
function loanBubble(){
  const box = $("dmAnswer");
  if (!box) return loanMenu(true);
  const lc = typeof defaultLoanConfig === "function" ? defaultLoanConfig(cfg) : { amount: 20000, repay: 28000, days: 7, triggerCash: 5000 };
  const gObj = currentLenderObj();
  const lender = gObj.name;
  const avImg = gObj.img || LOAN_FALLBACK_IMGS[0];
  const circleHtml = '<img class="dmNpcCircle side-right" src="' + esc(avImg) + '" alt="">';
  box.hidden = false;
  box.dataset.kind = "loan";
  if (p.loan) {
    const daysLeft = Math.max(0, p.loan.dueDay - p.day);
    const lines = getLoanGangLines(lender, daysLeft, p.loan.dueDay);
    const clr = getLoanClearOption();
    const darkSafe = typeof hasDarkPartner === "function" && hasDarkPartner();
    html("dmAnswer",
      circleHtml +
      '<div class="dm-title"><b>' + esc(lender) + ' · ทวงหนี้ ' + num(p.loan.debt) + ' K$</b><br>"' + esc(lines.collect) + '"</div>' +
      '<small>ระหว่างเป็นหนี้: ทำงานหนักขึ้น 2 เท่า • ' + (darkSafe ? '🕶️ มีสายโลกมืดช่วยกันไม่ให้โดนขายไต (ทบดอกแทน)' : 'คืนไม่ทันอาจโดนขายไต!') + '</small>' +
      '<div>' +
        button("ยังไม่คืน", "focusedLoan=false;drawDM()") +
        button("💳 คืนหนี้ " + num(p.loan.debt) + " K$", "focusedLoan=false;repayLoan()", p.cash < p.loan.debt) +
        (clr ? button(clr.label, "focusedLoan=false;clearDebtWithConnection()", clr.cost > 0 && p.cash < clr.cost, "gold") : "") +
      '</div>'
    );
    return;
  }
  const banned = p.loanBanUntil && p.day < p.loanBanUntil;
  const offerLines = getLoanGangLines(lender, lc.days || 7, (p.day || 1) + (lc.days || 7));
  const darkDisc = typeof hasDarkPartner === "function" && hasDarkPartner();
  const effRepay = darkDisc ? Math.round((lc.repay || 28000) * 0.8) : (lc.repay || 28000);
  html("dmAnswer",
    circleHtml +
    '<div class="dm-title"><b>' + esc(lender) + ' · กู้นอกระบบ +' + num(lc.amount) + ' K$</b><br>"' + (banned ? 'แกรู้จักคนใหญ่คนโตมาเบี้ยวพวกฉัน! แบนไม่ให้กู้จนถึงวันที่ ' + p.loanBanUntil : esc(offerLines.offer)) + '"</div>' +
    '<small>เงินสดตอนนี้ ' + num(p.cash) + ' K$ · คืน ' + num(effRepay) + ' K$' + (darkDisc ? ' (สายมืดลด −20%)' : '') + ' ภายใน ' + lc.days + ' วัน</small>' +
    '<div>' + button("ไม่เอา", "focusedLoan=false;drawDM()") + button(banned ? "⛔ โดนแบนถึงวันที่ " + p.loanBanUntil : "💸 เอาเงิน +" + num(lc.amount) + " K$", "focusedLoan=false;takeLoan()", !!banned) + '</div>'
  );
}
function loanMenu(fromWarn = false){
  const lc = typeof defaultLoanConfig === "function" ? defaultLoanConfig(cfg) : { enabled: true, amount: 20000, repay: 28000, days: 7, triggerCash: 5000, bg: "" };
  if (lc.enabled === false && !p.loan) return gameNotice("ระบบกู้นอกระบบถูกปิดอยู่");
  const l = p.loan;
  const gObj = currentLenderObj();
  const lender = gObj.name;
  const daysLeft = l ? Math.max(0, l.dueDay - p.day) : 0;
  const clr = getLoanClearOption();
  const banned = !l && p.loanBanUntil && p.day < p.loanBanUntil;
  const darkDisc = typeof hasDarkPartner === "function" && hasDarkPartner();
  const effRepay = darkDisc ? Math.round((lc.repay || 28000) * 0.8) : (lc.repay || 28000);
  const banner = (lc.bg || gObj.img)
    ? '<div class="activityBanner"' + (lc.bg ? ' style="background-image:linear-gradient(rgba(16,12,20,.58),rgba(16,12,20,.88)),url(' + esc(lc.bg) + ')"' : '') + '>' + (gObj.img ? '<img class="bannerArt" src="' + esc(gObj.img) + '" alt="">' : '') + '<div class="bannerMeta"><strong>' + esc(lender) + '</strong></div></div>'
    : '';
  show(
    l ? lender + " · ทวงหนี้" : (fromWarn ? "⚠️ เงินสดต่ำกว่า " + num(lc.triggerCash) + " K$ · " + lender : "💸 กู้นอกระบบ (" + lender + ")"),
    banner + '<div class="lifeSummary">' +
    (l
      ? '<b>⚠ ติดหนี้' + esc(lender) + ' ' + num(l.debt) + ' K$</b><br>เหลือเวลาคืน <b>' + daysLeft + ' วัน</b> (ครบกำหนดวันที่ ' + l.dueDay + ')<br><small>ระหว่างเป็นหนี้: ทำงานหนักขึ้น 2 เท่า (❤️ −20/งาน) • ' + (darkDisc ? '🕶️ มีสายโลกมืดช่วยกันไม่ให้โดนขายไต (ทบดอกขั้นบันไดแทน)' : 'ถ้าคืนไม่ทันอาจโดนจับไปขายไต!') + '</small>'
      : '<b>' + esc(lender) + ' · เงินสดตอนนี้ ' + num(p.cash) + ' K$</b><br><small>' + (banned ? '⛔ แก๊งนอกระบบแบนคุณจนถึงวันที่ ' + p.loanBanUntil + ' (จากการใช้เส้นสายล้างหนี้)' : 'กู้ด่วน +' + num(lc.amount) + ' K$ (ยอดคืน ' + num(effRepay) + ' K$' + (darkDisc ? ' · สายมืดลด −20%' : '') + ' ภายใน ' + lc.days + ' วัน)<br>⚠ ระหว่างเป็นหนี้ต้องทำงานหนักขึ้น 2 เท่า') + '</small>') +
    '</div>' +
    (l
      ? button("💳 คืนหนี้ทั้งหมด · " + num(l.debt) + " K$", "repayLoan()", p.done || p.cash < l.debt, "gold") +
        (clr ? button(clr.label, "clearDebtWithConnection()", p.done || (clr.cost > 0 && p.cash < clr.cost), "gold") : "")
      : button(banned ? "⛔ โดนแบนถึงวันที่ " + p.loanBanUntil : "💸 กู้กับ" + esc(lender) + " +" + num(lc.amount) + " K$", "takeLoan()", p.done || p.ev === "jail" || !!banned, "gold") +
        button(fromWarn ? "ไม่เอา (หาเงินเอง)" : "ปิด", "modal.close()"))
  );
}
function takeLoan(){
  if (catchUp()) return render();
  const lc = typeof defaultLoanConfig === "function" ? defaultLoanConfig(cfg) : { enabled: true, amount: 20000, repay: 28000, days: 7 };
  if (lc.enabled === false || p.done || p.ev === "jail" || p.loan) return;
  if (p.loanBanUntil && p.day < p.loanBanUntil) return gameNotice("⛔ แก๊งนอกระบบแบนคุณถึงวันที่ " + p.loanBanUntil);
  const lender = currentLender();
  const darkDisc = typeof hasDarkPartner === "function" && hasDarkPartner();
  const debtAmt = darkDisc ? Math.round(Number(lc.repay || 28000) * 0.8) : Number(lc.repay || 28000);
  p.cash += Number(lc.amount || 20000);
  p.loan = { lender, debt: debtAmt, dueDay: p.day + Math.max(1, Number(lc.days || 7)), missed: 0 };
  delete p.loanOfferName;
  p.note = lender + " โอนแล้ว +" + num(lc.amount) + " K$ (คืน " + num(p.loan.debt) + " K$" + (darkDisc ? " · สายมืดลด −20%" : "") + " ภายในวันที่ " + p.loan.dueDay + " · ทำงานหนักขึ้น 2 เท่า)";
  sound("coin");
  render();
}
function repayLoan(){
  if (catchUp()) return render();
  if (!p.loan || p.cash < p.loan.debt || p.done) return;
  const paid = p.loan.debt, lender = p.loan.lender || "เจ้าหนี้นอกระบบ";
  p.cash -= paid;
  delete p.loan;
  p.note = "✅ คืนหนี้" + lender + " ครบ " + num(paid) + " K$ แล้ว";
  sound("coin");
  render();
}
function ofDailyIncome(){
  const roll = rand(100);
  let donate;
  if (roll < 65) donate = 50000 + rand(30001);
  else if (roll < 85) donate = 10000 + rand(40000);
  else donate = 80001 + rand(70000);
  return Math.round(donate / 100) * 100;
}
const OF_PLANS = [
  { days: 7, label: "7 วัน", cost: 1500, img: "assets/pvp/npc_seduce.jpg", desc: "ทดลองเปิดช่องระยะสั้น" },
  { days: 15, label: "15 วัน", cost: 2800, img: "assets/pvp/npc_smear.jpg", desc: "ปั้นยอดผู้ติดตามต่อเนื่อง" },
  { days: 30, label: "1 เดือน (30 วัน)", cost: 5000, img: "assets/npcs/f_media_trend_1.png", desc: "รายได้สม่ำเสมอ คุ้มค่า" },
  { days: 90, label: "3 เดือน (90 วัน)", cost: 12000, img: "assets/npcs/f_media_trend_3.png", desc: "สัญญาครีเอเตอร์ระดับโปร" },
  { days: 180, label: "6 เดือน (180 วัน)", cost: 20000, img: "assets/npcs/f_media_trend_5.png", desc: "ดาวเด่นประจำแพลตฟอร์ม" },
];
function onlyfansMenu(isRenewPrompt = false){
  const oc = typeof defaultOnlyfansConfig === "function" ? defaultOnlyfansConfig(cfg) : { enabled: true, postMin: 3500, postMax: 7000, postEnergy: 10, postRisk: 6, liveMin: 6500, liveMax: 12000, liveEnergy: 15, liveRisk: 12, bg: "", img: "" };
  if (oc.enabled === false && !p.onlyfans) return gameNotice("โหมดดาว OnlyFans ถูกปิดอยู่");
  const active = !!p.onlyfans;
  const daysLeft = active && p.ofEndDay ? Math.max(0, p.ofEndDay - p.day) : 0;
  const roomBg = oc.bg || "assets/pvp/room_media_trend.jpg";
  const planCards = OF_PLANS.map((pl, idx) =>
    '<button type="button" class="pvpFloatBubble ' + (idx >= 2 ? "buffBubble" : "actionBubble") + '" style="animation-delay:' + (idx * 0.16).toFixed(2) + 's" onclick="onlyfansSubscribe(' + pl.days + ',' + pl.cost + ')" ' + (p.done || p.ev === "jail" || p.cash < pl.cost ? "disabled" : "") + '>' +
      '<img src="' + esc(pl.img) + '" alt="">' +
      '<span><b>📅 เปิด ' + esc(pl.label) + '</b><small>' + esc(pl.desc) + '</small><em>' + num(pl.cost) + ' K$</em></span></button>'
  ).join("");
  const actCards = active ? (
    '<div class="pvpSectionLbl" style="margin:6px 0;">🔵 กิจกรรมทำรายได้วันนี้</div>' +
    '<div class="pvpBubbleGrid">' +
      '<button type="button" class="pvpFloatBubble buffBubble" onclick="onlyfansAct(0)" ' + (p.done || p.ev === "jail" || p.ofPosted || p.energy <= oc.postEnergy ? "disabled" : "") + '>' +
        '<img src="assets/pvp/npc_seduce.jpg" alt="">' +
        '<span><b>📸 โพสต์คอนเทนต์</b><small>❤️ −' + oc.postEnergy + ' · ⚠️ +' + oc.postRisk + '%</small><em>+' + num(oc.postMin) + '~' + num(oc.postMax) + ' K$</em></span></button>' +
      '<button type="button" class="pvpFloatBubble actionBubble" onclick="onlyfansAct(1)" ' + (p.done || p.ev === "jail" || p.ofPosted || p.energy <= oc.liveEnergy ? "disabled" : "") + '>' +
        '<img src="assets/pvp/npc_smear.jpg" alt="">' +
        '<span><b>🔴 ไลฟ์สดพิเศษ</b><small>❤️ −' + oc.liveEnergy + ' · ⚠️ +' + oc.liveRisk + '%</small><em>+' + num(oc.liveMin) + '~' + num(oc.liveMax) + ' K$</em></span></button>' +
    '</div>'
  ) : "";
  show(
    isRenewPrompt ? "📸 แพ็กเกจดาว OnlyFans ครบกำหนดแล้ว!" : "📸 ดาว OnlyFans",
    '<div class="bizRoomBanner" style="background-image:linear-gradient(rgba(18,8,34,.48),rgba(10,14,28,.92)),url(\'' + esc(roomBg) + '\');background-size:cover;background-position:center;border-radius:14px;padding:10px;border:1px solid rgba(253,224,71,.45);">' +
      '<div class="pvpInfoCard" style="margin-bottom:8px;">' +
        '<strong>' + (isRenewPrompt ? "⏰ ครบกำหนดระยะเวลาที่เปิดไว้แล้ว ต้องการต่ออายุไหม?" : (active ? "⭐ สถานะ: เปิดช่องดาว OnlyFans อยู่ (เหลือ " + daysLeft + " วัน)" : "📸 เลือกระยะเวลาเปิดช่องดาว OnlyFans")) + '</strong>' +
        '<div style="font-size:12px;color:#cbd5e1;margin-top:4px;line-height:1.4;">' +
          (active ? "ผู้ติดตาม <b>" + num(p.ofSubs || 0) + "</b> คน · รายได้ประจำวัน <b>+" + num(ofDailyIncome()) + " K$/วัน</b> · ครบกำหนดวันที่ <b>" + (p.ofEndDay || p.day) + "</b><br>" : "") +
          "กติกา: รายได้สูงมาก แต่เกิดอีเวนต์ไม่ดีบ่อยขึ้น · สามารถกดยกเลิกกลางคันได้ทุกเมื่อ" +
        '</div>' +
      '</div>' +
      actCards +
      '<div class="pvpSectionLbl" style="margin:6px 0;">🟡 ' + (active ? "ต่ออายุแพ็กเกจเพิ่ม (สะสมวันต่อได้)" : "เลือกระยะเวลาเปิดช่อง (7 / 15 / 30 / 90 / 180 วัน)") + '</div>' +
      '<div class="pvpBubbleGrid">' + planCards + '</div>' +
      (active
        ? '<div style="margin-top:10px;">' + button("❌ ยกเลิกการเป็นดาว OnlyFans", "onlyfansToggle(false)", false, "danger") + '</div>'
        : (isRenewPrompt ? '<div style="margin-top:10px;">' + button("ไม่ต่ออายุ (ปิดช่อง)", "modal.close()") + '</div>' : '')) +
    '</div>'
  );
}
function onlyfansSubscribe(days, cost){
  if (catchUp()) return render();
  if (p.done || p.ev === "jail" || p.cash < cost) return;
  p.cash -= cost;
  const baseDay = (p.onlyfans && p.ofEndDay && p.ofEndDay > p.day) ? p.ofEndDay : p.day;
  p.onlyfans = true;
  p.ofEndDay = baseDay + Number(days || 7);
  p.ofSubs ??= 25;
  p.ofPastDone = false;
  delete p.ofPastStart;
  p.note = "⭐ เปิดช่องดาว OnlyFans +" + days + " วัน (ครบกำหนดวันที่ " + p.ofEndDay + " · ค่าเปิด " + num(cost) + " K$)";
  sound("coin");
  save();
  render();
  onlyfansMenu();
}
function checkOnlyfansExpiry(){
  if (!p || p.done || p.ev === "jail") return;
  if (p.onlyfans && p.ofEndDay && p.day >= p.ofEndDay) {
    p.onlyfans = false;
    p.ofPastStart = p.day;
    p.ofPastDone = false;
    delete p.ofEndDay;
    p.note = "⏰ แพ็กเกจดาว OnlyFans ครบกำหนดแล้ว! กดต่ออายุได้หากต้องการทำต่อ";
    save();
    render();
    if (!modal.open) onlyfansMenu(true);
  }
}
function onlyfansPastLeft(){
  if (p?.onlyfans) return 20;
  if (!p?.ofPastStart || p?.ofPastDone) return 0;
  return Math.max(0, 20 - (p.day - p.ofPastStart));
}
function onlyfansPriceMult(){
  const left = onlyfansPastLeft();
  if (left <= 0) return 1;
  return Number((1 + 4 * (left / 20)).toFixed(2));
}
function onlyfansPastBanner(){
  const left = onlyfansPastLeft();
  if (left <= 0) return "";
  if (p?.onlyfans) return '<div class="bizPastBanner">⏳ กำลังเป็นดาว OnlyFans · ของทุกชิ้นและค่ากินอยู่ ×5.0 เท่า (เริ่มนับถอยหลัง 20 วันเมื่อปิดโหมด)</div>';
  return '<div class="bizPastBanner">⏳ ประวัติดาว OnlyFans · เหลืออีก ' + left + ' วัน กว่าทุกคนจะลืมอดีต (ราคา ×' + onlyfansPriceMult().toFixed(1) + ' เท่า)</div>';
}
function onlyfansToggle(on){
  if (catchUp()) return render();
  if (p.done || p.ev === "jail") return;
  p.onlyfans = !!on;
  p.ofSubs ??= 25;
  if (on) {
    p.ofPastDone = false;
    delete p.ofPastStart;
  } else {
    p.ofPastStart = p.day;
    p.ofPastDone = false;
  }
  p.note = on ? "⭐ เข้าสู่โหมดดาว OnlyFans แล้ว! (ของทุกชิ้นและค่ากินอยู่ ×5 เท่า)" : "ออกจากโหมดดาว OnlyFans แล้ว · เริ่มนับถอยหลัง 20 วัน";
  render();
  onlyfansMenu();
}
function onlyfansAct(mode){
  if (catchUp()) return render();
  const oc = typeof defaultOnlyfansConfig === "function" ? defaultOnlyfansConfig(cfg) : { postMin: 3500, postMax: 7000, postEnergy: 10, postRisk: 6, liveMin: 6500, liveMax: 12000, liveEnergy: 15, liveRisk: 12 };
  const cost = Number(mode ? oc.liveEnergy : oc.postEnergy);
  if (!p.onlyfans || p.ofPosted || p.done || p.ev === "jail" || p.energy <= cost) return;
  p.ofPosted = true;
  p.energy = clamp(p.energy - cost);
  const subs = mode ? 50 + rand(51) : 25 + rand(31);
  const lo = Number(mode ? oc.liveMin : oc.postMin), hi = Math.max(lo, Number(mode ? oc.liveMax : oc.postMax));
  const pay = lo + rand(hi - lo + 1);
  const riskAdd = Number(mode ? oc.liveRisk : oc.postRisk);
  p.ofSubs = (p.ofSubs || 0) + subs;
  p.cash += pay;
  p.risk = clamp(p.risk + riskAdd);
  p.note = "📸 " + (mode ? "ไลฟ์สด OnlyFans" : "โพสต์คอนเทนต์ OnlyFans") + " +" + num(pay) + " K$ · ผู้ติดตาม +" + subs;
  sound("coin");
  check();
  render();
  if (!p.done && p.ev === "dm") onlyfansMenu();
}
function audioToggle() {
  localStorage.quiet = localStorage.quiet === "1" ? "0" : "1";
  bgm();
  soundState();
}
function soundState(){
 const on=localStorage.quiet!=="1",btn=$("soundToggle");
 btn.textContent=on?"🔊":"🔇";
 btn.title=on?"ปิดเสียง":"เปิดเสียง";
 btn.setAttribute("aria-label",btn.title);
}
let _toastTimer;
function modalToast(msg){
  const host = $("panel");
  if (!host) return;
  host.querySelectorAll(".modalToast").forEach((el) => el.remove());
  const el = document.createElement("div");
  el.className = "modalToast";
  el.textContent = msg;
  host.prepend(el);
  clearTimeout(_toastTimer);
  _toastTimer = setTimeout(() => el.remove(), 2850);
}
function lottoDetails() {
  show(
    "🎟️ ลุ้นโชคประจำวัน",
    '<div class="lottery"><strong>แผงหวยป้าศรี</strong><div class="balls">' +
      [(p.day * 7) % 10, (p.day + 2) % 10, (p.day * 3 + 1) % 10]
        .map((n) => "<b>" + n + "</b>")
        .join("") +
      "</div><small>เลขประจำวัน · ใช้ตกแต่งเท่านั้น</small></div><p>เลือกสลาก 1 ใบ · โอกาสเท่ากันทุกใบ</p>" +
      cfg.lottery
        .map(([w, m]) => '<div class="row">×' + m + "<b>" + w + "%</b></div>")
        .join("") +
      cfg.tickets
        .map((n, j) =>
          button("🎫 " + num(n) + " K$", "draw(" + j + ")", p.cash < n, "gold"),
        )
        .join(""),
  );
  modalToast("🔮 ยิ่งบูชา จะนำพาโชค");
}
function equip(j, tab) {
  if (p.done) return;
  const mult = typeof onlyfansPriceMult === "function" ? onlyfansPriceMult() : 1;
  const price = Math.round(cfg.prices[j] * mult);
  if (!p.owned.includes(j) || (j === 6 && !p.charges)) {
    if (p.cash < price) return;
    p.cash -= price;
    if (!p.owned.includes(j)) p.owned.push(j);
    if (j === 6) {
      p.charges = 3;
      p.acc = p.acc === 6 ? -1 : p.acc;
    }
    if(cfg.itemMedia?.[j]?.sound)playCustomSound(cfg.itemMedia[j].sound);
    else sound("coin");
  }
  if (j < 6) {
    p.dress = j;
    p.customDress = "";
    p.dressPack = p.bodyType === "male" ? "pack_male_1" : "pack_female_1";
  }
  else if (j === 7) p.armor = !p.armor;
  else {
    if (p.acc === 8) p.beauty = clamp(p.beauty - p.bonus);
    p.acc = p.acc === j ? -1 : j;
    if (p.acc === 8) {
      p.bonus = Math.min(10, 100 - p.beauty);
      p.beauty += p.bonus;
    }
  }
  render();
  shop(tab,j>=6?1:0);
}
function buildKalalandConfig(tracksArr, careersArr, eventsArr, adminBg = "", playerAvatar = "", itemsArr = [], bizUpgradesArr = [], logoImg = "", npcNamesArr = [], charPacksArr = [], identitiesArr = [], eventBgPool = [], eventDirectorCfg = null) {
  const trackMap = Object.fromEntries((tracksArr || []).map((t) => [t.trackKey, t]));
  const trackKeys = (tracksArr || []).map((t) => t.trackKey);
  const trackIcons = (tracksArr || []).map((t) => t.logo || "🎭");
  const trackCounters = Object.fromEntries((tracksArr || []).map((t) => [t.trackKey, t.counters || []]));

  const normalizedCareers = (careersArr || []).map((c, idx) => {
    const tr = trackMap[c.category] || {};
    const roleName = (c.speechNames && c.speechNames[0]) || c.name || "คนในพื้นที่";
    return {
      ...c,
      numericId: idx,
      id: idx,
      rawId: c.id,
      name: roleName,
      track: c.category,
      trackLogo: tr.logo || "🎭",
      tier: c.rankTier || 1,
      age: 22 + ((idx * 3) % 24),
      danger: Math.max(1, Number(c.riskDelta || 3)),
      income: {
        lover: Math.max(300, Math.round((c.cash || 1000) * 0.35)),
        fling: Math.max(200, Math.round((c.cash || 1000) * 0.2)),
      },
      grey: c.category === "grey_under",
      enabled: c.enabled !== false,
      avatarImage: c.avatarImage || "assets/npcs/face_01.png",
      photo: c.avatarImage || "",
      portrait: "",
    };
  });
  const specialAuthorityCareers = [
    { id: 851, numericId: 851, rawId: "vip_police", name: "👮 ตำรวจสายอำนาจ", track: "gov_state", trackLogo: "🛡️", tier: 4, age: 34, danger: 4, income: { lover: 1850, fling: 1150 }, grey: false, enabled: true, specialAuthority: true, avatarImage: "assets/npcs/vip_police.jpg", photo: "assets/npcs/vip_police.jpg", portrait: "" },
    { id: 852, numericId: 852, rawId: "vip_military", name: "🎖️ นายทหารสายคุมพื้นที่", track: "gov_state", trackLogo: "🛡️", tier: 4, age: 32, danger: 4, income: { lover: 1900, fling: 1200 }, grey: false, enabled: true, specialAuthority: true, avatarImage: "assets/npcs/vip_military.jpg", photo: "assets/npcs/vip_military.jpg", portrait: "" },
    { id: 853, numericId: 853, rawId: "vip_lawyer", name: "⚖️ ทนายความมือทอง", track: "gov_state", trackLogo: "🛡️", tier: 4, age: 31, danger: 3, income: { lover: 1950, fling: 1200 }, grey: false, enabled: true, specialAuthority: true, avatarImage: "assets/npcs/vip_lawyer.jpg", photo: "assets/npcs/vip_lawyer.jpg", portrait: "" },
    { id: 854, numericId: 854, rawId: "vip_official", name: "🏛️ เจ้าหน้าที่รัฐระดับสูง", track: "gov_state", trackLogo: "🛡️", tier: 5, age: 44, danger: 5, income: { lover: 2100, fling: 1300 }, grey: false, enabled: true, specialAuthority: true, avatarImage: "assets/npcs/vip_official.jpg", photo: "assets/npcs/vip_official.jpg", portrait: "" },
    { id: 855, numericId: 855, rawId: "vip_mp", name: "🎩 ส.ส.ท้องถิ่น", track: "gov_state", trackLogo: "🛡️", tier: 5, age: 46, danger: 5, income: { lover: 2150, fling: 1350 }, grey: false, enabled: true, specialAuthority: true, avatarImage: "assets/npcs/vip_mp.jpg", photo: "assets/npcs/vip_mp.jpg", portrait: "" },
    { id: 856, numericId: 856, rawId: "vip_hermit", name: "🔮 ฤาษีจอมขมังเวทย์", track: "faith", trackLogo: "🃏", tier: 5, age: 58, danger: 4, income: { lover: 2050, fling: 1250 }, grey: false, enabled: true, specialAuthority: true, avatarImage: "assets/npcs/vip_hermit.jpg", photo: "assets/npcs/vip_hermit.jpg", portrait: "" },
    { id: 857, numericId: 857, rawId: "vip_director", name: "🎬 ผู้กำกับหนัง", track: "media_trend", trackLogo: "📷", tier: 5, age: 52, danger: 4, income: { lover: 2100, fling: 1300 }, grey: false, enabled: true, specialAuthority: true, avatarImage: "assets/npcs/vip_director.jpg", photo: "assets/npcs/vip_director.jpg", portrait: "" },
  ];
  specialAuthorityCareers.forEach((sc) => {
    if (!normalizedCareers.some((x) => x.id === sc.id)) normalizedCareers.push(sc);
  });

  const eventsDict = {
    dm: [true, "💬 งานเข้ามาใหม่", "เลือกงานจากบับเบิ้ลด้านล่าง", "", false, 0, []],
    jail: [true, "🚔 โดนจับเข้าห้องขัง!", "ตำรวจลงพื้นที่ตรวจค้น", "เลือกทางจัดการคดี", true, 0, []],
    lotto: [true, "🎟️ ลุ้นโชคประจำวัน", "ลองเสี่ยงดวงดูสักใบไหม", "", false, 0, []],
    collision: [true, "💥 โลกกลมเกินไป · ดีลซ้อนดีล", "นี่คุณแอบเดินดีลกับฝั่งที่ขัดผลประโยชน์กับผมอยู่เหรอ?!", "คู่ขัดผลประโยชน์มาเจอกันต่อหน้า คุณจะจัดการอย่างไร?", true, 1, [
      ["✋", "ปฏิเสธเสียงแข็ง", 0, 0],
      ["😐", "นิ่ง", 0, 0],
      ["🏃", "วิ่งหนี", 0, 0],
      ["✂️", "เลือกใครคนหนึ่ง", 0, 0],
      ["☠️", "กำจัดทั้งสองฝั่ง", 0, 0],
    ]],
  };
  const eventMedia = {};

  (eventsArr || []).forEach((ev) => {
    if (!ev || !ev.id) return;
    const isBad = ev.polarity !== "good";
    const storyTag =
      ev.type === "unexpected"
        ? "🚨 เหตุการณ์เหนือความคาดหมาย"
        : ev.polarity === "good"
          ? "✨ เหตุการณ์พิเศษ"
          : "⚠️ เหตุการณ์พิเศษ";
    const mappedChoices = (ev.choices || []).map((ch) => [
      ev.type === "unexpected" ? "🚨" : ev.polarity === "good" ? "✨" : "⚡",
      ch.label || "เลือก",
      Number(ch.cashDelta || 0),
      Number(ch.riskDelta || 0),
      Number(ch.stats?.endurance || 0),
      Number(ch.stats?.intelligence || 0),
      Number(ch.stats?.luck || 0),
      Number(ch.stats?.charm || 0),
    ]);
    eventsDict[ev.id] = [ev.enabled !== false, ev.title || "", ev.desc || "", storyTag, isBad, 0, mappedChoices];
    eventMedia[ev.id] = {
      bg: ev.bgImage || "",
      img: ev.avatarImage || "",
      bubbleTone: isBad ? "bad" : "good",
    };
  });

  return {
    minutes: 180,
    startCash: 12400,
    stormRisk: 85,
    armor: 45,
    scamMin: 5000,
    enabled: [true, true, true, true, true, true],
    tickets: [100, 500, 1000],
    lottery: [1000, 5000, 20000],
    lawyers: [
      [3000, 1],
      [8000, 3],
      [16000, 5],
      [30000, 7],
    ],
    itemMedia: {
      6: { img: "assets/items/acc_bracelet.png" },
      7: { img: "assets/items/acc_shield.png" },
      8: { img: "assets/items/acc_pearl.png" },
    },
    helperMedia: {
      0: "assets/items/helper_lawyer.png",
      1: "assets/items/helper_accountant.png",
      2: "assets/items/helper_bodyguard.png",
    },
    names: normalizedCareers.map((c) => c.name),
    jobs: normalizedCareers.map((c) => c.name),
    items: ["สูทชมพู", "เดรสปาร์ตี้", "เจ้าหญิง VIP", "เสื้อยืดและยีนส์", "สูทผู้บริหาร", "ชุดกีฬา", "กำไลทอง", "โล่คุ้มครอง", "สร้อยไข่มุก"],
    prices: [0, 15000, 35000, 6000, 28000, 8500, 12000, 18000, 25000],
    places: ["ชายหาด", "ร้านคาราโอเกะ", "ร้านเหล้าชานเมือง", "ผับย่านธุรกิจ", "สปา VIP", "เลานจ์หรู", "เพนต์เฮาส์ VVIP"],
    titles: ["มือใหม่หัดเดิน", "คนคุ้นพื้นที่", "คนวงในระดับสูง", "ตัวตึงประจำเขต", "เจ้าถิ่นตัวจริง", "ตำนานกะลาแลนด์"],
    tracks: trackKeys,
    trackIcons,
    trackCounters,
    kalalandTracks: tracksArr || [],
    kalalandCareers: careersArr || [],
    kalalandEvents: eventsArr || [],
    kalalandItems: itemsArr || [],
    kalalandBusinessUpgrades: bizUpgradesArr || [],
    characterPacks: Array.isArray(charPacksArr) && charPacksArr.length ? charPacksArr : (typeof BUILTIN_CHAR_PACKS !== "undefined" ? BUILTIN_CHAR_PACKS : []),
    identities: Array.isArray(identitiesArr) && identitiesArr.length ? identitiesArr : (typeof GENDER_OPTIONS !== "undefined" ? GENDER_OPTIONS : []),
    eventBgPool: Array.isArray(eventBgPool) && eventBgPool.length ? eventBgPool : DEFAULT_EVENT_BG_POOL,
    eventDirector: typeof EventDirector !== "undefined" ? EventDirector.normalizeConfig(eventDirectorCfg) : (eventDirectorCfg || { enabled: true, mode: "layered_hybrid", intervalMinutes: 5 }),
    customItems: (Array.isArray(charPacksArr) ? charPacksArr : []).flatMap((pk) => {
      if (!pk || pk.enabled === false || pk.syncToShop === false || pk.isBuiltin) return [];
      const sheetImg = pk.normalImg || pk.slimImg || pk.curveImg || "";
      return (Array.isArray(pk.outfits) ? pk.outfits : []).map((o, idx) => ({
        id: pk.id + "_outfit_" + idx,
        kind: "dress",
        packId: pk.id,
        dressIndex: idx,
        setNo: pk.setNo || 2,
        gender: pk.gender || "female",
        name: "ชุดที่ " + (pk.setNo || 2) + " · " + (o.name || ("ชุด " + (idx + 1))),
        price: Number(o.price || 5000),
        beauty: Number(o.beauty || 0),
        energy: Number(o.energy || 0),
        iq: Number(o.iq || 0),
        luck: Number(o.luck || 0),
        sheetImg,
        enabled: true,
      }));
    }),
    npcNamesMale: (npcNamesArr && Array.isArray(npcNamesArr.male) && npcNamesArr.male.length)
      ? npcNamesArr.male
      : ["ต้นกล้า", "ภูผา", "ธันวา", "นัท", "วิน", "ซัน", "บาส", "นนท์"],
    npcNamesFemale: (npcNamesArr && Array.isArray(npcNamesArr.female) && npcNamesArr.female.length)
      ? npcNamesArr.female
      : ["แพรวา", "ใบเฟิร์น", "น้ำหวาน", "พลอย", "พริม", "มิ้นท์", "มายด์", "ข้าวหอม"],
    npcNames: Array.isArray(npcNamesArr) && npcNamesArr.length
      ? npcNamesArr
      : [...(npcNamesArr?.male || ["ต้นกล้า", "ภูผา", "ธันวา"]), ...(npcNamesArr?.female || ["แพรวา", "ใบเฟิร์น", "น้ำหวาน"])],
    careers: normalizedCareers,
    events: eventsDict,
    eventMedia,
    paths: {},
    bond: {
      limit: 5,
      cap: 60,
      cross: 5,
      same: 3,
      place: 4,
      base: [0, 5, 10, 15, 20, 25],
      tiers: [[60, 25, 15], [50, 30, 20], [40, 35, 25]],
      enemies: [],
      combos: [],
      buffs: trackKeys.map((tk) => {
        const tObj = (tracksArr || []).find((x) => x.trackKey === tk);
        if (tObj && Array.isArray(tObj.buffs) && tObj.buffs.length === 2) return tObj.buffs;
        return {
          gov_state: [[1, 3, 0, -1], [0, 2, 0, 0]],
          corp: [[-2, 3, 0, 2], [0, 2, 0, 1]],
          craft_contractor: [[4, 1, 0, -2], [2, 0, 0, 0]],
          media_trend: [[-2, 0, 1, 4], [0, 0, 1, 2]],
          faith: [[0, -2, 4, 1], [0, 0, 2, 0]],
          grey_under: [[-3, 0, 3, 2], [-1, 0, 2, 0]],
        }[tk] || [[1, 1, 0, 0], [0, 1, 0, 0]];
      }),
      plus: [0, 5, 10, 15, 20, 25],
      control: [0, 5, 10, 15, 20, 25],
      healthChance: 0,
      infection: 0,
      protection: 250,
      test: 500,
      therapy: 1200,
      insurance: 2500,
      recovery: 800,
    },
    loginTheme: {
      title1: "",
      title2: "กะลาแลนด์",
      title3: "",
      bg: adminBg || "assets/kalaland-cover.png",
      logoImg: logoImg || "assets/kalaland-logo.png",
    },
    uiCustom: {
      sceneBg: "",
      playerAvatar: playerAvatar || "",
      statIcons: ["❤️", "🧠", "🎲", "✨"],
      dockIcons: ["💼", "❤️", "👗", "🌙", "✦"],
      dockImgs: ["", "", "", "", ""],
    },
  };
}

function computeRankLabel(pts) {
  const n = Number(pts || 0);
  const tiers = [
    [1800, "S · ตำนานกะลาแลนด์"],
    [1350, "A · เจ้าถิ่นตัวจริง"],
    [950, "B · ตัวตึงประจำเขต"],
    [550, "C · คนคุ้นพื้นที่"],
    [-Infinity, "D · มือใหม่หัดเดิน"],
  ];
  return (tiers.find(([min]) => n >= min) || tiers[4])[1];
}

async function renderLoginLeaderboard() {
  if (!$("board")) return;
  const rawRows = JSON.parse(localStorage.dmBoard || "[]");
  const localRows = rawRows.map((r) => ({
    ...r,
    rank: r.rank && r.rank.length >= 6 ? r.rank : computeRankLabel(r.points),
  }));
  const cloudRows = [];
  if (typeof rtdbSaveEnabled !== "undefined" && rtdbSaveEnabled && typeof rtdbBase === "function") {
    try {
      const res = await fetch(rtdbBase() + "/leaderboard.json", { cache: "no-store", signal: AbortSignal.timeout(5000) });
      if (res.ok) {
        const obj = await res.json();
        if (obj && typeof obj === "object") {
          for (const v of Object.values(obj)) {
            if (v && v.name && Number.isFinite(Number(v.score))) {
              cloudRows.push({
                name: String(v.name),
                rank: v.title || computeRankLabel(Number(v.score)),
                points: Number(v.score),
              });
            }
          }
        }
      }
    } catch {}
  }
  const defaults = [
    { name: "เจ้าสัวกะลา", rank: "S · ตำนานกะลาแลนด์", points: 2450 },
    { name: "คุณนายกระเป๋าหนัก", rank: "A · เจ้าถิ่นตัวจริง", points: 1820 },
    { name: "บอสใหญ่", rank: "B · ตัวตึงประจำเขต", points: 1290 },
    { name: "เสี่ยตง", rank: "C · คนคุ้นพื้นที่", points: 960 },
    { name: "แพรวา", rank: "D · มือใหม่หัดเดิน", points: 640 },
  ];
  const byName = new Map();
  for (const r of [...localRows, ...cloudRows]) {
    const prev = byName.get(r.name);
    if (!prev || (r.points || 0) > (prev.points || 0)) byName.set(r.name, r);
  }
  const merged = [...byName.values()];
  for (const d of defaults) {
    if (merged.length >= 5) break;
    if (!merged.some((x) => x.name === d.name)) merged.push(d);
  }
  merged.sort((a, b) => (b.points || 0) - (a.points || 0));
  const medals = ["👑", "🥈", "🥉", "4", "5"];
  html(
    "board",
    '<div class="board-head"><span class="board-crown">👑</span><div class="board-title">HALL OF FAME · อันดับ 1–5 กะลาLand</div><span class="board-crown">👑</span></div>' +
      '<div class="lb-list">' +
      merged
        .slice(0, 5)
        .map(
          (x, i) =>
            '<div class="lb-row lb-r' +
            (i + 1) +
            '">' +
            '<div class="lb-medal">' +
            medals[i] +
            "</div>" +
            '<div class="lb-info"><span class="lb-name">' +
            esc(x.name) +
            '</span><span class="lb-title">' +
            esc(x.rank || computeRankLabel(x.points)) +
            "</span></div>" +
            '<div class="lb-pts"><b>' +
            num(x.points || 0) +
            "</b><small>PTS</small></div>" +
            "</div>",
        )
        .join("") +
      "</div>",
  );
}

async function init() {
  $("login").onsubmit = (e) => e.preventDefault();
  prepareLogin();
  const submit = document.querySelector("#login button");
  submit.disabled = true;

  // Clear legacy DM-for-Work cached config so old data/images never bleed in
  try {
    localStorage.removeItem("dmCfg");
  } catch {}

  const q = "?v=" + Date.now();
  let tracksArr = [];
  let careersArr = [];
  let eventsArr = [];
  let itemsArr = [];
  let bizUpgradesArr = [];
  let npcNamesArr = [];
  let charPacksArr = [];
  let identitiesArr = [];
  let eventBgPool = [];
  let eventDirectorCfg = null;
  let adminBg = "";
  let playerAvatar = "";
  let logoImg = "";

  try {
    const [tRes, cRes, eRes, iRes, bRes, nRes, pRes, idRes, bgApiRes, mfRes, dirRes] = await Promise.all([
      fetch("data/tracks.json" + q, { cache: "no-store" }),
      fetch("data/careers.json" + q, { cache: "no-store" }),
      fetch("data/events.json" + q, { cache: "no-store" }),
      fetch("data/items.json" + q, { cache: "no-store" }),
      fetch("data/business_upgrades.json" + q, { cache: "no-store" }),
      fetch("data/npc-names.json" + q, { cache: "no-store" }),
      fetch("data/character-packs.json" + q, { cache: "no-store" }).catch(() => null),
      fetch("data/identities.json" + q, { cache: "no-store" }).catch(() => null),
      (location.hostname === "127.0.0.1" || location.hostname === "localhost")
        ? fetch("api/backgrounds" + q, { cache: "no-store" }).catch(() => null)
        : Promise.resolve(null),
      fetch("data/assets-manifest.json" + q, { cache: "no-store" }).catch(() => null),
      fetch("data/event-director.json" + q, { cache: "no-store" }).catch(() => null),
    ]);
    if (tRes.ok) tracksArr = await tRes.json();
    if (cRes.ok) careersArr = await cRes.json();
    if (eRes.ok) eventsArr = await eRes.json();
    if (iRes.ok) itemsArr = await iRes.json();
    if (bRes.ok) bizUpgradesArr = await bRes.json();
    if (nRes.ok) npcNamesArr = await nRes.json();
    if (pRes && pRes.ok) charPacksArr = await pRes.json();
    if (idRes && idRes.ok) identitiesArr = await idRes.json();
    if (bgApiRes && bgApiRes.ok) {
      const apiBgs = await bgApiRes.json();
      if (Array.isArray(apiBgs) && apiBgs.length) eventBgPool = apiBgs;
    }
    if (!eventBgPool.length && mfRes && mfRes.ok) {
      const mf = await mfRes.json();
      if (Array.isArray(mf?.backgrounds) && mf.backgrounds.length) eventBgPool = mf.backgrounds;
    }
    if (dirRes && dirRes.ok) eventDirectorCfg = await dirRes.json();
  } catch (err) {
    console.error("Failed to fetch data/*.json:", err);
  }

  // Merge any edits/uploaded images saved from admin.html
  try {
    const saved = JSON.parse(localStorage.getItem("kalaland_admin_data_v1") || "null");
    if (saved) {
      if (Array.isArray(saved.tracks) && saved.tracks.length) tracksArr = saved.tracks;
      if (Array.isArray(saved.careers) && saved.careers.length) {
        const savedMap = new Map(saved.careers.map((c) => [c.id, c]));
        careersArr = careersArr.map((c) => (savedMap.has(c.id) ? { ...c, ...savedMap.get(c.id) } : c));
        saved.careers.forEach((c) => {
          if (!careersArr.some((x) => x.id === c.id)) careersArr.unshift(c);
        });
      }
      if (Array.isArray(saved.events) && saved.events.length) {
        const savedEvMap = new Map(saved.events.map((ev) => [ev.id, ev]));
        eventsArr = eventsArr.map((ev) => {
          if (!savedEvMap.has(ev.id)) return ev;
          const s = savedEvMap.get(ev.id);
          const merged = { ...ev, ...s };
          if (!merged.avatarImage || (!merged.avatarImage.startsWith("assets/npcs/") && !merged.avatarImage.startsWith("data:"))) {
            merged.avatarImage = ev.avatarImage;
          }
          if (merged.bgImage && merged.bgImage.includes("rooms.webp")) {
            merged.bgImage = "";
          }
          return merged;
        });
        saved.events.forEach((ev) => {
          if (!eventsArr.some((x) => x.id === ev.id)) eventsArr.unshift(ev);
        });
      }
      if (Array.isArray(saved.items) && saved.items.length) itemsArr = saved.items;
      if (Array.isArray(saved.businessUpgrades) && saved.businessUpgrades.length) bizUpgradesArr = saved.businessUpgrades;
      if (Array.isArray(saved.characterPacks) && saved.characterPacks.length) {
        const pkMap = new Map(saved.characterPacks.map((pk) => [pk.id, pk]));
        charPacksArr = charPacksArr.map((pk) => {
          if (!pkMap.has(pk.id)) return pk;
          const sp = pkMap.get(pk.id);
          const merged = { ...pk, ...sp };
          if (pk.id === "pack_male_1") {
            for (const f of ["slimImg", "normalImg", "curveImg", "headsImg"]) {
              if (!merged[f] || String(merged[f]).startsWith("assets/")) merged[f] = pk[f];
            }
            if (Array.isArray(pk.outfits) && pk.outfits.length === 6) merged.outfits = pk.outfits;
          }
          return merged;
        });
        saved.characterPacks.forEach((pk) => {
          if (!charPacksArr.some((x) => x.id === pk.id)) charPacksArr.push(pk);
        });
      }
      if (Array.isArray(saved.identities) && saved.identities.length) {
        const idMap = new Map(saved.identities.map((x) => [x.id, x]));
        identitiesArr = identitiesArr.map((x) => (idMap.has(x.id) ? { ...x, ...idMap.get(x.id) } : x));
        saved.identities.forEach((x) => {
          if (!identitiesArr.some((y) => y.id === x.id)) identitiesArr.push(x);
        });
      }
      if (saved.eventDirector && typeof saved.eventDirector === "object") {
        eventDirectorCfg = { ...(eventDirectorCfg || {}), ...saved.eventDirector };
      }
      if (saved.adminBg) adminBg = saved.adminBg;
      if (saved.playerAvatar) playerAvatar = saved.playerAvatar;
      if (saved.logoImg) logoImg = saved.logoImg;
    }
  } catch {}

  if (typeof KalalandIntegrity !== "undefined") {
    KalalandIntegrity.validateAndRepair({
      tracks: tracksArr,
      careers: careersArr,
      events: eventsArr,
      items: itemsArr,
      businessUpgrades: bizUpgradesArr,
    });
  }

  seed = buildKalalandConfig(tracksArr, careersArr, eventsArr, adminBg, playerAvatar, itemsArr, bizUpgradesArr, logoImg, npcNamesArr, charPacksArr, identitiesArr, eventBgPool, eventDirectorCfg);
  cfg = seed;
  if (typeof syncTrackGlobals === "function") syncTrackGlobals(cfg);
  if (typeof applyLoginTheme === "function") applyLoginTheme(cfg);
  paint($("cover"), 7, false, { dress: 0 });
  if ($("board")) {
    renderLoginLeaderboard();
  }
  if(previewMode){$("welcome").classList.remove("loading");$("welcome").hidden=true;main.hidden=false;scenario(0);demoList();setInterval(tick,1000);blink();return}
  const testCase = new URLSearchParams(location.search).get("test");
  if (testCase) {
    $("welcome").classList.remove("loading");
    $("welcome").hidden = true;
    main.hidden = false;
    key = "KalalandLocal:testlab:save";
    p = fresh("ผู้ทดสอบระบบ");
    p.cash = 60000;
    p.peakCash = 100000;
    p.day = 5;
    p.startTrack = "corp";
    p.energy = 85;
    p.iq = 65;
    p.luck = 55;
    p.beauty = 75;
    p.risk = 28;
    p.lovers = [0, 6];
    p.links = { 0: { lv: 2 }, 6: { lv: 2 } };
    p.levels = { 0: 2, 6: 2 };
    syncPartners();
    if (!cfg.events[p.ev]?.[0]) p.ev = "dm";
    render();
    setInterval(tick, 1000);
    blink();
    setTimeout(() => runAdminTestCase(testCase), 250);
    return;
  }
  $('admin').disabled=false;submit.disabled=false;
  $("welcome").classList.remove("loading");
  const savedAv = localStorage.getItem("kalaland_player_avatar");
  if ($("loginAvPreview") && savedAv) $("loginAvPreview").src = savedAv;
  if ($("loginAvInput")) {
    $("loginAvInput").onchange = (ev) => {
      const f = ev.target.files?.[0];
      if (!f) return;
      handlePlayerAvatarFile(f, (dataUrl) => {
        if ($("loginAvPreview")) $("loginAvPreview").src = dataUrl;
      });
    };
  }
  $("login").onsubmit = async (e) => {
    e.preventDefault();
    if(submit.disabled)return;
    let rawName = $("user").value.trim(), isNew = false;
    if (!cfg) return gameNotice("กำลังโหลดข้อมูล");
    const pass=$("pass").value;
    const isGuest = !rawName || rawName === "ผู้เล่นทั่วไป";
    let n = isGuest ? "ผู้เล่นทั่วไป" : rawName;
    if(!isGuest && !/^[\p{L}\p{M}\p{N}_. -]{1,22}$/u.test(n))return gameNotice("ใช้ชื่อ 1–22 ตัวอักษร");
    const hint=document.querySelector('.hint'),original=hint.textContent;
    submit.disabled=true;hint.textContent='กำลังเข้าเกม…';
    try{
      if(isGuest){
        key='KalalandLocal:guest:save';
        isNew=true;
        p=fresh(n);
      }else{
        key='KalalandLocal:'+n.normalize('NFC').toLowerCase()+':save';
        let saved=null;
        if(typeof rtdbSaveEnabled!=="undefined" && rtdbSaveEnabled && typeof enterRTDB==="function"){
          try{
            saved = await enterRTDB(n, pass);
          }catch(authErr){
            if(authErr?.message==="DENIED"){
              submit.disabled=false;hint.textContent=original;
              return gameNotice("รหัสผ่านไม่ถูกต้องสำหรับชื่อผู้เล่นนี้");
            }
          }
        } else {
          if(pass && typeof localLogin==="function"){
            const ok = await localLogin(n, pass);
            if(!ok){
              submit.disabled=false;hint.textContent=original;
              return gameNotice("รหัสผ่านไม่ถูกต้องสำหรับชื่อผู้เล่นนี้");
            }
          }
          try{ saved=JSON.parse(localStorage.getItem(key)||'null'); }catch{}
        }
        const validSave=saved && typeof saved==='object' && Number.isFinite(saved.cash) && Number.isFinite(saved.day);
        isNew=!validSave;
        p=validSave ? {...fresh(n), ...saved} : fresh(n);
      }
      const pendingAv = localStorage.getItem("kalaland_player_avatar");
      if (pendingAv) p.playerAvatar = pendingAv;
    }catch(err){
      p=fresh(n);
      isNew=true;
    }finally{submit.disabled=false;hint.textContent=original}
    p.lovers??=[];p.owned??=[0];p.links??={};p.levels??={};p.kalalandItems??={};p.bizUpgrades??={};
    delete p.look; delete p.stature; p.frame??=1; p.tint??=0;
    if(![0,1,2].includes(p.eyeStyle))p.eyeStyle=1;
    $("pass").value = "";
    if(!isGuest) localStorage.lastPlayer = n;
    else localStorage.removeItem("lastPlayer");
    $("welcome").hidden = true;
    main.hidden = false;
    syncPartners();
    if(!cfg.events[p.ev]?.[0])p.ev="dm";
    catchUp();
    render();
    if (p.pvpAttackNotice) {
      const atkMsg = p.pvpAttackNotice;
      delete p.pvpAttackNotice;
      save();
      setTimeout(() => gameNotice(atkMsg), 350);
    }
    if(isNew){
      if(typeof genderSelectScreen==="function") genderSelectScreen();
      else creator();
    } else {
      const showedCur = typeof maybeShowCurrencyNotice === "function" && maybeShowCurrencyNotice();
      if (typeof triggerDailyNotice === "function") setTimeout(() => triggerDailyNotice(), showedCur ? 5400 : 450);
    }
    if(p.match)duels.open();
    setInterval(tick, 1000);
    blink();
  };
}
function getPlayerAvatarUrl() {
  return (typeof p !== "undefined" && p?.playerAvatar) || localStorage.getItem("kalaland_player_avatar") || "assets/pvp/my_home.jpg";
}
function handlePlayerAvatarFile(file, onDone) {
  if (!file) return;
  const reader = new FileReader();
  reader.onload = () => {
    const rawUrl = String(reader.result || "");
    if (!rawUrl) return;
    const img = new Image();
    img.onload = () => {
      try {
        const size = 180;
        const c = document.createElement("canvas");
        c.width = size; c.height = size;
        const ctx = c.getContext("2d");
        const side = Math.min(img.width, img.height);
        const sx = (img.width - side) / 2, sy = (img.height - side) / 2;
        ctx.drawImage(img, sx, sy, side, side, 0, 0, size, size);
        const out = c.toDataURL("image/jpeg", 0.85);
        localStorage.setItem("kalaland_player_avatar", out);
        if (typeof p !== "undefined" && p) { p.playerAvatar = out; if (typeof save === "function") save(); }
        if (onDone) onDone(out);
      } catch {
        localStorage.setItem("kalaland_player_avatar", rawUrl);
        if (typeof p !== "undefined" && p) { p.playerAvatar = rawUrl; if (typeof save === "function") save(); }
        if (onDone) onDone(rawUrl);
      }
    };
    img.src = rawUrl;
  };
  reader.readAsDataURL(file);
}
function openExitMenu() {
  const av = getPlayerAvatarUrl();
  show(
    "🚪 เมนูผู้เล่น / ออกจากเกม",
    '<div class="exitProfileBox">' +
      '<img id="exitAvPreview" class="exitAvPreview" src="' + esc(av) + '" alt="รูป Display">' +
      '<b>' + esc(p?.name || "ผู้เล่นทั่วไป") + '</b>' +
      '<label class="loginAvBtn" for="exitAvInput">📷 อัปโหลด / เปลี่ยนรูป Display<input id="exitAvInput" type="file" accept="image/*" hidden></label>' +
      button("🪪 เปลี่ยนบัตร ปชช. & เริ่มชีวิตใหม่", "openIdentityRebirthModal('🪪 รีเซ็ตตัวตนใหม่','คุณสามารถเปลี่ยนเลขบัตรประชาชน ลบหนี้/คดี และเริ่มต้นชีวิตใหม่ได้ทุกเมื่อ',false)", false, "") +
      button("🚪 ออกจากเกมไปหน้าล็อกอิน", "confirmLeaveGame()", false, "danger") +
      button("เล่นต่อ", "$('modal').close()", false, "gold") +
    "</div>"
  );
  const inp = $("exitAvInput");
  if (inp) {
    inp.onchange = (ev) => {
      const f = ev.target.files?.[0];
      if (!f) return;
      handlePlayerAvatarFile(f, (dataUrl) => {
        if ($("exitAvPreview")) $("exitAvPreview").src = dataUrl;
        if ($("loginAvPreview")) $("loginAvPreview").src = dataUrl;
        if ($("hudPlayerAv")) $("hudPlayerAv").src = dataUrl;
      });
    };
  }
}
let _dailyNoticesCache = null;
let _dailyNoticeTimer = null;
let _dailyNoticeFade = null;
async function ensureDailyNotices() {
  if (Array.isArray(_dailyNoticesCache) && _dailyNoticesCache.length) return _dailyNoticesCache;
  try {
    const res = await fetch("data/daily-notices.json?v=1", { cache: "no-store" });
    if (res.ok) _dailyNoticesCache = await res.json();
  } catch {}
  return Array.isArray(_dailyNoticesCache) ? _dailyNoticesCache : [];
}
function pickDailyNoticeItem(list) {
  if (!list.length) return null;
  p.seenNotices ??= [];
  const activeTracks = new Set();
  if (p.startTrack) activeTracks.add(p.startTrack);
  for (const j of (p.lovers || [])) {
    const c = typeof career === "function" ? career(j) : null;
    if (c?.trackId) activeTracks.add(c.trackId);
  }
  const roll = Math.random();
  const alertChance = (p.risk || 0) >= 40 ? 0.35 : 0.22;
  let pool = [];
  if (roll < 0.45 && activeTracks.size) {
    pool = list.filter((n) => n.cat === "track" && activeTracks.has(n.track));
  } else if (roll < 0.45 + alertChance) {
    pool = list.filter((n) => n.cat === "alert");
  } else {
    pool = list.filter((n) => n.cat === "weather");
  }
  if (!pool.length) pool = list;
  const freshPool = pool.filter((n) => !p.seenNotices.includes(n.id));
  const src = freshPool.length ? freshPool : pool;
  const item = src[Math.floor(Math.random() * src.length)];
  if (item) {
    p.seenNotices.push(item.id);
    if (p.seenNotices.length > 45) p.seenNotices.shift();
  }
  return item;
}
async function triggerDailyNotice() {
  if (!p || p.done || p.ev === "jail") return;
  const list = await ensureDailyNotices();
  const item = pickDailyNoticeItem(list);
  if (!item) return;
  const fx = item.fx || {};
  const fxTags = [];
  if (fx.cash) { p.cash = Math.max(0, Math.round((p.cash || 0) + fx.cash)); fxTags.push((fx.cash > 0 ? "+" : "−") + num(Math.abs(fx.cash)) + " K$"); }
  if (fx.energy) { p.energy = clamp((p.energy || 0) + fx.energy); fxTags.push("❤️ " + (fx.energy > 0 ? "+" : "") + fx.energy); }
  if (fx.iq) { p.iq = clamp((p.iq || 0) + fx.iq); fxTags.push("🧠 " + (fx.iq > 0 ? "+" : "") + fx.iq); }
  if (fx.luck) { p.luck = clamp((p.luck || 0) + fx.luck); fxTags.push("🎲 " + (fx.luck > 0 ? "+" : "") + fx.luck); }
  if (fx.charm) { p.beauty = clamp((p.beauty || 0) + fx.charm); fxTags.push("✨ " + (fx.charm > 0 ? "+" : "") + fx.charm); }
  if (fx.risk) { p.risk = clamp((p.risk || 0) + fx.risk); fxTags.push("⚠️ " + (fx.risk > 0 ? "+" : "") + fx.risk + "%"); }
  if (typeof save === "function") save();
  const el = $("dailyNoticeToast");
  if (!el) return;
  clearTimeout(_dailyNoticeTimer);
  clearTimeout(_dailyNoticeFade);
  el.className = "cat-" + (item.cat || "weather");
  el.innerHTML = '<span class="dnIco">' + esc(item.icon || "📢") + '</span><div class="dnBody">' + esc(item.text) + (fxTags.length ? '<span class="dnFx">' + esc(fxTags.join(" · ")) + "</span>" : "") + "</div>";
  el.hidden = false;
  _dailyNoticeFade = setTimeout(() => el.classList.add("fadeOut"), 4650);
  _dailyNoticeTimer = setTimeout(() => { el.hidden = true; el.classList.remove("fadeOut"); }, 5000);
}
const SUGAR_DADDY_POOL = [
  {
    name: "เสี่ยฮาวาย Sugar Daddy",
    img: "assets/npcs/sugar_daddy_1.jpg",
    speech: "เพิ่งเข้ามาตั้งตัวในกะลาแลนด์อย่าเพิ่งลำบากเลย... มาให้ป๋าดูแลส่งเสีย 5 วัน ป๋าโอนค่าขนมให้ทันที 4,000 K$ แล้วโอนให้อีกวันละ 3,500 K$ ทุกเช้า สนใจไหมล่ะ?",
  },
  {
    name: "ป๋าซิการ์ Sugar Daddy",
    img: "assets/npcs/sugar_daddy_2.jpg",
    speech: "เห็นแววเธอตั้งแต่ก้าวแรกเข้าเมืองนี้... ถ้าอยากตั้งหลักไวๆ ให้ป๋าช่วยซัพพอร์ต 5 วันเต็ม ก้อนแรก 4,000 K$ พร้อมเบี้ยเลี้ยงวันละ 3,500 K$ แค่คอยมาคุยเป็นเพื่อนป๋าก็พอ",
  },
  {
    name: "เสี่ยคลับหรู Sugar Daddy",
    img: "assets/npcs/sugar_daddy_3.jpg",
    speech: "เงินทองในเมืองนี้มันหายากนะหนู... ให้ป๋าเปย์ดูแลสัก 5 วันดีกว่า โอนสดตอนนี้เลย 4,000 K$ แถมค่าเลี้ยงดูวันละ 3,500 K$ เอาไปตั้งตัวก่อนเลย!",
  },
];
function openSugarDaddyEvent() {
  if (!p || p.done || p.ev === "jail") return;
  p.sugarOffered = true;
  const sd = SUGAR_DADDY_POOL[Math.floor(Math.random() * SUGAR_DADDY_POOL.length)];
  p._pendingSugar = sd;
  show(
    "💎 อีเวนต์พิเศษ · " + sd.name,
    '<div class="bizRoomBanner" style="background-image:linear-gradient(rgba(16,8,30,.55),rgba(10,14,28,.92)),url(\'assets/pvp/act_seduce.jpg\');background-size:cover;background-position:center;border-radius:14px;padding:12px;border:1.5px solid #fde047;">' +
      '<div style="display:flex;flex-direction:column;align-items:center;gap:8px;text-align:center;">' +
        '<img src="' + esc(sd.img) + '" alt="" style="width:116px;height:116px;border-radius:50%;object-fit:cover;border:3px solid #fde047;box-shadow:0 6px 18px #000a;">' +
        '<strong style="font-size:15px;color:#fde68a;">' + esc(sd.name) + '</strong>' +
        '<p style="margin:0;font-size:13px;line-height:1.45;color:#f8fafc;background:rgba(15,23,42,.82);padding:10px;border-radius:12px;border:1px solid rgba(253,224,71,.35);">"' + esc(sd.speech) + '"</p>' +
      '</div>' +
      '<div style="display:grid;gap:8px;margin-top:10px;">' +
        button("💎 ตกลงให้ป๋าดูแล (+4,000 K$ ทันที · +3,500 K$/วัน 5 วัน · ❤️ −5 · ⚠️ +6%)", "resolveSugarDaddy(true)", false, "gold") +
        button("🙅 ปฏิเสธ ขอสู้ด้วยตัวเอง (✨ +3 · 🧠 +2)", "resolveSugarDaddy(false)") +
      '</div>' +
    '</div>'
  );
}
function resolveSugarDaddy(accept) {
  const sd = p._pendingSugar || SUGAR_DADDY_POOL[0];
  delete p._pendingSugar;
  if (accept) {
    p.cash += 4000;
    p.energy = clamp((p.energy || 0) - 5);
    p.risk = clamp((p.risk || 0) + 6);
    p.sugar = { name: sd.name, img: sd.img, daily: 3500, daysLeft: 5 };
    p.note = "💎 ตกลงรับการดูแลจาก " + sd.name + " · รับก้อนแรก +4,000 K$ (ส่งเสีย +3,500 K$/วัน อีก 5 วัน)";
    sound("coin");
  } else {
    p.beauty = clamp((p.beauty || 0) + 3);
    p.iq = clamp((p.iq || 0) + 2);
    p.note = "🙅 ปฏิเสธข้อเสนอ " + sd.name + " · ✨ +3 · 🧠 +2";
  }
  modal.close();
  save();
  render();
}
const CASH_CRUNCH_EVENTS = [
  { title: "🚨 โดนเรียกเก็บภาษีย้อนหลังด่วน!", desc: "เจ้าพนักงานยื่นหนังสืออายัดบัญชีฉุกเฉิน ต้องรีบโอนเงินสดเคลียร์ทันที ไม่งั้นโดนฟ้องล้มละลาย!" },
  { title: "📉 ดีลใหญ่ล่ม · คู่ค้าเชิดเงินหนี!", desc: "เงินลงทุนหมุนเวียนหายวับไปต่อหน้าต่อตา เงินสดในมือร่อยหรอจนแทบไม่พอค่าใช้จ่ายวันพรุ่งนี้!" },
  { title: "⚖️ ค่าปรับคดี & ค่าเคลียร์ฉุกเฉิน!", desc: "มีเรื่องด่วนต้องจ่ายค่าชดเชยและค่าปิดปากกลางดึก เงินเก็บถูกดึงออกไปเกือบหมดกระเป๋า!" },
];
function triggerCashCrunchEvent() {
  if (!p || p.done || p.ev === "jail" || p.loan) return;
  const ev = CASH_CRUNCH_EVENTS[Math.floor(Math.random() * CASH_CRUNCH_EVENTS.length)];
  const keepCash = 900 + Math.floor(Math.random() * 1400);
  const loss = Math.max(2500, Math.round((p.cash || 0) - keepCash));
  p.cash = Math.max(0, (p.cash || 0) - loss);
  p.lastCrunchDay = p.day;
  p.note = ev.title + " เสียเงิน −" + num(loss) + " K$ (เงินเหลือ " + num(p.cash) + " K$)";
  save();
  render();
  const gObj = currentLenderObj();
  show(
    ev.title,
    '<div class="bizRoomBanner" style="background-image:linear-gradient(rgba(36,8,14,.62),rgba(10,14,28,.94)),url(\'assets/pvp/lose_bribe.jpg\');background-size:cover;background-position:center;border-radius:14px;padding:12px;border:1.5px solid #f87171;">' +
      '<p style="margin:0 0 8px;font-size:13.5px;line-height:1.45;color:#fee2e2;">' + esc(ev.desc) + '</p>' +
      '<div class="pvpInfoCard" style="margin-bottom:10px;text-align:center;">' +
        '<b style="color:#f87171;font-size:15px;">💸 เสียเงินสด −' + num(loss) + ' K$</b><br>' +
        '<small>เงินสดคงเหลือตอนนี้: <b>' + num(p.cash) + ' K$</b> (อาจไม่พอค่าใช้จ่ายวันถัดไป!)</small>' +
      '</div>' +
      '<div style="display:flex;align-items:center;gap:10px;background:rgba(15,23,42,.88);padding:8px;border-radius:12px;border:1px solid rgba(253,224,71,.4);margin-bottom:10px;">' +
        '<img src="' + esc(gObj.img || "assets/npcs/sugar_daddy_2.jpg") + '" alt="" style="width:52px;height:52px;border-radius:50%;object-fit:cover;border:2px solid #fde047;flex-shrink:0;">' +
        '<small style="text-align:left;color:#fde68a;"><b>' + esc(gObj.name) + '</b>: "ช็อตหนักล่ะสิ? ถ้าเงินไม่พอใช้พรุ่งนี้ แวะมากู้ด่วนกับพวกฉันได้ตลอดนะ!"</small>' +
      '</div>' +
      '<div style="display:grid;gap:8px;">' +
        button("💸 คุยกับแก๊งเงินกู้นอกระบบเลย", "modal.close();loanMenu(true)", false, "gold") +
        button("กัดฟันหาเงินเองก่อน", "modal.close()") +
      '</div>' +
    '</div>'
  );
}
function checkEarlySugarAndCrunch() {
  if (!p || p.done || p.ev === "jail" || modal.open) return;
  if (!p.sugarOffered && p.day >= 2 && p.day <= 6) {
    openSugarDaddyEvent();
    return;
  }
  if (p.day >= 14 && !p.loan && (p.cash || 0) >= 6500 && (!p.lastCrunchDay || p.day - p.lastCrunchDay >= 6) && Math.random() < 0.25) {
    triggerCashCrunchEvent();
  }
}
const SECRET_CONNECTIONS = [
  {
    id: "gov_state",
    name: "ผู้ประสานงานเงาภาครัฐ",
    trackName: "เจ้าหน้าที่รัฐ",
    img: "assets/pvp/npc_lawsuit.jpg",
    price: 32000,
    baseFee: 3000,
    statLabel: "🧠 +6 · ⚠️ −4%",
    applyStats: () => { p.iq = clamp((p.iq || 0) + 6); p.risk = clamp((p.risk || 0) - 4); },
    dealName: "ดีลเปิดซองเอกสารลับ",
    dealPay: 4200,
  },
  {
    id: "corp",
    name: "นายหน้าบอร์ดทุนใหญ่",
    trackName: "บริษัท",
    img: "assets/items/helper_accountant.png",
    price: 30000,
    baseFee: 2800,
    statLabel: "🧠 +5 · ✨ +3",
    applyStats: () => { p.iq = clamp((p.iq || 0) + 5); p.beauty = clamp((p.beauty || 0) + 3); },
    dealName: "ดีลปันผลวงในบริษัท",
    dealPay: 4800,
  },
  {
    id: "craft_contractor",
    name: "เสี่ยคุมลานวัสดุกลาง",
    trackName: "ช่างและผู้รับเหมา",
    img: "assets/pvp/npc_mole.jpg",
    price: 26000,
    baseFee: 2500,
    statLabel: "❤️ +8 · 🧠 +3",
    applyStats: () => { p.energy = clamp((p.energy || 0) + 8); p.iq = clamp((p.iq || 0) + 3); },
    dealName: "ดีลรับเหมาล็อตข้ามเขต",
    dealPay: 4000,
  },
  {
    id: "media_trend",
    name: "เจ้าแม่คุมเพจและสปอนเซอร์",
    trackName: "สื่อและกระแสสังคม",
    img: "assets/pvp/npc_smear.jpg",
    price: 28000,
    baseFee: 2600,
    statLabel: "✨ +8 · 🎲 +3",
    applyStats: () => { p.beauty = clamp((p.beauty || 0) + 8); p.luck = clamp((p.luck || 0) + 3); },
    dealName: "ดีลปั่นกระแสข้ามวงการ",
    dealPay: 4400,
  },
  {
    id: "faith",
    name: "อาจารย์ใหญ่ลานศรัทธา",
    trackName: "ความเชื่อ",
    img: "assets/npcs/f_faith_5.png",
    price: 25000,
    baseFee: 2400,
    statLabel: "🎲 +10 · ⚠️ −3%",
    applyStats: () => { p.luck = clamp((p.luck || 0) + 10); p.risk = clamp((p.risk || 0) - 3); },
    dealName: "ดีลวัตถุมงคลรุ่นพิเศษ",
    dealPay: 3800,
  },
  {
    id: "grey_under",
    name: "เจ้าพ่อคุมซุ้มโลกมืด",
    trackName: "ทุนเทาและโลกมืด",
    img: "assets/npcs/sugar_daddy_2.jpg",
    price: 42000,
    baseFee: 4200,
    statLabel: "🛡️ บอดี้การ์ด +1 ระดับ (ทะลุ MAX+) · 🎲 +5",
    applyStats: () => {
      p.luck = clamp((p.luck || 0) + 5);
      p.armor = true;
      if (!p.owned.includes(7)) p.owned.push(7);
      p.guardStock = Math.max(1, Number(p.guardStock || 0)) + 1;
      p.darkGuardBoost = true;
    },
    dealName: "ดีลคุ้มกันสินค้าใต้ดิน",
    dealPay: 6200,
    isDark: true,
  },
];
function secretConnCurrentFee(sc) {
  const step15 = Math.floor(Math.max(0, (p?.day || 1) - 1) / 15);
  return Math.round(Number(sc.baseFee || 2500) * (1 + step15 * 0.08));
}
function openSecretConnections() {
  if (catchUp()) return render();
  if (p.done || p.ev === "jail") return;
  p.secretConns ??= {};
  const ownedIds = Object.keys(p.secretConns).filter((k) => p.secretConns[k]);
  const dealDoneToday = p.secretDealDay === p.day;
  const crossOwned = SECRET_CONNECTIONS.filter((s) => p.secretConns[s.id] && s.id !== p.startTrack);
  const sameOwned = SECRET_CONNECTIONS.find((s) => p.secretConns[s.id] && s.id === p.startTrack);

  const cardsHtml = SECRET_CONNECTIONS.map((sc, idx) => {
    const owned = !!p.secretConns[sc.id];
    const curFee = secretConnCurrentFee(sc);
    const isSame = sc.id === p.startTrack;
    const roleTag = isSame ? "✨ หมวดเดียวกับคุณ (เพิ่ม Event ดี!)" : "🔀 ข้ามหมวด (ปลดล็อกดีลพิเศษ)";
    const darkNote = sc.isDark
      ? (owned ? " · 🛡️ บอดี้การ์ด Lv." + Math.max(1, Number(p.guardStock || 1)) + " (MAX+)" : " · 🛡️ ปลด/อัปบอดี้การ์ด +1 ระดับ")
      : "";
    const emTxt = owned
      ? ("✅ ถาวร · ค่าดูแล " + num(curFee) + " K$/7วัน")
      : (num(sc.price) + " K$ · ดูแล " + num(curFee) + "/7วัน");
    return '<button type="button" class="pvpFloatBubble ' + (owned ? "isHired" : (sc.isDark ? "buffBubble" : "actionBubble")) + '" style="animation-delay:' + (idx * 0.16).toFixed(2) + 's" onclick="buySecretConnection(\'' + sc.id + '\')" ' + (owned || p.cash < sc.price ? "disabled" : "") + '>' +
      '<img src="' + esc(sc.img) + '" alt="">' +
      '<span><b>' + esc(sc.name) + '</b><small>' + esc(sc.trackName + " · " + sc.statLabel + darkNote + " · " + roleTag) + '</small><em>' + esc(emTxt) + '</em></span></button>';
  }).join("");

  const crossDealBtn = crossOwned.length
    ? '<div style="margin-top:8px;">' + button(
        dealDoneToday
          ? "✅ ทำดีลข้ามหมวดวันนี้แล้ว (รอวันพรุ่งนี้)"
          : "🔀 เปิดดีลข้ามหมวดพิเศษ (รับเงิน & โบนัสจากคอนเนคชั่นลับ · วันละ 1 ครั้ง)",
        "runSecretCrossDeal()",
        dealDoneToday,
        "gold"
      ) + '</div>'
    : "";

  const step15 = Math.floor(Math.max(0, (p.day || 1) - 1) / 15);
  show(
    "🕶️ Connection ลับถาวร",
    '<div class="bizRoomBanner" style="background-image:linear-gradient(rgba(8,10,24,.52),rgba(8,12,26,.94)),url(\'assets/pvp/room_grey_under.jpg\');background-size:cover;background-position:center;border-radius:14px;padding:10px;border:1px solid rgba(253,224,71,.48);">' +
      '<div class="pvpInfoCard" style="margin-bottom:8px;">' +
        '<strong>🕶️ เครือข่ายลับของคุณ: ' + ownedIds.length + '/6 หมวด</strong>' +
        '<div style="font-size:12px;color:#cbd5e1;margin-top:4px;line-height:1.45;">' +
          '• คอนเนคชั่นลับอยู่ติดตัวถาวรไม่หายไป บวกสเตตัสเฉพาะหมวดและเพิ่มพลังใน PvP<br>' +
          '• เก็บค่าดูแลทุกๆ <b>7 วัน</b> (เรทปรับขึ้นเล็กน้อย +8% ทุก 15 วัน · ปัจจุบันรอบที่ ' + (step15 + 1) + ')<br>' +
          (sameOwned ? '• <b style="color:#4ade80;">✅ โบนัสหมวดเดียวกันทำงานอยู่: เพิ่มโอกาสเกิด Event พิเศษด้านดี!</b>' : '• ซื้อหมวดเดียวกับคุณเพื่อเพิ่มโอกาสเกิด Event ด้านดี หรือซื้อต่างหมวดเพื่อเปิดดีลข้ามหมวดพิเศษ') +
        '</div>' +
      '</div>' +
      '<div class="pvpSectionLbl" style="margin:6px 0;">🟡 เลือกปลดล็อกคอนเนคชั่นลับ (6 หมวด)</div>' +
      '<div class="pvpBubbleGrid">' + cardsHtml + '</div>' +
      crossDealBtn +
      (ownedIds.length ? '<div style="margin-top:8px;">' + button("🏛️ ใช้ใบสั่งตัดขาดพันธะลับ (ลบคอนเนคชั่นถาวร)", "openSeverSecretModal()", false, "danger") + '</div>' : '') +
    '</div>'
  );
}
function buySecretConnection(id) {
  if (catchUp()) return render();
  const sc = SECRET_CONNECTIONS.find((x) => x.id === id);
  p.secretConns ??= {};
  if (!sc || p.secretConns[id] || p.done || p.ev === "jail" || p.cash < sc.price) return;
  p.cash -= sc.price;
  p.secretConns[id] = { unlockedDay: p.day, lastBillDay: p.day };
  if (typeof sc.applyStats === "function") sc.applyStats();
  p.note = "🕶️ ปลดล็อกคอนเนคชั่นลับ: " + sc.name + " (" + sc.trackName + ") ถาวร! · " + sc.statLabel;
  sound("coin");
  save();
  render();
  openSecretConnections();
}
function runSecretCrossDeal() {
  if (catchUp()) return render();
  p.secretConns ??= {};
  if (p.secretDealDay === p.day || p.done || p.ev === "jail") return;
  const crossOwned = SECRET_CONNECTIONS.filter((s) => p.secretConns[s.id] && s.id !== p.startTrack);
  if (!crossOwned.length) return;
  const pick = crossOwned[Math.floor(Math.random() * crossOwned.length)];
  const pay = Math.round(pick.dealPay * (0.9 + Math.random() * 0.35));
  p.cash += pay;
  p.secretDealDay = p.day;
  p.luck = clamp((p.luck || 0) + 1);
  p.note = "🔀 " + pick.dealName + " (ผ่าน " + pick.name + ") รับ +" + num(pay) + " K$ · 🎲 +1";
  sound("coin");
  save();
  render();
  openSecretConnections();
}
function billSecretConnections() {
  if (!p || !p.secretConns) return;
  let totalBill = 0;
  let count = 0;
  for (const sc of SECRET_CONNECTIONS) {
    const rec = p.secretConns[sc.id];
    if (!rec) continue;
    const last = Number(rec.lastBillDay || rec.unlockedDay || 1);
    if (p.day - last >= 7) {
      const fee = secretConnCurrentFee(sc);
      totalBill += fee;
      count++;
      rec.lastBillDay = p.day;
    }
  }
  if (totalBill > 0) {
    p.cash -= totalBill;
    p.note += (p.note ? " · " : "") + "🕶️ ค่าดูแลคอนเนคชั่นลับ (" + count + " แห่ง/รอบ 7 วัน) −" + num(totalBill) + " K$";
  }
}
function calcSeverSecretCost(sc) {
  let mult = 1.4;
  const reasons = ["สูงกว่าราคาเดิม ×1.4"];
  if (p?.onlyfans) {
    mult *= 1.5;
    reasons.push("📸 ดาว OnlyFans ×1.5");
  }
  const r = Math.max(0, Number(p?.risk || 0));
  if (r >= 20) {
    const rAdd = Number(((r / 100) * 0.8).toFixed(2));
    mult *= (1 + rAdd);
    reasons.push("⚠️ เสี่ยงสูง +" + Math.round(rAdd * 100) + "%");
  }
  if (sc.isDark) {
    mult *= 2;
    reasons.push("😈 โลกมืด ×2 เท่า");
  }
  const cost = Math.max(sc.price + 5000, Math.round((sc.price * mult) / 100) * 100);
  return { cost, reasons };
}
function openSeverSecretModal() {
  if (catchUp()) return render();
  if (p.done || p.ev === "jail") return;
  p.secretConns ??= {};
  const ownedList = SECRET_CONNECTIONS.filter((sc) => p.secretConns[sc.id]);
  const cardsHtml = ownedList.length
    ? ownedList.map((sc, idx) => {
        const { cost, reasons } = calcSeverSecretCost(sc);
        const dis = p.cash < cost;
        return '<button type="button" class="pvpFloatBubble ' + (sc.isDark ? "buffBubble" : "actionBubble") + '" style="animation-delay:' + (idx * 0.16).toFixed(2) + 's" onclick="severSecretConnection(\'' + sc.id + '\')" ' + (dis ? "disabled" : "") + '>' +
          '<img src="' + esc(sc.img) + '" alt="">' +
          '<span><b>❌ ลบ ' + esc(sc.name) + '</b><small>' + esc(reasons.join(" · ")) + '</small><em>' + num(cost) + ' K$</em></span></button>';
      }).join("")
    : '<div class="pvpInfoCard" style="text-align:center;">คุณยังไม่มีคอนเนคชั่นลับถาวรที่ต้องตัดขาด</div>';

  show(
    "🏛️ ใบสั่งตัดขาดพันธะลับ",
    '<div class="bizRoomBanner" style="background-image:linear-gradient(rgba(16,8,16,.55),rgba(8,10,22,.94)),url(\'assets/items/secret_sever_pass.jpg\');background-size:cover;background-position:center;border-radius:14px;padding:10px;border:1.5px solid rgba(248,113,113,.65);">' +
      '<div class="pvpInfoCard" style="margin-bottom:8px;display:flex;gap:10px;align-items:center;">' +
        '<img src="assets/items/secret_sever_pass.jpg" alt="" style="width:62px;height:62px;border-radius:10px;object-fit:cover;border:2px solid #fde047;flex-shrink:0;">' +
        '<div style="font-size:12px;color:#e2e8f0;line-height:1.4;">' +
          '<strong style="color:#fde68a;font-size:13.5px;">ไอเทมลบคอนเนคชั่นลับถาวร</strong><br>' +
          'ราคาจะสูงกว่าคอนเนคชั่นที่จะลบเสมอ · แพงขึ้นเมื่อเป็น <b>ดาว OnlyFans</b> หรือมี <b>⚠️ สูง</b> · และ <b>×2 เท่า</b> สำหรับหมวดโลกมืด' +
        '</div>' +
      '</div>' +
      (ownedList.length ? '<div class="pvpSectionLbl" style="margin:6px 0;">🔴 เลือกคอนเนคชั่นลับที่ต้องการลบถาวร</div><div class="pvpBubbleGrid">' + cardsHtml + '</div>' : cardsHtml) +
    '</div>' +
    button("‹ กลับหน้าคอนเนคชั่นลับ", "openSecretConnections()", false, "gold")
  );
}
function severSecretConnection(id) {
  if (catchUp()) return render();
  const sc = SECRET_CONNECTIONS.find((x) => x.id === id);
  if (!sc || !p.secretConns?.[id] || p.done || p.ev === "jail") return;
  const { cost } = calcSeverSecretCost(sc);
  if (p.cash < cost) return;
  p.cash -= cost;
  delete p.secretConns[id];
  if (sc.isDark) {
    delete p.darkGuardBoost;
    p.guardStock = Math.max(0, Number(p.guardStock || 1) - 1);
  }
  p.note = "🏛️ ใช้ใบสั่งตัดขาดพันธะลับ ลบ " + sc.name + " ออกถาวร (−" + num(cost) + " K$)";
  sound("coin");
  save();
  render();
  openSeverSecretModal();
}
function openRepeatPrisonModal(peak, negCash) {
  const freezeDays = p.wealthFreezeUntil ? Math.max(0, p.wealthFreezeUntil - p.day) : 10;
  const doubleDays = p.riskDoubleUntil ? Math.max(0, p.riskDoubleUntil - p.day) : 15;
  show(
    "⛓️ เข้าเรือนจำ · โดนจับครบ " + (p.arrests || 5) + " ครั้ง!",
    '<div class="bizRoomBanner" style="background-image:linear-gradient(rgba(28,6,10,.55),rgba(8,10,20,.94)),url(\'assets/backgrounds/prison_repeat.jpg\');background-size:cover;background-position:center;border-radius:14px;padding:12px;border:2px solid #ef4444;">' +
      '<img src="assets/backgrounds/prison_repeat.jpg" alt="เรือนจำ" style="width:100%;max-height:190px;object-fit:cover;border-radius:10px;border:1.5px solid #f87171;margin-bottom:10px;">' +
      '<div class="pvpInfoCard" style="border-color:rgba(248,113,113,.55);margin-bottom:10px;">' +
        '<strong style="color:#fca5a5;font-size:15px;">🚨 โทษผู้กระทำผิดซ้ำ (โดนจับครั้งที่ ' + (p.arrests || 5) + ')</strong>' +
        '<div style="font-size:12.5px;color:#f1f5f9;margin-top:6px;line-height:1.55;">' +
          '• <b>⛓️ จำคุกเพิ่มวัน:</b> +20 วัน (ข้ามมาวันที่ <b>' + p.day + '</b>)<br>' +
          '• <b>💸 ยึดทรัพย์ติดลบ:</b> เงินสดติดลบ <b style="color:#f87171;">' + num(negCash) + ' K$</b> (50% จากเงินสูงสุดที่เคยหาได้ ' + num(peak) + ' K$)<br>' +
          '• <b>💎 แช่แข็งมั่งคั่ง:</b> ค่ามั่งคั่งไม่ขึ้นเลยเป็นเวลา <b>' + freezeDays + ' วัน</b> (ถึงวันที่ ' + (p.wealthFreezeUntil || p.day + 10) + ')<br>' +
          '• <b>⚠️ เสี่ยงรีเซ็ตเป็น 25% (แต่พุ่ง ×2 เท่า):</b> นาน <b>' + doubleDays + ' วัน</b> (ถึงวันที่ ' + (p.riskDoubleUntil || p.day + 15) + ')' +
        '</div>' +
      '</div>' +
      button("รับทราบโทษและเริ่มสู้ต่อ", "modal.close();render()", false, "danger") +
    '</div>'
  );
}
function runAdminTestCase(id) {
  switch (id) {
    case "prison":
      p.cash = 100000;
      p.peakCash = 100000;
      p.arrests = (p.day || 1) <= 30 ? 6 : 4;
      p.risk = 100;
      check();
      render();
      break;
    case "sugar":
      p.sugarOffered = false;
      openSugarDaddyEvent();
      break;
    case "crunch":
      p.cash = 18000;
      delete p.loan;
      triggerCashCrunchEvent();
      break;
    case "loan":
      p.cash = 800;
      delete p.loan;
      loanMenu(true);
      break;
    case "notice":
      triggerDailyNotice();
      break;
    case "pvp":
      p.cash = 120000;
      render();
      duels.open();
      break;
    case "biz":
      p.cash = 120000;
      if (typeof bizState === "function") { bizState().progress = 50; }
      render();
      if (typeof bizDetail === "function") bizDetail((typeof bizData === "function" && bizData()?.businesses?.[0]?.id) || "amulet");
      break;
    case "study":
      journal();
      break;
    case "helpers":
      p.cash = 150000;
      p.risk = 55;
      render();
      helpers();
      break;
    case "risk":
      p.cash = 150000;
      p.risk = 65;
      render();
      riskBrokerModal();
      break;
    case "onlyfans":
      p.cash = 50000;
      render();
      onlyfansMenu(false);
      break;
    case "onlyfans_renew":
      p.cash = 50000;
      p.onlyfans = true;
      p.ofEndDay = p.day;
      checkOnlyfansExpiry();
      break;
    case "health":
      p.health = 2;
      render();
      healthShop();
      break;
    case "clinic":
      p.cash = 50000;
      render();
      openClinicModal();
      break;
    case "secret":
      p.cash = 180000;
      render();
      openSecretConnections();
      break;
    case "sever":
      p.cash = 350000;
      p.onlyfans = true;
      p.risk = 55;
      p.secretConns = {
        corp: { unlockedDay: 1, lastBillDay: 1 },
        grey_under: { unlockedDay: 1, lastBillDay: 1 },
      };
      render();
      openSeverSecretModal();
      break;
    case "lotto":
      p.cash = 50000;
      p.ticket = false;
      render();
      lotto();
      break;
    case "budget_offer":
      p.day = 7;
      p.cash = 25000;
      render();
      openBudgetOfferEvent();
      break;
    case "collision_test":
      p.lovers = [0, 6];
      p.links = {
        0: { name: "ต้นกล้า", kind: "lover", slot: 0, hold: 70, avatar: "assets/npcs/05.webp" },
        6: { name: "แพรวา", kind: "fling", slot: 1, hold: 15, avatar: "assets/npcs/f_corp_5.png" },
      };
      p.levels = { 0: 2, 6: 2 };
      p.ev = "collision";
      p.played = false;
      render();
      break;
  }
}
// Universal confirmation overlay for all 2-column NPC cards (.pvpFloatBubble) outside PvP
// Uses native <dialog>.showModal() so it ALWAYS stacks on top of every open modal in the browser Top Layer!
function openCardActionConfirm(btn) {
  const existing = document.getElementById("cardConfirmOverlay");
  if (existing) { try { existing.close(); } catch {} existing.remove(); }
  const img = btn.querySelector("img")?.getAttribute("src") || "";
  const title = btn.querySelector("b")?.textContent?.trim() || "ยืนยันการเลือก";
  const desc = btn.querySelector("small")?.textContent?.trim() || "";
  const price = btn.querySelector("em")?.textContent?.trim() || "";
  const actAttr = btn.getAttribute("onclick") || "";
  let noLabel = "✕ ไม่ทำ";
  let yesLabel = "✓ ยืนยัน / ทำเลย";
  if (/buySecretConnection/i.test(actAttr)) {
    noLabel = "ขอคิดดูก่อน";
    yesLabel = "🤝 เชื่อมสัมพันธ์";
  } else if (/buy|accountHelp|buyBodyguard|buyLawyer|buyRisk|careBuy/i.test(actAttr)) {
    noLabel = "ขอคิดดูก่อน";
    yesLabel = "✓ ซื้อ / จ้างเลย";
  } else if (/severSecret/i.test(actAttr)) {
    noLabel = "ขอคิดดูก่อน";
    yesLabel = "✓ ยืนยันตัดขาด";
  } else if (/onlyfansSubscribe/i.test(actAttr)) {
    noLabel = "ขอคิดดูก่อน";
    yesLabel = "✓ เปิดช่องเลย";
  } else if (/learn/i.test(actAttr)) {
    noLabel = "ขอคิดดูก่อน";
    yesLabel = "✓ เรียน / ทำกิจกรรม";
  } else if (/runClinic|runGym/i.test(actAttr)) {
    noLabel = "ขอคิดดูก่อน";
    yesLabel = "✓ ทำรายการนี้";
  }

  const ov = document.createElement("dialog");
  ov.id = "cardConfirmOverlay";
  ov.style.cssText = "padding:0;border:none;background:transparent;max-width:360px;width:calc(100vw - 32px);overflow:visible;margin:auto;";
  ov.innerHTML =
    '<div style="width:100%;background:linear-gradient(160deg,#131f3b,#0a1024);border:2px solid #fde047;border-radius:18px;padding:16px;box-shadow:0 16px 40px #000d;color:#f8fafc;display:flex;flex-direction:column;gap:12px;">' +
      '<div style="display:flex;align-items:center;gap:12px;">' +
        (img ? '<img src="' + esc(img) + '" alt="" style="width:64px;height:64px;border-radius:50%;object-fit:cover;border:2.5px solid #fde047;flex-shrink:0;">' : '') +
        '<div style="min-width:0;text-align:left;">' +
          '<strong style="display:block;font-size:15px;color:#fde68a;line-height:1.25;">' + esc(title) + '</strong>' +
          (price ? '<div style="font-size:13px;font-weight:800;color:#4ade80;margin-top:3px;">' + esc(price) + '</div>' : '') +
        '</div>' +
      '</div>' +
      (desc ? '<div style="background:rgba(30,41,59,.85);border:1px solid rgba(255,255,255,.15);border-radius:12px;padding:10px;font-size:12.5px;line-height:1.45;color:#e2e8f0;text-align:left;">💬 ' + esc(desc) + '</div>' : '') +
      '<div style="display:grid;grid-template-columns:1fr 1fr;gap:10px;">' +
        '<button type="button" id="ccNoBtn" style="min-height:44px;border-radius:12px;border:1px solid rgba(255,255,255,.28);background:#1e293b;color:#f8fafc;font-weight:800;font-size:13.5px;cursor:pointer;">' + noLabel + '</button>' +
        '<button type="button" id="ccYesBtn" style="min-height:44px;border-radius:12px;border:1.5px solid #fef08a;background:linear-gradient(180deg,#fde047,#f59e0b);color:#111827;font-weight:900;font-size:13.5px;cursor:pointer;">' + yesLabel + '</button>' +
      '</div>' +
    '</div>';
  const closeOv = () => { try { ov.close(); } catch {} ov.remove(); };
  ov.addEventListener("click", (ev) => { if (ev.target === ov) closeOv(); });
  ov.addEventListener("cancel", () => ov.remove());
  document.body.appendChild(ov);
  ov.showModal();
  ov.querySelector("#ccNoBtn").onclick = closeOv;
  ov.querySelector("#ccYesBtn").onclick = () => {
    closeOv();
    btn.dataset.confirmedOnce = "1";
    btn.click();
  };
}
document.addEventListener("click", (e) => {
  const btn = e.target?.closest?.("button.pvpFloatBubble");
  if (!btn || btn.disabled) return;
  if (btn.closest("#ring")) return; // PvP has its own confirmation modal
  const act = btn.getAttribute("onclick") || "";
  if (/previewAcquireBiz|lawInfo|riskBrokerModal|openSeverSecretModal/.test(act)) return; // Already opens a detail/preview screen
  if (btn.dataset.confirmedOnce === "1") {
    delete btn.dataset.confirmedOnce;
    return;
  }
  e.preventDefault();
  e.stopImmediatePropagation();
  openCardActionConfirm(btn);
}, true);
function getCurrencyCfg() {
  const def = {
    unit: "K$",
    enabled: true,
    badgeText: "K$ = หน่วยค่าเงินของเกมกะลาแลนด์",
    descText: "K$ คือหน่วยค่าเงินหลักที่ใช้ซื้อขาย จ้างงาน ลงทุนกิจการ และประลอง PvP ในเกมกะลาแลนด์",
    startDay: 1,
    endDay: 3,
    customDays: "",
  };
  if (window._liveCurrencyCfg) return { ...def, ...window._liveCurrencyCfg };
  try {
    const local = JSON.parse(localStorage.getItem("kalaland_admin_currency") || "null");
    if (local && typeof local === "object") return { ...def, ...local };
  } catch {}
  return def;
}
function getGameCurrencyUnit() {
  return String(getCurrencyCfg().unit || "K$").trim() || "K$";
}
async function syncCurrencyCfgFromCloud() {
  if (typeof rtdbSaveEnabled === "undefined" || !rtdbSaveEnabled || typeof rtdbBase !== "function") return;
  try {
    const res = await fetch(rtdbBase() + "/gameConfig/currencySettings.json", { cache: "no-store", signal: AbortSignal.timeout(5000) });
    if (res.ok) {
      const data = await res.json();
      if (data && typeof data === "object" && data.unit) {
        window._liveCurrencyCfg = data;
        localStorage.setItem("kalaland_admin_currency", JSON.stringify(data));
      }
    }
  } catch {}
}
function shouldShowCurrencyOnDay(day, cs) {
  if (!cs.enabled) return false;
  const d = Number(day || 1);
  if (cs.customDays && cs.customDays.trim()) {
    const list = cs.customDays.split(/[,\s]+/).map((x) => Number(x.trim())).filter((n) => Number.isFinite(n) && n > 0);
    return list.includes(d);
  }
  const s = Math.max(1, Number(cs.startDay || 1));
  const e = Math.max(s, Number(cs.endDay || 3));
  return d >= s && d <= e;
}
function maybeShowCurrencyNotice() {
  if (!p || p.done || p.ev === "jail") return false;
  const cs = getCurrencyCfg();
  if (!shouldShowCurrencyOnDay(p.day || 1, cs)) return false;
  if (p.currencyNoticeDay === p.day) return false;
  const el = $("dailyNoticeToast");
  if (!el) return false;
  p.currencyNoticeDay = p.day;
  if (typeof save === "function") save();
  const unit = getGameCurrencyUnit();
  const badge = String(cs.badgeText || (unit + " = หน่วยค่าเงินของเกมกะลาแลนด์"));
  const desc = String(cs.descText || "");
  clearTimeout(_dailyNoticeTimer);
  clearTimeout(_dailyNoticeFade);
  el.className = "cat-track";
  el.innerHTML = '<span class="dnIco">💴</span><div class="dnBody"><b style="color:#fde68a;">' + esc(badge) + '</b>' + (desc ? '<br><span style="opacity:.9;">' + esc(desc) + '</span>' : '') + '</div>';
  el.hidden = false;
  _dailyNoticeFade = setTimeout(() => el.classList.add("fadeOut"), 4650);
  _dailyNoticeTimer = setTimeout(() => { el.hidden = true; el.classList.remove("fadeOut"); }, 5000);
  return true;
}
const BUDGET_OFFER_QUOTES = [
  "มีแบบสวิงไหม เดี๋ยวพี่เพิ่มบัดเจ็ตให้",
  "รับงาน NV ไหม เดี๋ยวพี่เพิ่มบัดเจ็ตให้",
  "รับงาน V ไหม เดี๋ยวพี่เพิ่มบัดเจ็ตให้",
  "ออกเดี่ยวได้ไหม เดี๋ยวพี่เพิ่มบัดเจ็ตให้",
  "ถ้ามีถ่ายคลิปด้วยล่ะ เดี๋ยวพี่เพิ่มบัดเจ็ตให้",
  "แต่งแบบคอสเพลย์ได้ไหม เดี๋ยวพี่เพิ่มบัดเจ็ตให้",
  "ไปกับแขกฝรั่งไหม เดี๋ยวพี่เพิ่มบัดเจ็ตให้",
  "ไปกับหนุ่มอินเดียไหม เดี๋ยวพี่เพิ่มบัดเจ็ตให้",
  "รับพวกทำของไหม เดี๋ยวพี่เพิ่มบัดเจ็ตให้",
  "มีแบบ B2B ไหม เดี๋ยวพี่เพิ่มบัดเจ็ตให้",
  "ทำประตูหลังได้ไหม เดี๋ยวพี่เพิ่มบัดเจ็ตให้",
  "คืนนี้ไปงานปาร์ตี้ปิดห้อง VIP กับกลุ่มเพื่อนพี่ไหม เดี๋ยวพี่เพิ่มบัดเจ็ตให้",
  "รับงานเอ็นเตอร์เทนแขกขาใหญ่ต่างชาติทั้งคืนไหม เดี๋ยวพี่เพิ่มบัดเจ็ตให้",
  "ขอให้เซ็นสัญญารับงานลับห้ามบอกใครเลยได้ไหม เดี๋ยวพี่เพิ่มบัดเจ็ตให้",
  "ช่วยแวะไปต้อนรับแขกในห้องลับหลังบ่อนหน่อยได้ไหม เดี๋ยวพี่เพิ่มบัดเจ็ตให้",
  "แต่งตัวจัดเต็มลงเรือยอชต์ปาร์ตี้กลางทะเลไหม เดี๋ยวพี่เพิ่มบัดเจ็ตให้",
  "รับงานถ่ายคอนเทนต์ลับเฉพาะกลุ่มสมาชิก VIP ไหม เดี๋ยวพี่เพิ่มบัดเจ็ตให้",
  "คืนนี้ไปดูแลแขกผู้ใหญ่ที่เพนต์เฮาส์ส่วนตัวไหม เดี๋ยวพี่เพิ่มบัดเจ็ตให้",
  "เป็นคู่ควงออกงานใต้ดินคืนนี้แบบไม่ถามอะไรมากได้ไหม เดี๋ยวพี่เพิ่มบัดเจ็ตให้",
  "รับทริปด่วนค้างคืนต่างจังหวัดแบบไม่มีคิวพักไหม เดี๋ยวพี่เพิ่มบัดเจ็ตให้",
  "ยอมทำตามเงื่อนไขพิเศษของลูกค้า VIP คืนนี้ได้ไหม เดี๋ยวพี่เพิ่มบัดเจ็ตให้",
];
const BUDGET_OFFER_NPCS = ["assets/npcs/sugar_daddy_1.jpg", "assets/npcs/sugar_daddy_2.jpg", "assets/npcs/sugar_daddy_3.jpg", "assets/pvp/npc_seduce.jpg", "assets/pvp/npc_bribe.jpg"];
function openBudgetOfferEvent() {
  if (!p || p.done || p.ev === "jail") return;
  const quote = BUDGET_OFFER_QUOTES[Math.floor(Math.random() * BUDGET_OFFER_QUOTES.length)];
  const npcImg = BUDGET_OFFER_NPCS[Math.floor(Math.random() * BUDGET_OFFER_NPCS.length)];
  const dayScale = 1 + Math.min(1.5, Math.max(0, (p.day || 1) - 7) * 0.03);
  const pay = Math.round(((18000 + Math.floor(Math.random() * 27000)) * dayScale) / 100) * 100;
  p._pendingBudgetOffer = { pay, quote, npcImg };
  show(
    "💎 ข้อเสนอพิเศษจากแขก VIP",
    '<div class="bizRoomBanner" style="background-image:linear-gradient(rgba(18,8,28,.55),rgba(8,12,24,.94)),url(\'assets/pvp/act_seduce.jpg\');background-size:cover;background-position:center;border-radius:14px;padding:12px;border:1.5px solid #fde047;">' +
      '<div style="display:flex;flex-direction:column;align-items:center;gap:10px;text-align:center;">' +
        '<img src="' + esc(npcImg) + '" alt="" style="width:112px;height:112px;border-radius:50%;object-fit:cover;border:3px solid #fde047;box-shadow:0 6px 18px #000a;">' +
        '<div style="background:rgba(15,23,42,.88);border:1px solid rgba(253,224,71,.4);border-radius:14px;padding:10px 12px;font-size:14px;line-height:1.45;color:#f8fafc;">"' + esc(quote) + '"</div>' +
        '<div style="font-size:18px;font-weight:900;color:#4ade80;">💰 +' + num(pay) + ' ' + esc(getGameCurrencyUnit()) + '</div>' +
      '</div>' +
      '<div class="eqTwoBtns">' +
        button("✕ ปฏิเสธ", "resolveBudgetOffer(false)") +
        button("✓ รับข้อเสนอ", "resolveBudgetOffer(true)", false, "gold") +
      '</div>' +
    '</div>'
  );
}
function resolveBudgetOffer(accept) {
  const bo = p._pendingBudgetOffer;
  delete p._pendingBudgetOffer;
  if (bo && accept) {
    p.cash += bo.pay;
    p.risk = clamp((p.risk || 0) + 18 + Math.floor(Math.random() * 8));
    p.gloryPenalty = Math.min(45, Number(p.gloryPenalty || 0) + 5);
    p.darkPull = Math.min(8, Number(p.darkPull || 0) + 1);
    p.note = "💰 รับข้อเสนอพิเศษ VIP +" + num(bo.pay) + " " + getGameCurrencyUnit();
    sound("coin");
  } else {
    p.iq = clamp((p.iq || 0) + 2);
    p.note = "✋ ปฏิเสธข้อเสนอพิเศษ VIP";
  }
  modal.close();
  save();
  render();
}
function checkBudgetOfferEvent() {
  if (!p || p.done || p.ev === "jail" || modal.open) return;
  if (!p.budgetOfferFirstDone && p.day >= 7) {
    p.budgetOfferFirstDone = true;
    p.nextBudgetOfferDay = p.day + 2 + rand(5);
    openBudgetOfferEvent();
    return;
  }
  if (p.budgetOfferFirstDone && p.day >= (p.nextBudgetOfferDay || 10)) {
    const chance = Math.min(72, 34 + (p.darkPull || 0) * 6);
    p.nextBudgetOfferDay = p.day + 2 + rand(5);
    if (rand(100) < chance) {
      openBudgetOfferEvent();
    }
  }
}
syncCurrencyCfgFromCloud();
ensureDailyNotices();
init();
