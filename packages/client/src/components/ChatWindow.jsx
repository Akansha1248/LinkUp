import React, { useState, useEffect, useRef } from 'react';
import { Send, User } from 'lucide-react';
import axios from 'axios';
import toast from 'react-hot-toast';
import { useAuth } from '../contexts/AuthContext';

const ChatWindow = ({ event, socket }) => {
    const { user } = useAuth();
    const [messages, setMessages] = useState([]);
    const [newMessage, setNewMessage] = useState('');
    const [isLoading, setIsLoading] = useState(true);
    const [isSending, setIsSending] = useState(false);
    const messagesEndRef = useRef(null);

    useEffect(() => {
        if (event) {
            fetchMessages();
        }
    }, [event]);

    useEffect(() => {
        if (socket) {
            socket.on('new_message', handleNewMessage);

            return () => {
                socket.off('new_message', handleNewMessage);
            };
        }
    }, [socket]);

    useEffect(() => {
        scrollToBottom();
    }, [messages]);

    const fetchMessages = async () => {
        try {
            const response = await axios.get(`/api/messages/${event._id}`);
            setMessages(response.data.messages);
        } catch (error) {
            console.error('Error fetching messages:', error);
            toast.error('Failed to load messages');
        } finally {
            setIsLoading(false);
        }
    };

    const handleNewMessage = (message) => {
        setMessages(prev => [...prev, message]);
    };

    const scrollToBottom = () => {
        messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();

        if (!newMessage.trim()) return;

        setIsSending(true);

        try {
            const response = await axios.post(`/api/messages/${event._id}`, {
                text: newMessage.trim()
            });

            setNewMessage('');
            // The message will be added via socket event
        } catch (error) {
            console.error('Error sending message:', error);
            toast.error('Failed to send message');
        } finally {
            setIsSending(false);
        }
    };

    const formatTime = (timestamp) => {
        return new Date(timestamp).toLocaleTimeString('en-US', {
            hour: '2-digit',
            minute: '2-digit',
        });
    };

    const isToday = (timestamp) => {
        const today = new Date();
        const messageDate = new Date(timestamp);
        return messageDate.toDateString() === today.toDateString();
    };

    const formatDate = (timestamp) => {
        const messageDate = new Date(timestamp);
        if (isToday(timestamp)) {
            return 'Today';
        }
        return messageDate.toLocaleDateString('en-US', {
            month: 'short',
            day: 'numeric',
        });
    };

    if (isLoading) {
        return (
            <div className="card h-[600px] flex items-center justify-center">
                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
            </div>
        );
    }

    return (
        <div className="card h-[600px] flex flex-col">
            {/* Messages */}
            <div className="flex-1 overflow-y-auto space-y-4 mb-4">
                {messages.length === 0 ? (
                    <div className="text-center py-8 text-gray-500 dark:text-gray-400">
                        <User className="h-12 w-12 mx-auto mb-4 opacity-50" />
                        <p>No messages yet. Start the conversation!</p>
                    </div>
                ) : (
                    <>
                        {messages.map((message, index) => {
                            const showDateSeparator = index === 0 ||
                                !isToday(message.timestamp) &&
                                formatDate(message.timestamp) !== formatDate(messages[index - 1].timestamp);

                            const isOwnMessage = message.sender._id === user.id;

                            return (
                                <div key={message._id}>
                                    {showDateSeparator && (
                                        <div className="text-center my-4">
                                            <span className="bg-gray-200 dark:bg-gray-700 text-gray-600 dark:text-gray-400 text-xs px-3 py-1 rounded-full">
                                                {formatDate(message.timestamp)}
                                            </span>
                                        </div>
                                    )}

                                    <div className={`flex ${isOwnMessage ? 'justify-end' : 'justify-start'}`}>
                                        <div className={`max-w-xs lg:max-w-md px-4 py-2 rounded-lg ${isOwnMessage
                                                ? 'bg-blue-600 text-white'
                                                : 'bg-gray-200 dark:bg-gray-700 text-gray-900 dark:text-white'
                                            }`}>
                                            {!isOwnMessage && (
                                                <div className="text-xs font-medium mb-1 text-gray-600 dark:text-gray-400">
                                                    {message.sender.username}
                                                </div>
                                            )}
                                            <div className="text-sm">{message.text}</div>
                                            <div className={`text-xs mt-1 ${isOwnMessage ? 'text-blue-200' : 'text-gray-500 dark:text-gray-400'
                                                }`}>
                                                {formatTime(message.timestamp)}
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            );
                        })}
                        <div ref={messagesEndRef} />
                    </>
                )}
            </div>

            {/* Message Input */}
            <form onSubmit={handleSubmit} className="flex space-x-2">
                <input
                    type="text"
                    value={newMessage}
                    onChange={(e) => setNewMessage(e.target.value)}
                    placeholder="Type a message..."
                    className="flex-1 input-field"
                    maxLength="1000"
                    disabled={isSending}
                />
                <button
                    type="submit"
                    disabled={!newMessage.trim() || isSending}
                    className="btn-primary disabled:opacity-50 disabled:cursor-not-allowed"
                >
                    {isSending ? (
                        <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white"></div>
                    ) : (
                        <Send className="h-5 w-5" />
                    )}
                </button>
            </form>
        </div>
    );
};

export default ChatWindow;
