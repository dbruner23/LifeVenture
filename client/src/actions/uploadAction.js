import * as UploadApi from "../api/UploadRequest.js";

// Upload a single image to the server (server handles S3 or local storage)
// Returns the file key/path on success
export const uploadImageToServer = async (file) => {
    const formData = new FormData();
    formData.append("file", file);
    const { data } = await UploadApi.uploadImage(formData);
    return data.key;
};

// Upload multiple images, returns array of keys
export const uploadImagesToServer = async (files) => {
    const formData = new FormData();
    files.forEach((f) => formData.append("files", f));
    const { data } = await UploadApi.uploadMultipleImages(formData);
    return data.files.map((f) => f.key);
};

export const uploadPost = (data) => async (dispatch) => {
    dispatch({ type: "UPLOAD_START" });
    try {
        const newPost = await UploadApi.uploadPost(data);
        dispatch({ type: "UPLOAD_SUCCESS", data: newPost.data });
    } catch (error) {
        console.log(error);
        dispatch({ type: "UPLOAD_FAIL" });
    }
};
