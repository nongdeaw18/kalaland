(function (global) {
  "use strict";

  const MODES = [
    {
      id: "time_salt",
      icon: "⏱️",
      shortName: "รอบเวลา + แยกผู้เล่น (แบบ A)",
      name: "1. รอบเวลา + แยกผู้เล่น (แบบ A)",
      desc: "สับลำดับใหม่ทุก N นาที (ค่าเริ่มต้น 5 นาที) พร้อมผสมรหัสเฉพาะผู้เล่น ทำให้แต่ละคนและแต่ละช่วงเวลาไม่เจอซ้ำกัน",
      core: true,
    },
    {
      id: "deck_bag",
      icon: "🃏",
      shortName: "สำรับไพ่กันซ้ำ",
      name: "2. สำรับไพ่กันซ้ำ (Deck / Bag Shuffle)",
      desc: "สับ Event ทั้งหมดลงกองแล้วจั่วทีละใบ การันตีไม่เจอ Event ซ้ำจนกว่าจะวนครบกองแล้วค่อยสับใหม่",
      core: true,
    },
    {
      id: "weighted_pity",
      icon: "⚖️",
      shortName: "ถ่วงน้ำหนัก % + กันซวยติดกัน",
      name: "3. ถ่วงน้ำหนัก % + กันซวยติดกัน (Weighted + Pity)",
      desc: "คุมสัดส่วน ดี / ไม่ดี / เหนือความคาดหมาย ตาม % ที่ตั้งไว้ พร้อมเร่งโอกาส Event ดีเมื่อเจอไม่ดีติดกันเกินเกณฑ์",
      core: true,
    },
    {
      id: "adaptive_director",
      icon: "🎭",
      shortName: "ปรับตามสถานะผู้เล่น",
      name: "4. ปรับตามสถานะผู้เล่น (Adaptive Director)",
      desc: "รวยเร็วหรือความเสี่ยงสูงจะเร่งเหตุร้ายและเหนือความคาดหมายมากดดัน; เงินใกล้หมดหรืออดทนต่ำจะแทรกเหตุการณ์ดีช่วยพลิกเกม",
      core: true,
    },
    {
      id: "wave_rhythm",
      icon: "🌊",
      shortName: "คลื่นจังหวะ (ปกติ → พีค)",
      name: "5. คลื่นจังหวะ (Wave / Rhythm)",
      desc: "วางจังหวะขึ้น-ลง (ปกติ → ปกติ → พีค/เหนือความคาดหมาย) วนเป็นคลื่น สนุกไม่เรียบและไม่ถล่มติดกันจนน็อก",
      core: true,
    },
    {
      id: "schedule_rotate",
      icon: "🔀",
      shortName: "สลับวิธีสุ่มตามช่วงเวลา",
      name: "6. สลับวิธีสุ่มตามช่วงเวลา (Hourly / Cycle Rotation)",
      desc: "สลับหมุนระหว่างวิธีสุ่ม 1–5 ที่เลือกไว้โดยอัตโนมัติตามช่วงเวลา เช่น 10:00 น. ใช้แบบ A → 11:00 น. ใช้สำรับไพ่",
      core: false,
    },
    {
      id: "layered_hybrid",
      icon: "🧱",
      shortName: "ผสมซ้อนหลายชั้นพร้อมกัน",
      name: "7. ผสมซ้อนหลายชั้นพร้อมกัน (Layered Hybrid)",
      desc: "ใช้แบบ A (รอบ 5 นาที + แยกผู้เล่น) เป็นฐาน + ซ้อนสำรับไพ่กันซ้ำ + ถ่วงน้ำหนัก % & กันซวยติดกัน + Adaptive อ่อนๆ ครบในตัวเดียว",
      core: false,
    },
  ];

  const TEMPLATES = {
    easy: {
      id: "easy",
      icon: "🟢",
      name: "ง่าย (Easy)",
      subtitle: "Event ดีเกิดง่าย · กันซวยไว · เหมาะเล่นชิล",
      patch: {
        template: "easy",
        mode: "weighted_pity",
        intervalMinutes: 5,
        weights: { good: 58, bad: 28, unexpected: 14 },
        pityBadStreak: 1,
        pityUnexpectedGap: 7,
        noRepeatWindow: 10,
        adaptiveStrength: 45,
        applyTo: { good: true, bad: true, unexpected: true, backgrounds: true },
      },
    },
    medium: {
      id: "medium",
      icon: "🟡",
      name: "ปานกลาง (Hybrid · ค่าเริ่มต้น)",
      subtitle: "ผสมซ้อนหลายชั้นพร้อมกัน · สมดุล ดี/ไม่ดี/เหนือความคาดหมาย",
      patch: {
        template: "medium",
        mode: "layered_hybrid",
        intervalMinutes: 5,
        modeRotateMinutes: 60,
        weights: { good: 34, bad: 42, unexpected: 24 },
        pityBadStreak: 2,
        pityUnexpectedGap: 4,
        noRepeatWindow: 8,
        adaptiveStrength: 60,
        applyTo: { good: true, bad: true, unexpected: true, backgrounds: true },
      },
    },
    hard: {
      id: "hard",
      icon: "🔴",
      name: "ยาก (Hard)",
      subtitle: "เกิดแต่ Event แย่ๆ และเหนือความคาดหมาย · Event ดีหายากมาก",
      patch: {
        template: "hard",
        mode: "adaptive_director",
        intervalMinutes: 5,
        weights: { good: 10, bad: 55, unexpected: 35 },
        pityBadStreak: 6,
        pityUnexpectedGap: 2,
        noRepeatWindow: 6,
        adaptiveStrength: 90,
        applyTo: { good: true, bad: true, unexpected: true, backgrounds: true },
      },
    },
  };

  const DEFAULT_CONFIG = {
    enabled: true,
    template: "medium",
    mode: "layered_hybrid",
    intervalMinutes: 5,
    modeRotateMinutes: 60,
    rotatePool: ["time_salt", "deck_bag", "weighted_pity", "adaptive_director", "wave_rhythm"],
    applyTo: { good: true, bad: true, unexpected: true, backgrounds: true },
    weights: { good: 34, bad: 42, unexpected: 24 },
    pityBadStreak: 2,
    pityUnexpectedGap: 4,
    noRepeatWindow: 8,
    adaptiveStrength: 60,
    connectionDriven: true,
    connectionWeight: 80,
    deferMidEvent: true,
    manualNonce: 0,
  };

  function normalizeConfig(raw) {
    const src = raw && typeof raw === "object" ? raw : {};
    const rotatePool = Array.isArray(src.rotatePool) && src.rotatePool.length
      ? src.rotatePool.filter((id) => MODES.some((m) => m.id === id && m.core))
      : DEFAULT_CONFIG.rotatePool.slice();
    return {
      enabled: src.enabled !== false,
      template: ["easy", "medium", "hard", "custom"].includes(src.template) ? src.template : "medium",
      mode: MODES.some((m) => m.id === src.mode) ? src.mode : "layered_hybrid",
      intervalMinutes: Math.max(1, Math.min(180, Number(src.intervalMinutes) || 5)),
      modeRotateMinutes: Math.max(5, Math.min(240, Number(src.modeRotateMinutes) || 60)),
      rotatePool: rotatePool.length ? rotatePool : DEFAULT_CONFIG.rotatePool.slice(),
      applyTo: {
        good: src.applyTo?.good !== false,
        bad: src.applyTo?.bad !== false,
        unexpected: src.applyTo?.unexpected !== false,
        backgrounds: src.applyTo?.backgrounds !== false,
      },
      weights: {
        good: Math.max(0, Math.min(100, Number(src.weights?.good ?? 34))),
        bad: Math.max(0, Math.min(100, Number(src.weights?.bad ?? 42))),
        unexpected: Math.max(0, Math.min(100, Number(src.weights?.unexpected ?? 24))),
      },
      pityBadStreak: Math.max(1, Math.min(10, Number(src.pityBadStreak ?? 2))),
      pityUnexpectedGap: Math.max(1, Math.min(20, Number(src.pityUnexpectedGap ?? 4))),
      noRepeatWindow: Math.max(0, Math.min(40, Number(src.noRepeatWindow ?? 8))),
      adaptiveStrength: Math.max(0, Math.min(100, Number(src.adaptiveStrength ?? 60))),
      connectionDriven: src.connectionDriven !== false,
      connectionWeight: Math.max(0, Math.min(100, Number(src.connectionWeight ?? 80))),
      deferMidEvent: src.deferMidEvent !== false,
      manualNonce: Number(src.manualNonce || 0),
    };
  }

  function applyTemplate(cfgObj, templateId) {
    const tpl = TEMPLATES[templateId];
    if (!tpl) return normalizeConfig(cfgObj);
    const merged = {
      ...normalizeConfig(cfgObj),
      ...tpl.patch,
      weights: { ...tpl.patch.weights },
      applyTo: { ...tpl.patch.applyTo },
    };
    return normalizeConfig(merged);
  }

  function hashStr(str) {
    let h = 2166136261 >>> 0;
    const s = String(str || "");
    for (let i = 0; i < s.length; i++) {
      h ^= s.charCodeAt(i);
      h = Math.imul(h, 16777619) >>> 0;
    }
    return h >>> 0;
  }

  function mulberry32(seed) {
    let a = seed >>> 0;
    return function () {
      a |= 0;
      a = (a + 0x6d2b79f5) | 0;
      let t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  function seededShuffle(arr, seed) {
    const out = arr.slice();
    const rng = mulberry32(seed);
    for (let i = out.length - 1; i > 0; i--) {
      const j = Math.floor(rng() * (i + 1));
      [out[i], out[j]] = [out[j], out[i]];
    }
    return out;
  }

  function getSessionSalt() {
    try {
      let s = sessionStorage.getItem("kalaland_ev_session_salt");
      if (!s) {
        s = "s_" + Math.random().toString(36).slice(2, 10) + "_" + (Date.now() % 100000);
        sessionStorage.setItem("kalaland_ev_session_salt", s);
      }
      return s;
    } catch {
      return "s_local";
    }
  }

  function getWindowInfo(rawCfg, nowMs = Date.now()) {
    const cfg = normalizeConfig(rawCfg);
    const intervalMs = cfg.intervalMinutes * 60 * 1000;
    const windowId = Math.floor(nowMs / intervalMs);
    const remainingMs = intervalMs - (nowMs % intervalMs);

    const rotMs = cfg.modeRotateMinutes * 60 * 1000;
    const rotSlot = Math.floor(nowMs / rotMs);
    const rotRemainingMs = rotMs - (nowMs % rotMs);

    let effectiveMode = cfg.mode;
    if (cfg.mode === "schedule_rotate") {
      const pool = cfg.rotatePool.length ? cfg.rotatePool : DEFAULT_CONFIG.rotatePool;
      effectiveMode = pool[(rotSlot + Math.abs(cfg.manualNonce)) % pool.length];
    }

    return {
      windowId,
      remainingMs,
      intervalMs,
      rotSlot,
      rotRemainingMs,
      effectiveMode,
      effectiveModeObj: MODES.find((m) => m.id === effectiveMode) || MODES[6],
      modeObj: MODES.find((m) => m.id === cfg.mode) || MODES[6],
    };
  }

  function formatCountdown(ms) {
    const totalSec = Math.max(0, Math.ceil(ms / 1000));
    const hrs = Math.floor(totalSec / 3600);
    const mins = Math.floor((totalSec % 3600) / 60);
    const secs = totalSec % 60;
    const pad = (n) => String(n).padStart(2, "0");
    return hrs > 0 ? `${pad(hrs)}:${pad(mins)}:${pad(secs)}` : `${pad(mins)}:${pad(secs)}`;
  }

  function classifyEvent(evObj, fallbackBad) {
    if (evObj) {
      if (evObj.type === "unexpected") return "unexpected";
      return evObj.polarity === "good" ? "good" : "bad";
    }
    return fallbackBad ? "bad" : "good";
  }

  function extractConnectionProfile(player, gameCfg) {
    const tracks = new Set();
    const trackCounts = {};
    let maxTier = 1;
    let totalUpgrade = 0;
    let count = 0;
    const careers = gameCfg?.careers || [];
    const lovers = Array.isArray(player?.lovers) ? player.lovers : [];
    for (const j of lovers) {
      if (player?.links?.[j]?.away) continue;
      const c = careers[j] || careers.find((x) => x && (x.id === j || x.numericId === j));
      const tk = c?.track || c?.category || "";
      if (tk) {
        tracks.add(tk);
        trackCounts[tk] = (trackCounts[tk] || 0) + 1;
      }
      const tier = Number(c?.tier || c?.rankTier || 1);
      if (tier > maxTier) maxTier = tier;
      totalUpgrade += Math.max(0, Math.min(5, Number(player?.levels?.[j] || 0)));
      count++;
    }
    if (!tracks.size && player?.startTrack) {
      tracks.add(player.startTrack);
      trackCounts[player.startTrack] = 1;
    }
    let conflictPairs = 0;
    const counters = gameCfg?.trackCounters || {};
    const trackList = Array.from(tracks);
    for (const a of trackList) {
      for (const b of trackList) {
        if (a !== b && Array.isArray(counters[a]) && counters[a].includes(b)) {
          conflictPairs++;
        }
      }
    }
    return {
      tracks,
      trackCounts,
      count,
      maxTier,
      avgUpgrade: count ? totalUpgrade / count : 0,
      conflictPairs,
    };
  }

  function getNormalizedWeights(rawCfg, player, state, effectiveMode, gameCfg) {
    const cfg = normalizeConfig(rawCfg);
    let g = cfg.weights.good;
    let b = cfg.weights.bad;
    let u = cfg.weights.unexpected;

    // Connection-driven modifiers (conflict tracks, upgrade strength)
    if (cfg.connectionDriven && cfg.connectionWeight > 0) {
      const cp = extractConnectionProfile(player, gameCfg);
      const cw = cfg.connectionWeight / 100;
      if (cp.conflictPairs > 0) {
        u += Math.round(14 * Math.min(3, cp.conflictPairs) * cw);
        b += Math.round(8 * Math.min(3, cp.conflictPairs) * cw);
      }
      if (cp.count > 0) {
        if (cp.avgUpgrade >= 3) {
          g += Math.round(14 * cw);
        } else if (cp.avgUpgrade <= 1) {
          b += Math.round(10 * cw);
        }
      }
    }
    // Same-track Secret Connection boosts good special events
    if (player?.startTrack && player?.secretConns?.[player.startTrack]) {
      g += 22;
    }
    // Early-game progression curve: Days 1-15 smooth & rewarding, Day 16+ special events intensify
    const pDay = Number(player?.day || 1);
    if (pDay <= 12) {
      g += 32;
      b = Math.max(4, Math.round(b * 0.45));
      u = Math.max(4, Math.round(u * 0.45));
    } else if (pDay <= 15) {
      g += 12;
      b = Math.max(6, Math.round(b * 0.75));
    } else {
      const ramp = Math.min(26, Math.round((pDay - 15) * 1.1));
      u += Math.round(ramp * 0.7);
      b += Math.round(ramp * 0.55);
    }

    // Adaptive Director adjustments
    if (effectiveMode === "adaptive_director" || effectiveMode === "layered_hybrid") {
      const strength = (effectiveMode === "layered_hybrid" ? cfg.adaptiveStrength * 0.55 : cfg.adaptiveStrength) / 100;
      const cash = Number(player?.cash ?? 5000);
      const risk = Number(player?.risk ?? 10);
      const energy = Number(player?.energy ?? 80);

      if (cash >= 40000 || risk >= 55) {
        const pressure = Math.min(1.8, (cash >= 80000 ? 0.65 : cash >= 40000 ? 0.35 : 0) + (risk >= 55 ? 0.45 : 0));
        b += Math.round(24 * pressure * strength);
        u += Math.round(22 * pressure * strength);
        g = Math.max(3, g - Math.round(14 * pressure * strength));
      } else if (cash <= 2500 || energy <= 25) {
        g += Math.round(28 * strength);
        b = Math.max(5, b - Math.round(14 * strength));
        u = Math.max(3, u - Math.round(10 * strength));
      }
    }

    // Pity / Bad-luck protection
    if (effectiveMode === "weighted_pity" || effectiveMode === "layered_hybrid") {
      if ((state.badStreak || 0) >= cfg.pityBadStreak) {
        g += 65;
        b = Math.max(2, Math.round(b * 0.25));
      }
      if ((state.sinceUnexpected || 0) >= cfg.pityUnexpectedGap) {
        u += 60;
      }
    }

    // Wave / Rhythm pattern: 0=good/bad calm, 1=mixed, 2=peak unexpected
    if (effectiveMode === "wave_rhythm") {
      const step = (state.drawCount || 0) % 4;
      if (step === 0) {
        g = Math.max(10, g * 1.6);
        u = Math.max(2, u * 0.3);
      } else if (step === 1) {
        b = Math.max(10, b * 1.4);
        u = Math.max(3, u * 0.4);
      } else if (step === 2) {
        g = Math.max(8, g * 1.1);
        b = Math.max(8, b * 1.1);
        u = Math.max(5, u * 0.6);
      } else {
        u = Math.max(50, u * 2.8);
        g = Math.max(3, g * 0.35);
      }
    }

    // Mode 1 & Mode 2 keep balanced weights unless weights explicitly zeroed
    const total = Math.max(1, g + b + u);
    return {
      good: Math.round((g / total) * 100),
      bad: Math.round((b / total) * 100),
      unexpected: Math.max(0, 100 - Math.round((g / total) * 100) - Math.round((b / total) * 100)),
      raw: { good: g, bad: b, unexpected: u },
    };
  }

  function pickCategory(weightsRaw, rng, availableByCat) {
    const entries = ["good", "bad", "unexpected"]
      .filter((cat) => (availableByCat[cat] || []).length > 0)
      .map((cat) => [cat, Math.max(0.1, Number(weightsRaw[cat] || 0))]);
    if (!entries.length) return "good";
    const total = entries.reduce((s, [, w]) => s + w, 0);
    let roll = rng() * total;
    for (const [cat, w] of entries) {
      roll -= w;
      if (roll <= 0) return cat;
    }
    return entries[entries.length - 1][0];
  }

  function pickEventKey(specialKeys, gameCfg, player, options = {}) {
    if (!Array.isArray(specialKeys) || !specialKeys.length) return "";
    const cfg = normalizeConfig(gameCfg?.eventDirector);
    const nowMs = options.nowMs ?? Date.now();
    const wInfo = getWindowInfo(cfg, nowMs);
    const effMode = wInfo.effectiveMode;

    const evMap = new Map((gameCfg?.kalalandEvents || []).map((ev) => [ev.id, ev]));
    const st = options.simState || (player.evDirectorState = player.evDirectorState || {
      history: [],
      deck: [],
      badStreak: 0,
      sinceUnexpected: 0,
      drawCount: 0,
      lastWindowId: -1,
      lastNonce: -1,
    });

    const salt = options.playerSalt || ((player?.name || "guest") + "|" + getSessionSalt());
    const windowChanged = st.lastWindowId !== wInfo.windowId || st.lastNonce !== cfg.manualNonce;
    if (windowChanged) {
      st.lastWindowId = wInfo.windowId;
      st.lastNonce = cfg.manualNonce;
      st.deck = [];
    }

    const seedBase = hashStr(`${wInfo.windowId}|${cfg.manualNonce}|${effMode}|${salt}|${st.drawCount}`);
    const rng = mulberry32(seedBase);

    // Filter out recent history to avoid immediate repeats
    const recent = new Set((st.history || []).slice(-cfg.noRepeatWindow));
    const freshKeys = specialKeys.filter((k) => !recent.has(k));
    const workingKeys = freshKeys.length ? freshKeys : specialKeys;

    const byCat = { good: [], bad: [], unexpected: [] };
    for (const k of workingKeys) {
      const evObj = evMap.get(k);
      const cat = classifyEvent(evObj, !!gameCfg?.events?.[k]?.[4]);
      byCat[cat].push(k);
    }

    let pickedKey = "";
    let pickedCat = "good";

    if (effMode === "deck_bag") {
      if (!Array.isArray(st.deck) || !st.deck.length) {
        st.deck = seededShuffle(specialKeys, hashStr(`deck|${wInfo.windowId}|${cfg.manualNonce}|${salt}|${st.drawCount}`));
      }
      const idx = st.deck.findIndex((k) => workingKeys.includes(k));
      if (idx >= 0) {
        pickedKey = st.deck.splice(idx, 1)[0];
      } else {
        st.deck = seededShuffle(specialKeys, seedBase ^ 0x9e3779b9);
        pickedKey = st.deck.shift() || workingKeys[0];
      }
      pickedCat = classifyEvent(evMap.get(pickedKey), !!gameCfg?.events?.[pickedKey]?.[4]);
    } else if (effMode === "time_salt") {
      // Pure Type-A: deterministic 5-min window + player salt shuffle deck across enabled categories
      const ordered = seededShuffle(workingKeys, hashStr(`typeA|${wInfo.windowId}|${cfg.manualNonce}|${salt}`));
      pickedKey = ordered[st.drawCount % ordered.length] || workingKeys[0];
      pickedCat = classifyEvent(evMap.get(pickedKey), !!gameCfg?.events?.[pickedKey]?.[4]);
    } else {
      // weighted_pity, adaptive_director, wave_rhythm, layered_hybrid
      const wNorm = getNormalizedWeights(cfg, player, st, effMode, gameCfg);
      pickedCat = pickCategory(wNorm.raw, rng, byCat);
      const catPool = byCat[pickedCat]?.length ? byCat[pickedCat] : workingKeys;
      if (cfg.connectionDriven && cfg.connectionWeight > 0) {
        const cp = extractConnectionProfile(player, gameCfg);
        const cw = cfg.connectionWeight / 100;
        const scored = catPool.map((k) => {
          const evObj = evMap.get(k);
          let w = 1.0;
          const syn = Array.isArray(evObj?.synergyTracks) ? evObj.synergyTracks : [];
          const cnt = Array.isArray(evObj?.counterTracks) ? evObj.counterTracks : [];
          const matchedSyn = syn.filter((t) => cp.tracks.has(t)).length;
          const matchedCnt = cnt.filter((t) => cp.tracks.has(t)).length;
          if (matchedSyn > 0 || matchedCnt > 0) {
            w += (matchedSyn * 3.5 + matchedCnt * 2.5) * cw;
          } else if (cw >= 0.95) {
            w = 0.15;
          }
          const evLv = Number(evObj?.minLevel || 1);
          if (evLv <= cp.maxTier + 1) w *= 1.35;
          else w *= 0.45;
          return [k, Math.max(0.05, w)];
        });
        const totW = scored.reduce((s, [, w]) => s + w, 0);
        let roll = rng() * totW;
        pickedKey = scored[scored.length - 1][0];
        for (const [k, w] of scored) {
          roll -= w;
          if (roll <= 0) {
            pickedKey = k;
            break;
          }
        }
      } else if (effMode === "layered_hybrid") {
        // Hybrid: Type-A window+salt deck within the chosen category!
        const shuffledCat = seededShuffle(catPool, hashStr(`hyb|${pickedCat}|${wInfo.windowId}|${cfg.manualNonce}|${salt}`));
        pickedKey = shuffledCat[0] || catPool[0];
      } else {
        pickedKey = catPool[Math.floor(rng() * catPool.length)] || workingKeys[0];
      }
    }

    // Record telemetry
    st.drawCount = (st.drawCount || 0) + 1;
    st.history = [...(st.history || []), pickedKey].slice(-60);
    if (pickedCat === "bad") st.badStreak = (st.badStreak || 0) + 1;
    else st.badStreak = 0;
    if (pickedCat === "unexpected") st.sinceUnexpected = 0;
    else st.sinceUnexpected = (st.sinceUnexpected || 0) + 1;

    if (options.returnMeta) {
      return {
        key: pickedKey,
        category: pickedCat,
        effectiveMode: effMode,
        windowId: wInfo.windowId,
      };
    }
    return pickedKey;
  }

  function simulateNextEvents(eventsArr, rawCfg, count = 10, samplePlayer = null) {
    const cfg = normalizeConfig(rawCfg);
    const activeEvents = (eventsArr || []).filter((ev) => ev && ev.enabled !== false);
    if (!activeEvents.length) return [];
    const keys = activeEvents.map((ev) => ev.id);
    const evMap = new Map(activeEvents.map((ev) => [ev.id, ev]));
    const simGameCfg = {
      eventDirector: cfg,
      kalalandEvents: activeEvents,
      events: Object.fromEntries(activeEvents.map((ev) => [ev.id, [1, ev.title, "", "", ev.polarity !== "good"]])),
    };
    const simPlayer = {
      name: samplePlayer?.name || "ผู้เล่นตัวอย่าง",
      cash: Number(samplePlayer?.cash ?? 12000),
      risk: Number(samplePlayer?.risk ?? 18),
      energy: Number(samplePlayer?.energy ?? 80),
    };
    const simState = {
      history: [],
      deck: [],
      badStreak: 0,
      sinceUnexpected: 0,
      drawCount: 0,
      lastWindowId: -1,
      lastNonce: -1,
    };
    const out = [];
    const nowMs = Date.now();
    for (let i = 0; i < count; i++) {
      const res = pickEventKey(keys, simGameCfg, simPlayer, {
        nowMs,
        simState,
        playerSalt: simPlayer.name + "|preview",
        returnMeta: true,
      });
      const evObj = evMap.get(res.key);
      if (evObj) {
        out.push({
          index: i + 1,
          event: evObj,
          category: res.category,
          effectiveMode: res.effectiveMode,
          windowId: res.windowId,
        });
      }
    }
    return out;
  }

  global.EventDirector = {
    MODES,
    TEMPLATES,
    DEFAULT_CONFIG,
    normalizeConfig,
    applyTemplate,
    getWindowInfo,
    formatCountdown,
    getNormalizedWeights,
    pickEventKey,
    simulateNextEvents,
    hashStr,
    seededShuffle,
  };
})(typeof window !== "undefined" ? window : globalThis);
