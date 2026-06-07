import React, { useState, useRef, useEffect } from "react";
import { TeamMember, ChatMessage } from "../../types";
import { db } from "../../lib/firebase";
import { collection, query, orderBy, onSnapshot, addDoc, updateDoc, deleteDoc, doc, serverTimestamp, setDoc } from "firebase/firestore";
import {
  Search,
  MoreVertical,
  Paperclip,
  Smile,
  Send,
  Image as ImageIcon,
  FileText,
  Video as VideoIcon,
  Mic,
  X,
  MessageSquare,
  Edit2,
  Trash2,
  Users
} from "lucide-react";
import { cn } from "../../lib/utils";

interface ChatProps {
  team: TeamMember[];
  selectedUserId: string | null;
  setSelectedUserId: (id: string | null) => void;
  currentUser: any;
}

const mockMessages: Record<string, ChatMessage[]> = {
  "TM-01": [
    {
      id: "1",
      senderId: "TM-01",
      receiverId: "me",
      content: "Hey, how is the new design coming along?",
      timestamp: "10:42 AM",
    },
    {
      id: "2",
      senderId: "me",
      receiverId: "TM-01",
      content: "Almost done! I will share the Figma link shortly.",
      timestamp: "10:45 AM",
    },
  ],
  "TM-02": [
    {
      id: "3",
      senderId: "me",
      receiverId: "TM-02",
      content: "Did you fix the API bug?",
      timestamp: "09:12 AM",
    },
    {
      id: "4",
      senderId: "TM-02",
      receiverId: "me",
      content: "Yes, it was a CORS issue. Deployed the fix just now.",
      timestamp: "09:15 AM",
    },
  ],
};

