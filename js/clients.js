// One decision per adult client per game day. Keep existing installment ledgers.
const clientNames = [
  "ภพ",
  "นัท",
  "วิน",
  "นนท์",
  "ต้น",
  "เจ",
  "ก้อง",
  "บาส",
  "เอก",
  "บอย",
  "เคน",
  "พีท",
  "มิกซ์",
  "ซัน",
];
const venueRequests = [
  ["ไปนั่งดื่มกับเสี่ยไหม?", 850, 5],
  ["ไปกินเหล้าด้วยกันไหม?", 700, 4],
  ["ขอชนแก้วหน่อยนะ", 450, 2],
  ["ขอกอดหน่อยได้ไหม?", 600, 4],
  ["ขอหอมแก้มทีนะ", 750, 6],
  ["ขอจกหน่อยได้ไหม?", 900, 8],
  ["ขอจับมือคุยข้างๆ นะ", 400, 2],
  ["ขอโอบเอวถ่ายรูปหน่อย", 550, 4],
  ["ขอซบไหล่หน่อยนะ", 500, 3],
  ["ขอป้อนเครื่องดื่มให้หน่อย", 550, 3],
  ["ขอกระซิบใกล้ๆ หูหน่อย", 600, 4],
  ["ขอจับแก้มเล่นหน่อยนะ", 500, 3],
  ["ขอลูบผมหน่อยได้ไหม?", 450, 3],
  ["ขอโอบไหล่ชวนคุยนะ", 550, 4],
  ["ขอนั่งเบียดข้างๆ นะ", 650, 5],
  ["ขอลูบมือหน่อยนะ", 500, 3],
  ["ขอดึงมานั่งตักหน่อย", 850, 7],
  ["ขอจับเอวตอนรินเหล้านะ", 700, 5],
  ["ขอคลอเคลียใกล้ๆ หน่อย", 800, 6],
  ["ขอป้อนผลไม้ปากต่อปากนะ", 750, 6],
  ["ให้ทิปหนักแลกจับขาได้ไหม?", 950, 8],
  ["ขอให้คล้องคอถ่ายคลิปหน่อย", 800, 7],
  ["ขอกอดจากด้านหลังนะ", 750, 6],
  ["ขอจุ๊บมือหน่อยนะ", 550, 4],
  ["ขอพิงหลังตอนร้องเพลงนะ", 600, 4],
];
const requests = [
  ["ชั่วคราวไหม?", 1400, 4],
  ["ค้างคืนได้ไหม?", 3200, 13],
  ["ออกคู่ได้ไหม?", 2400, 8],
  ["ออกเดี่ยวไหม?", 1200, 3],
  ["มีแบบสวิงไหม?", 4100, 18],
  ["มีแบบ SM ไหม?", 4500, 21],
  ["คืนนี้ว่างไหม?", 1600, 5],
  ["ไปทานข้าวไหม?", 1500, 3],
  ["งานเลี้ยงส่วนตัว", 2600, 9],
  ["นั่งคุยเป็นเพื่อน", 1300, 3],
  ["จองคิว 2 ชม.", 1800, 6],
  ["ไปต่างจังหวัดไหม?", 3600, 14],
];
let focusedDM = null;
let focusedLoan = false;
const riskyDM = [
  ["เอ · ทรงเอ", "ไปงานดึกไหม?", 7000, 26, 8],
  ["บิ๊ก · เด็กแว้น", "ไปซิ่งกันไหม?", 6200, 24, 7],
  ["เสือ · นักเลง", "ไปคุมงานไหม?", 8500, 32, 10],
  ["นักการเมืองระดับสูง", "งานเลี้ยงส่วนตัว", 9500, 28, 14],
  ["เจ๊มด · เจ้ามือ", "รับแขกในบ่อน", 7800, 29, 9],
  ["แม็ก · สายซิ่ง", "ทริปดึกนอกเมือง", 6800, 25, 6],
];
const goldenDM = [
  ["ริน · โปรดิวเซอร์", "ถ่ายโฆษณา", 5600, 2, 12],
  ["ภพ · เจ้าของแบรนด์", "เปิดตัวสินค้า", 6000, 1, 0],
  ["วิน · ผู้จัดงาน", "พิธีกรงาน VIP", 5200, 2, 2],
  ["แพร · ครีเอทีฟ", "ถ่ายแบบนิตยสาร", 5800, 2, 5],
];
const referralsDM = [
  ["ฟ้า · เอเจนซี", "ถ่ายแคมเปญ", 4800, 3, 13],
  ["เก้า · ผู้จัดการ", "พรีเซนเตอร์", 5400, 3, 5],
  ["ลิน · อีเวนต์", "พิธีกรงานใหม่", 4600, 2, 1],
  ["นัท · ออร์แกไนซ์", "ต้อนรับแขก VIP", 5100, 2, 4],
];
const sugarDM = [
  ["เสี่ยอสังหาฯ · เพนต์เฮาส์", "คืนนี้ไปดูห้องใหม่กันไหม เดี๋ยวเสี่ยโอนค่าดูแลให้", 18000, 10, "assets/npcs/sugar_daddy_1.jpg"],
  ["เสี่ยเจ้าของคลับ · ดินเนอร์ VIP", "แต่งตัวสวยๆ ไปนั่งข้างเสี่ยคืนนี้ มีทิปหนักให้แน่นอน", 22000, 12, "assets/npcs/sugar_daddy_2.jpg"],
  ["เสี่ยนำเข้าสินค้า · เปย์ไม่อั้น", "อยากได้อะไรเดี๋ยวเสี่ยรูดให้ ขอแค่แวะมาเจอกันตามนัด", 15000, 8, "assets/npcs/sugar_daddy_3.jpg"],
  ["เสี่ยสายเทา · เรือยอชต์ส่วนตัว", "คืนนี้ลงเรือยอชต์กับเสี่ยไหม เงินสดวางรออยู่บนโต๊ะแล้ว", 28000, 16, "assets/npcs/sugar_daddy_1.jpg"],
  ["เสี่ยผู้มีอิทธิพล · ส่งเสียเต็มตัว", "ไม่ต้องเหนื่อยแล้ว มาอยู่ในการดูแลของเสี่ย เดี๋ยวดูแลให้ทั้งหมด", 35000, 20, "assets/npcs/sugar_daddy_2.jpg"],
];
function specialDM(ledger,kind,index,options) {
  const [name,ask,rate,baseRisk,portrait]=options[index];
  const risk = Number(baseRisk || 0) + 15;
  const id=({danger:10000,gold:20000,referral:30000,sugar:35000})[kind]+index;
  const slot=rand(ledger.offers.length+1);
  const isImg=typeof portrait==="string";
  ledger.offers.splice(slot,0,{id,kind:kind==="sugar"?"gold":kind,index,name,ask,rate,risk,portrait:isImg?0:portrait,img:isImg?portrait:""});
}
function offerEnergyCost(o) {
  const isDark = o?.track === "grey_under" || o?.kind === "danger";
  if (isDark) return p?.loan ? 16 : 10;
  return p?.loan ? 8 : 4;
}
function scheduleDM(ledger) {
  // Roll once per day. Keep pre-update offers and all saved answers intact.
  const playable=!p.done && p.ev!=="jail";
  if(playable && (p.day===1 || rand(100)<60))
    specialDM(ledger,"danger",rand(riskyDM.length),riskyDM);
  if(playable && ledger.referral!=null) {
    specialDM(ledger,"referral",ledger.referral,referralsDM);
    delete ledger.referral;
  } else if(playable && p.day-(ledger.lastGold??-99)>=4 && rand(100)<8+(p.luck>95?20:0)+(p.lovers?.length?(hasMystic()?4:0)+hasPair(8):0)) {
    specialDM(ledger,"gold",rand(goldenDM.length),goldenDM);
    ledger.lastGold=p.day;
  }
  if(playable && p.beauty>=80 && p.luck>=80 && rand(100)<30) {
    specialDM(ledger,"sugar",rand(sugarDM.length),sugarDM);
  }
}
function kindLabel(o) {
  return o.kind==="danger"?"⚠ งานเสี่ยงสูง":o.kind==="gold"?"✦ งานทอง • มีคนแนะนำงานต่อ":o.kind==="referral"?"◆ งานจากคนแนะนำ":"";
}
function getKalalandTrackLogo(trackKey) {
  const tr = (cfg?.kalalandTracks || []).find((t) => t.trackKey === trackKey);
  return tr ? tr.logo : "🎭";
}

