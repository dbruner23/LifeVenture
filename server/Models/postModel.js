import mongoose from "mongoose";

const postSchema = mongoose.Schema(
    {
        userId: { type: String, required: true },
        desc: String,
        likes: [],
        image: String,
        images: [String],
        location: {
            name: { type: String },
            placeId: { type: String },
            address: { type: String },
            lat: { type: Number },
            lng: { type: Number }
        }
    },
    { timestamps: true }
)

postSchema.index({ "location.lat": 1, "location.lng": 1 });
postSchema.index({ "location.placeId": 1 });
postSchema.index({ "location.name": "text" });
postSchema.index({ userId: 1 });

const PostModel = mongoose.model("Posts", postSchema)
export default PostModel
