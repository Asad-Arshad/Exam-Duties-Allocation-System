// Names of everything EDAS keeps in the browser's storage. Never store tokens or passwords here.
export const STORAGE_KEYS = {
  theme: 'edas.theme',
  rememberedEmail: 'edas.rememberedEmail',
  rosterView: 'edas.rosterView',
  dutiesTab: 'edas.dutiesTab',
  toursSeen: 'edas.toursSeen',
  examIqPosition: 'edas.examIqPosition',
  // Only removed: older versions kept the refresh token here.
  legacyRefreshToken: 'edas.refreshToken',
}
