let student = null;
let confirmed = false;
let generation = 0;
let controller;
let snapshotKey;

function lessonRoot() {
  const url = new URL(window.location.href);
  url.search = '';
  url.hash = '';
  const match = url.pathname.match(/^(\/lesson-app\/[^/]+(?:\/_teacher\/[^/]+)?)(?:\/|$)/);
  if (match) url.pathname = match[1] + '/';
  else if (/\/[^/]+\.html?$/i.test(url.pathname)) url.pathname = url.pathname.slice(0, url.pathname.lastIndexOf('/') + 1);
  else if (!url.pathname.endsWith('/')) url.pathname += '/';
  return url;
}

export function getIdentity() {
  return { confirmed, student: student ? structuredClone(student) : null };
}

export async function reconfirmIdentity() {
  const version = ++generation;
  controller?.abort();
  controller = new AbortController();
  student = null;
  confirmed = false;
  try {
    const response = await fetch(new URL('_identity', lessonRoot()), {
      credentials: 'same-origin',
      cache: 'no-store',
      signal: controller.signal
    });
    if (!response.ok) throw new Error('identity_unavailable');
    const identity = await response.json();
    if (version !== generation) return getIdentity();
    student = identity.student ?? null;
    confirmed = true;
  } catch {
    if (version !== generation) return getIdentity();
    student = null;
    confirmed = false;
  }
  return getIdentity();
}

// Invoke only from an explicit user action; never from session synchronization.
export function requestLogin() {
  if (!window.frameElement) return false;
  window.frameElement.dispatchEvent(new CustomEvent('rdfz:lesson-identity'));
  return true;
}

function canonical(value) {
  if (Array.isArray(value)) return value.map(canonical);
  if (value && typeof value === 'object') {
    return Object.fromEntries(Object.keys(value).sort().map(key => [key, canonical(value[key])]));
  }
  return value;
}

window.addEventListener('message', event => {
  if (event.source !== window.parent || event.origin !== window.location.origin) return;
  const message = event.data;
  if (!message || message.type !== 'rdfz:lesson-identity-changed') return;
  const key = JSON.stringify(canonical(message.student ?? null));
  if (key === snapshotKey) return;
  snapshotKey = key;
  void reconfirmIdentity();
});

// Register the listener before the initial request. Teaching does not await it.
void reconfirmIdentity();
