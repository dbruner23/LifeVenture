import React, { useState } from "react";
import "./Post.css";
import Comment from "../../img/comment.png";
import Share from "../../img/share.png";
import Like from "../../img/like.png";
import NotLike from "../../img/notlike.png";
import { UilLocationPoint } from "@iconscout/react-unicons";
import { useSelector } from "react-redux";
import { likePost } from "../../api/PostRequest.js";
import { Link } from "react-router-dom";

const S3_BASE = `https://${process.env.REACT_APP_BUCKET_NAME}.s3-${process.env.REACT_APP_BUCKET_REGION}.amazonaws.com/`;
const DEFAULT_AVATAR = S3_BASE + "Defaults/default-user.png";

const formatDate = (dateStr) => {
    if (!dateStr) return "";
    return new Date(dateStr).toLocaleDateString("en-US", {
        month: "short",
        day: "numeric",
        year: "numeric",
    });
};

const getPhotoUrl = (key) => {
    if (!key) return null;
    if (key.startsWith("http")) return key;
    if (key.startsWith("images/")) return `http://localhost:4000/${key}`;
    return S3_BASE + key;
};

const Post = ({ data }) => {
    const { user: currentUser } = useSelector((state) => state.authReducer.authData);
    const [liked, setLiked] = useState(data.likes.includes(currentUser._id));
    const [likes, setLikes] = useState(data.likes.length);

    const postUser = data.user;
    const photos = data.photos?.length ? data.photos : data.image ? [data.image] : [];
    const [activePhoto, setActivePhoto] = useState(0);

    const handleLike = () => {
        likePost(data._id, currentUser._id);
        setLiked((prev) => !prev);
        liked ? setLikes((prev) => prev - 1) : setLikes((prev) => prev + 1);
    };

    return (
        <div className="Post">
            {/* Header */}
            <div className="post-header">
                <img
                    src={postUser?.profilePicture ? getPhotoUrl(postUser.profilePicture) : DEFAULT_AVATAR}
                    alt=""
                    className="post-avatar"
                />
                <div className="post-user-info">
                    {postUser ? (
                        <Link to={`/profile/${data.userId}`} className="post-username">
                            {postUser.firstname} {postUser.lastname}
                        </Link>
                    ) : (
                        <span className="post-username">Explorer</span>
                    )}
                    <span className="post-time">{formatDate(data.createdAt)}</span>
                </div>
                {data.location?.placeName && (
                    <div className="post-location-badge">
                        <UilLocationPoint size={13} />
                        <span>{data.location.placeName}</span>
                    </div>
                )}
            </div>

            {/* Title */}
            {data.title && <h3 className="post-title">{data.title}</h3>}

            {/* Description */}
            {data.desc && (
                <div className="post-desc">
                    {data.desc.split("\n").map((line, i) => (
                        <p key={i}>{line || <br />}</p>
                    ))}
                </div>
            )}

            {/* Photos */}
            {photos.length > 0 && (
                <div className="post-photos">
                    <div className="post-photo-main">
                        <img src={getPhotoUrl(photos[activePhoto])} alt="" />
                    </div>
                    {photos.length > 1 && (
                        <div className="post-photo-thumbs">
                            {photos.map((photo, idx) => (
                                <img
                                    key={idx}
                                    src={getPhotoUrl(photo)}
                                    alt=""
                                    className={idx === activePhoto ? "thumb-active" : ""}
                                    onClick={() => setActivePhoto(idx)}
                                />
                            ))}
                        </div>
                    )}
                </div>
            )}

            {/* Reactions */}
            <div className="postReact">
                <img
                    src={liked ? Like : NotLike}
                    alt=""
                    style={{ cursor: "pointer" }}
                    onClick={handleLike}
                />
                <img src={Comment} alt="" />
                <img src={Share} alt="" />
            </div>
            <span className="post-likes">{likes} {likes === 1 ? "like" : "likes"}</span>
        </div>
    );
};

export default Post;
