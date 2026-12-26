const main = document.querySelector("main"),
  modal = $("modal"),
  panel = $("panel"),
  html = (id, v) => ($(id).innerHTML = v);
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
  const options=courtRound?[["⚖️","คุณต้องไปขึ้นศาลและเคลียร์คดี","เสีย 10 วัน (ไม่มีเงื่อนไข)"]]:jail?[["⚖️","จ้างทนาย","เลือก 4 ระดับ"],["💸","ประกันตัว",num(legalFee(15000))+" ฿ · ฉลาด ≥40"],["🔒","รอปล่อยตัว","ข้าม 8 วัน"]]:
    p.ev==="lotto"?cfg.tickets.map(n=>["🎟️","ซื้อสลาก",num(n)+" ฿"]):eventOptions();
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
  $("fight").hidden=previewMode||!rule("pvp")||!!p.done;$("fight").innerHTML="⚔ PvP"+(p.badge?"<small>"+esc(p.badge)+"</small>":"");
  html("cash", num(p.cash) + " บาท");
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
      gameNotice("🗡️ โดนหักหลัง!\n" + bp.msg + (bp.skim ? "\n💰 เสียหาย " + num(bp.skim) + " ฿" : "") + (bp.riskAdd ? " · ⚠️ +" + bp.riskAdd + "%" : ""));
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
  show(
    "⚖️ เลือกทนาย",
    cfg.lawyers
      .map(([c,n])=>[legalFee(c),n]).map(([cost, n], j) =>
        button(
          "ระดับ " +
            (j + 1) +
            " · " +
            cost +
            " ฿ · เหลือ " +
            Math.max(0, 8 - n) +
            " วัน",
          "release(" + Math.max(0, 8 - n) + "," + cost + ")",
          p.cash < cost,
          "gold",
        ),
      )
      .join("") +
      "<p>ทางเลือกฉุกเฉินในเกม" + (p.escaped ? " (ใช้สิทธิ์แล้ว)" : " (ใช้ได้ 1 ครั้งตลอดเกม)") + "</p>" +
      button(
        "ใบมรณบัตรปลอม · 65,000 ฿ เสียคู่ 60%",
        "escapeCase(true)",
        p.escaped || p.cash < 65000,
      ) +
      button(
        "หนีออกนอกประเทศ · 95,000 ฿ เสียคู่ทั้งหมด คะแนน −35%",
        "escapeCase(false)",
        p.escaped || p.cash < 95000,
      ),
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
      gameNotice("🗡️ โดนหักหลัง!\n" + bp.msg + (bp.skim ? "\n💰 เสียหาย " + num(bp.skim) + " ฿" : "") + (bp.riskAdd ? " · ⚠️ +" + bp.riskAdd + "%" : ""));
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
      return button((a.icon || "🌙") + " " + esc(a.name) + (cost ? " · " + num(cost) + " ฿" : "") + (stats ? " · " + esc(stats) : ""), "runCustomSleep('" + esc(a.id) + "')", done || p.cash < cost);
    }).join("");
    return show(
      "🌙 พักผ่อน",
      sleepBanner +
      (p.venue?esc(venueName(p.venue))+" • "+seatStatus()+"<br>":"")+"<div>เมื่อเปลี่ยนวัน อีเวนต์ที่ค้างอยู่จะถูกข้าม</div>" +
        button("ดูแลตัวเอง · " + num(careCost()) + " ฿ · ✨ +12", "rest(1)", p.care || p.cash<careCost()) +
        button("🔮 เสริมมู · 🎲 +8 · 🧠 −4", "rest(3)", p.ritual) +
        button("📖 อ่านหนังสือก่อนนอน<small>🧠 +8 · ❤️ −5 · ✨ −4</small>", "rest(4)", p.readNight || p.energy<=5) +
        customSleepHtml +
      restPreview() + '<p style="font-size:.82em;margin:.25em 0">💸 จบวันจ่าย: ' + (!p.life?.house ? '🏠 ค่าหอพัก ' + num(dailyDormCost()) + ' ฿ · ' : '') + '🍱 ค่ากินอยู่ ' + num(dailyPersonalCost()) + ' ฿' + (p.singleMom ? ' · 👶 ค่าเลี้ยงดูลูก ' + num(dailyChildCost()) + ' ฿' : '') + (typeof dailyStudyCost === 'function' && dailyStudyCost() > 0 ? ' · 📚 ค่าเรียนรายวัน ' + num(dailyStudyCost()) + ' ฿' : '') + '</p>' + button("เข้านอน (จบวัน) · ❤️ +15", "rest(0)", false, "gold") +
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
const loanGangs = ["🏍️ แก๊งหมวกกันน็อก", "🛻 กระบะเก็บหนี้", "🕶️ มาเฟียประจำถิ่น", "💋 ทรงซ้อลายล้น"];
function activeLoanGangs(){
  const lc = typeof defaultLoanConfig === "function" ? defaultLoanConfig(cfg) : null;
  return lc?.gangs?.length ? lc.gangs : loanGangs.map((name) => ({ name, img: "" }));
}
function currentLenderObj(){
  const list = activeLoanGangs();
  const names = list.map((g) => g.name);
  if (p.loan?.lender) return list.find((g) => g.name === p.loan.lender) || { name: p.loan.lender, img: "" };
  if (!p.loanOfferName || !names.includes(p.loanOfferName)) {
    p.loanOfferName = typeof drawFromBag === "function" ? drawFromBag("lenders", names) : names[rand(names.length)];
  }
  return list.find((g) => g.name === p.loanOfferName) || list[0];
}
function currentLender(){
  return currentLenderObj().name;
}
function loanBubble(){
  const box = $("dmAnswer");
  if (!box) return loanMenu(true);
  const lc = typeof defaultLoanConfig === "function" ? defaultLoanConfig(cfg) : { amount: 20000, repay: 28000, days: 7, triggerCash: 5000 };
  const lender = currentLender();
  box.hidden = false;
  box.dataset.kind = "loan";
  if (p.loan) {
    const daysLeft = Math.max(0, p.loan.dueDay - p.day);
    html("dmAnswer",
      '<div class="dm-title"><b>' + esc(lender) + ' · ทวงหนี้ ' + num(p.loan.debt) + ' ฿</b><br>เหลือเวลาคืน ' + daysLeft + ' วัน (ครบกำหนดวันที่ ' + p.loan.dueDay + ')</div>' +
      '<small>ระหว่างเป็นหนี้: ทำงานหนักขึ้น 2 เท่า • คืนไม่ทันอาจโดนขายไต!</small>' +
      '<div>' + button("ยังไม่คืน", "focusedLoan=false;drawDM()") + button("💳 คืนหนี้ " + num(p.loan.debt) + " ฿", "focusedLoan=false;repayLoan()", p.cash < p.loan.debt) + '</div>'
    );
    return;
  }
  html("dmAnswer",
    '<div class="dm-title"><b>' + esc(lender) + ' · กู้นอกระบบ +' + num(lc.amount) + ' ฿</b><br>เงินสดเหลือ ' + num(p.cash) + ' ฿ (ต่ำกว่า ' + num(lc.triggerCash) + ' ฿)</div>' +
    '<small>คืน ' + num(lc.repay) + ' ฿ ภายใน ' + lc.days + ' วัน · ทำงานหนักขึ้น 2 เท่า · คืนไม่ทันอาจโดนขายไต!</small>' +
    '<div>' + button("ไม่เอา", "focusedLoan=false;drawDM()") + button("เอาเงิน +" + num(lc.amount) + " ฿", "focusedLoan=false;takeLoan()") + '</div>'
  );
}
function loanMenu(fromWarn = false){
  const lc = typeof defaultLoanConfig === "function" ? defaultLoanConfig(cfg) : { enabled: true, amount: 20000, repay: 28000, days: 7, triggerCash: 5000, bg: "" };
  if (lc.enabled === false && !p.loan) return gameNotice("ระบบกู้นอกระบบถูกปิดอยู่");
  const l = p.loan;
  const gObj = currentLenderObj();
  const lender = gObj.name;
  const daysLeft = l ? Math.max(0, l.dueDay - p.day) : 0;
  const banner = (lc.bg || gObj.img)
    ? '<div class="activityBanner"' + (lc.bg ? ' style="background-image:linear-gradient(rgba(16,12,20,.58),rgba(16,12,20,.88)),url(' + esc(lc.bg) + ')"' : '') + '>' + (gObj.img ? '<img class="bannerArt" src="' + esc(gObj.img) + '" alt="">' : '') + '<div class="bannerMeta"><strong>' + esc(lender) + '</strong></div></div>'
    : '';
  show(
    l ? lender + " · ทวงหนี้" : (fromWarn ? "⚠️ เงินสดต่ำกว่า " + num(lc.triggerCash) + " ฿ · " + lender : "💸 กู้นอกระบบ (" + lender + ")"),
    banner + '<div class="lifeSummary">' +
    (l
      ? '<b>⚠ ติดหนี้' + esc(lender) + ' ' + num(l.debt) + ' ฿</b><br>เหลือเวลาคืน <b>' + daysLeft + ' วัน</b> (ครบกำหนดวันที่ ' + l.dueDay + ')<br><small>ระหว่างเป็นหนี้: ทำงานหนักขึ้น 2 เท่า (❤️ −20/งาน) • ถ้าคืนไม่ทันอาจโดนจับไปขายไต!</small>'
      : '<b>' + esc(lender) + ' · เงินสดตอนนี้ ' + num(p.cash) + ' ฿</b><br><small>กู้ด่วน +' + num(lc.amount) + ' ฿ (ยอดคืน ' + num(lc.repay) + ' ฿ ภายใน ' + lc.days + ' วัน)<br>⚠ ระหว่างเป็นหนี้ต้องทำงานหนักขึ้น 2 เท่า และหากคืนไม่ทันอาจโดนขายไต!</small>') +
    '</div>' +
    (l
      ? button("💳 คืนหนี้ทั้งหมด · " + num(l.debt) + " ฿", "repayLoan()", p.done || p.cash < l.debt, "gold")
      : button("💸 กู้กับ" + esc(lender) + " +" + num(lc.amount) + " ฿", "takeLoan()", p.done || p.ev === "jail", "gold") +
        button(fromWarn ? "ไม่เอา (หาเงินเอง)" : "ปิด", "modal.close()"))
  );
}
function takeLoan(){
  if (catchUp()) return render();
  const lc = typeof defaultLoanConfig === "function" ? defaultLoanConfig(cfg) : { enabled: true, amount: 20000, repay: 28000, days: 7 };
  if (lc.enabled === false || p.done || p.ev === "jail" || p.loan) return;
  const lender = currentLender();
  p.cash += Number(lc.amount || 20000);
  p.loan = { lender, debt: Number(lc.repay || 28000), dueDay: p.day + Math.max(1, Number(lc.days || 7)) };
  delete p.loanOfferName;
  p.note = lender + " โอนแล้ว +" + num(lc.amount) + " ฿ (คืน " + num(p.loan.debt) + " ฿ ภายในวันที่ " + p.loan.dueDay + " · ทำงานหนักขึ้น 2 เท่า)";
  sound("coin");
  render();
}
function repayLoan(){
  if (catchUp()) return render();
  if (!p.loan || p.cash < p.loan.debt || p.done) return;
  const paid = p.loan.debt, lender = p.loan.lender || "เจ้าหนี้นอกระบบ";
  p.cash -= paid;
  delete p.loan;
  p.note = "✅ คืนหนี้" + lender + " ครบ " + num(paid) + " ฿ แล้ว";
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
function onlyfansMenu(){
  const oc = typeof defaultOnlyfansConfig === "function" ? defaultOnlyfansConfig(cfg) : { enabled: true, postMin: 3500, postMax: 7000, postEnergy: 10, postRisk: 6, liveMin: 6500, liveMax: 12000, liveEnergy: 15, liveRisk: 12, bg: "", img: "" };
  if (oc.enabled === false && !p.onlyfans) return gameNotice("โหมดดาว OnlyFans ถูกปิดอยู่");
  const active = !!p.onlyfans;
  const banner = (oc.bg || oc.img)
    ? '<div class="activityBanner"' + (oc.bg ? ' style="background-image:linear-gradient(rgba(20,10,34,.52),rgba(20,10,34,.86)),url(' + esc(oc.bg) + ')"' : '') + '>' + (oc.img ? '<img class="bannerArt" src="' + esc(oc.img) + '" alt="">' : '') + '<div class="bannerMeta"><strong>📸 โหมดดาว OnlyFans</strong></div></div>'
    : '';
  show(
    "📸 โหมดดาว OnlyFans",
    banner + '<div class="lifeSummary"><b>' + (active ? "⭐ สถานะ: ดาว OnlyFans (เปิดช่องแล้ว)" : "ยังไม่เปิดช่อง OnlyFans") + "</b><br>" +
    (active ? "ผู้ติดตาม " + num(p.ofSubs || 0) + " คน · รายได้ประจำวัน " + num(ofDailyIncome()) + " ฿/วัน<br>" : "") +
    "<small>กติกา: รายได้สูงมาก แต่เกิดอีเวนต์ไม่ดีบ่อยขึ้น • มีคนวงในได้แค่ 1 คน (ยกเว้นข้าราชการ/พยาบาล) และห้ามมีเส้นสาย</small></div>" +
    (!active
      ? button("⭐ สมัครเป็นดาว OnlyFans", "onlyfansToggle(true)", p.done || p.ev === "jail", "gold")
      : button("📸 โพสต์คอนเทนต์วันนี้ · +" + num(oc.postMin) + "~" + num(oc.postMax) + " ฿ (❤️ −" + oc.postEnergy + " · ⚠️ +" + oc.postRisk + "%)", "onlyfansAct(0)", p.done || p.ev === "jail" || p.ofPosted || p.energy <= oc.postEnergy, "gold") +
        button("🔴 ไลฟ์สดพิเศษ · +" + num(oc.liveMin) + "~" + num(oc.liveMax) + " ฿ (❤️ −" + oc.liveEnergy + " · ⚠️ +" + oc.liveRisk + "%)", "onlyfansAct(1)", p.done || p.ev === "jail" || p.ofPosted || p.energy <= oc.liveEnergy) +
        button("ปิดโหมดดาว OnlyFans", "onlyfansToggle(false)"))
  );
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
  p.note = "📸 " + (mode ? "ไลฟ์สด OnlyFans" : "โพสต์คอนเทนต์ OnlyFans") + " +" + num(pay) + " ฿ · ผู้ติดตาม +" + subs;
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
          button("🎫 " + num(n) + " ฿", "draw(" + j + ")", p.cash < n, "gold"),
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

  const eventsDict = {
    dm: [true, "💬 งานเข้ามาใหม่", "เลือกงานจากบับเบิ้ลด้านล่าง", "", false, 0, []],
    jail: [true, "🚔 โดนจับเข้าห้องขัง!", "ตำรวจลงพื้นที่ตรวจค้น", "เลือกทางจัดการคดี", true, 0, []],
    lotto: [true, "🎟️ ลุ้นโชคประจำวัน", "ลองเสี่ยงดวงดูสักใบไหม", "", false, 0, []],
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
      protection: 500,
      test: 1000,
      therapy: 2000,
      insurance: 5000,
      recovery: 1500,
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

function renderLoginLeaderboard() {
  if (!$("board")) return;
  const rawRows = JSON.parse(localStorage.dmBoard || "[]");
  const localRows = rawRows.map((r) => ({
    ...r,
    rank: r.rank && r.rank.length >= 6 ? r.rank : computeRankLabel(r.points),
  }));
  const defaults = [
    { name: "เจ้าสัวกะลา", rank: "S · ตำนานกะลาแลนด์", points: 2450 },
    { name: "คุณนายกระเป๋าหนัก", rank: "A · เจ้าถิ่นตัวจริง", points: 1820 },
    { name: "บอสใหญ่", rank: "B · ตัวตึงประจำเขต", points: 1290 },
    { name: "เสี่ยตง", rank: "C · คนคุ้นพื้นที่", points: 960 },
    { name: "แพรวา", rank: "D · มือใหม่หัดเดิน", points: 640 },
  ];
  const merged = [...localRows];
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
  $('admin').disabled=false;submit.disabled=false;
  $("welcome").classList.remove("loading");
  $("login").onsubmit = async (e) => {
    e.preventDefault();
    if(submit.disabled)return;
    let rawName = $("user").value.trim(), isNew = false;
    if (!cfg) return gameNotice("กำลังโหลดข้อมูล");
    const pass=$("pass").value;
    const isGuest = (!rawName || rawName === "ผู้เล่นทั่วไป") && !pass;
    let n = isGuest ? "ผู้เล่นทั่วไป" : rawName;
    if(!isGuest && (!/^[\p{L}\p{M}\p{N}_. -]{1,22}$/u.test(n)||(cloudEnabled&&pass.length<6)))return gameNotice(cloudEnabled?"ใช้ชื่อ 1–22 ตัวอักษรและรหัสผ่านอย่างน้อย 6 ตัว":"ใช้ชื่อ 1–22 ตัวอักษร");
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
        try{ saved=JSON.parse(localStorage.getItem(key)||'null'); }catch{}
        const validSave=saved && typeof saved==='object' && Number.isFinite(saved.cash) && Number.isFinite(saved.day);
        isNew=!validSave;
        p=validSave ? {...fresh(n), ...saved} : fresh(n);
      }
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
    if(isNew){
      if(typeof genderSelectScreen==="function") genderSelectScreen();
      else creator();
    }
    if(p.match)duels.open();
    setInterval(tick, 1000);
    blink();
  };
}
init();
