import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";
import {
  fetchCurrentUser,
  loginUser,
  registerUser,
} from "../services/authService.js";
import { saveStory, unsaveStory } from "../services/userService.js";
import { useToast } from "./ToastContext.jsx";

const TOKEN_STORAGE_KEY = "kreol_token";

const AuthContext = createContext(null);

const normalizeSavedIds = (ids) =>
  Array.isArray(ids) ? ids.map((id) => String(id)) : [];

export const AuthProvider = ({ children }) => {
  const { showToast } = useToast();
  const [token, setToken] = useState(() =>
    localStorage.getItem(TOKEN_STORAGE_KEY)
  );
  const [user, setUser] = useState(null);
  const [savedStoryIds, setSavedStoryIds] = useState([]);
  const [loading, setLoading] = useState(() =>
    Boolean(localStorage.getItem(TOKEN_STORAGE_KEY))
  );

  const clearSession = useCallback(() => {
    localStorage.removeItem(TOKEN_STORAGE_KEY);
    setToken(null);
    setUser(null);
    setSavedStoryIds([]);
  }, []);

  const hydrateUser = useCallback(
    async (activeToken) => {
      if (!activeToken) {
        setUser(null);
        setSavedStoryIds([]);
        setLoading(false);
        return null;
      }

      try {
        const data = await fetchCurrentUser(activeToken);
        setUser(data.user);
        setSavedStoryIds(normalizeSavedIds(data.user?.savedStories));
        return data.user;
      } catch (err) {
        if (err.status === 401) {
          clearSession();
        }
        return null;
      } finally {
        setLoading(false);
      }
    },
    [clearSession]
  );

  useEffect(() => {
    if (token) {
      hydrateUser(token);
    } else {
      setLoading(false);
    }
  }, [token, hydrateUser]);

  const applyAuthSession = useCallback((authPayload) => {
    localStorage.setItem(TOKEN_STORAGE_KEY, authPayload.token);
    setToken(authPayload.token);
    setUser(authPayload.user);
    setSavedStoryIds(normalizeSavedIds(authPayload.user?.savedStories));
    setLoading(false);
    return authPayload.user;
  }, []);

  const login = useCallback(
    async (credentials) => {
      const data = await loginUser(credentials);
      const signedInUser = applyAuthSession(data);
      showToast(`Welcome back, ${signedInUser.name}.`, "success");
      return signedInUser;
    },
    [applyAuthSession, showToast]
  );

  const register = useCallback(
    async (payload) => {
      const data = await registerUser(payload);
      const newUser = applyAuthSession(data);
      showToast(`Welcome to KreolCulture, ${newUser.name}.`, "success");
      return newUser;
    },
    [applyAuthSession, showToast]
  );

  const logout = useCallback(() => {
    clearSession();
    showToast("You have been signed out.", "info");
  }, [clearSession, showToast]);

  const refreshUser = useCallback(async () => {
    if (!token) return null;
    return hydrateUser(token);
  }, [token, hydrateUser]);

  const toggleSaveStory = useCallback(
    async (storyId) => {
      if (!token || !user) {
        showToast("Please sign in to save stories.", "info");
        return { ok: false, requiresAuth: true };
      }

      const idStr = String(storyId);
      const isCurrentlySaved = savedStoryIds.includes(idStr);

      // Optimistic update
      setSavedStoryIds((prev) =>
        isCurrentlySaved
          ? prev.filter((id) => id !== idStr)
          : [...prev, idStr]
      );

      try {
        const res = isCurrentlySaved
          ? await unsaveStory(idStr, token)
          : await saveStory(idStr, token);

        setSavedStoryIds(normalizeSavedIds(res.savedStories));
        showToast(
          isCurrentlySaved
            ? "Removed from Saved Stories."
            : "Saved to your reading list.",
          "success"
        );
        return { ok: true, saved: !isCurrentlySaved };
      } catch (err) {
        // Revert optimistic update on failure
        setSavedStoryIds((prev) =>
          isCurrentlySaved
            ? [...new Set([...prev, idStr])]
            : prev.filter((id) => id !== idStr)
        );
        showToast(err.message || "Could not update saved stories.", "error");
        return { ok: false, error: err };
      }
    },
    [token, user, savedStoryIds, showToast]
  );

  const value = useMemo(
    () => ({
      user,
      token,
      loading,
      isAuthenticated: Boolean(user && token),
      isEditor: user?.role === "editor",
      savedStoryIds,
      login,
      register,
      logout,
      refreshUser,
      toggleSaveStory,
    }),
    [
      user,
      token,
      loading,
      savedStoryIds,
      login,
      register,
      logout,
      refreshUser,
      toggleSaveStory,
    ]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

export const useAuth = () => {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return ctx;
};
