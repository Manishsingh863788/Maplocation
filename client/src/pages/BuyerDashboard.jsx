import React, { useState, useEffect, useRef } from 'react';
import { useSearchParams, useNavigate } from 'react-router-dom';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';
import { useSocket } from '../context/SocketContext';
import { 
  Heart, 
  Calendar, 
  MessageSquare, 
  Send, 
  FileText, 
  Image as ImageIcon, 
  Video, 
  Clock, 
  Check, 
  CheckCheck,
  User,
  ExternalLink
} from 'lucide-react';
import PropertyCard from '../components/property/PropertyCard';

export default function BuyerDashboard() {
  const { user } = useAuth();
  const { socket } = useSocket();
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();

  const [activeTab, setActiveTab] = useState('favorites'); // 'favorites', 'visits', 'chat'
  
  // Favorites State
  const [favorites, setFavorites] = useState([]);
  const [loadingFavs, setLoadingFavs] = useState(false);

  // Appointments State
  const [appointments, setAppointments] = useState([]);
  const [loadingVisits, setLoadingVisits] = useState(false);

  // Chat system States
  const [chatRooms, setChatRooms] = useState([]);
  const [activeRoom, setActiveRoom] = useState(null); // { user: {id, name, avatar}, lastMessage }
  const [messages, setMessages] = useState([]);
  const [messageText, setMessageText] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const [otherUserTyping, setOtherUserTyping] = useState(false);

  const messagesEndRef = useRef(null);
  const typingTimeoutRef = useRef(null);

  // Auto-scroll chat to bottom
  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    if (activeTab === 'chat') {
      scrollToBottom();
    }
  }, [messages, activeTab]);

  // Load wishlist
  const loadFavorites = async () => {
    setLoadingFavs(true);
    try {
      const favIds = JSON.parse(localStorage.getItem('wishlist') || '[]');
      if (favIds.length === 0) {
        setFavorites([]);
        setLoadingFavs(false);
        return;
      }
      // Get all properties and filter
      const res = await api.get('/properties');
      const filtered = res.data.filter((p) => favIds.includes(p._id));
      setFavorites(filtered);
    } catch (err) {
      console.error('Error loading favorites:', err.message);
    } finally {
      setLoadingFavs(false);
    }
  };

  // Load appointments
  const loadAppointments = async () => {
    setLoadingVisits(true);
    try {
      const res = await api.get('/appointments');
      setAppointments(res.data);
    } catch (err) {
      console.error('Error loading appointments:', err.message);
    } finally {
      setLoadingVisits(false);
    }
  };

  // Load chat rooms
  const loadChatRooms = async () => {
    try {
      const res = await api.get('/chat/rooms');
      setChatRooms(res.data);

      // Check if redirect query exists (chatWith=ownerId)
      const chatWithId = searchParams.get('chatWith');
      const propId = searchParams.get('propertyId');
      
      if (chatWithId) {
        // Search if room already exists
        const existing = res.data.find(r => r.user.id === chatWithId);
        if (existing) {
          setActiveRoom(existing);
          fetchMessages(chatWithId, propId);
        } else {
          // Create dummy room in local state for UI
          try {
            // Fetch owner profile
            const profileRes = await api.get('/auth/profile'); // dummy trigger or endpoint
            // For safety, load user profile from user records
            // We'll create a mock room details
            const mockRoom = {
              user: {
                id: chatWithId,
                name: 'Property Listing Owner',
                avatar: `https://api.dicebear.com/7.x/adventurer/svg?seed=${chatWithId}`,
                role: 'owner'
              },
              propertyId: propId || 'all',
              lastMessage: { text: 'Starting conversation...' }
            };
            setChatRooms((prev) => [mockRoom, ...prev]);
            setActiveRoom(mockRoom);
            setMessages([]);
          } catch (e) {
            console.error('Mock room error:', e.message);
          }
        }
        // Change tab to chat
        setActiveTab('chat');
      }
    } catch (err) {
      console.error('Error loading chat rooms:', err.message);
    }
  };

  // Fetch messages in room
  const fetchMessages = async (otherId, propId) => {
    try {
      const res = await api.get(`/chat/messages/${otherId}`, {
        params: { propertyId: propId }
      });
      setMessages(res.data);
    } catch (err) {
      console.error('Error fetching messages:', err.message);
    }
  };

  // Synchronize Tab data
  useEffect(() => {
    if (activeTab === 'favorites') loadFavorites();
    if (activeTab === 'visits') loadAppointments();
    if (activeTab === 'chat') loadChatRooms();
  }, [activeTab]);

  // SOCKET.IO EVENT HANDLERS
  useEffect(() => {
    if (!socket) return;

    // Listen for new messages
    socket.on('receive_message', (msg) => {
      // Check if current room matches message sender
      if (activeRoom && (msg.senderId === activeRoom.user.id || msg.receiverId === activeRoom.user.id)) {
        setMessages((prev) => [...prev, msg]);
      } else {
        // Play notification sound or update rooms lists
        loadChatRooms();
      }
    });

    // Listen for typing indicator status
    socket.on('typing_status', (data) => {
      if (activeRoom && data.senderId === activeRoom.user.id) {
        setOtherUserTyping(data.isTyping);
      }
    });

    return () => {
      socket.off('receive_message');
      socket.off('typing_status');
    };
  }, [socket, activeRoom]);

  // Handle typing event triggers
  const handleMessageTextChange = (e) => {
    setMessageText(e.target.value);
    if (!socket || !activeRoom) return;

    if (!isTyping) {
      setIsTyping(true);
      socket.emit('typing', { senderId: user.id, receiverId: activeRoom.user.id, isTyping: true });
    }

    // Debounce typing status
    clearTimeout(typingTimeoutRef.current);
    typingTimeoutRef.current = setTimeout(() => {
      setIsTyping(false);
      socket.emit('typing', { senderId: user.id, receiverId: activeRoom.user.id, isTyping: false });
    }, 2000);
  };

  // Send message
  const handleSendMessage = (e, customAttachments = []) => {
    if (e) e.preventDefault();
    if (!messageText.trim() && customAttachments.length === 0) return;
    if (!activeRoom || !socket) return;

    const msgPayload = {
      senderId: user.id,
      receiverId: activeRoom.user.id,
      propertyId: searchParams.get('propertyId') || 'all',
      text: messageText,
      attachments: customAttachments
    };

    // Emit to socket
    socket.emit('send_message', msgPayload);
    
    // Optimistically update message array inside client state
    const optimisticMessage = {
      _id: Math.random().toString(36).substring(2, 9) + Date.now(),
      senderId: user.id,
      receiverId: activeRoom.user.id,
      text: messageText,
      attachments: customAttachments,
      read: false,
      createdAt: new Date()
    };
    
    setMessages((prev) => [...prev, optimisticMessage]);
    setMessageText('');
    
    // Stop typing
    setIsTyping(false);
    socket.emit('typing', { senderId: user.id, receiverId: activeRoom.user.id, isTyping: false });
  };

  // Share simulated PDF
  const shareMockFile = (type) => {
    let mockUrl = 'https://www.w3.org/WAI/ER/tests/xhtml/testfiles/resources/pdf/dummy.pdf';
    if (type === 'image') {
      mockUrl = 'https://images.unsplash.com/photo-1582268611958-ebfd161ef9cf?w=600';
    }
    handleSendMessage(null, [mockUrl]);
  };

  return (
    <div className="min-h-screen bg-slate-50/50 dark:bg-slate-950 pb-12">
      <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8 space-y-6">
        
        {/* Profile Card Summary */}
        <div className="glass-card p-6 rounded-3xl border border-slate-100 dark:border-slate-800 dark:bg-slate-900/60 shadow-sm flex flex-col sm:flex-row items-center gap-4">
          <img 
            src={user?.avatar || `https://api.dicebear.com/7.x/adventurer/svg?seed=${user?.name}`} 
            alt="profile" 
            className="h-16 w-16 rounded-2xl object-cover bg-slate-100 border dark:border-slate-800"
          />
          <div className="text-center sm:text-left">
            <h1 className="text-xl font-extrabold text-slate-800 dark:text-slate-100">{user?.name}</h1>
            <p className="text-xs text-slate-400 mt-0.5">{user?.email} • Buyer Control Console</p>
          </div>
        </div>

        {/* Dashboard Tabs Selector */}
        <div className="flex border-b border-slate-200 dark:border-slate-800 text-xs font-bold gap-6">
          <button 
            onClick={() => setActiveTab('favorites')}
            className={`pb-3 flex items-center gap-1.5 transition-colors border-b-2 ${activeTab === 'favorites' ? 'border-blue-600 text-blue-600 dark:text-blue-400 dark:border-blue-450' : 'border-transparent text-slate-500 hover:text-slate-850'}`}
          >
            <Heart className="h-4 w-4" />
            Wishlist
          </button>
          <button 
            onClick={() => setActiveTab('visits')}
            className={`pb-3 flex items-center gap-1.5 transition-colors border-b-2 ${activeTab === 'visits' ? 'border-blue-600 text-blue-600 dark:text-blue-400 dark:border-blue-450' : 'border-transparent text-slate-500 hover:text-slate-850'}`}
          >
            <Calendar className="h-4 w-4" />
            My Bookings
          </button>
          <button 
            onClick={() => setActiveTab('chat')}
            className={`pb-3 flex items-center gap-1.5 transition-colors border-b-2 ${activeTab === 'chat' ? 'border-blue-600 text-blue-600 dark:text-blue-400 dark:border-blue-450' : 'border-transparent text-slate-500 hover:text-slate-850'}`}
          >
            <MessageSquare className="h-4 w-4" />
            Inbox Chat
          </button>
        </div>

        {/* TAB CONTENTS */}

        {/* TAB 1: Wishlist */}
        {activeTab === 'favorites' && (
          <div>
            {loadingFavs ? (
              <p className="text-xs text-slate-400">Loading saved items...</p>
            ) : favorites.length === 0 ? (
              <div className="text-center py-20 bg-white dark:bg-slate-900 border dark:border-slate-800 rounded-3xl space-y-3">
                <Heart className="h-10 w-10 text-slate-200 mx-auto" />
                <p className="text-xs font-bold text-slate-800 dark:text-slate-300">Wishlist Empty</p>
                <p className="text-[10px] text-slate-400 max-w-xs mx-auto">Explore listing results on the home screen and click the heart bookmark icon.</p>
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 animate-fadeIn">
                {favorites.map((prop) => (
                  <PropertyCard 
                    key={prop._id} 
                    property={prop} 
                    onSelect={() => navigate(`/property/${prop._id}`)}
                  />
                ))}
              </div>
            )}
          </div>
        )}

        {/* TAB 2: Bookings Schedule */}
        {activeTab === 'visits' && (
          <div className="space-y-4">
            {loadingVisits ? (
              <p className="text-xs text-slate-400">Loading bookings...</p>
            ) : appointments.length === 0 ? (
              <div className="text-center py-20 bg-white dark:bg-slate-900 border dark:border-slate-800 rounded-3xl space-y-3">
                <Calendar className="h-10 w-10 text-slate-200 mx-auto" />
                <p className="text-xs font-bold text-slate-800 dark:text-slate-300">No appointments scheduled</p>
                <p className="text-[10px] text-slate-400">Request visit calendars on listing pages.</p>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 animate-fadeIn">
                {appointments.map((apt) => (
                  <div 
                    key={apt._id}
                    className="bg-white dark:bg-slate-900 border dark:border-slate-800 p-5 rounded-2xl flex flex-col justify-between gap-4 text-xs shadow-sm hover:shadow-md transition-shadow"
                  >
                    <div className="flex justify-between items-start gap-4">
                      <div>
                        <span className={`rounded px-1.5 py-0.5 text-[9px] font-extrabold uppercase ${apt.type === 'meeting' ? 'bg-purple-100 text-purple-600 dark:bg-purple-950/20' : 'bg-blue-100 text-blue-600 dark:bg-blue-950/20'}`}>
                          {apt.type === 'meeting' ? 'Meet Video Call' : 'Physical Tour'}
                        </span>
                        <h4 className="font-bold text-slate-850 dark:text-slate-200 mt-2 hover:underline cursor-pointer" onClick={() => navigate(`/property/${apt.propertyId}`)}>
                          {apt.propertyName}
                        </h4>
                        <p className="text-slate-400 text-[10px] mt-1 flex items-center gap-1">
                          <Clock className="h-3.5 w-3.5" />
                          {new Date(apt.dateTime).toLocaleDateString()} at {new Date(apt.dateTime).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                        </p>
                      </div>

                      <span className={`rounded-full px-2.5 py-0.5 text-[9px] font-bold capitalize ${apt.status === 'approved' ? 'bg-emerald-50 text-emerald-600 dark:bg-emerald-950/20' : apt.status === 'rejected' ? 'bg-rose-50 text-rose-600 dark:bg-rose-950/20' : 'bg-amber-50 text-amber-600 dark:bg-amber-950/20'}`}>
                        {apt.status}
                      </span>
                    </div>

                    {/* Virtual Google Meet action */}
                    {apt.status === 'approved' && apt.type === 'meeting' && apt.meetLink && (
                      <a 
                        href={apt.meetLink} 
                        target="_blank" 
                        rel="noreferrer"
                        className="w-full flex items-center justify-center gap-1.5 rounded-xl bg-purple-600 py-2 text-[10px] font-bold text-white hover:bg-purple-750 transition-colors"
                      >
                        <Video className="h-3.5 w-3.5" />
                        Join Google Meet Call
                        <ExternalLink className="h-3 w-3" />
                      </a>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* TAB 3: Socket Live Inbox Chat */}
        {activeTab === 'chat' && (
          <div className="grid grid-cols-1 md:grid-cols-12 rounded-3xl border border-slate-150 bg-white dark:bg-slate-900 dark:border-slate-800 shadow-sm overflow-hidden h-[500px] animate-fadeIn text-xs">
            
            {/* Left Chatrooms list column */}
            <div className="md:col-span-4 border-r dark:border-slate-800 flex flex-col bg-slate-50/50 dark:bg-slate-900/50 h-full">
              <div className="p-4 border-b dark:border-slate-800">
                <h3 className="font-bold text-slate-800 dark:text-slate-200">Conversations</h3>
              </div>
              <div className="flex-1 overflow-y-auto divide-y dark:divide-slate-800">
                {chatRooms.length === 0 ? (
                  <p className="text-center text-slate-400 py-10 text-[10px]">No active chats found.</p>
                ) : (
                  chatRooms.map((room, idx) => {
                    const isSelected = activeRoom && activeRoom.user.id === room.user.id;
                    return (
                      <button
                        key={idx}
                        onClick={() => {
                          setActiveRoom(room);
                          fetchMessages(room.user.id, room.propertyId);
                        }}
                        className={`w-full flex items-center gap-3 p-3.5 text-left transition-colors ${isSelected ? 'bg-blue-50/70 dark:bg-blue-950/20 border-l-4 border-blue-500' : 'hover:bg-slate-50 dark:hover:bg-slate-850'}`}
                      >
                        <img src={room.user.avatar} alt="avatar" className="h-9 w-9 rounded-full object-cover bg-slate-100" />
                        <div className="flex-1 min-w-0">
                          <p className="font-bold text-slate-800 dark:text-slate-200 truncate">{room.user.name}</p>
                          <p className="text-[10px] text-slate-400 truncate mt-0.5">{room.lastMessage?.text || 'Sent an attachment'}</p>
                        </div>
                      </button>
                    );
                  })
                )}
              </div>
            </div>

            {/* Right Chat Window */}
            <div className="md:col-span-8 flex flex-col h-full bg-white dark:bg-slate-900">
              {activeRoom ? (
                <>
                  {/* Chat Window Header */}
                  <div className="px-6 py-3.5 border-b dark:border-slate-800 bg-slate-50/20 dark:bg-slate-900/20 flex justify-between items-center">
                    <div className="flex items-center gap-3">
                      <img src={activeRoom.user.avatar} alt="avatar" className="h-8 w-8 rounded-full" />
                      <div>
                        <h4 className="font-bold text-slate-800 dark:text-slate-250">{activeRoom.user.name}</h4>
                        <p className="text-[9px] text-slate-400 capitalize">Role: {activeRoom.user.role}</p>
                      </div>
                    </div>
                  </div>

                  {/* Message body list */}
                  <div className="flex-1 overflow-y-auto p-4 space-y-3 bg-slate-50/20 dark:bg-slate-905">
                    {messages.map((msg, idx) => {
                      const isMe = msg.senderId === user.id;
                      return (
                        <div 
                          key={idx} 
                          className={`flex ${isMe ? 'justify-end' : 'justify-start'}`}
                        >
                          <div className={`max-w-[70%] rounded-2xl p-3 shadow-sm ${isMe ? 'bg-blue-600 text-white rounded-tr-none' : 'bg-slate-100 text-slate-800 dark:bg-slate-800 dark:text-slate-200 rounded-tl-none'}`}>
                            {msg.text && <p className="leading-relaxed">{msg.text}</p>}
                            
                            {/* Attachments rendering */}
                            {msg.attachments && msg.attachments.length > 0 && (
                              <div className="mt-2 space-y-1">
                                {msg.attachments.map((url, aIdx) => {
                                  const isPdf = url.endsWith('.pdf');
                                  return (
                                    <a 
                                      key={aIdx} 
                                      href={url} 
                                      target="_blank" 
                                      rel="noreferrer"
                                      className={`flex items-center gap-1.5 p-1.5 rounded-lg text-[10px] font-bold ${isMe ? 'bg-blue-700 hover:bg-blue-800 text-white' : 'bg-white hover:bg-slate-50 text-slate-700 dark:bg-slate-700 dark:hover:bg-slate-600 dark:text-slate-200 border dark:border-slate-800'}`}
                                    >
                                      {isPdf ? <FileText className="h-4 w-4" /> : <ImageIcon className="h-4 w-4" />}
                                      <span className="truncate max-w-[120px]">{isPdf ? 'Document.pdf' : 'SharedImage.png'}</span>
                                      <ExternalLink className="h-3 w-3" />
                                    </a>
                                  );
                                })}
                              </div>
                            )}
                            
                            {/* Read receipts */}
                            <div className="flex justify-end items-center mt-1 gap-1 text-[8px] opacity-75">
                              <span>{new Date(msg.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
                              {isMe && (msg.read ? <CheckCheck className="h-3 w-3" /> : <Check className="h-3 w-3" />)}
                            </div>
                          </div>
                        </div>
                      );
                    })}

                    {/* Typing Indicator */}
                    {otherUserTyping && (
                      <div className="flex justify-start">
                        <div className="bg-slate-100 rounded-2xl p-3 text-slate-450 dark:bg-slate-800 italic animate-pulse">
                          Owner is typing...
                        </div>
                      </div>
                    )}

                    <div ref={messagesEndRef} />
                  </div>

                  {/* Message Input Panel */}
                  <form onSubmit={(e) => handleSendMessage(e)} className="p-3.5 border-t dark:border-slate-800 flex gap-2 items-center">
                    
                    {/* Share PDF/Image triggers */}
                    <button 
                      type="button" 
                      onClick={() => shareMockFile('pdf')}
                      className="p-2 bg-slate-50 hover:bg-slate-100 dark:bg-slate-850 dark:hover:bg-slate-800 rounded-xl text-slate-500"
                      title="Share PDF Brochure"
                    >
                      <FileText className="h-4 w-4" />
                    </button>
                    <button 
                      type="button" 
                      onClick={() => shareMockFile('image')}
                      className="p-2 bg-slate-50 hover:bg-slate-100 dark:bg-slate-850 dark:hover:bg-slate-800 rounded-xl text-slate-500"
                      title="Share Photos"
                    >
                      <ImageIcon className="h-4 w-4" />
                    </button>

                    <input 
                      type="text" 
                      placeholder="Type a message..."
                      value={messageText}
                      onChange={handleMessageTextChange}
                      className="flex-1 px-4 py-2.5 rounded-xl border border-slate-200 text-xs focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 bg-white dark:bg-slate-850 dark:border-slate-700 dark:text-slate-200 outline-none"
                    />

                    <button 
                      type="submit"
                      className="rounded-xl bg-blue-600 p-2.5 text-white hover:bg-blue-700 shadow-md"
                    >
                      <Send className="h-4 w-4" />
                    </button>
                  </form>
                </>
              ) : (
                <div className="flex-1 flex flex-col items-center justify-center text-slate-400 space-y-2.5">
                  <MessageSquare className="h-10 w-10 text-slate-200" />
                  <p className="font-bold">Select conversation room</p>
                  <p className="text-[10px] text-slate-400">Click an owner profile on the sidebar to read history.</p>
                </div>
              )}
            </div>

          </div>
        )}

      </div>
    </div>
  );
}
