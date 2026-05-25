import express from "express";
import {
    createPost,
    deletePost,
    getPost,
    getTimelinePosts,
    likePost,
    updatePost,
    searchPostsByLocation,
    getNearbyPosts,
} from "../Controllers/PostController.js";

const router = express.Router();

// Static routes must come before /:id
router.get("/search/location", searchPostsByLocation);
router.get("/nearby", getNearbyPosts);

router.post("/", createPost);
router.get("/:id", getPost);
router.put("/:id", updatePost);
router.delete("/:id", deletePost);
router.put("/:id/like", likePost);
router.get("/:id/timeline", getTimelinePosts);

export default router;
