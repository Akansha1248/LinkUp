import React, { useState, useEffect, useRef } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { MessageCircle, BarChart3, CheckSquare, Users, Copy, Share } from 'lucide-react';
import axios from 'axios';
import toast from 'react-hot-toast';
import io from 'socket.io-client';
import { useAuth } from '../contexts/AuthContext';
import ChatWindow from '../components/ChatWindow';
import PollSection from '../components/PollSection';
import TodoSection from '../components/TodoSection';
import MembersSection from '../components/MembersSection';

const EventPage = () => {
    const { uniqueUrl } = useParams();
    const navigate = useNavigate();
    const { user, token } = useAuth();
    const [event, setEvent] = useState(null);
    const [isLoading, setIsLoading] = useState(true);
    const [activeTab, setActiveTab] = useState('chat');
    const [canJoin, setCanJoin] = useState(false);
    const [isJoining, setIsJoining] = useState(false);
    const socketRef = useRef(null);

    useEffect(() => {
        fetchEvent();

        // Cleanup socket on unmount
        return () => {
            if (socketRef.current) {
                socketRef.current.disconnect();
            }
        };
    }, [uniqueUrl]);

    useEffect(() => {
        if (event && !canJoin) {
            initializeSocket();
        }
    }, [event, canJoin]);

    const fetchEvent = async () => {
        try {
            const response = await axios.get(`/api/events/${uniqueUrl}`);
            setEvent(response.data.event);
            setCanJoin(false);
        } catch (error) {
            if (error.response?.status === 403 && error.response?.data?.canJoin) {
                setCanJoin(true);
                setEvent({ title: error.response.data.eventTitle });
            } else if (error.response?.status === 404) {
                toast.error('Event not found');
                navigate('/dashboard');
            } else {
                toast.error('Failed to load event');
                navigate('/dashboard');
            }
        } finally {
            setIsLoading(false);
        }
    };

    const initializeSocket = () => {
        if (!token) return;

        const socket = io(process.env.NODE_ENV === 'production'
            ? 'https://your-vercel-app.vercel.app'
            : 'http://localhost:5000', {
            auth: { token }
        });

        socket.on('connect', () => {
            console.log('Connected to server');
            socket.emit('join_event', event._id);
        });

        socket.on('connect_error', (error) => {
            console.error('Socket connection error:', error);
            toast.error('Connection failed');
        });

        socketRef.current = socket;
    };

    const handleJoinEvent = async () => {
        setIsJoining(true);
        try {
            const response = await axios.post(`/api/events/${uniqueUrl}/join`);
            setEvent(response.data.event);
            setCanJoin(false);
            toast.success('Joined event successfully!');
        } catch (error) {
            toast.error(error.response?.data?.message || 'Failed to join event');
        } finally {
            setIsJoining(false);
        }
    };

    const copyShareLink = async () => {
        const shareLink = `${window.location.origin}/event/${uniqueUrl}`;
        try {
            await navigator.clipboard.writeText(shareLink);
            toast.success('Share link copied to clipboard!');
        } catch (err) {
            toast.error('Failed to copy link');
        }
    };

    const tabs = [
        { id: 'chat', label: 'Chat', icon: MessageCircle },
        { id: 'polls', label: 'Polls', icon: BarChart3 },
        { id: 'todos', label: 'Tasks', icon: CheckSquare },
        { id: 'members', label: 'Members', icon: Users },
    ];

    if (isLoading) {
        return (
            <div className="min-h-screen flex items-center justify-center">
                <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-blue-600"></div>
            </div>
        );
    }

    if (canJoin) {
        return (
            <div className="min-h-screen bg-gray-50 dark:bg-gray-900 flex items-center justify-center p-4">
                <div className="card max-w-md w-full text-center">
                    <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-4">
                        Join Event
                    </h2>
                    <p className="text-gray-600 dark:text-gray-400 mb-6">
                        You've been invited to join "{event.title}". Click below to start collaborating!
                    </p>
                    <button
                        onClick={handleJoinEvent}
                        disabled={isJoining}
                        className="w-full btn-primary disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                        {isJoining ? (
                            <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white mx-auto"></div>
                        ) : (
                            'Join Event'
                        )}
                    </button>
                </div>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-gray-50 dark:bg-gray-900">
            {/* Header */}
            <div className="bg-white dark:bg-gray-800 shadow-sm border-b border-gray-200 dark:border-gray-700">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
                    <div className="flex items-center justify-between">
                        <div>
                            <h1 className="text-2xl font-bold text-gray-900 dark:text-white">
                                {event.title}
                            </h1>
                            {event.description && (
                                <p className="text-gray-600 dark:text-gray-400 mt-1">
                                    {event.description}
                                </p>
                            )}
                        </div>
                        <button
                            onClick={copyShareLink}
                            className="flex items-center space-x-2 btn-secondary"
                        >
                            <Share className="h-4 w-4" />
                            <span className="hidden sm:inline">Share</span>
                        </button>
                    </div>
                </div>
            </div>

            {/* Tab Navigation */}
            <div className="bg-white dark:bg-gray-800 border-b border-gray-200 dark:border-gray-700">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                    <nav className="flex space-x-8 overflow-x-auto">
                        {tabs.map((tab) => {
                            const IconComponent = tab.icon;
                            return (
                                <button
                                    key={tab.id}
                                    onClick={() => setActiveTab(tab.id)}
                                    className={`flex items-center space-x-2 py-4 px-1 border-b-2 font-medium text-sm whitespace-nowrap transition-colors duration-200 ${activeTab === tab.id
                                            ? 'border-blue-500 text-blue-600 dark:text-blue-400'
                                            : 'border-transparent text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-300 hover:border-gray-300'
                                        }`}
                                >
                                    <IconComponent className="h-4 w-4" />
                                    <span>{tab.label}</span>
                                </button>
                            );
                        })}
                    </nav>
                </div>
            </div>

            {/* Content */}
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
                {activeTab === 'chat' && (
                    <ChatWindow event={event} socket={socketRef.current} />
                )}
                {activeTab === 'polls' && (
                    <PollSection event={event} socket={socketRef.current} />
                )}
                {activeTab === 'todos' && (
                    <TodoSection event={event} socket={socketRef.current} />
                )}
                {activeTab === 'members' && (
                    <MembersSection event={event} />
                )}
            </div>
        </div>
    );
};

export default EventPage;
