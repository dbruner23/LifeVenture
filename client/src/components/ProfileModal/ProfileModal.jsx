import { Modal } from '@mantine/core';
import { useDispatch, useSelector } from 'react-redux';
import { useParams } from 'react-router-dom';
import { useState } from 'react';
import { uploadToS3 } from '../../actions/uploadAction.js';
import { updateUser } from '../../actions/userAction.js';

function ProfileModal({ modalOpened, setModalOpened, data }) {
    const { password, ...other } = data;
    const [formData, setFormData] = useState(other);
    const [profileImage, setProfileImage] = useState(null);
    const [coverImage, setCoverImage] = useState(null);
    const dispatch = useDispatch();
    const params = useParams();
    const { user } = useSelector((state) => state.authReducer.authData);

    const handleChange = (e) => {
        setFormData({ ...formData, [e.target.name]: e.target.value });
    };

    const onImageChange = (e) => {
        if (e.target.files && e.target.files[0]) {
            const img = e.target.files[0];
            e.target.name === "profileImage"
                ? setProfileImage(img)
                : setCoverImage(img);
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        let UserData = { ...formData };

        if (profileImage) {
            const fileName = `${user._id}_${Date.now()}_profile_${profileImage.name}`;
            UserData.profilePicture = fileName;
            try {
                await uploadToS3(profileImage, fileName);
            } catch (error) {
                console.log(error);
            }
        }
        if (coverImage) {
            const fileName = `${user._id}_${Date.now()}_cover_${coverImage.name}`;
            UserData.coverPicture = fileName;
            try {
                await uploadToS3(coverImage, fileName);
            } catch (error) {
                console.log(error);
            }
        }

        dispatch(updateUser(params.id, UserData));
        setModalOpened(false);
    };

    return (
        <Modal
            overlayProps={{ opacity: 0.55, blur: 3 }}
            size="55%"
            opened={modalOpened}
            onClose={() => setModalOpened(false)}
        >
            <form className="infoForm">
                <h3>Your info</h3>

                <div>
                    <input
                        type="text"
                        className="infoInput"
                        name="firstname"
                        placeholder="First Name"
                        onChange={handleChange}
                        value={formData.firstname || ""}
                    />
                    <input
                        type="text"
                        className="infoInput"
                        name="lastname"
                        placeholder="Last Name"
                        onChange={handleChange}
                        value={formData.lastname || ""}
                    />
                </div>
                <div>
                    <input
                        type="text"
                        className="infoInput"
                        name="livesin"
                        placeholder="City"
                        onChange={handleChange}
                        value={formData.livesin || ""}
                    />
                    <input
                        type="text"
                        className="infoInput"
                        name="country"
                        placeholder="Country"
                        onChange={handleChange}
                        value={formData.country || ""}
                    />
                </div>
                <div>
                    <input
                        type="text"
                        className="infoInput"
                        name="favActivities"
                        placeholder="Favourite activities"
                        onChange={handleChange}
                        value={formData.favActivities || ""}
                    />
                    <input
                        type="text"
                        className="infoInput"
                        name="favAdventurers"
                        placeholder="Favourite adventurers"
                        onChange={handleChange}
                        value={formData.favAdventurers || ""}
                    />
                </div>
                <div>
                    Profile Image
                    <input type="file" name="profileImage" onChange={onImageChange} accept="image/*" />
                    Cover Image
                    <input type="file" name="coverImage" onChange={onImageChange} accept="image/*" />
                </div>
                <button className="button infoButton" onClick={handleSubmit}>Update</button>
            </form>
        </Modal>
    );
}

export default ProfileModal;
