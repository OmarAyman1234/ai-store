import { Chat } from "../models/Chat.js";

export const getRecentMessagesSvc = async (userId, limit = 2) => {
    const chats = await Chat.find({ user: userId })
        .sort({ createdAt: -1, _id: -1 })
        .limit(limit);
        
    // newest-first from the DB, the model needs oldest-first
    return chats.reverse().map(c => ({ role: c.role, content: c.message }));
}

export const saveMessagesSvc = async (userId, userMessage, assistantMessage) => {
    await Chat.insertMany([
        { user: userId, role: "user", message: userMessage },
        { user: userId, role: "assistant", message: assistantMessage }
    ]);
}