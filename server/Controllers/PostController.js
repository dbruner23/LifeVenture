import PostModel from "../Models/postModel.js";
import mongoose from "mongoose";
import UserModel from "../Models/userModel.js";

// Create new Post
export const createPost = async (req, res) => {
    const newPost = new PostModel(req.body);
    try {
        await newPost.save();
        res.status(200).json(newPost);
    } catch (error) {
        res.status(500).json(error);
    }
};

// Get a post
export const getPost = async (req, res) => {
    const id = req.params.id;
    try {
        const post = await PostModel.findById(id);
        if (!post) return res.status(404).json("Post not found");
        const user = await UserModel.findById(post.userId).select("firstname lastname profilePicture username");
        res.status(200).json({ ...post.toObject(), user: user || null });
    } catch (error) {
        res.status(500).json(error);
    }
};

// Update a post
export const updatePost = async (req, res) => {
    const postId = req.params.id;
    const { userId } = req.body;
    try {
        const post = await PostModel.findById(postId);
        if (!post) return res.status(404).json("Post not found");
        if (post.userId === userId) {
            await post.updateOne({ $set: req.body });
            res.status(200).json("Post Updated");
        } else {
            res.status(403).json("Action forbidden.");
        }
    } catch (error) {
        res.status(500).json(error);
    }
};

// Delete a post
export const deletePost = async (req, res) => {
    const id = req.params.id;
    const { userId } = req.body;
    try {
        const post = await PostModel.findById(id);
        if (!post) return res.status(404).json("Post not found");
        if (post.userId === userId) {
            await post.deleteOne();
            res.status(200).json("Post deleted successfully");
        } else {
            res.status(403).json("Action forbidden.");
        }
    } catch (error) {
        res.status(500).json(error);
    }
};

// Like / Unlike a post (toggle)
export const likePost = async (req, res) => {
    const id = req.params.id;
    const { userId } = req.body;
    try {
        const post = await PostModel.findById(id);
        if (!post) return res.status(404).json("Post not found");
        if (!post.likes.includes(userId)) {
            await post.updateOne({ $push: { likes: userId } });
            res.status(200).json("Post liked");
        } else {
            await post.updateOne({ $pull: { likes: userId } });
            res.status(200).json("Post unliked");
        }
    } catch (error) {
        res.status(500).json(error);
    }
};

// Get Timeline Posts (with user info attached)
export const getTimelinePosts = async (req, res) => {
    const userId = req.params.id;
    try {
        const currentUserPosts = await PostModel.find({ userId });

        const followingResult = await UserModel.aggregate([
            { $match: { _id: new mongoose.Types.ObjectId(userId) } },
            {
                $lookup: {
                    from: "posts",
                    localField: "following",
                    foreignField: "userId",
                    as: "followingPosts",
                },
            },
            { $project: { followingPosts: 1, _id: 0 } },
        ]);

        let allPosts = currentUserPosts
            .concat(...(followingResult[0]?.followingPosts || []))
            .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));

        // Attach user info to each post
        const uniqueUserIds = [...new Set(allPosts.map((p) => p.userId))];
        const users = await UserModel.find(
            { _id: { $in: uniqueUserIds } },
            "firstname lastname profilePicture username"
        );
        const userMap = {};
        users.forEach((u) => { userMap[u._id.toString()] = u; });

        allPosts = allPosts.map((post) => {
            const p = post.toObject ? post.toObject() : post;
            return { ...p, user: userMap[p.userId] || null };
        });

        res.status(200).json(allPosts);
    } catch (error) {
        res.status(500).json(error);
    }
};

// Search posts by location place name
export const searchPostsByLocation = async (req, res) => {
    const { query } = req.query;
    if (!query) return res.status(400).json("Search query required");

    try {
        const posts = await PostModel.find({
            "location.placeName": { $regex: query, $options: "i" },
        }).sort({ createdAt: -1 });

        const uniqueUserIds = [...new Set(posts.map((p) => p.userId))];
        const users = await UserModel.find(
            { _id: { $in: uniqueUserIds } },
            "firstname lastname profilePicture username"
        );
        const userMap = {};
        users.forEach((u) => { userMap[u._id.toString()] = u; });

        const enriched = posts.map((post) => ({
            ...post.toObject(),
            user: userMap[post.userId] || null,
        }));

        res.status(200).json(enriched);
    } catch (error) {
        res.status(500).json(error);
    }
};

// Get posts near a coordinate (bounding box, radius in km)
export const getNearbyPosts = async (req, res) => {
    const { lat, lng, radius = 50 } = req.query;
    if (!lat || !lng) return res.status(400).json("lat and lng are required");

    const r = parseFloat(radius);
    const latF = parseFloat(lat);
    const lngF = parseFloat(lng);
    const latDelta = r / 111;
    const lngDelta = r / (111 * Math.cos((latF * Math.PI) / 180));

    try {
        const posts = await PostModel.find({
            "location.lat": { $gte: latF - latDelta, $lte: latF + latDelta },
            "location.lng": { $gte: lngF - lngDelta, $lte: lngF + lngDelta },
        }).sort({ createdAt: -1 });

        const uniqueUserIds = [...new Set(posts.map((p) => p.userId))];
        const users = await UserModel.find(
            { _id: { $in: uniqueUserIds } },
            "firstname lastname profilePicture username"
        );
        const userMap = {};
        users.forEach((u) => { userMap[u._id.toString()] = u; });

        const enriched = posts.map((post) => ({
            ...post.toObject(),
            user: userMap[post.userId] || null,
        }));

        res.status(200).json(enriched);
    } catch (error) {
        res.status(500).json(error);
    }
};
