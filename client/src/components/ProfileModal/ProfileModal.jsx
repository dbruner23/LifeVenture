import { useDispatch } from "react-redux";
import { useParams } from "react-router-dom";
import { useState } from "react";
import { uploadImageToServer } from "../../actions/uploadAction.js";
import { updateUser } from "../../actions/userAction.js";
import SimpleModal from "../Modal/SimpleModal.jsx";

function ProfileModal({ modalOpened, setModalOpened, data }) {
    const { password, ...other } = data;
    const [formData, setFormData] = useState(other);
    const [profileImage, setProfileImage] = useState(null);
    const [coverImage, setCoverImage] = useState(null);
    const [uploading, setUploading] = useState(false);
    const dispatch = useDispatch();
    const params = useParams();

    const handleChange = (e) => {
        setFormData({ ...formData, [e.target.name]: e.target.value });
    };

    const onImageChange = (e) => {
        if (e.target.files && e.target.files[0]) {
            const img = e.target.files[0];
            e.target.name === "profileImage" ? setProfileImage(img) : setCoverImage(img);
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setUploading(true);
        let userData = { ...formData };

        try {
            if (profileImage) {
                const key = await uploadImageToServer(profileImage);
                userData.profilePicture = key;
            }
            if (coverImage) {
                const key = await uploadImageToServer(coverImage);
                userData.coverPicture = key;
            }
        } catch (err) {
            console.log("Image upload error:", err);
        }

        dispatch(updateUser(params.id, userData));
        setUploading(false);
        setModalOpened(false);
    };

    return (
        <SimpleModal opened={modalOpened} onClose={() => setModalOpened(false)} size="600px">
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
                    <input type="file" name="profileImage" accept="image/*" onChange={onImageChange} />
                    Cover Image
                    <input type="file" name="coverImage" accept="image/*" onChange={onImageChange} />
                </div>
                <button className="button infoButton" onClick={handleSubmit} disabled={uploading}>
                    {uploading ? "Updating..." : "Update"}
                </button>
            </form>
        </SimpleModal>
    );
}

export default ProfileModal;
