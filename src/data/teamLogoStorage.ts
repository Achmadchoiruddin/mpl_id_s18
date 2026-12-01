export type StoredTeamLogos = Record<string, string>;

const TEAM_LOGOS_ENDPOINT = '/api/team-logos';
const LOCAL_STORAGE_KEY = 'mpl_custom_team_logos';

export const getLocalStoredTeamLogos = (): StoredTeamLogos => {
  try {
    const raw = localStorage.getItem(LOCAL_STORAGE_KEY);
    return raw ? JSON.parse(raw) as StoredTeamLogos : {};
  } catch {
    return {};
  }
};

export const setLocalStoredTeamLogo = (teamId: string, logo: string | null): StoredTeamLogos => {
  const current = getLocalStoredTeamLogos();
  if (logo === null) {
    delete current[teamId];
  } else {
    current[teamId] = logo;
  }
  try {
    localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(current));
  } catch (error) {
    console.warn('LocalStorage logo storage failed:', error);
  }
  return current;
};

const readResponse = async (response: Response): Promise<StoredTeamLogos> => {
  if (!response.ok) {
    throw new Error(`Logo storage request failed (${response.status}).`);
  }
  return response.json() as Promise<StoredTeamLogos>;
};

export const loadStoredTeamLogos = async (): Promise<StoredTeamLogos> => {
  const localLogos = getLocalStoredTeamLogos();
  try {
    const response = await fetch(TEAM_LOGOS_ENDPOINT, { cache: 'no-store' });
    if (response.ok) {
      const serverLogos = await readResponse(response);
      const merged: StoredTeamLogos = { ...serverLogos, ...localLogos };
      try {
        localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(merged));
      } catch {}
      return merged;
    }
  } catch (error) {
    console.warn('Logo storage endpoint unavailable, using local cache:', error);
  }
  return localLogos;
};

export const saveStoredTeamLogo = async (teamId: string, logo: string | null): Promise<StoredTeamLogos> => {
  const localLogos = setLocalStoredTeamLogo(teamId, logo);
  try {
    const response = await fetch(TEAM_LOGOS_ENDPOINT, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ teamId, logo })
    });
    if (response.ok) {
      const serverLogos = await readResponse(response);
      const merged: StoredTeamLogos = { ...serverLogos, ...localLogos };
      try {
        localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(merged));
      } catch {}
      return merged;
    }
  } catch (error) {
    console.warn('Failed to sync team logo to server, saved locally:', error);
  }
  return localLogos;
};

export const clearStoredTeamLogos = async (): Promise<void> => {
  try {
    localStorage.removeItem(LOCAL_STORAGE_KEY);
  } catch {}
  try {
    const response = await fetch(TEAM_LOGOS_ENDPOINT, { method: 'DELETE' });
    if (!response.ok) {
      console.warn(`Logo storage clear returned ${response.status}`);
    }
  } catch (error) {
    console.warn('Failed to clear logos on server:', error);
  }
};
