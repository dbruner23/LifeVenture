import React, { useState, useEffect } from "react";
import "./Post.css";
import { UilHeart } from "@iconscout/react-unicons";
import { UilComment } from "@iconscout/react-unicons";
import { UilMapMarker } from "@iconscout/react-unicons";
import { UilTimes } from "@iconscout/react-unicons";
import { UilNavigator } from "@iconscout/react-unicons";
import { useSelector } from "react-redux";
import { likePost, getComments, addComment } from "../../api/PostRequest.js";
import { getUser } from "../../api/UserRequest.js";
import { Link } from "react-router-dom";

const S3_BASE = `https://${process.env.REACT_APP_BUCKET_NAME}.s3-${process.env.REACT_APP_BUCKET_REGION}.amazonaws.com/`;

function timeAgo(dateStr) {
    if (!dateStr) return "";
    const diff = Date.now() - new Date(dateStr).getTime();
    const mins = Math.floor(diff / 60000);
    if (mins < 1) return "just now";
    if (mins < 60) return `${mins}m ago`;
    const hrs = Math.floor(mins / 60);
    if (hrs < 24) return `${hrs}h ago`;
    const days = Math.floor(hrs / 24);
    if (days < 7) return `${days}d ago`;
    return new Date(dateStr).toLocaleDateString();
}

const Post = ({ data }) => {
    const { user } = useSelector((state) => state.authReducer.authData);

    const [liked, setLiked] = useState(data.likes.includes(user._id));
    const [likes, setLikes] = useState(data.likes.length);
    const [showComments, setShowComments] = useState(false);
    const [comments, setComments] = useState([]);
    const [commentText, setCommentText] = useState("");
    const [submittingComment, setSubmittingComment] = useState(false);
    const [postAuthor, setPostAuthor] = useState(null);
    const [lightboxImg, setLightboxImg] = useState(null);
    const [commentsFetched, setCommentsFetched] = useState(false);

    useEffect(() => {
        let mounted = true;
        const fetchAuthor = async () => {
            try {
                const { data: userData } = await getUser(data.userId);
                if (mounted) setPostAuthor(userData);
            } catch (e) {
                // silently ignore
            }
        };
        fetchAuthor();
        return () => { mounted = false; };
    }, [data.userId]);

    const handleLike = () => {
        likePost(data._id, user._id);
        setLiked((prev) => !prev);
        liked ? setLikes((prev) => prev - 1) : setLikes((prev) => prev + 1);
    };

    const handleToggleComments = async () => {
        if (!commentsFetched) {
            try {
                const { data: fetched } = await getComments(data._id);
                setComments(fetched);
                setCommentsFetched(true);
            } catch (e) {
                console.error(e);
            }
        }
        setShowComments((v) => !v);
    };

    const handleAddComment = async (e) => {
        e.preventDefault();
        if (!commentText.trim() || submittingComment) return;
        setSubmittingComment(true);
        try {
            const { data: newComment } = await addComment(data._id, user._id, commentText.trim());
            setComments((prev) => [
                ...prev,
                { ...newComment, _authorName: `${user.firstname} ${user.lastname}` }
            ]);
            setCommentText("");
        } catch (e) {
            console.error(e);
        } finally {
            setSubmittingComment(false);
        }
    };

    const allImages = data.images?.length > 0 ? data.images : (data.image ? [data.image] : []);

    return (
        <div className="Post">
            {/* Header */}
            <div className="postHeader">
                <Link to={`/profile/${data.userId}`} className="postAuthorLink">
                    <img
                        src={
                            postAuthor?.profilePicture
                                ? S3_BASE + postAuthor.profilePicture
                                : S3_BASE + "Defaults/default-user.png"
                        }
                        alt=""
                        className="authorAvatar"
                    />
                    <div className="authorInfo">
                        <span className="authorName">
                            {postAuthor
                                ? `${postAuthor.firstname} ${postAuthor.lastname}`
                                : " "}
                        </span>
                        <span className="postTime">{timeAgo(data.createdAt)}</span>
                    </div>
                </Link>
            </div>

            {/* Location */}
            {data.location?.name && (
                <div className="postLocation">
                    <UilMapMarker size="14" />
                    <span className="postLocationName">{data.location.name}</span>
                    {data.location.address && data.location.address !== data.location.name && (
                        <span className="postLocationAddr">{data.location.address}</span>
                    )}
                </div>
            )}

            {/* Description */}
            {data.desc && <p className="postDesc">{data.desc}</p>}

            {/* Images */}
            {allImages.length > 0 && (
                <div className={`postImages count-${Math.min(allImages.length, 4)}`}>
                    {allImages.slice(0, 4).map((imgKey, i) => (
                        <div
                            key={i}
                            className="postImageWrap"
                            onClick={() => setLightboxImg(S3_BASE + imgKey)}
                        >
                            <img src={S3_BASE + imgKey} alt="" />
                            {i === 3 && allImages.length > 4 && (
                                <div className="moreOverlay">+{allImages.length - 4}</div>
                            )}
                        </div>
                    ))}
                </div>
            )}

            {/* Reactions */}
            <div className="postReact">
                <button className={`reactBtn${liked ? " liked" : ""}`} onClick={handleLike}>
                    <UilHeart size="20" />
                    <span>{likes > 0 ? likes : ""}</span>
                </button>
                <button className="reactBtn" onClick={handleToggleComments}>
                    <UilComment size="20" />
                    <span>{commentsFetched && comments.length > 0 ? comments.length : ""}</span>
                </button>
            </div>

            {/* Comments */}
            {showComments && (
                <div className="commentsSection">
                    {comments.map((c, i) => (
                        <div key={i} className="comment">
                            <span className="commentAuthor">{c._authorName || "User"}</span>
                            <span className="commentText">{c.text}</span>
                            <span className="commentTime">{timeAgo(c.createdAt)}</span>
                        </div>
                    ))}
                    <form className="addComment" onSubmit={handleAddComment}>
                        <img
                            src={
                                user.profilePicture
                                    ? S3_BASE + user.profilePicture
                                    : S3_BASE + "Defaults/default-user.png"
                            }
                            alt=""
                        />
                        <input
                            type="text"
                            placeholder="Add a comment..."
                            value={commentText}
                            onChange={(e) => setCommentText(e.target.value)}
                        />
                        <button type="submit" disabled={submittingComment || !commentText.trim()}>
                            <UilNavigator size="16" />
                        </button>
                    </form>
                </div>
            )}

            {/* Lightbox */}
            {lightboxImg && (
                <div className="lightbox" onClick={() => setLightboxImg(null)}>
                    <button className="lightbox-close">
                        <UilTimes />
                    </button>
                    <img src={lightboxImg} alt="" onClick={(e) => e.stopPropagation()} />
                </div>
            )}
        </div>
    );
};

export default Post;
