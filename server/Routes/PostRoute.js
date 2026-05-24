import express from "express";
import {
    createPost,
    deletePost,
    getPost,
    getTimelinePosts,
    likePost,
    updatePost,
    searchPostsByLocation,
    addComment,
    getComments,
    deleteComment
} from "../Controllers/PostController.js";

const router = express.Router()

router.post('/', createPost)
router.get('/search/location', searchPostsByLocation)
router.get('/:id', getPost)
router.put('/:id', updatePost)
router.delete('/:id', deletePost)
router.put("/:id/like", likePost)
router.get("/:id/timeline", getTimelinePosts)
router.post("/:postId/comments", addComment)
router.get("/:postId/comments", getComments)
router.delete("/comments/:commentId", deleteComment)

export default router
