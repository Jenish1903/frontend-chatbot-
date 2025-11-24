import React, { useState, useEffect, useRef } from "react";
import { Send, LayoutDashboard, MessageSquare, Settings } from "lucide-react";
import { socket, getChatHistory, getActiveChats } from "../utils/socket";

const AdminPanel = () => {
  const [activeSessions, setActiveSessions] = useState([]);
  const [selectedSession, setSelectedSession] = useState(null);
  const [messages, setMessages] = useState([]);
  const [reply, setReply] = useState("");
  const scrollRef = useRef(null);

  useEffect(() => {
    loadChats();

    socket.on("admin_receive_message", (data) => {
      updateSidebar(data.sessionId, data.message, data.created_at);

      if (selectedSession === data.sessionId) {
        setMessages((prev) => [...prev, { ...data, sender_type: "user" }]);
      }
    });

    socket.on("admin_message_sent", (data) => {
      if (selectedSession === data.sessionId) {
        setMessages((prev) => [...prev, { ...data, sender_type: "admin" }]);
      }
    });

    return () => {
      socket.off("admin_receive_message");
      socket.off("admin_message_sent");
    };
  }, [selectedSession]);

  const loadChats = async () => {
    const data = await getActiveChats();
    setActiveSessions(data || []);
  };

  const updateSidebar = (id, msg, time) => {
    setActiveSessions((prev) => {
      const filtered = prev.filter((c) => c.session_id !== id);
      return [{ session_id: id, message: msg, created_at: time }, ...filtered];
    });
  };

  const openChat = async (id) => {
    setSelectedSession(id);
    const history = await getChatHistory(id);
    setMessages(history);
  };

  useEffect(() => {
    scrollRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  const sendReplyMsg = () => {
    if (!reply.trim()) return;

    socket.emit("admin_send_reply", {
      sessionId: selectedSession,
      message: reply
    });

    setReply("");
  };

  return (
    <div className="flex h-screen bg-white font-sans">

      {/* ---------- SIDEBAR ---------- */}
      <div className="w-64 border-r border-gray-200 flex flex-col">
        <h1 className="p-6 text-2xl font-bold text-gray-900">Admin</h1>

        <nav className="px-4 space-y-1">
          <div className="flex items-center gap-3 px-3 py-2 hover:bg-gray-50 rounded-lg cursor-pointer">
            <LayoutDashboard size={18} /> Dashboard
          </div>

          <div className="flex items-center gap-3 px-3 py-2 bg-gray-100 text-blue-600 rounded-lg cursor-pointer">
            <MessageSquare size={18} /> Chats
          </div>

          <div className="flex items-center gap-3 px-3 py-2 hover:bg-gray-50 rounded-lg cursor-pointer">
            <Settings size={18} /> Settings
          </div>
        </nav>

        <div className="mt-4 border-t">
          <p className="px-4 py-2 text-xs font-semibold text-gray-500 uppercase">
            Active Chats
          </p>

          <div className="overflow-y-auto h-[calc(100vh-250px)]">
            {activeSessions.map((chat) => (
              <div
                key={chat.session_id}
                onClick={() => openChat(chat.session_id)}
                className={`px-4 py-3 border-b flex gap-3 items-center cursor-pointer hover:bg-blue-50 ${
                  selectedSession === chat.session_id
                    ? "bg-blue-50"
                    : ""
                }`}
              >
                <div className="w-10 h-10 rounded-full bg-blue-100 text-blue-600 font-semibold flex items-center justify-center">
                  {chat.session_id.charAt(0)}
                </div>

                <div className="flex-1">
                  <div className="flex justify-between">
                    <p className="text-sm font-semibold">{chat.session_id}</p>
                    <span className="text-[10px] text-gray-400">
                      {new Date(chat.created_at).toLocaleTimeString([], {
                        hour: "2-digit",
                        minute: "2-digit"
                      })}
                    </span>
                  </div>

                  <p className="text-xs text-gray-500 truncate">{chat.message}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* ---------- MAIN CHAT ---------- */}
      <div className="flex-1 flex flex-col">
        {selectedSession ? (
          <>
            {/* Header */}
            <div className="h-16 border-b px-6 flex items-center justify-between">
              <h2 className="text-lg font-semibold">{selectedSession}</h2>
              <Settings size={22} className="text-gray-500" />
            </div>

            {/* Chat Messages */}
            <div className="flex-1 p-6 overflow-y-auto space-y-4 bg-white">
              {messages.map((msg, index) => (
                <div
                  key={index}
                  className={`flex ${
                    msg.sender_type === "admin" ? "justify-end" : "justify-start"
                  }`}
                >
                  <div
                    className={`px-4 py-3 max-w-[70%] rounded-2xl shadow-sm text-sm ${
                      msg.sender_type === "admin"
                        ? "bg-blue-600 text-white rounded-br-none"
                        : "bg-gray-100 text-gray-800 rounded-bl-none"
                    }`}
                  >
                    <p>{msg.message}</p>
                    <span className="block text-[10px] mt-1 opacity-80 text-right">
                      {new Date(msg.created_at).toLocaleTimeString([], {
                        hour: "2-digit",
                        minute: "2-digit"
                      })}
                    </span>
                  </div>
                </div>
              ))}

              <div ref={scrollRef}></div>
            </div>

            {/* Input */}
            <div className="p-4 border-t flex gap-3 bg-white">
              <input
                type="text"
                value={reply}
                onChange={(e) => setReply(e.target.value)}
                onKeyDown={(e) => e.key === "Enter" && sendReplyMsg()}
                placeholder="Type a message..."
                className="flex-1 px-4 py-2 border border-gray-300 rounded-lg focus:border-blue-500 outline-none"
              />

              <button
                onClick={sendReplyMsg}
                className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700"
              >
                <Send size={20} />
              </button>
            </div>
          </>
        ) : (
          <div className="flex-1 flex items-center justify-center text-gray-400">
            Select a chat to start messaging
          </div>
        )}
      </div>
    </div>
  );
};

export default AdminPanel;
