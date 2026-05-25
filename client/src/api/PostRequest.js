import axios from "axios";

const API = axios.create({ baseURL: "http://localhost:4000" });

export const getTimelinePosts = (id) => API.get(`/posts/${id}/timeline`);
export const likePost = (id, userId) => API.put(`/posts/${id}/like`, { userId });
export const searchPostsByLocation = (query) =>
    API.get(`/posts/search/location`, { params: { query } });
export const getNearbyPosts = (lat, lng, radius = 50) =>
    API.get(`/posts/nearby`, { params: { lat, lng, radius } });
