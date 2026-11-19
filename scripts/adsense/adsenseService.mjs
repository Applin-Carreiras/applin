import { getValidAccessToken } from './auth.mjs';

const BASE_URL = 'https://adsense.googleapis.com/v2';

async function apiFetch(endpoint, params = {}) {
  const token = await getValidAccessToken();
  const cleanEndpoint = endpoint.startsWith('/') ? endpoint : `/${endpoint}`;
  const url = new URL(`${BASE_URL}${cleanEndpoint}`);
  
  for (const [key, val] of Object.entries(params)) {
    if (Array.isArray(val)) {
      val.forEach(v => url.searchParams.append(key, v));
    } else if (val !== undefined && val !== null) {
      url.searchParams.set(key, val);
    }
  }

  const res = await fetch(url.toString(), {
    headers: {
      'Authorization': `Bearer ${token}`,
      'Accept': 'application/json'
    }
  });

  const data = await res.json();
  if (!res.ok) {
    throw new Error(`Erro na AdSense API (${res.status} ${res.statusText}): ${JSON.stringify(data.error || data)}`);
  }
  return data;
}

export async function getAccounts() {
  const data = await apiFetch('/accounts');
  return data.accounts || [];
}

export async function getAlerts(accountName) {
  try {
    const data = await apiFetch(`/${accountName}/alerts`);
    return data.alerts || [];
  } catch (err) {
    return [{ error: err.message }];
  }
}

export async function getAdClients(accountName) {
  try {
    const data = await apiFetch(`/${accountName}/adclients`);
    return data.adClients || [];
  } catch {
    return [];
  }
}

export async function getAdUnits(accountName) {
  try {
    const clients = await getAdClients(accountName);
    const afcClient = clients.find(c => c.productCode === 'AFC') || clients[0];
    if (!afcClient) return [];
    
    const data = await apiFetch(`/${afcClient.name}/adunits`, { pageSize: 50 });
    return data.adUnits || [];
  } catch (err) {
    return [{ error: err.message }];
  }
}

export async function getReport(accountName, options = {}) {
  const {
    dateRange = 'LAST_7_DAYS',
    dimensions = [],
    metrics = [
      'ESTIMATED_EARNINGS',
      'PAGE_VIEWS',
      'IMPRESSIONS',
      'CLICKS',
      'PAGE_VIEWS_CTR',
      'PAGE_VIEWS_RPM'
    ],
    limit = 20,
    orderBy = []
  } = options;

  const params = {
    dateRange,
    metrics,
    reportingTimeZone: 'ACCOUNT_TIME_ZONE'
  };

  if (dimensions.length > 0) {
    params.dimensions = dimensions;
  }
  if (limit) {
    params.limit = limit;
  }
  if (orderBy.length > 0) {
    params.orderBy = orderBy;
  }

  return await apiFetch(`/${accountName}/reports:generate`, params);
}
