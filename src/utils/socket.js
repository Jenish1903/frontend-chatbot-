import io from "socket.io-client";
import axios from "axios";

// Backend URL
const BACKEND_URL = "http://localhost:3001";

// Socket Connection
export const socket = io(BACKEND_URL);

// API Helper to fetch history
export const getChatHistory = async (sessionId) => {
  try {
    const res = await axios.get(`${BACKEND_URL}/api/chat/history/${sessionId}`);
    return res.data.success ? res.data.data : [];
  } catch (error) {
    console.error("History Error:", error);
    return [];
  }
};

// API Helper to fetch active chats (For Admin)
export const getActiveChats = async () => {
  try {
    const res = await axios.get(`${BACKEND_URL}/api/chat/active-chats`);
    return res.data.success ? res.data.data : [];
  } catch (error) {
    console.error("Active Chats Error:", error);
    return [];
  }
};