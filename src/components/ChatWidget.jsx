import React, { useState, useEffect, useRef } from "react";
import { Send, MessageCircle, X } from "lucide-react";
import { socket } from "../utils/socket"; // તમારી socket file નો પાથ

const ChatWidget = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [message, setMessage] = useState("");
  const [messages, setMessages] = useState([]); 
  const [sessionId, setSessionId] = useState("");

  const messagesEndRef = useRef(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages, isOpen]); // isOpen ઉમેર્યું જેથી ઓપન થાય ત્યારે સ્ક્રોલ થાય

  // --- 1. History Fetch Function ---
  const fetchChatHistory = async (sid) => {
    try {
        // તમારા બેકએન્ડ પોર્ટ પ્રમાણે URL સેટ કરો (અહીં 3001 ધાર્યું છે)
        const response = await fetch(`http://localhost:3001/api/chat/history/${sid}`);
        const data = await response.json();
        
        if (data.success && Array.isArray(data.data)) {
            setMessages(data.data); // જૂના મેસેજ લોડ કરો
        }
    } catch (error) {
        console.error("Error fetching history:", error);
    }
  };

  useEffect(() => {
    // 2. Session ID મેળવો અથવા બનાવો
    let storedSession = localStorage.getItem("chat_session_id");
    if (!storedSession) {
      storedSession = "session_" + Math.random().toString(36).substr(2, 9);
      localStorage.setItem("chat_session_id", storedSession);
    }
    setSessionId(storedSession);

    // 3. Room Join કરો
    socket.emit("join_room", storedSession);

    // 4. *** સૌથી મહત્વનું: History Load કરો ***
    fetchChatHistory(storedSession);

    // 5. Socket Listener
    socket.on("user_receive_message", (data) => {
      setMessages((prev) => [
        ...prev,
        {
          message: data.message,
          sender_type: "admin",
          created_at: new Date(),
        },
      ]);
      if(!isOpen) setIsOpen(true);
    });

    return () => {
      socket.off("user_receive_message");
    };
  }, []); // Empty dependency array જેથી એકવાર જ રન થાય

  const sendMessage = () => {
    if (!message.trim()) return;

    const newMessage = {
      message: message.trim(),
      sender_type: "user",
      created_at: new Date(),
    };

    setMessages((prev) => [...prev, newMessage]);

    socket.emit("user_send_message", {
      sessionId: sessionId,
      message: message.trim(),
      sender_type: "user"
    });

    setMessage("");
  };

  const formatTime = (date) => {
    // તારીખ જો string હોય તો Date ઓબ્જેક્ટમાં ફેરવો
    const d = new Date(date);
    return isNaN(d.getTime()) ? "" : d.toLocaleTimeString([], {
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  return (
    <div className="fixed bottom-6 right-6 z-50 font-sans">
      {!isOpen && (
        <button
          onClick={() => setIsOpen(true)}
          className="bg-blue-600 hover:bg-blue-700 text-white p-4 rounded-full shadow-2xl transition-all hover:scale-110"
        >
          <MessageCircle size={28} />
        </button>
      )}

      {isOpen && (
        <div className="bg-white w-96 h-[560px] rounded-2xl shadow-2xl border border-gray-200 flex flex-col overflow-hidden">
          <div className="bg-blue-600 text-white p-5 flex justify-between items-center">
            <h3 className="text-lg font-semibold">Support Chat</h3>
            <button
              onClick={() => setIsOpen(false)}
              className="hover:bg-blue-700 p-2 rounded-lg transition"
            >
              <X size={20} />
            </button>
          </div>

          <div className="flex-1 overflow-y-auto bg-gradient-to-b from-gray-50 to-white p-5 space-y-4">
            {messages.length === 0 && (
                 <div className="flex justify-start">
                 <div className="relative bg-white border border-gray-200 text-gray-800 px-4 py-3 rounded-2xl rounded-tl-none max-w-xs shadow-sm">
                   <p className="text-sm">Hello! How can I assist you?</p>
                   <span className="text-xs text-gray-500 block mt-1">Bot</span>
                 </div>
               </div>
            )}

            {messages.map((msg, index) => (
              <div
                key={index}
                className={`flex ${msg.sender_type === "user" ? "justify-end" : "justify-start"}`}
              >
                <div
                  className={`relative px-4 py-3 rounded-2xl max-w-xs shadow-sm ${
                    msg.sender_type === "user"
                      ? "bg-blue-600 text-white rounded-br-none"
                      : "bg-white border border-gray-200 text-gray-800 rounded-tl-none"
                  }`}
                >
                  <p className="text-sm">{msg.message}</p>
                  <span
                    className={`text-xs block mt-1 ${
                      msg.sender_type === "user" ? "text-blue-200" : "text-gray-500"
                    }`}
                  >
                    {formatTime(msg.created_at)}
                  </span>
                </div>
              </div>
            ))}
            <div ref={messagesEndRef} />
          </div>

          <div className="p-4 bg-white border-t border-gray-200">
            <div className="flex items-center gap-3">
              <input
                type="text"
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                onKeyDown={(e) => e.key === "Enter" && !e.shiftKey && sendMessage()}
                placeholder="Type a message..."
                className="flex-1 px-4 py-3 text-sm bg-gray-100 rounded-full outline-none focus:ring-2 focus:ring-blue-500 focus:bg-white transition"
              />
              <button
                onClick={sendMessage}
                className="bg-blue-600 hover:bg-blue-700 text-white p-3 rounded-full transition hover:scale-110"
              >
                <Send size={20} />
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default ChatWidget;