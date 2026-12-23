function trimSlash(value) {
  return String(value || '').replace(/\/$/, '');
}

export function getApiUrl() {
  if (typeof window === 'undefined' && process.env.BACKEND_URL) {
    return `${trimSlash(process.env.BACKEND_URL)}/api`;
  }

  if (process.env.NEXT_PUBLIC_API_URL) {
    return trimSlash(process.env.NEXT_PUBLIC_API_URL);
  }

  if (typeof window !== 'undefined') {
    return '/api';
  }

  return 'http://localhost:5000/api';
}

export async function api(path, options = {}) {
  const headers = { ...(options.headers || {}) };
  const isForm = typeof FormData !== 'undefined' && options.body instanceof FormData;
  const apiUrl = getApiUrl();

  if (!isForm && options.body && !headers['Content-Type']) {
    headers['Content-Type'] = 'application/json';
  }

  if (typeof window !== 'undefined') {
    const token = localStorage.getItem('aurelia_token');
    if (token && !headers.Authorization) {
      headers.Authorization = `Bearer ${token}`;
    }
  }

  const response = await fetch(`${apiUrl}${path}`, {
    ...options,
    headers: {
      ...headers,
      'Cache-Control': 'no-cache',
      Pragma: 'no-cache',
    },
    cache: 'no-store',
    body: options.body && !isForm && typeof options.body !== 'string' ? JSON.stringify(options.body) : options.body,
  });

  if (response.status === 304) {
    const retry = await fetch(`${apiUrl}${path}${path.includes('?') ? '&' : '?'}_=${Date.now()}`, {
      ...options,
      headers,
      cache: 'reload',
    });
    const retryData = await retry.json().catch(() => ({}));
    if (!retry.ok) {
      const error = new Error(retryData.message || 'Request failed');
      error.status = retry.status;
      throw error;
    }
    return retryData;
  }

  const data = await response.json().catch(() => ({}));
  if (!response.ok) {
    const error = new Error(data.message || 'Request failed');
    error.status = response.status;
    error.details = data.errors;
    throw error;
  }
  return data;
}

export function mediaUrl(url) {
  if (!url) return '';
  return url;
}
