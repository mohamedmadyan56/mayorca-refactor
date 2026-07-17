const SESSION_KEY = 'mayocira_session';

export const createSession = (userData, token, visitorId) => {
  const session = {
    user: {
      type: userData.type,
      name: userData.name,
      id: userData.id,
      permissions: userData.permissions || null,
    },
    token: token,
    visitorId: visitorId || '',
    exp: Date.now() + 86400000,
  };
  try { sessionStorage.setItem(SESSION_KEY, JSON.stringify(session)); } catch {}
  return session;
};

export const getSession = () => {
  try {
    const raw = sessionStorage.getItem(SESSION_KEY);
    if (!raw) return null;
    const session = JSON.parse(raw);
    if (session.exp < Date.now()) {
      sessionStorage.removeItem(SESSION_KEY);
      return null;
    }
    return session;
  } catch {
    sessionStorage.removeItem(SESSION_KEY);
    return null;
  }
};

export const getToken = () => {
  const session = getSession();
  return session?.token || null;
};

export const getVisitorId = () => {
  const session = getSession();
  return session?.visitorId || null;
};

export const clearSession = () => {
  try { sessionStorage.removeItem(SESSION_KEY); } catch {}
};
