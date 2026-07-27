import Message from '../models/Message.js';
import User from '../models/User.js';

export const getChatRooms = async (req, res) => {
  try {
    const userId = req.user._id;
    const messages = await Message.find({
      $or: [{ senderId: userId }, { receiverId: userId }]
    });

    const roomsMap = {};

    for (const msg of messages) {
      const otherId = msg.senderId === userId ? msg.receiverId : msg.senderId;
      const currentVal = roomsMap[otherId];
      if (!currentVal || new Date(msg.createdAt) > new Date(currentVal.lastMessage.createdAt)) {
        roomsMap[otherId] = {
          userId: otherId,
          lastMessage: msg
        };
      }
    }

    const rooms = [];
    for (const otherId in roomsMap) {
      const otherUser = await User.findById(otherId);
      if (otherUser) {
        rooms.push({
          user: {
            id: otherUser._id,
            name: otherUser.name,
            avatar: otherUser.avatar,
            role: otherUser.role
          },
          lastMessage: roomsMap[otherId].lastMessage
        });
      }
    }

    // Sort conversations by latest message timestamp
    rooms.sort((a, b) => new Date(b.lastMessage.createdAt) - new Date(a.lastMessage.createdAt));

    res.status(200).json(rooms);
  } catch (error) {
    res.status(500).json({ message: 'Error retrieving chat rooms.', error: error.message });
  }
};

export const getChatMessages = async (req, res) => {
  try {
    const userId = req.user._id;
    const { otherUserId } = req.params;
    const { propertyId } = req.query;

    const query = {
      $or: [
        { senderId: userId, receiverId: otherUserId },
        { senderId: otherUserId, receiverId: userId }
      ]
    };

    if (propertyId) {
      query.propertyId = propertyId;
    }

    const messages = await Message.find(query).sort({ createdAt: 1 });
    
    // Mark messages as read
    const unread = messages.filter(m => m.receiverId === userId && !m.read);
    for (const m of unread) {
      await Message.findByIdAndUpdate(m._id, { read: true });
    }

    res.status(200).json(messages);
  } catch (error) {
    res.status(500).json({ message: 'Error retrieving messages.', error: error.message });
  }
};

export const createMessage = async (req, res) => {
  try {
    const senderId = req.user._id;
    const { receiverId, propertyId, text, attachments } = req.body;

    const message = await Message.create({
      senderId,
      receiverId,
      propertyId,
      text: text || '',
      attachments: attachments || [],
      read: false
    });

    res.status(201).json(message);
  } catch (error) {
    res.status(500).json({ message: 'Error sending message.', error: error.message });
  }
};
