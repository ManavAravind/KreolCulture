import { apiRequest } from "./api.js";

export const fetchSavedStories = (token) =>
  apiRequest("/users/saved-stories", { token });

export const saveStory = (storyId, token) =>
  apiRequest(`/users/saved-stories/${encodeURIComponent(storyId)}`, {
    method: "POST",
    token,
  });

export const unsaveStory = (storyId, token) =>
  apiRequest(`/users/saved-stories/${encodeURIComponent(storyId)}`, {
    method: "DELETE",
    token,
  });
