import mongoose from "mongoose";

const postSchema = mongoose.Schema(
    {
        userId: { type: String, required: true },
        title: { type: String, default: "" },
        desc: { type: String, default: "" },
        image: { type: String }, // kept for backward compat
        photos: { type: [String], default: [] },
        likes: { type: [String], default: [] },
        location: {
            placeName: { type: String },
            address: { type: String },
            lat: { type: Number },
            lng: { type: Number },
        },
    },
    { timestamps: true }
);

postSchema.index({ "location.lat": 1, "location.lng": 1 }, { sparse: true });
postSchema.index({ "location.placeName": "text", title: "text", desc: "text" });

const PostModel = mongoose.model("Posts", postSchema);
export default PostModel;
