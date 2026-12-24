import mongoose from "mongoose"

const agentSchema = new mongoose.Schema(
    {
        userId: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
            required: true,
        },
        name: {
            type: String,
            required: true,
            trim: true,
            maxlength: 100,
        },
        description: {
            type: String,
            trim: true,
            default: "",
            maxlength: 500,
        },
        instructions: {
            type: String,
            required: true,
            trim: true,
        },
        knowledgeBase: {
            type: String,
            trim: true,
            default: "",
        },
        tools: {
            type: [String],
            default: [],
        },
        isActive: {
            type: Boolean,
            default: false,
        },
        status: {
            type: String,
            enum: ["draft", "active", "paused"],
            default: "draft",
        },
    },
    { timestamps: true }
)

agentSchema.index({ userId: 1, updatedAt: -1 })

const Agent = mongoose.model("Agent", agentSchema)
export default Agent