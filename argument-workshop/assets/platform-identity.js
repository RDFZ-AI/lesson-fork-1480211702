// 预留给未来需要身份的主动业务操作；不控制当前本机教学流程。
let student = null;
let confirmed = false;
let generation = 0;
let controller = null;
let lastSnapshot;

function canonical(value) {
  if (Array.isArray(value)) return value.map(canonical);
  if (value && typeof value === 'object') {
    return Object.fromEntries(Object.keys(value).sort().map(key => [key, canonical(value[key])]));
  }
  return value;
}

function identityURL() {
  const root = new URL(window.location.href);
  root.search = '';
  root.hash = '';
  if (/\/index\.html?$/.test(root.pathname)) {
    root.pathname = root.pathname.slice(0, root.pathname.lastIndexOf('/') + 1);
  } else if (!root.pathname.endsWith('/')) {
    root.pathname += '/';
  }
  return new URL('_identity', root);
}

export async function refreshIdentity() {
  const current = ++generation;
  controller?.abort();
  const requestController = new AbortController();
  controller = requestController;
  student = null;
  confirmed = false;
  try {
    const response = await fetch(identityURL(), {
      credentials: 'same-origin',
      cache: 'no-store',
      signal: requestController.signal
    });
    if (!response.ok) throw new Error('identity_unavailable');
    const session = await response.json();
    if (current !== generation) return null;
    student = session?.student ?? null;
    confirmed = true;
    return student;
  } catch {
    if (current === generation) {
      student = null;
      confirmed = false;
    }
    return null;
  } finally {
    if (current === generation) controller = null;
  }
}

export function getIdentity() {
  return { confirmed, student };
}

// 仅在用户点击登录、切换身份或发起需要身份的操作时调用一次。
export function requestLogin() {
  const frame = window.frameElement;
  if (!frame) return false;
  frame.dispatchEvent(new CustomEvent('rdfz:lesson-identity'));
  return true;
}

window.addEventListener('message', event => {
  if (event.source !== window.parent || event.origin !== window.location.origin) return;
  const message = event.data;
  if (!message || message.type !== 'rdfz:lesson-identity-changed') return;
  const snapshot = JSON.stringify(canonical(message.student ?? null));
  if (snapshot === lastSnapshot) return;
  lastSnapshot = snapshot;
  // 快照仅触发重新确认，不作为业务授权，不刷新或重建页面。
  void refreshIdentity();
});

window.RDFZIdentity = Object.freeze({ requestLogin, refreshIdentity, getIdentity });
// 监听先于异步读取；失败不阻塞 React 初始化和现有交互。
void refreshIdentity();
