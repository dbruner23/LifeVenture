import React, { useState, useRef, useEffect, useCallback } from "react";
import "./PostShare.css";
import { UilScenery } from "@iconscout/react-unicons";
import { UilLocationPoint } from "@iconscout/react-unicons";
import { UilTimes } from "@iconscout/react-unicons";
import { UilMapMarker } from "@iconscout/react-unicons";
import { useSelector, useDispatch } from "react-redux";
import { uploadPost } from "../../actions/uploadAction.js";
import { Wrapper } from "@googlemaps/react-wrapper";

const S3_BASE = `https://${process.env.REACT_APP_BUCKET_NAME}.s3-${process.env.REACT_APP_BUCKET_REGION}.amazonaws.com/`;

const LocationPicker = ({ onLocationSelect, onClose }) => {
    const inputRef = useRef();

    useEffect(() => {
        if (!window.google?.maps?.places) return;

        const autocomplete = new window.google.maps.places.Autocomplete(inputRef.current, {
            fields: ["place_id", "geometry", "name", "formatted_address"],
        });

        autocomplete.addListener("place_changed", () => {
            const place = autocomplete.getPlace();
            if (!place.geometry) return;
            onLocationSelect({
                name: place.name,
                address: place.formatted_address,
                placeId: place.place_id,
                lat: place.geometry.location.lat(),
                lng: place.geometry.location.lng(),
            });
        });

        return () => {
            window.google.maps.event.clearInstanceListeners(autocomplete);
        };
    }, [onLocationSelect]);

    return (
        <div className="locationPicker">
            <UilMapMarker size="18" />
            <input
                ref={inputRef}
                type="text"
                placeholder="Search for a place..."
                className="locationInput"
                autoFocus
            />
            <UilTimes className="close-icon" onClick={onClose} />
        </div>
    );
};

const PostShare = () => {
    const loading = useSelector((state) => state.postReducer.uploading);
    const [images, setImages] = useState([]);
    const [showLocationPicker, setShowLocationPicker] = useState(false);
    const [location, setLocation] = useState(null);
    const imageRef = useRef();
    const dispatch = useDispatch();
    const descRef = useRef();
    const { user } = useSelector((state) => state.authReducer.authData);
    const mapsKey = process.env.REACT_APP_GOOGLE_MAPS_KEY;

    const onImagesChange = (e) => {
        if (e.target.files) {
            const files = Array.from(e.target.files);
            setImages((prev) => [...prev, ...files].slice(0, 5));
        }
    };

    const removeImage = (index) => {
        setImages((prev) => prev.filter((_, i) => i !== index));
    };

    const reset = () => {
        setImages([]);
        setLocation(null);
        setShowLocationPicker(false);
        if (descRef.current) descRef.current.value = "";
    };

    const handleLocationSelect = useCallback((loc) => {
        setLocation(loc);
        setShowLocationPicker(false);
    }, []);

    const handleSubmit = async (e) => {
        e.preventDefault();
        const desc = descRef.current?.value?.trim();
        if (!desc && images.length === 0) return;

        const postData = { userId: user._id, desc: desc || "" };
        if (location) postData.location = location;

        dispatch(uploadPost(postData, images));
        reset();
    };

    return (
        <div className="PostShare">
            <img
                src={user.profilePicture ? S3_BASE + user.profilePicture : S3_BASE + "Defaults/default-user.png"}
                alt=""
            />
            <div className="postShareContent">
                <textarea
                    ref={descRef}
                    placeholder="Share your adventure... What did you discover? What should others try?"
                    className="postTextarea"
                    rows={3}
                />

                {location && (
                    <div className="locationTag">
                        <UilMapMarker size="14" />
                        <span>{location.name}</span>
                        {location.address && location.address !== location.name && (
                            <span className="locationAddress">&nbsp;·&nbsp;{location.address}</span>
                        )}
                        <UilTimes size="14" className="remove-location" onClick={() => setLocation(null)} />
                    </div>
                )}

                {showLocationPicker && (
                    mapsKey ? (
                        <Wrapper apiKey={mapsKey} libraries={["places"]}>
                            <LocationPicker
                                onLocationSelect={handleLocationSelect}
                                onClose={() => setShowLocationPicker(false)}
                            />
                        </Wrapper>
                    ) : (
                        <div className="locationPicker">
                            <UilMapMarker size="18" />
                            <input
                                type="text"
                                placeholder="Location name..."
                                className="locationInput"
                                autoFocus
                                onKeyDown={(e) => {
                                    if (e.key === "Enter" && e.target.value.trim()) {
                                        setLocation({ name: e.target.value.trim() });
                                        setShowLocationPicker(false);
                                    }
                                }}
                            />
                            <UilTimes className="close-icon" onClick={() => setShowLocationPicker(false)} />
                        </div>
                    )
                )}

                <div className="postOptions">
                    <div
                        className="option"
                        style={{ color: "var(--photo)" }}
                        onClick={() => imageRef.current.click()}
                    >
                        <UilScenery />
                        Photo
                    </div>
                    <div
                        className={`option${location ? " option-active" : ""}`}
                        style={{ color: "var(--location)" }}
                        onClick={() => setShowLocationPicker((v) => !v)}
                    >
                        <UilLocationPoint />
                        {location ? "Tagged" : "Location"}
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
                        name="myImage"
                        ref={imageRef}
                        onChange={onImagesChange}
                        style={{ display: "none" }}
                        multiple
                        accept="image/*"
                    />
                </div>

                {images.length > 0 && (
                    <div className="previewImages">
                        {images.map((img, i) => (
                            <div key={i} className="previewImageThumb">
                                <UilTimes onClick={() => removeImage(i)} />
                                <img src={URL.createObjectURL(img)} alt="" />
                            </div>
                        ))}
                    </div>
                )}
            </div>
        </div>
    );
};

export default PostShare;
