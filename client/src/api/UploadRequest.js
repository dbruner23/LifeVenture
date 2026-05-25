import axios from "axios";

const API = axios.create({ baseURL: "http://localhost:4000" });

export const uploadImage = (formData) =>
    API.post("/upload/", formData, {
        headers: { "Content-Type": "multipart/form-data" },
    });

export const uploadMultipleImages = (formData) =>
    API.post("/upload/multiple", formData, {
        headers: { "Content-Type": "multipart/form-data" },
    });

export const uploadPost = (data) => API.post("/posts", data);
