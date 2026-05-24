import PostModel from "../Models/postModel.js";
import CommentModel from "../Models/commentModel.js";
import mongoose from "mongoose";
import UserModel from "../Models/userModel.js"

// Create new Post
export const createPost = async (req, res) => {
    const newPost = new PostModel(req.body)

    try {
        await newPost.save()
        res.status(200).json(newPost)
    } catch (error) {
        res.status(500).json(error)
    }
}

// Get a post
export const getPost = async(req, res) => {
    const id = req.params.id

    try {
        const post = await PostModel.findById(id)
        res.status(200).json(post)
    } catch (error) {
        res.status(500).json(error)
    }
}

// Update a post
export const updatePost = async (req, res) => {
    const postId = req.params.id
    const { userId } = req.body

    try {
        const post = await PostModel.findById(postId)
        if (post.userId === userId) {
            await post.updateOne({ $set: req.body })
            res.status(200).json("Post Updated")
        } else {
            res.status(403).json("Action forbidden.")
        }
    } catch (error) {
        res.status(500).json(error)
    }
}

// Delete a post
export const deletePost = async (req, res) => {
    const id = req.params.id;
    const { userId } = req.body

    try {
        const post = await PostModel.findById(id);
        if (post.userId === userId) {
            await post.deleteOne();
            await CommentModel.deleteMany({ postId: id });
            res.status(200).json("Post deleted successfully")
        } else {
            res.status(403).json("Action forbidden.")
        }
    } catch (error) {
        res.status(500).json(error)
    }
}

// Like / Unlike a post
export const likePost = async (req, res) => {
    const id = req.params.id
    const { userId } = req.body

    try {
        const post = await PostModel.findById(id)
        if (!post.likes.includes(userId)) {
            await post.updateOne({ $push: { likes: userId } })
            res.status(200).json("Post liked")
        } else {
            await post.updateOne({ $pull: { likes: userId } })
            res.status(200).json("Post unliked")
        }
    } catch (error) {
        res.status(500).json(error)
    }
}

// Get Timeline Posts
export const getTimelinePosts = async (req, res) => {
    const userId = req.params.id
    try {
        const currentUserPosts = await PostModel.find({ userId: userId });

        const followingPosts = await UserModel.aggregate([
            {
                $match: {
                    _id: new mongoose.Types.ObjectId(userId),
                },
            },
            {
                $lookup: {
                    from: "posts",
                    localField: "following",
                    foreignField: "userId",
                    as: "followingPosts",
                },
            },
            {
                $project: {
                    followingPosts: 1,
                    _id: 0,
                },
            },
        ]);

        res.status(200).json(
            currentUserPosts
                .concat(...followingPosts[0].followingPosts)
                .sort((a, b) => {
                    return new Date(b.createdAt) - new Date(a.createdAt);
                })
        );
    } catch (error) {
        res.status(500).json(error);
    }
};

// Search posts by location
export const searchPostsByLocation = async (req, res) => {
    const { lat, lng, radius = 10000, placeId, query } = req.query;

    try {
        let filter = {};

        if (placeId) {
            filter = { "location.placeId": placeId };
        } else if (lat && lng) {
            // Approximate bounding box (radius in meters)
            const latDelta = parseFloat(radius) / 111000;
            const lngDelta = parseFloat(radius) / (111000 * Math.cos(parseFloat(lat) * Math.PI / 180));
            filter = {
                "location.lat": { $gte: parseFloat(lat) - latDelta, $lte: parseFloat(lat) + latDelta },
                "location.lng": { $gte: parseFloat(lng) - lngDelta, $lte: parseFloat(lng) + lngDelta }
            };
        } else if (query) {
            filter = { "location.name": { $regex: query, $options: "i" } };
        } else {
            // Return all geotagged posts when no filter
            filter = { "location.name": { $exists: true, $ne: null, $ne: "" } };
        }

        const posts = await PostModel.find(filter).sort({ createdAt: -1 }).limit(50);
        res.status(200).json(posts);
    } catch (error) {
        res.status(500).json(error);
    }
};

// Add a comment to a post
export const addComment = async (req, res) => {
    const { postId } = req.params;
    const { userId, text } = req.body;

    if (!text || !text.trim()) {
        return res.status(400).json("Comment text is required.");
    }

    try {
        const post = await PostModel.findById(postId);
        if (!post) return res.status(404).json("Post not found.");

        const comment = new CommentModel({ postId, userId, text: text.trim() });
        await comment.save();
        res.status(200).json(comment);
    } catch (error) {
        res.status(500).json(error);
    }
};

// Get comments for a post
export const getComments = async (req, res) => {
    const { postId } = req.params;

    try {
        const comments = await CommentModel.find({ postId }).sort({ createdAt: 1 });
        res.status(200).json(comments);
    } catch (error) {
        res.status(500).json(error);
    }
};

// Delete a comment
export const deleteComment = async (req, res) => {
    const { commentId } = req.params;
    const { userId } = req.body;

    try {
        const comment = await CommentModel.findById(commentId);
        if (!comment) return res.status(404).json("Comment not found.");
        if (comment.userId !== userId) return res.status(403).json("Action forbidden.");

        await comment.deleteOne();
        res.status(200).json("Comment deleted.");
    } catch (error) {
        res.status(500).json(error);
    }
};
