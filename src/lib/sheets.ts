import { getAccessToken } from './googleAuth';
import { ProfileData, PortfolioItem, DEFAULT_PROFILE } from '../types';
import { getAppConfig } from './config';

/**
 * Fetches public sheet data using the Google Visualization API.
 * This works WITHOUT an auth token, provided the Google Sheet is set to "Anyone with the link can view".
 */
export async function fetchPublicSheet(sheetId: string, sheetName: string): Promise<any> {
  try {
    const url = `https://docs.google.com/spreadsheets/d/${sheetId}/gviz/tq?tqx=out:json&sheet=${sheetName}&t=${Date.now()}`;
    const res = await fetch(url);
    if (!res.ok) throw new Error("Network response was not ok");
    const text = await res.text();
    // gviz returns a weird prefix like /*O_o*/\ngoogle.visualization.Query.setResponse({...});
    const match = text.match(/google\.visualization\.Query\.setResponse\(([\s\S\w]+)\);/);
    if (match && match[1]) {
      const data = JSON.parse(match[1]);
      return data.table;
    }
    return null;
  } catch (err) {
    console.warn(`Public sheet ${sheetName} not accessible yet. Either the sheet is private or restricted.`);
    return null;
  }
}

/**
 * Normalizes Profile Data from the spreadsheet array
 */
function parseProfileData(rows: any[] | undefined): ProfileData {
  const profile = { ...DEFAULT_PROFILE };
  if (!rows || rows.length === 0) return profile;

  rows.forEach(row => {
    const key = row.c?.[0]?.v;
    let value = row.c?.[1]?.v;
    if (value === null || value === undefined) value = "";

    if (key) {
      const k = String(key).toLowerCase();
      if (k === 'name') profile.name = String(value);
      if (k === 'title') profile.title = String(value);
      if (k === 'about') profile.about = String(value);
      if (k === 'email') profile.email = String(value);
      if (k === 'phone') profile.phone = String(value);
      if (k === 'location') profile.location = String(value);
      if (k === 'github') profile.github = String(value);
      if (k === 'linkedin') profile.linkedin = String(value);
      if (k === 'profileimageurl') profile.profileImageUrl = String(value);
    }
  });

  return profile;
}

/**
 * Normalizes Portfolio Data from the spreadsheet array
 */
function parsePortfolioData(rows: any[] | undefined): PortfolioItem[] {
  if (!rows || rows.length <= 1) return []; // skip header
  
  const items: PortfolioItem[] = [];
  // Start from index 1 to skip header row if it exists
  for (let i = 1; i < rows.length; i++) {
    const row = rows[i];
    if (row && row.c && row.c[0] && row.c[0].v) {
      const val = (idx: number) => {
        const v = row.c[idx]?.v;
        return v === null || v === undefined ? "" : String(v);
      };
      items.push({
        id: val(0) || `item-${i}`,
        title: val(1),
        description: val(2),
        imageUrl: val(3),
        projectUrl: val(4),
        techStack: val(5),
      });
    }
  }
  return items;
}

/**
 * GET All Data (Both Public and Authenticated)
 */
export async function getWebsiteData() {
  const config = getAppConfig();
  const token = await getAccessToken();
  let profileTable, portfolioTable;

  if (token) {
    try {
      // Use API if authenticated
      const urlProfile = `https://sheets.googleapis.com/v4/spreadsheets/${config.spreadsheetId}/values/${config.profileSheet}`;
      const urlPortfolio = `https://sheets.googleapis.com/v4/spreadsheets/${config.spreadsheetId}/values/${config.portfolioSheet}`;
      const [profData, portData] = await Promise.all([
        fetchWithAuth(urlProfile),
        fetchWithAuth(urlPortfolio)
      ]);
      profileTable = { rows: profData.values ? profData.values.map((row: any[]) => ({ c: row.map((cell: any) => ({ v: cell })) })) : [] };
      portfolioTable = { rows: portData.values ? portData.values.map((row: any[]) => ({ c: row.map((cell: any) => ({ v: cell })) })) : [] };
    } catch(err) {
      console.warn("Authed fetch failed, falling back to public:", err);
    }
  }

  // Fallback to public if no token or authed fetch failed
  if (!profileTable) profileTable = await fetchPublicSheet(config.spreadsheetId, config.profileSheet);
  if (!portfolioTable) portfolioTable = await fetchPublicSheet(config.spreadsheetId, config.portfolioSheet);

  return {
    profile: parseProfileData(profileTable?.rows),
    portfolio: parsePortfolioData(portfolioTable?.rows),
    isUsingFallback: !profileTable && !portfolioTable
  };
}

