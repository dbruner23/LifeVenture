import * as UploadApi from '../api/UploadRequest.js'
import S3 from 'react-aws-s3'

// Ensure Buffer is available for react-aws-s3
if (typeof window !== 'undefined') {
    window.Buffer = window.Buffer || require('buffer').Buffer;
}

const getS3Client = () => {
    const config = {
        bucketName: process.env.REACT_APP_BUCKET_NAME,
        region: process.env.REACT_APP_BUCKET_REGION,
        accessKeyId: process.env.REACT_APP_BUCKET_ACCESS,
        secretAccessKey: process.env.REACT_APP_BUCKET_SECRET,
    };
    return new S3(config);
};

export const uploadToS3 = async (file, fileName) => {
    const client = getS3Client();
    await client.uploadFile(file, fileName);
    return fileName;
};

export const uploadImage = (data) => async (dispatch) => {
    try {
        await UploadApi.uploadImage(data);
    } catch (error) {
        console.log(error);
    }
};

export const uploadPost = (data, images = []) => async (dispatch) => {
    dispatch({ type: "UPLOAD_START" });

    try {
        const postData = { ...data };

        if (images.length > 0) {
            const uploadedKeys = [];
            for (const img of images) {
                const fileName = `posts/${data.userId}_${Date.now()}_${img.name.replace(/[^a-zA-Z0-9._-]/g, '_')}`;
                try {
                    await uploadToS3(img, fileName);
                    uploadedKeys.push(fileName);
                } catch (err) {
                    console.error('S3 upload failed for', img.name, err);
                }
            }
            if (uploadedKeys.length > 0) {
                postData.images = uploadedKeys;
                postData.image = uploadedKeys[0];
            }
        }

        const newPost = await UploadApi.uploadPost(postData);
        dispatch({ type: "UPLOAD_SUCCESS", data: newPost.data });
    } catch (error) {
        console.log(error);
        dispatch({ type: "UPLOAD_FAIL" });
    }
};
