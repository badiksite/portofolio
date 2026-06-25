export interface AppConfig {
  spreadsheetId: string;
  profileSheet: string;
  portfolioSheet: string;
}

export const DEFAULT_SPREADSHEET_ID = "1SXw4TS0HJUXqcE1AhGcLudW9etXrIkNpr9Xf8bCwYlY";

export const getAppConfig = (): AppConfig => {
  const configStr = localStorage.getItem('MY_PROFIL_CONFIG');
  if (configStr) {
    try {
      return JSON.parse(configStr);
    } catch (e) {}
  }
  return {
    spreadsheetId: DEFAULT_SPREADSHEET_ID,
    profileSheet: 'Profile',
    portfolioSheet: 'Portfolio'
  };
};

export const saveAppConfig = (config: AppConfig) => {
  localStorage.setItem('MY_PROFIL_CONFIG', JSON.stringify(config));
};