// ==========================================
// AUTHENTICATED ADMIN METHODS (Write)
// ==========================================

async function fetchWithAuth(url: string, options: RequestInit = {}) {
  const token = await getAccessToken();
  if (!token) throw new Error("Not authenticated");

  const headers = {
    ...options.headers,
    'Authorization': `Bearer ${token}`,
    'Content-Type': 'application/json'
  };

  const res = await fetch(url, { ...options, headers });
  if (!res.ok) {
    const errorBody = await res.text();
    throw new Error(`Google Sheets API Error (${res.status}): ${errorBody}`);
  }
  return res.json();
}

/**
 * Write Profile Data
 */
export async function updateProfileAdmin(profile: ProfileData) {
  const config = getAppConfig();
  const keys: (keyof ProfileData)[] = ["name", "title", "about", "email", "phone", "location", "github", "linkedin", "profileImageUrl"];
  const values = keys.map(k => [k, profile[k] === null || profile[k] === undefined ? "" : String(profile[k])]);
  
  const range = `${config.profileSheet}!A1:B${values.length}`;
  const url = `https://sheets.googleapis.com/v4/spreadsheets/${config.spreadsheetId}/values/${range}?valueInputOption=USER_ENTERED`;
  await fetchWithAuth(url, {
    method: 'PUT',
    body: JSON.stringify({
      range: range,
      majorDimension: "ROWS",
      values
    })
  });
}

/**
 * Write Portfolio Data. Completely overwrites the portfolio tab.
 */
export async function updatePortfolioAdmin(items: PortfolioItem[]) {
  const config = getAppConfig();
  // Clear first
  const clearUrl = `https://sheets.googleapis.com/v4/spreadsheets/${config.spreadsheetId}/values/${config.portfolioSheet}!A2:F100:clear`;
  await fetchWithAuth(clearUrl, { method: 'POST', body: JSON.stringify({}) });

  // Then Write
  const headers = ["ID", "Title", "Description", "Image URL", "Project URL", "Tech Stack"];
  const values = [headers];
  
  items.forEach(item => {
    values.push([item.id, item.title, item.description, item.imageUrl, item.projectUrl, item.techStack]);
  });

  const rangeStr = `${config.portfolioSheet}!A1:F${values.length}`;
  const writeUrl = `https://sheets.googleapis.com/v4/spreadsheets/${config.spreadsheetId}/values/${rangeStr}?valueInputOption=USER_ENTERED`;
  await fetchWithAuth(writeUrl, {
    method: 'PUT',
    body: JSON.stringify({
      range: rangeStr,
      majorDimension: "ROWS",
      values
    })
  });
}

/**
 * Utility to verify or create the necessary sheets
 */
export async function initializeSpreadsheetTabs() {
  const config = getAppConfig();
  const url = `https://sheets.googleapis.com/v4/spreadsheets/${config.spreadsheetId}`;
  const spreadsheet = await fetchWithAuth(url);
  
  const sheets = spreadsheet.sheets.map((s: any) => s.properties.title);
  const requests: any[] = [];
  
  if (!sheets.includes(config.profileSheet)) {
    requests.push({ addSheet: { properties: { title: config.profileSheet } } });
  }
  if (!sheets.includes(config.portfolioSheet)) {
    requests.push({ addSheet: { properties: { title: config.portfolioSheet } } });
  }

  if (requests.length > 0) {
    const batchUrl = `https://sheets.googleapis.com/v4/spreadsheets/${config.spreadsheetId}:batchUpdate`;
    await fetchWithAuth(batchUrl, {
      method: 'POST',
      body: JSON.stringify({ requests })
    });
    
    // Setup initial data if we just created them
    if (!sheets.includes(config.profileSheet)) {
      await updateProfileAdmin(DEFAULT_PROFILE);
    }
    if (!sheets.includes(config.portfolioSheet)) {
      await updatePortfolioAdmin([]);
    }
  }
}
