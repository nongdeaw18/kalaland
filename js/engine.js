const $ = (id) => document.getElementById(id),
  num = (n) => (Number(n) || 0).toLocaleString("en-US"),
  esc = (s) =>
    String(s)
      .replaceAll("&", "&amp;")
      .replaceAll("<", "&lt;")
      .replaceAll('"', "&quot;"),
  rand = (n) => {
    if (n <= 1) return 0;
    if (typeof crypto !== "undefined" && crypto.getRandomValues) {
      const buf = new Uint32Array(1);
      crypto.getRandomValues(buf);
      return Math.floor((buf[0] / 4294967296) * n);
    }
    return Math.floor(Math.random() * n);
  },
  shuffleArray = (arr) => {
    const a = [...arr];
    for (let i = a.length - 1; i > 0; i--) {
      const j = rand(i + 1);
      [a[i], a[j]] = [a[j], a[i]];
    }
    return a;
  },
  drawFromBag = (name, items) => {
    if (!items.length) return null;
    p.bags ??= {};
    let bag = (p.bags[name] || []).filter((x) => items.includes(x));
    if (!bag.length) bag = shuffleArray(items);
    const pick = bag.pop();
    p.bags[name] = bag;
    return pick;
  },
  clamp = (n) => Math.max(0, Math.min(100, n));
let cfg,
  seed,
  p,
  key,
  upgrade = false;
const period = () => cfg.minutes * 60000,
  slots = () => 5,
  score = () =>
    Math.floor(
      (p.day * 8 + (p.life?.karma||0)*3 + (p.life?.degree?150:0) + (p.life?.love?70:0) + (p.life?.house?100:0) +
        p.cash / 300 +
        p.energy +
        p.iq +
        p.luck +
        p.beauty +
        p.lovers.length * 60 -
        p.risk * 2) *
        p.penalty,
    );
