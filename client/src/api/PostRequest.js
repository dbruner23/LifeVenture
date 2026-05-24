import axios from "axios"

const API = axios.create({ baseURL: "http://localhost:4000" })

API.interceptors.request.use((req) => {
    if (localStorage.getItem('profile')) {
        req.headers.Authorization = `Bearer ${JSON.parse(localStorage.getItem('profile')).token}`;
    }
    return req;
})

export const getTimelinePosts = (id) => API.get(`/posts/${id}/timeline`);
export const likePost = (id, userId) => API.put(`posts/${id}/like`, { userId });
export const searchPostsByLocation = (params) => API.get('/posts/search/location', { params });
export const getComments = (postId) => API.get(`/posts/${postId}/comments`);
export const addComment = (postId, userId, text) => API.post(`/posts/${postId}/comments`, { userId, text });
export const deleteComment = (commentId, userId) => API.delete(`/posts/comments/${commentId}`, { data: { userId } });