const BIZ_HINT_BY_CAT = {
  gov_state: "ช่องทางแนะนำ: โครงการภาครัฐ / เลานจ์ VIP",
  corp: "ช่องทางแนะนำ: ธุรกิจเอกชน / คลินิกและสถาบัน",
  craft_contractor: "ช่องทางแนะนำ: โกดังรับเหมาและขนส่ง",
  media_trend: "ช่องทางแนะนำ: เพจข่าวและสตูดิโอไลฟ์สด",
  faith: "ช่องทางแนะนำ: สำนักวัตถุมงคลและตำหนักพยากรณ์",
  grey_under: "ช่องทางแนะนำ: สินเชื่อและเครือข่ายใต้ดิน",
};

function drawGenderedNpcName(gender = "male", usedSet = new Set()) {
  const pool = gender === "female"
    ? (cfg?.npcNamesFemale?.length ? cfg.npcNamesFemale : FEMALE_NPC_NAMES)
    : (cfg?.npcNamesMale?.length ? cfg.npcNamesMale : clientNames);
  for (let tries = 0; tries < 30; tries++) {
    const candidate = pool[rand(pool.length)];
    if (!usedSet.has(candidate)) {
      usedSet.add(candidate);
      return candidate;
    }
  }
  const fallback = pool[rand(pool.length)];
  usedSet.add(fallback);
  return fallback;
}
function drawUniqueNpcName(usedSet) {
  return drawGenderedNpcName("male", usedSet);
}

const FEMALE_NPC_BY_TRACK = {
  gov_state: ["assets/npcs/f_gov_state_1.png","assets/npcs/f_gov_state_2.png","assets/npcs/f_gov_state_3.png","assets/npcs/f_gov_state_4.png","assets/npcs/f_gov_state_5.png"],
  corp: ["assets/npcs/f_corp_1.png","assets/npcs/f_corp_2.png","assets/npcs/f_corp_3.png","assets/npcs/f_corp_4.png","assets/npcs/f_corp_5.png"],
  craft_contractor: ["assets/npcs/f_craft_contractor_1.png","assets/npcs/f_craft_contractor_2.png","assets/npcs/f_craft_contractor_3.png","assets/npcs/f_craft_contractor_4.png","assets/npcs/f_craft_contractor_5.png"],
  media_trend: ["assets/npcs/f_media_trend_1.png","assets/npcs/f_media_trend_2.png","assets/npcs/f_media_trend_3.png","assets/npcs/f_media_trend_4.png","assets/npcs/f_media_trend_5.png"],
  faith: ["assets/npcs/f_faith_1.png","assets/npcs/f_faith_2.png","assets/npcs/f_faith_3.png","assets/npcs/f_faith_4.png","assets/npcs/f_faith_5.png"],
  grey_under: ["assets/npcs/f_grey_under_1.png","assets/npcs/f_grey_under_2.png","assets/npcs/f_grey_under_3.png","assets/npcs/f_grey_under_4.png","assets/npcs/f_grey_under_5.png"]
};
const FEMALE_NPC_PORTRAITS = Object.values(FEMALE_NPC_BY_TRACK).flat();
function pickFemaleNpcPortrait(trackKey, rankTier = 1, excludeSrc = "") {
  const arr = FEMALE_NPC_BY_TRACK[trackKey] || FEMALE_NPC_PORTRAITS;
  const idx = Math.max(0, Math.min(arr.length - 1, (Number(rankTier) || 1) - 1));
  if (arr[idx] && arr[idx] !== excludeSrc && rand(100) < 65) return arr[idx];
  const pool = arr.filter((s) => s !== excludeSrc);
  return pool.length ? pool[rand(pool.length)] : arr[0];
}
const FEMALE_NPC_NAMES = [
  "แพรวา","พริม","พลอย","พาย","พิม","แพม","แพร","พราว","มิ้นท์","มายด์",
  "มิว","มุก","เมย์","โมจิ","มิน","มะปราง","น้ำหวาน","น้ำฝน","น้ำตาล","น้ำผึ้ง",
  "ใบเฟิร์น","ใบเตย","ข้าวหอม","ฟ้าใส","ฝ้าย","จูน","จอย","เจน","นุ่น","แนน",
  "เนย","ส้ม","กวาง","ชมพู่","ทับทิม","บัว","เบลล์","แป้ง","พิ้งค์","ลิลลี่",
  "เจ๊หมวย","เจ๊นก","เจ๊แหม่ม","เจ๊ดา","มาดาม","เอมี่","เอวา","ไอซ์","อิง","ริน"
];

