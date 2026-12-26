const TYPES = ['main_frame','sub_frame','stylesheet','script','image','font','object','xmlhttprequest','ping','media','websocket','other'];

async function apply() {
  const { state } = await chrome.storage.local.get('state');
  const old = await chrome.declarativeNetRequest.getDynamicRules();
  await chrome.declarativeNetRequest.updateDynamicRules({ removeRuleIds: old.map(r => r.id) });

  let count = 0;
  const errors = [];
  // Eski profilli veri, popup açılıp dönüştürülene kadar eski şekliyle okunur
  if (state?.enabled) {
    const p = state.profiles ? state.profiles[state.active] : state;
    const list = p.groups ? p.groups.filter(g => g.on).flatMap(g => g.headers.map(h => ({ ...h, filter: g.filter ?? p.filter }))) : p.headers.map(h => ({ ...h, filter: p.filter }));
    for (const [i, h] of list.entries()) {
      const header = h.name.trim();
      if (!h.on || !header) continue;
      const change = { header, operation: h.op };
      if (h.op !== 'remove') {
        if (!h.value) continue;
        change.value = h.value;
      }
      const condition = { resourceTypes: TYPES };
      if (h.filter?.trim()) condition.urlFilter = h.filter.trim();
      const key = h.target === 'response' ? 'responseHeaders' : 'requestHeaders';
      try {
        await chrome.declarativeNetRequest.updateDynamicRules({
          addRules: [{ id: i + 1, priority: list.length - i, condition, action: { type: 'modifyHeaders', [key]: [change] } }]
        });
        count++;
      } catch (e) {
        errors.push(`${header}: ${e.message}`);
      }
    }
  }
  await chrome.storage.local.set({ errors });
  await chrome.action.setBadgeText({ text: errors.length ? '!' : count ? String(count) : '' });
  await chrome.action.setBadgeBackgroundColor({ color: errors.length ? '#b3261e' : '#1d6b52' });
}

let queue = Promise.resolve();
const sync = () => { queue = queue.then(apply).catch(console.error); };

chrome.storage.onChanged.addListener(c => { if (c.state) sync(); });
chrome.runtime.onInstalled.addListener(sync);
chrome.runtime.onStartup.addListener(sync);
