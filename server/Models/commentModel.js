import mongoose from "mongoose";

const commentSchema = mongoose.Schema(
    {
        postId: { type: String, required: true },
        userId: { type: String, required: true },
        text: { type: String, required: true }
    },
    { timestamps: true }
)

commentSchema.index({ postId: 1, createdAt: -1 });

const CommentModel = mongoose.model("Comments", commentSchema)
export default CommentModel