function rank() {
  let n = score(),
    i = [1800, 1350, 950, 550, -Infinity].findIndex((x) => n >= x);
  const tierTitles = [
    "ตำนานกะลาแลนด์",
    "เจ้าถิ่นตัวจริง",
    "ตัวตึงประจำเขต",
    "คนคุ้นพื้นที่",
    "มือใหม่หัดเดิน",
  ];
  const t = Array.isArray(cfg?.titles?.[i])
    ? cfg.titles[i][Math.abs(n) % cfg.titles[i].length]
    : (tierTitles[i] || "มือใหม่หัดเดิน");
  return "SABCD"[i] + " · " + t;
}
function save() {
  if(typeof previewMode!=="undefined"&&previewMode)return;
  const raw = JSON.stringify(p);
  localStorage.setItem(key, raw);
  if (typeof queueCloud === "function") queueCloud(raw);
  const entry = { name: p.name, points: score(), rank: rank(), updatedAt: Date.now() };
  let list = JSON.parse(localStorage.dmBoard || "[]").filter(
    (x) => x.name !== p.name,
  );
  list.push(entry);
  localStorage.dmBoard = JSON.stringify(
    list.sort((a, b) => b.points - a.points).slice(0, 50),
  );
}
let _lbTimer, _lbLast = 0;
function syncLeaderboard(entry) {
  const base = typeof rtdbOrigin === "function" ? rtdbOrigin() : "";
  if (!base || !entry?.name) return;
  const sendEntry = () => {
    _lbLast = Date.now();
    const k = encodeURIComponent(entry.name.normalize("NFC").toLowerCase().replace(/[.#$\[\]/]/g, "_"));
    fetch(base + "/leaderboard/" + k + ".json", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(entry),
    }).catch(() => {});
  };
  clearTimeout(_lbTimer);
  if (p.done || Date.now() - _lbLast > 4000) sendEntry();
  else _lbTimer = setTimeout(sendEntry, 2500);
}
function fresh(name) {
  return {
    name,
    day: 1,
    next: Date.now() + period(),
    rate: period(),
    energy: 85,
    iq: 42,
    luck: 35,
    beauty: 78,
    risk: 15,
    cash: cfg.startCash,
    ev: "dm",
    played: false,
    note: "",
    tier: 1,
    venue: 0,
    venueDay: 1,
    lovers: [],
    owned: [0],
    dress: 0,
    acc: -1,
    charges: 0,
    armor: false,
    strikes: 0,
    last: -1,
    penalty: 1,
    hair: 0,
    eye: 0,
    eyeStyle: 1,
    skin: 0,
    done: 0,
  };
}
function specialStatReq() {
  const v = p.venue || 0;
  return {
    beauty: Math.min(85, 50 + v * 5),
    energy: Math.min(75, 35 + v * 5),
    iq: Math.min(80, 45 + v * 5),
    luck: Math.min(75, 40 + v * 5),
  };
}
function forcedWorstChoice() {
  if (p.ev === "dm" || p.ev === "jail" || p.ev === "lotto") return -1;
  const options = eventOptions();
  if (!options || options.length < 2) return -1;
  const req = specialStatReq();
  const lackCount =
    (p.beauty < req.beauty ? 1 : 0) +
    (p.energy < req.energy ? 1 : 0) +
    (p.iq < req.iq ? 1 : 0) +
    (p.luck < req.luck ? 1 : 0);
  if (lackCount < 2) return -1;
  const risks = options.map((a) => Number(a[3] || 0));
  const maxR = Math.max(...risks), minR = Math.min(...risks);
  let worstIdx = 0;
  options.forEach((a, i) => {
    const cur = options[worstIdx];
    const rA = Number(a[3] || 0), rC = Number(cur[3] || 0);
    const mA = Number(a[2] || 0), mC = Number(cur[2] || 0);
    if (rA > rC || (rA === rC && mA < mC)) worstIdx = i;
  });
  if (maxR === minR && Number(options[worstIdx][2] || 0) >= 0) return -1;
  return worstIdx;
}
function hasInfluencerForVenue() {
  const reqTier = (p.venue || 0) + 1;
  return (p.lovers || []).some((j) => {
    const c = typeof career === "function" ? career(j) : null;
    return c && c.track === (typeof trackList === "function" ? trackList()[1] : "ธุรกิจสีเทา") && !p.links?.[j]?.away && c.tier >= reqTier;
  });
}
function canGuardWifeHunt() {
  return !!p.armor || hasInfluencerForVenue();
}
function wifeHuntLawyerCost() {
  const base = 6000 + (p.venue || 0) * 2000;
  return typeof legalFee === "function" ? legalFee(base) : base;
}
function dangerScale(){
 const unlocked=p.unlockedVenue||0;
 const current=p.venue||0;
 const retreating=current<unlocked;
 const escLevel=p.dangerEscalation||0;
 if(retreating){
  return {
   retreating:true,
   cashMult:1+current*0.2+escLevel*0.08,
   statMult:1+current*0.15+escLevel*0.05,
   riskMult:1+current*0.1,
   badWeightMult:current===0?0.25:0.5,
  };
 }
 return {
  retreating:false,
  cashMult:1+unlocked*0.35+escLevel*0.25,
  statMult:1+unlocked*0.25+escLevel*0.2,
  riskMult:1+unlocked*0.15+escLevel*0.1,
  badWeightMult:1+unlocked*0.35+escLevel*0.25,
 };
}
function eventTrackMod(){
 if(!p?.eventTrack||typeof trackMatchup!=='function'||!p.lovers?.length)return 1;
 const active=p.lovers.filter(j=>!p.links?.[j]?.away).map(j=>career(j)?.track).filter(Boolean);
 if(active.some(t=>trackMatchup(t,p.eventTrack)===1))return 0.72;
 if(active.some(t=>trackMatchup(t,p.eventTrack)===-1))return 1.25;
 return 1;
}
function scaleChoice(choice){
 const [icon,label,m,r,a=0,b=0,c=0,d=0,end]=choice;
 const bad=!!cfg.events[p.ev]?.[4];
 if(!bad&&!p.workEventActive)return choice;
 const s=dangerScale();
 const tm=eventTrackMod();
 const sm=typeof m==="number"&&m<0?Math.round(m*s.cashMult*tm):m;
 const sr=typeof r==="number"&&r>0?Math.round(r*s.riskMult*tm):r;
 const stats=[a,b,c,d].map(v=>v<0?Math.round(v*s.statMult*tm):v);
 return [icon,label,sm,sr,...stats,p.day<=20?0:end];
}
function ensureCustomEvents(){
 // Disabled legacy hardcoded DM-for-Work events; all events load from data/events.json
}
function hasHighPartner(){
 return (p.lovers||[]).some(j=>!p.links?.[j]?.away&&((typeof career==='function'?career(j)?.tier:0)>=5||(typeof lv==='function'?lv(j):0)>=6));
}
function dailyDormCost(){
 const dayScale = Math.floor((p.day || 1) / 12) * 350;
 const wealthUpkeep = (p.cash || 0) > 80000 ? Math.round(((p.cash || 0) - 80000) * 0.015) : 0;
 const earlyDisc = (p.day || 1) <= 12 ? 0.7 : 1;
 return Math.round((1800+(p.tier-1)*900+(p.unlockedVenue||0)*500+dayScale+wealthUpkeep)*earlyDisc);
}
function dailyPersonalCost(){
 const base = 500+(p.tier-1)*600+(p.unlockedVenue||0)*350;
 const mult = typeof onlyfansPriceMult==="function"?onlyfansPriceMult():1;
 const earlyDisc = (p.day || 1) <= 12 ? 0.7 : 1;
 return Math.round(base*mult*earlyDisc);
}
function dailyChildCost(){
 if(!p.singleMom)return 0;
 if(p.singleMomFixed){
  const steps=Math.floor(Math.max(0,p.day-(p.singleMomDay||p.day))/10);
  return 10000+steps*1000;
 }
 return Math.round(((p.life?.house?0:dailyDormCost())+dailyPersonalCost())*0.5);
}
function partnerDailyCash(){
 if(!p.lovers?.length)return 0;
 const mult=(1+0.075*(p.tier-1))*(1+(typeof hasPair==='function'?hasPair(7):0)/100);
 let normalSum=0,highSum=0;
 for(const j of p.lovers){
  const amt=Math.floor(incomeDM(j)*mult);
  const c=typeof career==='function'?career(j):null;
  if((c?.tier||0)>=5||(typeof lv==='function'?lv(j):0)>=6)highSum+=amt;
  else normalSum+=amt;
 }
 const workRef=Math.max(typeof todayPay==='function'?todayPay():0,typeof seatIncome==='function'?seatIncome(p.venue||0):0,2500+(p.tier-1)*1200);
 const cap=Math.floor(workRef*0.55);
 return highSum+Math.min(normalSum,cap);
}
function eventOptions(){
 ensureCustomEvents();
 const choices=cfg.events[p.ev]?.[6]||[];
 let out=choices;
 if(p.ev==="wife_hunt"){
  const cost=wifeHuntLawyerCost();
  out=[
   [choices[0][0], choices[0][1]+(p.armor?" (มีบอดี้การ์ด)":hasInfluencerForVenue()?" (มีผู้มีอิทธิพล)":" (ต้องมีบอดี้การ์ด/ผู้มีอิทธิพล ระดับ "+((p.venue||0)+1)+"+)"), 0, ...choices[0].slice(3)],
   [choices[1][0], choices[1][1]+" ("+num(cost)+" K$)", -cost, ...choices[1].slice(3)],
   choices[2]
  ];
 }else if(p.ev==="audit"&&p.accountant){
  const [icon,label,,...effects]=choices[0];
  out=[[icon,label+" (จ้างแล้ว)",0,...effects],...choices.slice(1)];
 }
 return out.map(scaleChoice);
}
const dayThemes = [
  { id: "normal", label: "🌤️ วันปกติ", payMult: 1, riskMult: 1, note: "" },
  { id: "payday", label: "💸 วันแขกกระเป๋าหนัก", payMult: 1.25, riskMult: 1, note: "ค่าจ้าง +25%" },
  { id: "checkpoint", label: "🚨 วันชุดตรวจลงพื้นที่", payMult: 1.05, riskMult: 1.25, note: "⚠️ +25%" },
  { id: "vip", label: "✨ คืนแขก VIP", payMult: 1.2, riskMult: 1.15, note: "💰 +20% · ⚠️ +15%" },
  { id: "quiet", label: "🌧️ วันฝนตกงานเงียบ", payMult: 0.9, riskMult: 0.8, note: "💰 −10% · ⚠️ −20%" },
  { id: "lucky", label: "🍀 วันโชคดี", payMult: 1.1, riskMult: 0.85, note: "💰 +10% · ⚠️ −15%" },
];
function currentTheme() {
  return dayThemes.find((t) => t.id === p?.dayTheme) || dayThemes[0];
}
function rollDayTheme() {
  const pick = drawFromBag("themes", dayThemes.map((t) => t.id)) || "normal";
  p.dayTheme = pick;
  return currentTheme();
}
function partnerTrackCounts() {
  const counts = {};
  if ((p.day - (p.venueDay ?? 1)) < 1) return counts;
  for (const j of (p.lovers || [])) {
    if (p.links?.[j]?.away) continue;
    const c = typeof career === "function" ? career(j) : null;
    if (c?.track) counts[c.track] = (counts[c.track] || 0) + 1;
  }
  return counts;
}
function incomingCustomerCareer() {
  const activePartners = (p.lovers || [])
    .filter((j) => !p.links?.[j]?.away)
    .map((j) => ({
      c: typeof career === "function" ? career(j) : null,
      label: (p.links?.[j]?.kind === "fling" ? "กิ๊ก " : "แฟน ") + (p.links?.[j]?.name || ""),
      here: p.links?.[j]?.place === p.venue,
    }))
    .filter((x) => x.c);
  const trackCounts = partnerTrackCounts();
  const pulledTracks = Object.keys(trackCounts);
  if (pulledTracks.length) {
    const venuePool = typeof meetPool === "function" ? meetPool() : [];
    const sameTrackPool = venuePool.filter((c) => trackCounts[c.track]);
    if (sameTrackPool.length && rand(100) < Math.min(75, 30 + pulledTracks.length * 15)) {
      const c = sameTrackPool[rand(sameTrackPool.length)];
      return { c, label: "คนสาย" + c.track };
    }
  }
  const herePartners = activePartners.filter((x) => x.here);
  if (herePartners.length) return herePartners[rand(herePartners.length)];
  if (activePartners.length && rand(100) < 60) return activePartners[rand(activePartners.length)];
  const offerCareerIds = (p.clients?.offers || [])
    .map((o) => ({ danger: [1101, 101, 124, 120], gold: [142, 147, 131], referral: [139, 140, 131] })[o.kind]?.[o.index])
    .filter(Boolean);
  const venueOfferIds = (p.clients?.venueOffers || []).map((o) => o.careerId ? o.careerId + 100 : 0).filter(Boolean);
  const cardIds = Object.values(p.rolls?.cards || {}).map((x) => x?.j).filter(Boolean);
  const pool = [...(p.lastVenueCareer ? [p.lastVenueCareer] : []), ...venueOfferIds, ...offerCareerIds, ...cardIds]
    .map((j) => ({ c: typeof career === "function" ? career(j) : null, label: "" }))
    .filter((x) => x.c);
  if (pool.length) return pool[rand(pool.length)];
  const venuePool = typeof meetPool === "function" ? meetPool() : [];
  const highPool = venuePool.filter((c) => c.tier >= (p.venue || 0) + 1);
  const pickFrom = highPool.length && (p.venue || 0) >= 2 ? highPool : venuePool;
  return pickFrom.length ? { c: pickFrom[rand(pickFrom.length)], label: "" } : null;
}
function pickVenueCareerEvent(specials) {
  const stayedDays = p.day - (p.venueDay ?? 1);
  if (stayedDays < 1 || !specials.length) return "";
  const v = p.venue || 0;
  const info = incomingCustomerCareer();
  const c = info?.c;
  const track = c?.track || "";
  const venuePrefs = {
    0: ["lotto", "mule", "storm", "ponzi"],
    1: ["danger", "lotto", "mule", "ponzi"],
    2: ["danger", "mule", "scam", "ponzi"],
    3: ["gift", "scam", "ponzi", "danger"],
    4: ["gift", "audit", "scam", "cross"],
    5: ["gift", "danger", "audit", "scam"],
    6: ["gift", "audit", "danger", "cross"],
  }[v] || [];
  const trackPrefs = {
    "ธุรกิจมืด": ["danger", "mule", "lotto", "storm"],
    "ธุรกิจสีเทา": ["danger", "storm", "mule", "scam"],
    "ธุรกิจบันเทิง": ["gift", "scam", "ponzi", "audit"],
    "ธุรกิจวิชาการ": ["audit", "gift", "cross", "scam"],
    "ธุรกิจความเชื่อ": ["lotto", "gift", "cross", "storm"],
  }[track] || [];
  const roughMode=(typeof hasRoughPartner==="function"&&hasRoughPartner())||(p.roughJobs||0)>=2||!!p.onlyfans;
  const freshPool = specials.filter((k) => k !== p.lastPickedEv);
  const pickPool = freshPool.length ? freshPool : specials;
  let picked;
  if (typeof EventDirector !== "undefined" && cfg?.eventDirector?.enabled !== false) {
    picked = EventDirector.pickEventKey(specials, cfg, p);
  } else if (roughMode || p.luck > 95 || (typeof studyLadderTier === "function" && studyLadderTier().tier >= 1)) {
    const st = typeof studyLadderTier === "function" ? studyLadderTier() : { goodEvBonus: 0, badEvReduce: 0 };
    const weighted = pickPool.map((k) => {
      const bad = !!cfg.events[k]?.[4];
      let w = bad ? (roughMode ? 6 + (typeof roughPartnerCount === "function" ? roughPartnerCount() * 3 : 0) + Math.min(6, (p.roughJobs || 0)) + (p.onlyfans ? 6 : 0) : 2) : (p.luck > 95 ? 8 : 2);
      if (bad && p.iq >= 90) w = Math.max(1, Math.round(w * 0.8));
      if (bad && st.badEvReduce > 0) w = Math.max(1, Math.round(w * (1 - st.badEvReduce / 100)));
      if (!bad && st.goodEvBonus > 0) w = Math.max(1, Math.round(w * (1 + st.goodEvBonus / 100)));
      if (["danger", "bar_fight", "mule", "storm", "scam", "gossip", "audit"].includes(k) && roughMode) w += 4;
      if (!bad && p.luck > 95) w += 4;
      return [k, w];
    });
    let total = weighted.reduce((s, [, w]) => s + w, 0);
    let r = rand(total);
    picked = weighted.find(([, w]) => (r -= w) < 0)?.[0] || pickPool[0];
  } else {
    picked = drawFromBag("dailyEv", specials) || pickPool[rand(pickPool.length)];
  }
  p.lastPickedEv = picked;
  p.eventTrack = track;
  if (c && typeof venueName === "function") {
    const who = info.label ? info.label + " (" + c.name + ")" : c.name;
    p.note += (p.note ? " · " : "") + "เหตุการณ์จาก" + who + " ที่" + venueName(v);
  }
  return picked;
}
function chooseEvent() {
  ensureCustomEvents();
  const special=(typeof nextStory==="function"&&rand(100)<45?nextStory():"") || (typeof pickLife==="function"&&rand(100)<55?pickLife():"")
  const filteredSpecial = special && cfg.events[special]?.[4] && p.iq >= 90 && rand(100) < 20 ? "" : special;
  let pool = Object.keys(cfg.events).filter((k) => {
    let [on, , , , bad] = cfg.events[k];
    return (
      on && !cfg.paths?.[k] && !["pressure","milestone","faith","collision","exposure"].includes(k) &&
      (k !== "audit" || p.cash >= 4000) &&
      (!["wife_hunt", "bar_fight", "gossip"].includes(k) || p.venue > 0 || (k === "wife_hunt" && hasHighPartner())) &&
      (k !== "adultery_suit" || hasHighPartner()) &&
      k !== "jail" &&
      (!bad || !p.armor || rand(100) >= cfg.armor) &&
      (k !== "collision" || p.lovers.filter((j) => p.links?.[j]?.kind !== "fling").length >= 2) &&
      (k !== "cross" || new Set(p.lovers.map((j) => career(j)?.track??j%4)).size > 1) &&
      (k !== "scam" || p.cash >= Math.min(cfg.scamMin, 3000))
    );
  });
  const specials=pool.filter(k=>k!=="dm");
  const stayedDays = p.day - (p.venueDay ?? 1);
  const venueBoost = p.venue > 0 ? Math.min(25, (p.venueBonusEvents || 0) * 10) : 0;
  const specialChance = p.venue > 0 ? Math.min(92, (stayedDays <= 3 ? 80 : 65) + venueBoost) : 65;
  p.ev = filteredSpecial || (!p.played && specials.length && rand(100)<specialChance ? pickVenueCareerEvent(specials) : "dm");
  if (p.ev !== "dm" && !filteredSpecial && cfg.events[p.ev]?.[4] && p.iq >= 90 && rand(100) < 20) {
    p.note += (p.note ? " · " : "") + "🧠 ไหวพริบสูง ช่วยหลบอีเวนต์เสี่ยง (-20%)";
    p.ev = "dm";
  }
  if (p.ev !== "dm") p.venueBonusEvents = 0;
  if(!filteredSpecial&&cfg.events[p.ev]?.[4]&&strongMystic()&&rand(100)<30){p.note+=" • มีคนเตือนล่วงหน้า";p.ev="dm"}
  delete p.deferredEvent;
  delete p.workEventActive;
  delete p.eventTrack;
  if (cfg.events[p.ev]?.[4]) p.last = p.day;
}
function triggerWorkEvent(offer) {
  ensureCustomEvents();
  if (p.done || p.ev === "jail") return;
  const s = dangerScale();
  const prevPlayed = p.played;
  p.played = false;
  const storyEv = (rand(100) < 40 ? nextStory() : "") || (typeof pickLife === "function" && rand(100) < 50 ? pickLife() : "");
  let pool = Object.keys(cfg.events).filter((k) => {
    let [on, , , , bad] = cfg.events[k];
    return (
      on && k !== "dm" && k !== "jail" && !cfg.paths?.[k] &&
      !["pressure", "milestone", "faith", "collision", "exposure"].includes(k) &&
      (k !== "audit" || p.cash >= 4000) &&
      (!["wife_hunt", "bar_fight", "gossip"].includes(k) || p.venue > 0 || (k === "wife_hunt" && hasHighPartner())) &&
      (k !== "adultery_suit" || hasHighPartner()) &&
      (!bad || !p.armor || rand(100) >= cfg.armor) &&
      (k !== "collision" || p.lovers.filter((j) => p.links?.[j]?.kind !== "fling").length >= 2) &&
      (k !== "cross" || new Set(p.lovers.map((j) => career(j)?.track ?? j % 4)).size > 1) &&
      (k !== "scam" || p.cash >= Math.min(cfg.scamMin, 3000))
    );
  });
  if (s.retreating && pool.some((k) => !cfg.events[k]?.[4])) {
    const safePool = pool.filter((k) => !cfg.events[k]?.[4]);
    if (rand(100) < (p.venue === 0 ? 70 : 45)) pool = safePool;
  }
  let picked = "";
  if (storyEv && (!s.retreating || !cfg.events[storyEv]?.[4] || rand(100) < 40)) {
    picked = storyEv;
  } else if (pool.length) {
    const roughMode = (typeof hasRoughPartner === "function" && hasRoughPartner()) || (p.roughJobs || 0) >= 2 || !!p.onlyfans;
    if (typeof EventDirector !== "undefined" && cfg?.eventDirector?.enabled !== false) {
      picked = EventDirector.pickEventKey(pool, cfg, p);
    } else if (roughMode || p.luck > 95 || (typeof studyLadderTier === "function" && studyLadderTier().tier >= 1)) {
      const st = typeof studyLadderTier === "function" ? studyLadderTier() : { goodEvBonus: 0, badEvReduce: 0 };
      const bagPool = pool.filter((k) => k !== p.lastPickedEv);
      const activePool = bagPool.length ? bagPool : pool;
      const weighted = activePool.map((k) => {
        const bad = !!cfg.events[k]?.[4];
        let w = bad ? (roughMode ? Math.max(2, Math.round(6 * s.badWeightMult)) + (typeof roughPartnerCount === "function" ? roughPartnerCount() * 3 : 0) + (p.onlyfans ? 5 : 0) : 2) : (p.luck > 95 ? 8 : (s.retreating ? 4 : 2));
        if (bad && p.iq >= 90) w = Math.max(1, Math.round(w * 0.8));
        if (bad && st.badEvReduce > 0) w = Math.max(1, Math.round(w * (1 - st.badEvReduce / 100)));
        if (!bad && st.goodEvBonus > 0) w = Math.max(1, Math.round(w * (1 + st.goodEvBonus / 100)));
        if (offer?.kind === "danger" && bad) w += 4;
        if (!bad && p.luck > 95) w += 4;
        return [k, w];
      });
      let total = weighted.reduce((sum, [, w]) => sum + w, 0);
      let r = rand(total);
      picked = weighted.find(([, w]) => (r -= w) < 0)?.[0] || activePool[0];
    } else {
      picked = drawFromBag("workEv", pool) || pool[rand(pool.length)];
    }
    p.lastPickedEv = picked;
  }
  if (!picked) {
    p.played = prevPlayed;
    return;
  }
  if (s.retreating) {
    p.dangerEscalation = Math.max(0, (p.dangerEscalation || 0) - 1);
  } else if (cfg.events[picked]?.[4] || (p.unlockedVenue || 0) > 0) {
    p.dangerEscalation = (p.dangerEscalation || 0) + 1;
  }
  p.ev = picked;
  p.played = false;
  p.workEventActive = true;
  p.eventTrack = offer?.track || "";
  delete p.deferredEvent;
  if (cfg.events[picked]?.[4]) p.last = p.day;
  const stageTag = s.retreating
    ? "🛡️ ถอยมาอยู่" + (typeof venueName === "function" ? venueName(p.venue) : "ด่านเก่า") + " ช่วยลดความรุนแรง"
    : "⚠ เหตุการณ์ระหว่างรับงาน (ระดับความรุนแรง " + ((p.dangerEscalation || 0) + (p.unlockedVenue || 0)) + ")";
  p.note = (p.note ? p.note + " · " : "") + stageTag;
}
const restedRisk = () => clamp(p.risk - 10);
function advance(awake = false, locked = false) {
  if (p.done) return;
  const salary=settleSeat(locked);
  const beforeRest = p.risk;
  if (!awake && !locked && p.ev !== "jail") p.risk = restedRisk();
  p.streak=p.venue&&!locked?(p.streak||0)+1:0;
  p.day++;
  p.next += period();
  p.played = false;

  p.trained=false;p.date = false;
  p.ticket = false;
  p.care = false;
  p.ritual = false;
  p.readNight = false;
  p.ofPosted = false;
  p.fainted=false;
  p.note = salary ? "รับค่าประจำร้าน +"+num(salary)+" K$" : "";
  p.lastDailyCosts = "";
  if (!locked) {
    const parts = [];
    if (!p.life?.house) {
      const dorm = dailyDormCost();
      p.cash -= dorm;
      parts.push("🏠 ค่าหอพัก −" + num(dorm) + " K$");
    }
    const personal = dailyPersonalCost();
    p.cash -= personal;
    parts.push("🍱 ค่ากินอยู่ −" + num(personal) + " K$");
    const child = dailyChildCost();
    if (child > 0) {
      p.cash -= child;
      parts.push("👶 ค่าเลี้ยงดูลูก −" + num(child) + " K$");
    }
    const study = typeof dailyStudyCost === "function" ? dailyStudyCost() : 0;
    if (study > 0) {
      p.cash -= study;
      parts.push("📚 ค่าเรียนรายวัน −" + num(study) + " K$");
    }
    p.lastDailyCosts = parts.join(" · ");
    p.note += (p.note ? " · " : "") + p.lastDailyCosts;
  }
  if (p.singleMomPending) {
    delete p.singleMomPending;
    p.singleMomPopup = true;
  }
  const theme = rollDayTheme();
  if (theme.id !== "normal") p.note += (p.note ? " · " : "") + theme.label + (theme.note ? " (" + theme.note + ")" : "");
  if (beforeRest > p.risk) p.note += (p.note ? " · " : "") + "พักผ่อน ⚠️ " + beforeRest + "% → " + p.risk + "%";
  p.beauty = clamp(p.beauty - 3 - rand(3) - (awake ? 8 + rand(5) : 0));
  const beforeEnergy = p.energy;
  p.energy = clamp(p.energy + (awake ? -8 - rand(5) : 15));
  if (!awake && p.energy > beforeEnergy) {
    p.note += (p.note ? " · " : "") + "❤️ +" + (p.energy - beforeEnergy);
  }
  p.pulledAllNighter = !!awake;
  if (awake && rand(100) < 30) {
    p.fainted=true;
    p.pulledAllNighter = false;
    p.energy = clamp(p.energy - 20);
    p.played = true;
    p.note = "อดนอนจนสลบ พลาดอีเวนต์วันนี้";
  }
  healthDay();
  if(p.rose){roseTick();if(p.done)return}
  if(typeof lifeMorning==="function")lifeMorning(locked);
  if(p.lovers.length)partnerDay();
  p.cash += partnerDailyCash();
  if (p.onlyfans && !locked && !noWork() && !p.fainted && typeof ofDailyIncome === "function") {
    const ofPay = ofDailyIncome();
    p.cash += ofPay;
    p.note += (p.note ? " · " : "") + "📸 ดาว OnlyFans +" + num(ofPay) + " K$";
  }
  if (!locked && p.sugar && p.sugar.daysLeft > 0) {
    const sPay = Number(p.sugar.daily || 3500);
    p.cash += sPay;
    p.sugar.daysLeft -= 1;
    p.note += (p.note ? " · " : "") + "💎 " + (p.sugar.name || "Sugar Daddy") + " โอนค่าเลี้ยงดู +" + num(sPay) + " K$" + (p.sugar.daysLeft > 0 ? " (เหลือ " + p.sugar.daysLeft + " วัน)" : " (ครบสัญญาแล้ว)");
    if (p.sugar.daysLeft <= 0) delete p.sugar;
  }
  if (!locked && typeof billSecretConnections === "function") billSecretConnections();
  if (!locked) {
    const showedCur = typeof maybeShowCurrencyNotice === "function" && maybeShowCurrencyNotice();
    if (typeof triggerDailyNotice === "function") setTimeout(() => triggerDailyNotice(), showedCur ? 5400 : 120);
  }
  if (!locked && typeof checkOnlyfansExpiry === "function") setTimeout(() => checkOnlyfansExpiry(), 550);
  if (!locked && typeof checkBudgetOfferEvent === "function") setTimeout(() => checkBudgetOfferEvent(), 600);
  if (!locked && typeof checkEarlySugarAndCrunch === "function") setTimeout(() => checkEarlySugarAndCrunch(), 700);
  if (!p.onlyfans && p.ofPastStart && !p.ofPastDone && p.day - p.ofPastStart >= 20) {
    p.ofPastDone = true;
    p.ofForgottenCutscene = true;
  }
  if (typeof maybeScheduleLifeEventOnAdvance === "function") maybeScheduleLifeEventOnAdvance();
  if (!locked && p.authFalloutPopup && typeof openAuthorityFalloutModal === "function") {
    const fp = p.authFalloutPopup;
    delete p.authFalloutPopup;
    setTimeout(() => openAuthorityFalloutModal(fp.lostNames, fp.cashLoss), 620);
  }
  if (!locked && p.corruptionPopup && typeof openCorruptionCaseModal === "function") {
    const cp = p.corruptionPopup;
    delete p.corruptionPopup;
    setTimeout(() => openCorruptionCaseModal(cp.j, cp.cost), 650);
  }
  if (p.loan && !locked) {
    const lender = p.loan.lender || "แก๊งทวงหนี้";
    if (p.day >= p.loan.dueDay) {
      const hasAutoClear = (typeof hasHighMafiaPartner === "function" && hasHighMafiaPartner()) || (typeof specialAuthorityLinks === "function" && specialAuthorityLinks().some((x) => x.isLover));
      if (hasAutoClear) {
        p.note += (p.note ? " · " : "") + "🛡️ เส้นสายระดับสูง/มาเฟียเคลียร์หนี้" + lender + " ครบกำหนดให้ฟรี 100%! (แบนกู้ 15 วัน)";
        p.loanBanUntil = p.day + 15;
        delete p.loan;
      } else if (p.cash >= p.loan.debt) {
        p.cash -= p.loan.debt;
        p.note += (p.note ? " · " : "") + lender + " หักหนี้ครบ " + num(p.loan.debt) + " K$";
        delete p.loan;
      } else if (typeof hasDarkPartner === "function" && hasDarkPartner()) {
        const missed = (p.loan.missed || 0) + 1;
        const rate = missed === 1 ? 1.2 : missed === 2 ? 1.35 : 1.5;
        p.loan.missed = missed;
        p.loan.debt = Math.round((p.loan.debt * rate) / 100) * 100;
        p.loan.dueDay = p.day + 5;
        p.risk = clamp((p.risk || 0) + 8);
        p.note += (p.note ? " · " : "") + "🕶️ สายโลกมืดช่วยกันไม่ให้โดนขายไต! หนี้ทบขั้น " + missed + " เป็น " + num(p.loan.debt) + " K$ (ขยายเวลา 5 วัน · ⚠️ +8%)";
      } else if (!p.loan.negotiated) {
        p.loan.negotiated = true;
        p.loan.debt = Math.round((p.loan.debt * 1.15) / 100) * 100;
        p.loan.dueDay = p.day + 15;
        p.note += (p.note ? " · " : "") + "🤝 คืนหนี้" + lender + " ไม่ทัน · ขอต่อรองยืดเวลาได้อีก 15 วัน (ยอดใหม่ " + num(p.loan.debt) + " K$ · ครบกำหนดวันที่ " + p.loan.dueDay + ")";
      } else {
        p.loan.dueDay = p.day + 5;
        p.risk = clamp((p.risk || 0) + 10);
        p.note += (p.note ? " · " : "") + "🚨 เกินกำหนดต่อรอง 15 วันหนี้" + lender + " (" + num(p.loan.debt) + " K$)";
        if (typeof openIdentityRebirthModal === "function") {
          setTimeout(() => openIdentityRebirthModal("🚨 คืนหนี้นอกระบบไม่ทัน (ครบกำหนดต่อรอง 15 วัน)", "เจ้าหนี้" + lender + " บุกทวงหนี้หนัก (" + num(p.loan.debt) + " K$) คุณต้องการเปลี่ยนบัตร ปชช. เริ่มชีวิตใหม่ หรือจะกัดฟันสู้ต่อ?", false), 220);
        }
      }
    } else {
      const dr = typeof defaultLoanConfig === "function" ? Number(defaultLoanConfig(cfg).dailyRisk ?? 4) : 4;
      p.risk = clamp(p.risk + dr);
      p.note += (p.note ? " · " : "") + lender + " เหลือ " + (p.loan.dueDay - p.day) + " วัน";
    }
  }
  clientDay(locked);
  if (typeof bizDay === "function") bizDay(locked);
  if (!locked && p.ev !== "jail") chooseEvent();
  const daysPerTier = Math.max(1, rule("days"));
  const expectedTier = Math.min(5, 1 + Math.floor(p.day / daysPerTier));
  if (!locked && expectedTier > p.tier && p.tier < 5) {
    p.tier++;
    p.iq = clamp(p.iq + 5);
    p.luck = clamp(p.luck + 3);
    upgrade = true;
  }
  unlockVenues();
  if (typeof enforceVenueDress === "function") enforceVenueDress();
  check();
}
function catchUp() {
  if (p.rate !== period()) {
    p.next = Date.now() + ((p.next - Date.now()) * period()) / p.rate;
    p.rate = period();
  }
  const previous=p.seatTotal||0;
  let n = 0;
  while (!p.done && Date.now() >= p.next && n < 100) {
    advance();
    n++;
  }
  if (n && !p.done) p.note = "ผ่านไป " + n + " วัน · " + p.note;
  if(n>1&&!p.done&&p.seatTotal>previous)p.note="ผ่านไป "+n+" วัน • ค่าประจำร้าน +"+num(p.seatTotal-previous)+" K$";
  return n;
}
function strike() {
  if (p.acc === 6 && p.charges > 0) {
    p.charges--;
    p.note += " · กำไลกันเตือน";
  } else {
    p.strikes++;
    p.note += " · ผิดชุด " + p.strikes + "/3";
  }
}
function act(i) {
  if (p.done || p.played || p.ev === "jail") return;
  if (p.ev === "lotto") return draw(i);
  const forced = forcedWorstChoice();
  if (forced >= 0 && i !== forced) return;
  if(forced < 0 && cfg.paths?.[p.ev] && (p.cash+eventOptions()[i][2]<0||!eventVisible()))return;
  if (staleStory()) {
    p.ev = "dm";
    p.played = true;
    delete p.workEventActive;
    render();
    return;
  }
  if(forced < 0 && p.ev==="exposure"&&(i===0&&!p.protection||i!==1&&noWork()))return;
  let [, label, m, r, a = 0, b = 0, c = 0, d = 0, end] = eventOptions()[i];
  if(p.ev==="wife_hunt"&&forced<0){
    if(i===0&&!canGuardWifeHunt())return;
    if(i===1&&p.cash<wifeHuntLawyerCost())return;
  }
  if(p.ev==="audit"){
    if(forced < 0 && p.cash+m<0)return;
    if(i===0)p.accountant=false;
  }
  p.played = true;
  delete p.workEventActive;
  delete p.eventTrack;
  p.cash += m;
  p.risk = clamp(p.risk + r);
  p.note = label + " · " + (m >= 0 ? "+" : "") + num(m) + " K$";
  [a, b, c, d].forEach((v, j) => {
    let k = ["energy", "iq", "luck", "beauty"][j];
    p[k] = clamp(p[k] + v);
  });
  if(cfg.paths?.[p.ev])lifeAct(chapter(),i);
  storyEffects(i);
  if (p.ev === "collision") clash(i);
  if (p.ev === "danger" && ![1, 2].includes(p.dress)) strike();
  if (end && p.day > 20) finish(end);
  check();
  render();
  sound(m > 0 ? "coin" : "alert");
}
function draw(i) {
  let tickets = cfg.tickets || [500, 2000, 5000, 15000];
  let cost = tickets[i];
  if (!cost || p.ticket || p.cash < cost || p.done || p.ev === "jail") return;
  const luckVal = Number(p.luck || 35);
  const luckBoost = Math.min(28, Math.max(0, (luckVal - 20) * 0.32)) + (hasMystic() ? 4 : 0);
  const baseTable = Array.isArray(cfg.lottery) && cfg.lottery.length && Array.isArray(cfg.lottery[0])
    ? cfg.lottery
    : [[1, 500], [5, 120], [14, 20], [25, 3], [55, 0]];
  const scaled = baseTable.map((row) => {
    const w = Number(row?.[0] || 0), mult = Number(row?.[1] || 0);
    const multBoost = mult >= 10 ? 1 + luckBoost * 0.035 : (mult > 0 ? 1 + luckBoost * 0.02 : 1);
    return [w * multBoost, mult];
  });
  let x = Math.random() * 100;
  let win = 0;
  for (const [w, mult] of scaled) {
    if ((x -= w) < 0) {
      win = mult;
      break;
    }
  }
  const luckBonusMult = win > 0 && luckVal >= 70 ? 1.25 : 1;
  const prize = win ? Math.round(cost * win * luckBonusMult) : 0;
  p.ticket = true;
  p.cash += prize - cost;
  p.luck = clamp(p.luck + 2);
  if (p.ev === "lotto") p.played = true;
  p.note =
    "🎟️ " +
    (win
      ? "ถูกรางวัล ×" + win + (luckBonusMult > 1 ? " (โบนัสดวงดี!)" : "") + " รับ " + num(prize) + " K$"
      : "ไม่ถูกรางวัล (🎲 " + luckVal + ")") +
    " · ค่าสลาก " +
    num(cost) + " K$";
  render();
  sound(win ? "lottery" : "tap");
  show("🎟️ ผลรางวัล", "<h2>" + p.note + "</h2>");
}
