(function (root, factory) {
  if (typeof module === 'object' && module.exports) {
    module.exports = factory();
  } else {
    root.KalalandIntegrity = factory();
  }
}(typeof self !== 'undefined' ? self : this, function () {
  function clampUpgrade(v) {
    const n = Number(v);
    if (!Number.isFinite(n)) return 0;
    return Math.max(0, Math.min(5, Math.round(n)));
  }

  function validateAndRepair(data, options = {}) {
    const tracks = Array.isArray(data.tracks) ? data.tracks : [];
    const careers = Array.isArray(data.careers) ? data.careers : [];
    const events = Array.isArray(data.events) ? data.events : [];
    const items = Array.isArray(data.items) ? data.items : [];
    const businessUpgrades = Array.isArray(data.businessUpgrades) ? data.businessUpgrades : [];

    const validTrackKeys = new Set(tracks.map(t => t.trackKey).filter(Boolean));
    const assetSet = options.assetSet instanceof Set ? options.assetSet : null;

    let repairedCount = 0;
    const warnings = [];
    const errors = [];
    const seenIds = new Set();

    const checkAsset = (imgPath, label) => {
      if (!imgPath || typeof imgPath !== 'string') return;
      if (imgPath.startsWith('data:')) return;
      if (assetSet && !assetSet.has(imgPath)) {
        warnings.push(`${label}: ไม่พบไฟล์รูป "${imgPath}"`);
      }
    };

    const checkId = (id, label) => {
      if (!id) {
        errors.push(`${label}: ขาด id`);
        return false;
      }
      if (seenIds.has(id)) {
        warnings.push(`${label}: id ซ้ำ "${id}"`);
      }
      seenIds.add(id);
      return true;
    };

    tracks.forEach((t, i) => {
      checkId(t.trackKey, `tracks[${i}]`);
      if (t.showTrackLabelInBubble !== false) {
        t.showTrackLabelInBubble = false;
        repairedCount++;
      }
    });

    careers.forEach((c, i) => {
      checkId(c.id, `careers[${i}]`);
      if (typeof c.enabled !== 'boolean') { c.enabled = true; repairedCount++; }
      if (c.category && validTrackKeys.size && !validTrackKeys.has(c.category)) {
        warnings.push(`careers[${c.id}]: category "${c.category}" ไม่อยู่ใน 6 หมวดหลัก`);
      }
      checkAsset(c.avatarImage, `careers[${c.id}]`);
    });

    events.forEach((ev, i) => {
      checkId(ev.id, `events[${i}]`);
      if (typeof ev.enabled !== 'boolean') { ev.enabled = true; repairedCount++; }
      (ev.synergyTracks || []).forEach(tk => {
        if (validTrackKeys.size && !validTrackKeys.has(tk)) warnings.push(`events[${ev.id}]: synergyTrack "${tk}" ไม่ถูกต้อง`);
      });
      (ev.counterTracks || []).forEach(tk => {
        if (validTrackKeys.size && !validTrackKeys.has(tk)) warnings.push(`events[${ev.id}]: counterTrack "${tk}" ไม่ถูกต้อง`);
      });
      checkAsset(ev.avatarImage, `events[${ev.id}] avatar`);
      checkAsset(ev.bgImage, `events[${ev.id}] bg`);
    });

    items.forEach((it, i) => {
      checkId(it.id, `items[${i}]`);
      if (typeof it.enabled !== 'boolean') { it.enabled = true; repairedCount++; }
      const clamped = clampUpgrade(it.upgradeLevel);
      if (it.upgradeLevel !== clamped) { it.upgradeLevel = clamped; repairedCount++; }
      if (it.maxUpgrade !== 5) { it.maxUpgrade = 5; repairedCount++; }
      if (it.category && validTrackKeys.size && !validTrackKeys.has(it.category)) {
        warnings.push(`items[${it.id}]: category "${it.category}" ไม่อยู่ใน 6 หมวดหลัก`);
      }
      if (!Array.isArray(it.connectionTracks)) {
        it.connectionTracks = it.category && validTrackKeys.has(it.category) ? [it.category] : [];
        repairedCount++;
      } else {
        it.connectionTracks = it.connectionTracks.filter(tk => !validTrackKeys.size || validTrackKeys.has(tk));
      }
      checkAsset(it.img, `items[${it.id}]`);
    });

    businessUpgrades.forEach((bu, i) => {
      checkId(bu.id, `businessUpgrades[${i}]`);
      if (typeof bu.enabled !== 'boolean') { bu.enabled = true; repairedCount++; }
      const clamped = clampUpgrade(bu.upgradeLevel);
      if (bu.upgradeLevel !== clamped) { bu.upgradeLevel = clamped; repairedCount++; }
      if (bu.maxUpgrade !== 5) { bu.maxUpgrade = 5; repairedCount++; }
      if (!Array.isArray(bu.synergyTracks)) {
        bu.synergyTracks = [];
        repairedCount++;
      } else {
        bu.synergyTracks = bu.synergyTracks.filter(tk => !validTrackKeys.size || validTrackKeys.has(tk));
      }
      checkAsset(bu.img, `businessUpgrades[${bu.id}]`);
    });

    return {
      ok: errors.length === 0,
      repairedCount,
      errors,
      warnings,
      summary: {
        tracks: tracks.length,
        careers: careers.length,
        events: events.length,
        items: items.length,
        businessUpgrades: businessUpgrades.length
      }
    };
  }

  return { clampUpgrade, validateAndRepair };
}));