function offerRelationshipLabel(o) {
  const loverMatch = (p.lovers || []).find((j) => {
    const c = typeof career === "function" ? career(j) : null;
    return c && (c.rawId === o.rawCareerId || c.track === o.track);
  });
  if (loverMatch !== undefined) {
    const lnk = p.links?.[loverMatch];
    const relLv = Math.min(5, p.levels?.[loverMatch] || 0);
    return (lnk?.kind === "lover" ? "❤️ คนวงใน" : "💕 เส้นสาย") + " +" + relLv + "/5";
  }
  const paidBefore = (p.clients?.paid || []).some((x) => x.id === o.id) || (p.clients?.venuePaid || []).some((x) => x.track === o.track);
  return paidBefore ? "🤝 ลูกค้าคุ้นเคย" : "👤 ผู้ติดต่อใหม่";
}

function makeKalalandOffers(count = 5) {
  const allPool = (cfg?.kalalandCareers || []).filter((c) => c && c.enabled !== false);
  if (!allPool.length) return [];
  // Anti-inflation progression cap: gate high-tier payouts by day/tier
  const maxRank = p.day <= 3 ? 2 : p.day <= 10 ? 3 : p.day <= 20 ? 4 : 5;
  const tiered = allPool.filter((c) => (c.rankTier || 1) <= maxRank);
  const pool = tiered.length >= count ? tiered : allPool;
  const shuffled = typeof shuffleArray === "function" ? shuffleArray([...pool]) : [...pool];
  const darkLureOn = !!(p?.darkLureUntil && (p.day || 1) < p.darkLureUntil);
  if (darkLureOn) {
    shuffled.sort((a, b) => {
      const ad = a.category === "grey_under" ? 1 : 0;
      const bd = b.category === "grey_under" ? 1 : 0;
      return rand(100) < 30 ? (bd - ad) : 0;
    });
  }
  const st = typeof studyLadderTier === "function" ? studyLadderTier() : { tier: 0, goldChanceBonus: 0 };
  const whiteTracks = ["gov_state", "corp", "media_trend"];
  if (st.tier >= 1) {
    shuffled.sort((a, b) => {
      const aw = whiteTracks.includes(a.category) ? 1 : 0;
      const bw = whiteTracks.includes(b.category) ? 1 : 0;
      return rand(100) < (st.goldChanceBonus || 15) ? (bw - aw) : 0;
    });
  }
  const usedNames = new Set();
  const femaleChance = ["male", "tomboy", "lesbian"].includes(p?.gender) ? 60 : 50;
  return shuffled.slice(0, count).map((c, idx) => {
    const rawRole = (c.speechNames && c.speechNames[0]) || "คนในพื้นที่";
    const cleanRole = rawRole.includes("·") ? rawRole.split("·").pop().trim() : rawRole.trim();
    const isFemale = rand(100) < femaleChance;
    const npcGender = isFemale ? "female" : "male";
    const personName = drawGenderedNpcName(npcGender, usedNames);
    const imgSrc = isFemale
      ? pickFemaleNpcPortrait(c.category, c.rankTier || 1)
      : (c.avatarImage && !c.avatarImage.startsWith("blob:") ? c.avatarImage : "assets/npcs/face_01.png");
    const baseRate = Number(c.cash || 1000);
    // Smooth anti-inflation curve for very high cash offers
    const balancedRate = baseRate > 4500 ? Math.round((4500 + (baseRate - 4500) * 0.55) / 50) * 50 : baseRate;
    const isStudyGold = st.tier >= 1 && whiteTracks.includes(c.category) && Number(c.riskDelta || 0) < 8 && rand(100) < (st.goldChanceBonus || 0);
    return {
      id: 50000 + idx,
      kind: (c.rankTier >= 4 || isStudyGold) ? "gold" : (Number(c.riskDelta || 0) >= 8 ? "danger" : "normal"),
      npcGender: isFemale ? "female" : "male",
      personName,
      roleName: cleanRole,
      name: personName + " · " + cleanRole,
      ask: c.speech || "",
      rate: balancedRate,
      risk: Math.max(1, Number(c.riskDelta || 2)),
      bizHint: BIZ_HINT_BY_CAT[c.category] || "ช่องทางแนะนำ: ขยายคอนเนคชั่นธุรกิจ",
      statEffect: c.statEffect || null,
      track: c.category,
      trackLogo: getKalalandTrackLogo(c.category),
      img: imgSrc,
      rawCareerId: c.id,
    };
  });
}

function makeVenueOffers() {
  return makeKalalandOffers(4 + (p.pulledAllNighter ? 2 : 0)).map((o, i) => ({
    ...o,
    id: 40000 + i,
    kind: "venue",
  }));
}

