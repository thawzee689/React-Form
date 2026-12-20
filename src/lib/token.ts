const KEY = "classroom_token";

export const tokenStorage = {
  get: () => localStorage.getItem(KEY) ?? sessionStorage.getItem(KEY),
  set: (token: string, remember: boolean) => {
    tokenStorage.clear();
    (remember ? localStorage : sessionStorage).setItem(KEY, token);
  },
  clear: () => {
    localStorage.removeItem(KEY);
    sessionStorage.removeItem(KEY);
  },
};
