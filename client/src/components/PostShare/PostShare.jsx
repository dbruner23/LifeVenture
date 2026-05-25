import React, { useState, useRef } from "react";
import "./PostShare.css";
import { UilScenery, UilLocationPoint, UilTimes, UilMapMarker, UilNavigator } from "@iconscout/react-unicons";
import { useSelector, useDispatch } from "react-redux";
import { uploadImageToServer, uploadPost } from "../../actions/uploadAction.js";

const S3_BASE = `https://${process.env.REACT_APP_BUCKET_NAME}.s3-${process.env.REACT_APP_BUCKET_REGION}.amazonaws.com/`;
const DEFAULT_AVATAR = S3_BASE + "Defaults/default-user.png";

const PostShare = () => {
    const loading = useSelector((state) => state.postReducer.uploading);
    const { user } = useSelector((state) => state.authReducer.authData);
    const dispatch = useDispatch();

    const titleRef = useRef();
    const descRef = useRef();
    const imagesRef = useRef();

    const [images, setImages] = useState([]);
    const [location, setLocation] = useState(null);
    const [showLocation, setShowLocation] = useState(false);
    const [locationQuery, setLocationQuery] = useState("");
    const [locationLoading, setLocationLoading] = useState(false);

    const onImagesChange = (e) => {
        if (e.target.files) {
            const selected = Array.from(e.target.files).slice(0, 5 - images.length);
            setImages((prev) => [...prev, ...selected]);
        }
    };

    const removeImage = (idx) => {
        setImages((prev) => prev.filter((_, i) => i !== idx));
    };

    const handleUseMyLocation = () => {
        if (!navigator.geolocation) {
            alert("Geolocation is not supported by your browser.");
            return;
        }
        setLocationLoading(true);
        navigator.geolocation.getCurrentPosition(
            async (pos) => {
                const { latitude: lat, longitude: lng } = pos.coords;
                try {
                    const resp = await fetch(
                        `https://nominatim.openstreetmap.org/reverse?format=json&lat=${lat}&lon=${lng}`,
                        { headers: { "Accept-Language": "en" } }
                    );
                    const data = await resp.json();
                    const city =
                        data.address?.city ||
                        data.address?.town ||
                        data.address?.village ||
                        data.address?.county ||
                        "Current Location";
                    const country = data.address?.country || "";
                    setLocation({ placeName: `${city}${country ? ", " + country : ""}`, address: data.display_name, lat, lng });
                    setLocationQuery(`${city}${country ? ", " + country : ""}`);
                } catch {
                    setLocation({ placeName: "Current Location", lat, lng });
                    setLocationQuery("Current Location");
                }
                setLocationLoading(false);
            },
            () => {
                alert("Unable to access your location. Please allow location access.");
                setLocationLoading(false);
            }
        );
    };

    const handleLocationSearch = async () => {
        if (!locationQuery.trim()) return;
        setLocationLoading(true);
        try {
            const resp = await fetch(
                `https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(locationQuery)}&limit=1`,
                { headers: { "Accept-Language": "en" } }
            );
            const data = await resp.json();
            if (data.length > 0) {
                setLocation({
                    placeName: locationQuery.trim(),
                    address: data[0].display_name,
                    lat: parseFloat(data[0].lat),
                    lng: parseFloat(data[0].lon),
                });
            } else {
                // Store text-only location without coordinates
                setLocation({ placeName: locationQuery.trim() });
            }
        } catch {
            setLocation({ placeName: locationQuery.trim() });
        }
        setLocationLoading(false);
    };

    const clearLocation = () => {
        setLocation(null);
        setLocationQuery("");
    };

    const reset = () => {
        setImages([]);
        clearLocation();
        setShowLocation(false);
        if (titleRef.current) titleRef.current.value = "";
        if (descRef.current) descRef.current.value = "";
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        const title = titleRef.current?.value?.trim() || "";
        const desc = descRef.current?.value?.trim() || "";
        if (!title && !desc && images.length === 0) return;

        const newPost = { userId: user._id, title, desc };
        if (location) newPost.location = location;

        if (images.length > 0) {
            dispatch({ type: "UPLOAD_START" });
            try {
                const keys = [];
                for (const img of images) {
                    const key = await uploadImageToServer(img);
                    keys.push(key);
                }
                newPost.photos = keys;
                newPost.image = keys[0]; // backward compat
            } catch (err) {
                console.log("Image upload failed:", err);
                dispatch({ type: "UPLOAD_FAIL" });
                return;
            }
        }

        dispatch(uploadPost(newPost));
        reset();
    };

    return (
        <div className="PostShare">
            <img
                src={user.profilePicture ? S3_BASE + user.profilePicture : DEFAULT_AVATAR}
                alt=""
                className="ps-avatar"
            />
            <div className="ps-content">
                <input
                    ref={titleRef}
                    type="text"
                    placeholder="Title your adventure..."
                    className="ps-title-input"
                />
                <textarea
                    ref={descRef}
                    placeholder="Share your experience... What did you do? What should others know?"
                    className="ps-desc-input"
                    rows={3}
                />

                {showLocation && (
                    <div className="ps-location-area">
                        <div className="ps-location-inputs">
                            <input
                                type="text"
                                placeholder="Type a city, landmark, or place..."
                                value={locationQuery}
                                onChange={(e) => setLocationQuery(e.target.value)}
                                onKeyDown={(e) => e.key === "Enter" && handleLocationSearch()}
                            />
                            <button
                                type="button"
                                className="button ps-loc-btn"
                                onClick={handleLocationSearch}
                                disabled={locationLoading}
                            >
                                {locationLoading ? "..." : "Find"}
                            </button>
                            <button
                                type="button"
                                className="button ps-loc-btn ps-loc-gps"
                                onClick={handleUseMyLocation}
                                disabled={locationLoading}
                                title="Use my current location"
                            >
                                <UilNavigator size={16} />
                            </button>
                        </div>
                        {location && (
                            <div className="ps-location-tag">
                                <UilMapMarker size={14} />
                                <span>{location.placeName}</span>
                                <UilTimes size={14} className="ps-clear-loc" onClick={clearLocation} />
                            </div>
                        )}
                    </div>
                )}

                {images.length > 0 && (
                    <div className="ps-preview-grid">
                        {images.map((img, idx) => (
                            <div key={idx} className="ps-preview-item">
                                <UilTimes className="ps-remove-img" onClick={() => removeImage(idx)} />
                                <img src={URL.createObjectURL(img)} alt="" />
                            </div>
                        ))}
                    </div>
                )}

                <div className="postOptions">
                    <div
                        className="option"
                        style={{ color: "var(--photo)" }}
                        onClick={() => imagesRef.current.click()}
                    >
                        <UilScenery />
                        <span>Photo{images.length > 0 ? ` (${images.length})` : ""}</span>
                    </div>
                    <div
                        className={`option ${location ? "option-active" : ""}`}
                        style={{ color: location ? "var(--green)" : "var(--location)" }}
                        onClick={() => setShowLocation((v) => !v)}
                    >
                        <UilLocationPoint />
                        <span>{location ? location.placeName.split(",")[0] : "Location"}</span>
                    </div>
                    <button
                        className="button ps-button"
                        onClick={handleSubmit}
                        disabled={loading}
                    >
                        {loading ? "Sharing..." : "Share"}
                    </button>
                    <input
                        type="file"
                        multiple
                        accept="image/*"
                        ref={imagesRef}
                        onChange={onImagesChange}
                        style={{ display: "none" }}
                    />
                </div>
            </div>
        </div>
    );
};

export default PostShare;