function book() {
  if (!p.clients) p.clients = { jobs: [], paid: [] };
  const ledger = p.clients;
  if (ledger.date !== p.day) {
    ledger.date = p.day;
    ledger.answers = {};
    ledger.venueAnswers = {};
    ledger.venueOffers = makeVenueOffers();
    const targetOffers = Math.max(3, Math.min(6, 4 + rand(3) + (p.pulledAllNighter ? 2 : 0) + (typeof currentTheme === "function" && currentTheme().id === "quiet" ? -1 : 0)));
    ledger.offers = makeKalalandOffers(targetOffers);
    if (p.rose && roseDay() >= 15) ledger.offers = ledger.offers.slice(0, roseDay() >= 25 ? 0 : roseDay() >= 20 ? 1 : 2);
  }
  return ledger;
}
function clientDay(locked) {
  const ledger = book();
  ledger.jobs = ledger.jobs.filter((job) => job.until >= p.day);
  if (noWork() || locked || p.played || p.energy <= 0 || p.ev === "jail") return;
  for (const job of ledger.jobs) {
    if (job.last >= p.day) continue;
    job.last = p.day;
    p.cash += job.rate;
    ledger.paid.push({ day: p.day, id: job.id, amount: job.rate });
  }
}
function todayPay() {
  return book()
    .paid.filter((r) => r.day === p.day)
    .reduce((total, r) => total + r.amount, 0);
}
function clientIcon(o){
 let src = o.img || "";
 if (src.startsWith("blob:") || !src) {
  const c = (cfg?.kalalandCareers || []).find((x) => x.id === o.rawCareerId);
  src = (c && c.avatarImage && !c.avatarImage.startsWith("blob:")) ? c.avatarImage : "assets/npcs/face_01.png";
 }
 if(src)return '<img class="head" src="'+esc(src)+'" alt="" style="object-fit:cover" onerror="this.onerror=null;this.src=\'assets/npcs/face_01.png\'">'
 return '<div class="head markNPC">'+esc(o.trackLogo||getKalalandTrackLogo(o.track))+'</div>'
}
function clientName(id) {
  const special=(p.clients.offers.find(o=>o.id===id)||p.clients.venueOffers?.find(o=>o.id===id))?.name;
  if(special)return special;
  return (
    (cfg.names?.[id]||clientNames[id]||"ลูกค้า") +
    " · " +
    (id === 2 && cfg.jobs[id] === "หมอ" ? "หมอ" : cfg.jobs[id])
  );
}
function effectiveOfferRisk(offer) {
 if (!offer) return 0;
 const themeRiskMult = typeof currentTheme === "function" ? currentTheme().riskMult : 1;
 const prisonRiskMult = (p.riskDoubleUntil && p.day < p.riskDoubleUntil) ? 2 : 1;
 const darkLureOn = !!(p?.darkLureUntil && (p.day || 1) < p.darkLureUntil);
 const isRealDark = offer.track === "grey_under" || offer.kind === "danger";
 const base = Number(offer.risk || 0);
 const lureExtra = (darkLureOn && isRealDark) ? Math.round(base * 0.6) + 4 : 0;
 return Math.max(1, Math.round((base + lureExtra) * themeRiskMult * prisonRiskMult));
}
const STREET_HUSTLER_JOBS = [
 { title: "📦 ขนห่อของลึกลับข้ามซอย", line: "เงินใกล้หมดแล้วใช่ไหม? ช่วยหิ้วห่อนี้ไปส่งท้ายซอยให้หน่อย งานง่ายๆ ไม่กี่นาทีได้เงินสดเลย", pay: 4200, risk: 4, energy: 6 },
 { title: "🔓 ลักเล็กขโมยน้อยโกดังเก่า", line: "คืนนี้ยามโกดังเผลอ แค่เข้าไปหยิบอะไหล่มาขายต่อ รับเงินสดทันที ไม่ต้องกลัว", pay: 3400, risk: 3, energy: 6 },
 { title: "👀 ยืนดูต้นทางให้แก๊งส่งของ", line: "แค่ยืนดูต้นทางหน้าปากซอยครึ่งชั่วโมง ถ้าเห็นรถสายตรวจก็ส่งซิก เอาไปเลยเงินด่วน", pay: 2800, risk: 3, energy: 5 },
 { title: "📦 ปล่อยของหนีภาษีหลังตลาด", line: "มีของหลุดด่านมาล็อตเล็กๆ ช่วยปล่อยให้หน่อย พี่แบ่งส่วนต่างให้สดๆ ตอนนี้เลย", pay: 4800, risk: 4, energy: 6 },
 { title: "💳 รับจ้างกดเงินบัญชีผ่านมือ", line: "ช็อตอยู่ล่ะสิ? แค่ไปกดเงินตู้หน้าซอยแล้วเอามาส่ง ได้ค่าเหนื่อยทันที ไม่มีใครรู้หรอก", pay: 5200, risk: 5, energy: 6 },
 { title: "🏍️ วิ่งส่งของกลางดึก", line: "มีลูกค้าด่วนสั่งของกลางดึก ช่วยแว้นไปส่งแทนที เสี่ยงนิดเดียวแต่ได้เงินสดไปประทังชีวิต", pay: 3800, risk: 4, energy: 6 },
];
function streetHustlerLowCashThreshold() {
 const nextDayEst = (typeof dailyDormCost === "function" ? dailyDormCost() : 800) + (typeof dailyPersonalCost === "function" ? dailyPersonalCost() : 600) + (typeof dailyChildCost === "function" ? dailyChildCost() : 0) + (typeof dailyStudyCost === "function" ? dailyStudyCost() : 0);
 return Math.max(4500, Math.round(nextDayEst * 1.5));
}
function isStreetHustlerVisible() {
 if (!p || p.done || p.ev === "jail") return false;
 if (p.streetHustlerDay === p.day) return false;
 return (p.cash || 0) < streetHustlerLowCashThreshold();
}
function openStreetHustlerModal() {
 if (catchUp()) return render();
 if (!isStreetHustlerVisible()) return;
 if (p.streetHustlerIdx == null || p.streetHustlerIdxDay !== p.day) {
  p.streetHustlerIdx = rand(STREET_HUSTLER_JOBS.length);
  p.streetHustlerIdxDay = p.day;
 }
 const job = STREET_HUSTLER_JOBS[p.streetHustlerIdx % STREET_HUSTLER_JOBS.length];
 const canWork = (p.energy || 0) > job.energy;
 show(
  "🚬 งานลับข้างซอย (เงินด่วน)",
  '<div class="bizRoomBanner" style="background-image:linear-gradient(rgba(16,12,20,.6),rgba(8,10,20,.95)),url(\'assets/pvp/room_grey_under.jpg\');background-size:cover;background-position:center;border-radius:14px;padding:12px;border:1.5px solid #94a3b8;">' +
   '<div style="display:flex;align-items:center;gap:12px;margin-bottom:10px;">' +
    '<img src="assets/npcs/street_hustler.jpg" alt="" style="width:74px;height:74px;border-radius:50%;object-fit:cover;border:2.5px solid #f59e0b;flex-shrink:0;">' +
    '<div style="text-align:left;"><strong style="color:#fde68a;font-size:15px;">🚬 ไอ้จ้อนข้างซอย · ' + esc(job.title) + '</strong><div style="font-size:12px;color:#e2e8f0;margin-top:3px;line-height:1.45;">"' + esc(job.line) + '"</div></div>' +
   '</div>' +
   '<div class="pvpInfoCard" style="margin-bottom:10px;">' +
    '<div>💰 ค่าจ้างเงินด่วน: <b style="color:#4ade80;">+' + num(job.pay) + ' K$</b> · ❤️ −' + job.energy + ' · ⚠️ +' + job.risk + '% (เสี่ยงน้อย)</div>' +
    '<div style="font-size:11.5px;color:#fca5a5;margin-top:4px;">🕶️ คำเตือน: รับงานนี้จะดึงดูดพวกสายมืดให้เข้ามาง่ายขึ้น <b>+30%</b> (นาน 10 วัน) และเมื่อเจอสายมืดจริงความเสี่ยงจะพุ่งแรงขึ้น!</div>' +
   '</div>' +
   '<div class="pvpTwoBtn">' +
    button("✕ ไม่ยุ่งดีกว่า", "resolveStreetHustler(false)", false, "") +
    button("✓ รับงาน (+" + num(job.pay) + " K$)", "resolveStreetHustler(true)", !canWork, "gold") +
   '</div>' +
  '</div>'
 );
}
function resolveStreetHustler(accept) {
 if (catchUp()) return render();
 if (!p || p.done || p.ev === "jail") return;
 const job = STREET_HUSTLER_JOBS[(p.streetHustlerIdx || 0) % STREET_HUSTLER_JOBS.length];
 p.streetHustlerDay = p.day;
 if (accept) {
  if ((p.energy || 0) <= job.energy) return gameNotice("❤️ อดทนไม่พอ");
  p.cash += job.pay;
  p.energy = clamp((p.energy || 0) - job.energy);
  const prisonMult = (p.riskDoubleUntil && p.day < p.riskDoubleUntil) ? 2 : 1;
  p.risk = clamp((p.risk || 0) + job.risk * prisonMult);
  p.darkLureUntil = Math.max(p.day || 1, p.darkLureUntil || 0) + 10;
  p.roughJobs = (p.roughJobs || 0) + 1;
  p.note = "🚬 ทำ" + job.title + " รับ +" + num(job.pay) + " K$ · ⚠️ +" + (job.risk * prisonMult) + "% · 🕶️ ดึงดูดสายมืด +30% (10 วัน)";
  sound("coin");
 } else {
  p.note = "🚬 ปฏิเสธงานลับจากไอ้จ้อนข้างซอยแล้ว";
 }
 modal.close();
 check();
 save();
 render();
}
function workPay(o){
 const themeMult=typeof currentTheme==="function"?currentTheme().payMult:1;
 const statType=p?.statType||(p?.gender==="male"?"male":"female");
 const idObj=(typeof cfg!=="undefined"&&Array.isArray(cfg?.identities))?cfg.identities.find(x=>x.id===p?.gender):null;
 const bonusPct=Number.isFinite(Number(p?.incomeBonusPct))?Number(p.incomeBonusPct):(idObj&&Number.isFinite(Number(idObj.incomeBonusPct))?Number(idObj.incomeBonusPct):(statType==="male"?0:10));
 const genderMult=Math.max(0.5,1+bonusPct/100);
 const trackSynergy=p?.startTrack&&o?.track===p.startTrack?1.08:1.0;
 const earlyBoost=(p?.day||1)<=10?1.45:((p?.day||1)<=15?1.25:1.0);
 const st=typeof studyLadderTier==="function"?studyLadderTier():{payBonusPct:0};
 const studyMult=1+(Number(st.payBonusPct||0)/100);
 return Math.floor(o.rate*(1+(p.lovers?.length?hasPair(5):0)/100)*themeMult*genderMult*trackSynergy*earlyBoost*studyMult)
}
function currentOffers() {
  if (noWork() || p.done || p.ev === "jail") return [];
  const ledger = book();
  if (p.venue) {
    ledger.venueAnswers ??= {};
    ledger.venueOffers ??= makeVenueOffers();
    return ledger.venueOffers.filter((o) => !ledger.venueAnswers[o.id]);
  }
  return ledger.offers.filter((o) => !ledger.answers[o.id]);
}
function drawGauge(delta = 0) {
  const wealthGoal = Number(cfg?.wealthGoal || 500000);
  const bonusWealth = Number(p.communityWealth || 0) - Number(p.gloryPenalty || 0);
  const freezeLeft = p.wealthFreezeUntil ? Math.max(0, p.wealthFreezeUntil - p.day) : 0;
  const wealthPct = freezeLeft > 0 ? 0 : Math.max(0, Math.min(100, Math.round((Math.max(0, p.cash || 0) / wealthGoal) * 100 + bonusWealth)));
  if ($("wealth")) {
    html(
      "wealth",
      "<span>💎 มั่งคั่ง " +
        wealthPct +
        "%" +
        (freezeLeft > 0 ? " (🔒 " + freezeLeft + "วัน)" : "") +
        '</span><div class="track" role="meter" aria-label="มั่งคั่ง" aria-valuemin="0" aria-valuemax="100" aria-valuenow="' +
        wealthPct +
        '"><div class="wealth-now" style="width:' +
        wealthPct +
        '%"></div></div>',
    );
  }
  const doubleLeft = p.riskDoubleUntil ? Math.max(0, p.riskDoubleUntil - p.day) : 0;
  const effDelta = doubleLeft > 0 ? delta * 2 : delta;
  const gain = Math.min(100 - p.risk, effDelta);
  html(
    "risk",
    "<span>⚠ เสี่ยง " +
      p.risk +
      "%" +
      (doubleLeft > 0 ? " (×2 · " + doubleLeft + "วัน)" : "") +
      '</span><div class="track" role="meter" aria-label="เสี่ยง" aria-valuemin="0" aria-valuemax="100" aria-valuenow="' +
      p.risk +
      '"><div class="risk-now" style="width:' +
      p.risk +
      '%"></div><div class="risk-ghost" style="left:' +
      p.risk +
      "%;width:" +
      gain +
      '%"></div></div>',
  );
}
function privateInvite(o){
  if(!o)return "";
  const details=[o.name||cfg.jobs[o.id],o.ask].join(" ");
  if(/นักการเมืองระดับสูง|รัฐมนตรี|นักการเมืองชั้นนำ/.test(details))return "งานรับรองนักการเมืองระดับสูง";
  return /(?:^|[^a-z])s\s*(?:&|and)?\s*m(?![a-z])|เอสเอ็ม/i.test(details)?"คำเชิญงาน S&M":"";
}
function drawDM() {
  if (typeof isBizMode === "function" && isBizMode()) return drawBizDM();
  const offers = currentOffers(),
    selected = offers.find((o) => o.id === focusedDM);
  const invite=privateInvite(selected);
  $("scene").dataset.invite=invite;
  const selEffRisk = selected ? effectiveOfferRisk(selected) : 0;
  drawGauge(selEffRisk);
  const lc = typeof defaultLoanConfig === "function" ? defaultLoanConfig(cfg) : { enabled: true, amount: 20000, triggerCash: 5000 };
  const nextDayEst = (typeof dailyDormCost === "function" ? dailyDormCost() : 800) + (typeof dailyPersonalCost === "function" ? dailyPersonalCost() : 600) + (typeof dailyChildCost === "function" ? dailyChildCost() : 0) + (typeof dailyStudyCost === "function" ? dailyStudyCost() : 0);
  const lowCashLimit = Math.max(Number(lc.triggerCash ?? 5000), Math.round(nextDayEst * 1.6));
  const showLoan = !p.done && p.ev !== "jail" && (!!p.loan || (lc.enabled !== false && p.cash < lowCashLimit));
  if (!showLoan) focusedLoan = false;
  const lenderObj = showLoan && typeof currentLenderObj === "function" ? currentLenderObj() : { name: "💸 เจ้าหนี้นอกระบบ", img: "" };
  const lender = lenderObj.name;
  const loanArt = lenderObj.img ? '<img class="head" src="' + esc(lenderObj.img) + '" alt="" style="object-fit:cover">' : npc(14);
  const loanHtml = showLoan ? (
    '<button type="button" class="msg loan-msg' + (focusedLoan ? " active" : "") + '" onclick="selectLoanBubble()">' +
    loanArt + (p.loan
      ? '<span><strong>' + esc(lender) + '</strong><span>ทวงหนี้ · เหลือ ' + Math.max(0, p.loan.dueDay - p.day) + ' วัน</span><b>−' + num(p.loan.debt) + ' K$</b></span>'
      : '<span><strong>' + esc(lender) + '</strong><span>ขาดเงิน? กู้ด่วนไหม</span><b>+' + num(lc.amount || 20000) + ' K$</b></span>') + '</button>'
  ) : "";
  $("dmAnswer").dataset.kind=focusedLoan?"loan":(selected?.kind||"normal");
  $("receipt").hidden = true;
  $("dmAnswer").hidden = !selected && !focusedLoan;
  $("dmList").classList?.toggle("picked",!!selected||focusedLoan);
  const brokerHtml = (typeof isDarkBrokerHere === "function" && isDarkBrokerHere())
    ? '<button type="button" class="msg dm-gold" onclick="openDarkBrokerModal()">' +
      '<img class="head" src="assets/npcs/vip_broker.jpg" alt="" style="object-fit:cover">' +
      '<span><strong>🕶️ นายหน้าโลกมืด</strong><span>มีดีลลับสายพิเศษ 30%</span><b>✦ กดคุย</b></span></button>'
    : "";
  const hustlerHtml = isStreetHustlerVisible()
    ? '<button type="button" class="msg dm-danger" onclick="openStreetHustlerModal()">' +
      '<img class="head" src="assets/npcs/street_hustler.jpg" alt="" style="object-fit:cover">' +
      '<span><strong>🚬 ไอ้จ้อนข้างซอย</strong><span>ช็อตเหรอ? มีงานด่วนให้ทำ</span><b>⚡ กดดู</b></span></button>'
    : "";
  html(
    "dmList",
    loanHtml + brokerHtml + hustlerHtml + offers
      .map((o) => {
        const pos = (o.kind === "venue" ? book().venueOffers : book().offers).indexOf(o),
          active = selected === o;
        return (
          '<button class="msg slot' +
          pos + " dm-"+(o.kind||"normal") +
          (clientName(o.id).length > 14 ? " long-name" : "") +
          (active ? " active" : "") +
          '" aria-pressed="' +
          active +
          '" onclick="selectDM(' +
          o.id +
          ')">' +
          clientIcon(o) +
          "<span><strong>" +
          esc(clientName(o.id)) +
          "</strong><span>" +
          esc(p.rose&&roseDay()>=4&&pos===0?"สุขภาพเป็นไงบ้าง?":o.ask) +
          "</span><b>" +
          (o.kind==="danger"?"⚠ ":o.kind==="gold"?"✦ ":o.kind==="referral"?"◆ ":"") + num(workPay(o)) +
          " K$</b></span></button>"
        );
      })
      .join(""),
  );
  if (focusedLoan) {
    loanBubble();
  } else if (selected) {
    const energyCost = offerEnergyCost(selected);
    const relTag = offerRelationshipLabel(selected);
    const stIconMap = { endurance: "❤️", intelligence: "🧠", luck: "🎲", charm: "✨" };
    const extraStat = selected.statEffect && selected.statEffect.delta
      ? " · " + (stIconMap[selected.statEffect.stat] || "✨") + " " + (selected.statEffect.delta > 0 ? "+" : "") + selected.statEffect.delta
      : "";
    const selPos = (selected.kind === "venue" ? book().venueOffers : book().offers).indexOf(selected);
    const circleSide = (selPos >= 0 && selPos % 2 === 1) ? "side-left" : "side-right";
    let npcCircleSrc = selected.img || "";
    if (!npcCircleSrc || npcCircleSrc.startsWith("blob:")) {
      const cObj = (cfg?.kalalandCareers || []).find((x) => x.id === selected.rawCareerId);
      npcCircleSrc = (cObj && cObj.avatarImage && !cObj.avatarImage.startsWith("blob:")) ? cObj.avatarImage : "assets/npcs/face_01.png";
    }
    const trIconHtml = selected.track && typeof trackIconHtml === "function" ? trackIconHtml(selected.track, 30) + " " : "";
    html(
      "dmAnswer",
      '<img class="dmNpcCircle ' + circleSide + '" src="' + esc(npcCircleSrc) + '" alt="" onerror="this.onerror=null;this.src=\'assets/npcs/face_01.png\'">' +
      (invite?'<div class="privateTitle">✦ อีเวนต์พิเศษ · '+esc(invite)+'</div>':'') +
      '<div class="dm-title"><span style="display:inline-flex;align-items:center;gap:6px;justify-content:center;">' + trIconHtml + '<strong>' +
        esc(clientName(selected.id)) +
        '</strong></span> <small style="font-weight:600;opacity:.85;">(' + esc(relTag) + ')</small><br>' +
        esc(selected.ask) +
        "<br><b>+" +
        num(workPay(selected)) +
        " K$</b></div><small>" +
        (selected.bizHint ? esc(selected.bizHint) + "<br>" : "") +
        (p.energy <= energyCost
          ? "❤️ ไม่พอ"
          : p.risk + selEffRisk >= 100
            ? "⚠️ เต็มเกจ (+" + selEffRisk + "%)"
            : (kindLabel(selected) ? kindLabel(selected) + " · " : "") + "❤️ −" + energyCost + " · ⚠️ +" + selEffRisk + "%" + extraStat) +
        "</small><div>" +
        (invite?button("พักไว้","clientNotice()"):"")+
        button("🏃 ถอยหนี", "clientNotice()") +
        button("ไม่รับ", "answerDM(" + selected.id + "," + p.day + ",false)") +
        button(
          "✓ รับงาน",
          "answerDM(" + selected.id + "," + p.day + ",true)",
          p.energy <= energyCost,
        ) +
        "</div>",
    );
  } else html("dmAnswer", "");
  const dock = $("dock").firstElementChild;
  if(dock&&p.venue&&!p.done)dock.innerHTML="<span>📍</span>ร้าน";
  else if (dock && !p.done) dock.innerHTML = "<span>💼</span>รับงาน";
}
function clientNotice() {
  focusedDM = null;
  drawDM();
}
function selectDM(id) {
  if (catchUp()) return render();
  focusedLoan = false;
  focusedDM = focusedDM === id ? null : id;
  drawDM();
}
function selectLoanBubble() {
  if (catchUp()) return render();
  focusedDM = null;
  focusedLoan = !focusedLoan;
  drawDM();
}
function answerDM(id, day, accept) {
  if (catchUp() || day !== p.day) return render();
  const offer = currentOffers().find((o) => o.id === id);
  const eCost = offerEnergyCost(offer);
  if (!offer || focusedDM !== id || (accept && p.energy <= eCost)) return;
  decideDM(offer,accept);
  if(accept)sound(p.lastScamPopup?"alert":"coin");
  render();
  if(p.lastScamPopup && p.ev==="dm"){
    const sc=p.lastScamPopup;
    delete p.lastScamPopup;
    if(typeof gameNotice==="function")gameNotice("💸 โดนลูกค้าบิด! ("+sc.client+")\n"+sc.msg+"\nอดได้ "+num(sc.lost)+" K$");
  }
  delete p.lastScamPopup;
}
const scamLines = [
  "ลูกค้าบิดหนีไปแล้ว! กดรับงานเสร็จหายเข้ากลีบเมฆ",
  "โดนลูกค้าเหลี่ยมใส่! อ้างว่าโอนแล้วแต่ยอดไม่เข้า",
  "ลูกค้าชิ่ง! บอกขอไปเข้าห้องน้ำแล้วหายตัวไปเลย",
  "เจอสายเท! รับงานปุ๊บ บล็อกแชทหนีปั๊บ",
  "ลูกค้าเนียนไม่จ่าย! บอกลืมกระเป๋าตังค์ไว้บนรถ",
  "โดนแกงหม้อใหญ่! ส่งสลิปปลอมมาให้ดูแล้วชิ่ง",
  "ลูกค้าหัวหมอ! ติงานสารพัดแล้วไม่ยอมควักเงินจ่าย",
  "โดนเทกลางอากาศ! นัดดิบดีสุดท้ายเบี้ยวไม่โอน",
  "ลูกค้าสายเปย์เก๊! โม้ไว้เยอะพอจบงานหายกริบ",
  "เจอลูกค้าตึงจัด! บอกเดี๋ยวพรุ่งนี้โอน แล้วปิดเครื่องหนี",
  "ลูกค้าแอบหนีออกประตูหลัง! ทิ้งบิลไว้ให้ดูต่างหน้า",
  "โดนเบี้ยวค่าตัว! อ้างว่าแอพธนาคารล่มแล้วชิ่งเลย",
  "ลูกค้าขี้จุ๊! บอกมีคนจ่ายแทน สุดท้ายไม่มีใครจ่าย",
  "เจอสายบิดระดับตำนาน! ทำงานฟรีไปหนึ่งกรุบ",
  "ลูกค้าตีมึน! ทำเป็นหลับแล้วแอบย่องหนีไปเฉย",
  "โดนหลอกใช้แรงงาน! จบงานปุ๊บกดยกเลิกนัดปั๊บ",
  "ลูกค้าปั่นประสาท! อ้างว่างานไม่ตรงปกเลยขอไม่จ่าย",
  "เจอคนเหลี่ยม! หนีหายไปในความมืดไม่จ่ายสักบาท",
  "ลูกค้าสายมั่ว! โอนมา 1 K$แล้วบอกโอนครบแล้ว",
  "โดนเบี้ยวเต็มๆ! อ้างว่าติดธุระด่วนแล้วชิ่งหนีทันที",
  "ลูกค้าเหลี่ยมจัด! ทิ้งเบอร์ปลอมไว้แล้วหายตัวไร้ร่องรอย",
  "เจอสายชิ่งตัวพ่อ! พูดจาดีสุดท้ายบิดค่าจ้างหน้าตาเฉย",
];
function decideDM(offer,accept) {
  const id=offer.id;
  const ledger = book();
  if (offer.kind === "venue") {
    ledger.venueAnswers ??= {};
    ledger.venueAnswers[id] = accept ? "accepted" : "declined";
  } else {
    ledger.answers[id] = accept ? "accepted" : "declined";
  }
  if (accept) {
    if(offer.kind!=="venue"&&typeof workStory==="function")workStory(offer);
    const baseScamChance = (offer.kind === "gold" || offer.kind === "referral") ? 0 : (offer.kind === "danger" ? 24 : offer.kind === "venue" ? 18 : 15);
    const st = typeof studyLadderTier === "function" ? studyLadderTier() : { scamReducePct: 0 };
    const iqScamMult = p.iq >= 90 ? 0.6 : 1;
    const studyScamMult = Math.max(0.45, 1 - (Number(st.scamReducePct || 0) / 100));
    const scamChance = Math.round(baseScamChance * Math.min(iqScamMult, studyScamMult));
    const cheated = scamChance > 0 && rand(100) < scamChance;
    const basePay = cheated ? 0 : workPay(offer);
    const betrayal = !cheated && typeof rollHiddenDealBetrayal === "function" ? rollHiddenDealBetrayal(offer.track, basePay) : null;
    const payAmount = betrayal ? Math.max(0, basePay - betrayal.lost) : basePay;
    p.contacts=(p.contacts||0)+rule("connect");p.cash += payAmount;
    p.energy -= offerEnergyCost(offer);
    const prisonRiskMult = (p.riskDoubleUntil && p.day < p.riskDoubleUntil) ? 2 : 1;
    p.risk = clamp(p.risk + effectiveOfferRisk(offer) + (betrayal ? betrayal.riskAdd * prisonRiskMult : 0));
    if (offer.kind === "venue") {
      ledger.venuePaid ??= [];
      ledger.venuePaid.push({ day: p.day, id, amount: payAmount, careerId: offer.careerId, track: offer.track });
      if (offer.track) {
        p.venueTracks ??= {};
        p.venueTracks[offer.track] = (p.venueTracks[offer.track] || 0) + 1;
      }
      if (offer.careerId) p.lastVenueCareer = offer.careerId + 100;
      p.venueBonusEvents = (p.venueBonusEvents || 0) + 1;
    } else {
      ledger.paid.push({ day: p.day, id, amount: payAmount });
    }
    if(!cheated && offer.kind==="gold" && p.day<100)ledger.referral=offer.index;
    if(!cheated && (offer.kind==="gold" || offer.kind==="referral"))p.contacts+=2;
    if (cheated) {
      const scamMsg = typeof drawFromBag === "function" ? drawFromBag("scamLines", scamLines) : scamLines[rand(scamLines.length)];
      p.lastScamPopup = { client: clientName(id), msg: scamMsg, lost: workPay(offer) };
      p.note = "💸 " + clientName(id) + " · " + scamMsg + " (อดได้ " + num(workPay(offer)) + " K$)";
    } else if (betrayal) {
      p.betrayalPopup = { name: clientName(id), msg: betrayal.msg, skim: betrayal.lost, riskAdd: betrayal.riskAdd };
      p.note = "🗡️ " + clientName(id) + " · " + betrayal.msg + " (รับเหลือ +" + num(payAmount) + " K$ · ⚠️ +" + betrayal.riskAdd + "%)";
    } else {
      p.note =
        clientName(id) +
        " จ่ายแล้ว +" +
        num(payAmount) +
        " K$" + (offer.kind==="venue" ? " • งานนั่งร้าน" : " · งานวันนี้ " + num(todayPay()) + " K$" + (offer.kind==="gold" ? (p.day<100?" • ได้งานแนะนำวันถัดไป":" • คอนเนคชั่น +2"):""));
    }
    if(offer.kind==="danger" || [circles[0],circles[1]].includes(offer.track)){
      p.roughJobs = (p.roughJobs || 0) + 1;
    }
    p.totalJobs = (p.totalJobs || 0) + 1;
    const hitMilestone = [4, 6, 8].includes(p.totalJobs);
    p.workBurst = (p.workBurst || 0) + 1;
    p.workBurstTarget ??= 2 + rand(2);
    if ((hitMilestone || p.workBurst >= p.workBurstTarget) && !p.done && p.ev !== "jail" && typeof triggerWorkEvent === "function") {
      p.workBurst = 0;
      p.workBurstTarget = 2 + rand(2);
      triggerWorkEvent(offer);
    }
    check();
  } else p.note = "ปฏิเสธคำชวนของ" + clientName(id) + " แล้ว";
}
function dmInbox() {
  if(p.venue)return venues();
  const offers = currentOffers();
  if (offers.length) {
    const i = offers.findIndex((o) => o.id === focusedDM);
    focusedDM = offers[(i + 1) % offers.length].id;
    drawDM();
  } else {
    p.note = "ตอบครบแล้ว · รายได้จากงานวันนี้ " + num(todayPay()) + " K$";
    render();
  }
}
document.addEventListener("keydown", (e) => {
  if (e.key === "Escape" && focusedDM !== null && !modal.open) {
    focusedDM = null;
    drawDM();
  }
});