export function Chat({ team, selectedUserId, setSelectedUserId, currentUser }: ChatProps) {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const activeChannelId = selectedUserId || 'team_chat';

  useEffect(() => {
    if (!currentUser) return;

    const q = query(collection(db, "messages"), orderBy("timestamp", "asc"));
    const unsubscribe = onSnapshot(q, (snapshot) => {
      const fetchedMessages: ChatMessage[] = [];
      snapshot.forEach((doc) => {
        fetchedMessages.push({ id: doc.id, ...doc.data() } as ChatMessage);
      });
      setMessages(fetchedMessages);
    });

    return () => unsubscribe();
  }, [currentUser]);

  const [inputMessage, setInputMessage] = useState("");
  const [showAttachmentMenu, setShowAttachmentMenu] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const fileInputRef = useRef<HTMLInputElement>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const teamChannel: any = {
    id: "team_chat",
    name: "Team Channel",
    role: "Global team chat",
    avatar: "https://ui-avatars.com/api/?name=Team&background=0ca3e5&color=fff",
    status: 'active'
  };

  const selectedUser = activeChannelId === 'team_chat' ? teamChannel : team.find((m) => m.id === activeChannelId);

  const currentMessages = messages.filter(msg => {
    if (activeChannelId === 'team_chat') {
      return msg.receiverId === 'team_chat';
    }
    return (msg.senderId === currentUser?.id && msg.receiverId === activeChannelId) || 
           (msg.senderId === activeChannelId && msg.receiverId === currentUser?.id);
  });

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  const [editingMessageId, setEditingMessageId] = useState<string | null>(null);

  useEffect(() => {
    scrollToBottom();
  }, [currentMessages]);

  const handleSendMessage = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (!inputMessage.trim() || !currentUser) return;

    if (editingMessageId) {
      await updateDoc(doc(db, "messages", editingMessageId), {
        content: inputMessage.trim(),
      });
      setEditingMessageId(null);
      setInputMessage("");
      return;
    }

    await addDoc(collection(db, "messages"), {
      senderId: currentUser.id,
      senderName: currentUser.name || currentUser.email,
      senderAvatar: currentUser.photoURL || `https://ui-avatars.com/api/?name=${encodeURIComponent(currentUser.name || currentUser.email || 'U')}`,
      receiverId: activeChannelId,
      content: inputMessage.trim(),
      timestamp: new Date().toISOString(),
      displayTime: new Date().toLocaleTimeString([], {
        hour: "2-digit",
        minute: "2-digit",
      })
    });
    
    setInputMessage("");
  };

  const handleDeleteMessage = async (messageId: string) => {
    await deleteDoc(doc(db, "messages", messageId));
  };

  const handleEditInitiate = (msg: ChatMessage) => {
    setEditingMessageId(msg.id);
    setInputMessage(msg.content);
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !selectedUserId) return;

    const reader = new FileReader();
    reader.onloadend = () => {
      let fileType: "image" | "video" | "audio" | "file" = "file";
      if (file.type.startsWith("image/")) fileType = "image";
      else if (file.type.startsWith("video/")) fileType = "video";
      else if (file.type.startsWith("audio/")) fileType = "audio";

      const newMessage = {
        senderId: currentUser.id,
        senderName: currentUser.name || currentUser.email,
        senderAvatar: currentUser.photoURL || `https://ui-avatars.com/api/?name=${encodeURIComponent(currentUser.name || currentUser.email || 'U')}`,
        receiverId: activeChannelId,
        content: "",
        displayTime: new Date().toLocaleTimeString([], {
          hour: "2-digit",
          minute: "2-digit",
        }),
        timestamp: new Date().toISOString(),
        attachment: {
          type: fileType,
          url: reader.result as string,
          name: file.name,
        },
      };

      addDoc(collection(db, "messages"), newMessage);
      setShowAttachmentMenu(false);
    };
    reader.readAsDataURL(file);
    if (fileInputRef.current) fileInputRef.current.value = "";
  };

  const triggerFileInput = (accept: string) => {
    if (fileInputRef.current) {
      fileInputRef.current.accept = accept;
      fileInputRef.current.click();
    }
  };

  const filteredTeam = team.filter(
    (member) =>
      member.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      (member.role &&
        member.role.toLowerCase().includes(searchQuery.toLowerCase())),
  );

  return (
    <div className="flex h-full w-full sm:-mx-2 md:mx-0 sm:border border-white/5 sm:rounded-xl overflow-hidden bg-transparent relative">
      {/* Sidebar - Contacts */}
      <div
        className={cn(
          "w-full md:w-72 border-r border-white/5 flex flex-col bg-white/5 flex-shrink-0 transition-transform duration-300 z-10",
          selectedUserId ? "hidden md:flex" : "flex",
        )}
      >
        <div className="p-3 border-b border-white/5 bg-black/20">
          <h2 className="text-sm font-bold text-white mb-2">Messages</h2>
          <div className="relative">
            <Search
              size={14}
              className="absolute left-3 top-1/2 -translate-y-1/2 text-muted"
            />
            <input
              type="text"
              placeholder="Search..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full bg-white/5 rounded-md pl-8 pr-4 py-1.5 text-[13px] text-white focus:outline-none transition-colors placeholder:text-gray-500"
            />
          </div>
        </div>

        <div className="flex-1 overflow-y-auto no-scrollbar">
          {[{ ...teamChannel, isChannel: true }, ...filteredTeam].map((member) => {
            const memberMessages = messages.filter(msg => {
               if (member.id === 'team_chat') return msg.receiverId === 'team_chat';
               return (msg.senderId === currentUser?.id && msg.receiverId === member.id) || 
                      (msg.senderId === member.id && msg.receiverId === currentUser?.id);
            });
            const lastMessage = memberMessages[memberMessages.length - 1];

            return (
              <button
                key={member.id}
                onClick={() => setSelectedUserId(member.id)}
                className={cn(
                  "w-full px-3 py-2 flex items-center gap-3 hover:bg-white/5 transition-colors border-b border-white/5 text-left",
                  activeChannelId === member.id && "bg-white/10",
                )}
              >
                <div className="relative flex-shrink-0">
                  {member.isChannel ? (
                    <div className="w-8 h-8 rounded-full bg-[#0ca3e5]/20 flex items-center justify-center text-[#0ca3e5]">
                      <Users size={16} />
                    </div>
                  ) : (
                    <img
                      src={
                        member.avatar ||
                        `https://ui-avatars.com/api/?name=${encodeURIComponent(member.name)}`
                      }
                      alt={member.name}
                      className="w-8 h-8 rounded-full object-cover"
                    />
                  )}
                  {!member.isChannel && (
                    <div
                      className={`absolute bottom-0 right-0 w-2 h-2 rounded-full border border-[#011017] ${
                        member.status === "on-leave"
                          ? "bg-amber-500"
                          : member.status === "inactive"
                            ? "bg-red-500"
                            : "bg-green-500"
                      }`}
                    ></div>
                  )}
                </div>
                <div className="flex-1 min-w-0 flex flex-col justify-center">
                  <div className="flex justify-between items-baseline mb-0.5">
                    <h4 className="font-medium text-gray-200 text-[13px] truncate pr-2">
                      {member.name}
                    </h4>
                    {lastMessage && (
                      <span className="text-[10px] text-gray-500 whitespace-nowrap">
                        {lastMessage.displayTime || lastMessage.timestamp}
                      </span>
                    )}
                  </div>
                  <p className="text-[12px] text-gray-400 truncate leading-tight">
                    {lastMessage
                      ? lastMessage.senderId === currentUser?.id
                        ? `You: ${lastMessage.content || "Attachment"}`
                        : `${lastMessage.senderName?.split(' ')[0] || 'User'}: ${lastMessage.content || "Attachment"}`
                      : member.role}
                  </p>
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* Main Chat Area */}
      {selectedUser ? (
        <div
          className={cn(
            "flex-1 flex flex-col bg-transparent w-full h-full relative"
          )}
        >
          <div className="p-3 bg-black/20 backdrop-blur-md border-b border-white/5 flex justify-between items-center z-10">
            <div className="flex items-center gap-3">
              <button
                onClick={() => setSelectedUserId(null)}
                className="md:hidden p-2 -ml-1 text-gray-400 hover:text-white"
              >
                <X size={18} />
              </button>
              <img
                src={
                  selectedUser.avatar ||
                  `https://ui-avatars.com/api/?name=${encodeURIComponent(selectedUser.name)}`
                }
                alt={selectedUser.name}
                className="w-8 h-8 rounded-full object-cover cursor-pointer"
              />
              <div className="cursor-pointer">
                <h3 className="font-medium text-gray-200 text-[13px] leading-tight">
                  {selectedUser.name}
                </h3>
                <p className="text-[11px] text-[#0ca3e5]">
                  {selectedUser.status === 'active' ? 'Online' : selectedUser.role}
                </p>
              </div>
            </div>
            <div className="flex items-center gap-3 text-gray-400 pr-2">
              <button className="hover:text-white transition-colors">
                <Search size={16} />
              </button>
              <button className="hover:text-white transition-colors">
                <MoreVertical size={16} />
              </button>
            </div>
          </div>

          <div className="flex-1 overflow-y-auto p-4 space-y-3 relative z-10 flex flex-col no-scrollbar">
            {currentMessages.length === 0 ? (
              <div className="text-center text-[13px] text-gray-500 mt-10 p-4 bg-white/5 rounded-xl max-w-xs mx-auto border border-white/5">
                No messages here yet. Start a conversation!
              </div>
            ) : (
              currentMessages.map((msg, idx) => {
                const isMe = msg.senderId === currentUser?.id;
                const showAvatar =
                  idx === 0 ||
                  currentMessages[idx - 1].senderId !== msg.senderId;

                return (
                  <div
                    key={msg.id}
                    className={cn(
                      "flex max-w-[85%] sm:max-w-[70%] group",
                      isMe ? "ml-auto" : "mr-auto",
                    )}
                  >
                    {!isMe && showAvatar ? (
                      <img
                        src={msg.senderAvatar || 'https://ui-avatars.com/api/?name=User'}
                        title={msg.senderName}
                        className="w-6 h-6 rounded-full mr-2 self-end mb-1 object-cover"
                      />
                    ) : !isMe ? (
                      <div className="w-6 mr-2"></div>
                    ) : null}

                    {isMe && (
                      <div className="hidden group-hover:flex items-center justify-center gap-1.5 px-2 opacity-0 group-hover:opacity-100 transition-opacity self-center">
                        <button 
                          onClick={() => handleEditInitiate(msg)}
                          className="text-gray-400 hover:text-white bg-white/5 p-1.5 rounded-md transition-colors"
                        >
                          <Edit2 size={12} />
                        </button>
                        <button 
                          onClick={() => handleDeleteMessage(msg.id)}
                          className="text-red-400 hover:text-red-300 bg-red-400/10 p-1.5 rounded-md transition-colors"
                        >
                          <Trash2 size={12} />
                        </button>
                      </div>
                    )}

                    <div
                      className={cn(
                        "rounded-xl px-3 py-2 shadow-sm relative flex flex-col",
                        isMe
                          ? "bg-[#0ca3e5] text-[#011017] rounded-br-[4px]"
                          : "bg-white/5 border border-white/5 text-gray-200 rounded-bl-[4px]",
                      )}
                    >
                      {!isMe && showAvatar && activeChannelId === 'team_chat' && (
                        <span className="text-[10px] font-semibold text-[#0ca3e5] mb-1 leading-none">{msg.senderName}</span>
                      )}
                      
                      {msg.attachment && (
                        <div className="mb-1 w-full max-w-sm rounded-lg overflow-hidden">
                          {msg.attachment.type === "image" && (
                            <img
                              src={msg.attachment.url}
                              alt="attachment"
                              className="w-full h-auto max-h-64 object-cover"
                            />
                          )}
                          {msg.attachment.type === "video" && (
                            <video
                              src={msg.attachment.url}
                              controls
                              className="w-full max-h-64"
                            />
                          )}
                          {msg.attachment.type === "audio" && (
                            <audio
                              src={msg.attachment.url}
                              controls
                              className="w-full max-w-xs"
                            />
                          )}
                          {msg.attachment.type === "file" && (
                            <div
                              className={cn(
                                "flex items-center gap-3 p-2.5 rounded-lg border",
                                isMe ? "bg-black/10 border-black/10" : "bg-black/20 border-white/5",
                              )}
                            >
                              <FileText size={18} className={isMe ? "text-[#011017]" : "text-gray-400"} />
                              <span className="text-[12px] font-medium truncate flex-1 block">
                                {msg.attachment.name}
                              </span>
                            </div>
                          )}
                        </div>
                      )}

                      {msg.content && (
                        <p className={cn(
                            "text-[13px] leading-relaxed break-words pb-[14px]",
                            isMe ? "text-[#011017]" : "text-gray-200"
                          )}>
                          {msg.content}
                        </p>
                      )}

                      <div
                        className={cn(
                          "text-[9px] absolute bottom-1 right-2 flex items-center gap-0.5",
                          isMe ? "text-[#011017]/70" : "text-gray-500",
                        )}
                      >
                        {msg.timestamp}
                      </div>
                    </div>
                  </div>
                );
              })
            )}
            <div ref={messagesEndRef} />
          </div>

          {/* Input Area */}
          <div className="p-3 bg-black/20 z-10 flex items-end gap-2 border-t border-white/5">
             {showAttachmentMenu && (
               <div className="absolute bottom-[60px] left-4 bg-[#011017] border border-white/10 rounded-xl shadow-2xl p-1.5 flex flex-col gap-1 w-40 mb-2 z-50">
                 <button onClick={() => triggerFileInput('image/*')} className="flex items-center gap-3 px-3 py-2 text-[13px] text-gray-300 hover:bg-white/5 rounded-md transition-colors text-left">
                   <div className="p-1.5 bg-blue-500/20 text-blue-400 rounded-md"><ImageIcon size={14} /></div> Image / Video
                 </button>
                 <button onClick={() => triggerFileInput('*')} className="flex items-center gap-3 px-3 py-2 text-[13px] text-gray-300 hover:bg-white/5 rounded-md transition-colors text-left">
                   <div className="p-1.5 bg-purple-500/20 text-purple-400 rounded-md"><FileText size={14} /></div> Document
                 </button>
               </div>
             )}

            <form onSubmit={handleSendMessage} className="flex flex-1 items-end gap-2 relative">
              <button 
                type="button"
                className="p-2 text-gray-400 hover:text-white transition-colors flex-shrink-0"
              >
                <Smile size={18} />
              </button>
              <button 
                type="button"
                onClick={() => setShowAttachmentMenu(!showAttachmentMenu)}
                className={cn(
                  "p-2 transition-colors flex-shrink-0 mr-1",
                  showAttachmentMenu ? "text-[#0ca3e5] bg-[#0ca3e5]/10 rounded-md" : "text-gray-400 hover:text-white"
                )}
              >
                <Paperclip size={18} />
              </button>
              
              <div className="flex-1 bg-white/5 border border-white/5 rounded-md min-h-[36px] flex items-center relative mb-0.5">
                <textarea 
                  value={inputMessage}
                  onChange={(e) => setInputMessage(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' && !e.shiftKey) {
                      e.preventDefault();
                      handleSendMessage();
                    }
                  }}
                  placeholder={editingMessageId ? "Edit message..." : "Type a message..."}
                  className="w-full bg-transparent px-3 py-2 text-[13px] text-white focus:outline-none resize-none max-h-32 min-h-[36px] no-scrollbar placeholder:text-gray-500"
                  rows={1}
                  style={{ height: "auto" }}
                />
              </div>
              
              {editingMessageId && (
                <button
                  type="button"
                  onClick={() => { setEditingMessageId(null); setInputMessage(""); }}
                  className="w-9 h-9 rounded-md text-gray-400 hover:text-white hover:bg-white/5 flex items-center justify-center transition-all flex-shrink-0 mb-0.5 ml-1"
                >
                  <X size={18} />
                </button>
              )}

              {inputMessage.trim().length > 0 ? (
                <button 
                  type="submit" 
                  className="w-9 h-9 rounded-md bg-[#0ca3e5] text-[#011017] flex items-center justify-center hover:brightness-110 transition-all flex-shrink-0 mb-0.5 ml-1 shadow-[0_0_10px_rgba(12,163,229,0.2)]"
                >
                  <Send size={16} className="ml-0.5" />
                </button>
              ) : (
                <button 
                  type="button" 
                  className="w-9 h-9 rounded-md text-gray-400 hover:text-white hover:bg-white/5 flex items-center justify-center transition-all flex-shrink-0 mb-0.5 ml-1"
                >
                  <Mic size={18} />
                </button>
              )}
            </form>
          </div>
        </div>
      ) : (
        <div className="hidden md:flex flex-1 flex-col items-center justify-center bg-transparent text-muted relative z-10 w-full h-full border-l border-white/5">
          <div className="w-24 h-24 mb-6 rounded-full bg-[#0ca3e5]/10 flex items-center justify-center text-[#0ca3e5]">
            <MessageSquare size={48} />
          </div>
          <h2 className="text-xl font-bold text-white mb-2">
            Messages
          </h2>
          <p className="text-sm max-w-sm text-center">
            Select a team member to start chatting or sharing files securely.
          </p>
        </div>
      )}

      {/* Hidden file input */}
      <input
        type="file"
        ref={fileInputRef}
        onChange={handleFileUpload}
        className="hidden"
      />
    </div>
  );
}
