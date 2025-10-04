import React, { useState, useEffect } from 'react';
import { Plus, Calendar, Users, ExternalLink } from 'lucide-react';
import axios from 'axios';
import toast from 'react-hot-toast';
import CreateEventModal from '../components/CreateEventModal';
import EventCard from '../components/EventCard';

const Dashboard = () => {
    const [events, setEvents] = useState([]);
    const [isLoading, setIsLoading] = useState(true);
    const [showCreateModal, setShowCreateModal] = useState(false);

    useEffect(() => {
        fetchEvents();
    }, []);

    const fetchEvents = async () => {
        try {
            const response = await axios.get('/api/events');
            setEvents(response.data.events);
        } catch (error) {
            console.error('Error fetching events:', error);
            toast.error('Failed to load events');
        } finally {
            setIsLoading(false);
        }
    };

    const handleEventCreated = (newEvent) => {
        setEvents([newEvent, ...events]);
        setShowCreateModal(false);
        toast.success('Event created successfully!');
    };

    if (isLoading) {
        return (
            <div className="min-h-screen flex items-center justify-center">
                <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-blue-600"></div>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-gray-50 dark:bg-gray-900 py-8">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                {/* Header */}
                <div className="mb-8">
                    <h1 className="text-3xl font-bold text-gray-900 dark:text-white mb-2">
                        Your Events
                    </h1>
                    <p className="text-gray-600 dark:text-gray-400">
                        Manage and join collaborative event planning sessions
                    </p>
                </div>

                {/* Create Event Button */}
                <div className="mb-8">
                    <button
                        onClick={() => setShowCreateModal(true)}
                        className="inline-flex items-center px-6 py-3 bg-blue-600 hover:bg-blue-700 text-white font-medium rounded-lg shadow-lg transition-colors duration-200"
                    >
                        <Plus className="h-5 w-5 mr-2" />
                        Create New Event
                    </button>
                </div>

                {/* Events Grid */}
                {events.length === 0 ? (
                    <div className="text-center py-12">
                        <Calendar className="h-24 w-24 text-gray-400 mx-auto mb-4" />
                        <h3 className="text-xl font-medium text-gray-900 dark:text-white mb-2">
                            No events yet
                        </h3>
                        <p className="text-gray-600 dark:text-gray-400 mb-6">
                            Create your first event to start planning with friends
                        </p>
                        <button
                            onClick={() => setShowCreateModal(true)}
                            className="btn-primary"
                        >
                            <Plus className="h-5 w-5 mr-2" />
                            Create Your First Event
                        </button>
                    </div>
                ) : (
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                        {events.map((event) => (
                            <EventCard key={event._id} event={event} />
                        ))}
                    </div>
                )}

                {/* Create Event Modal */}
                {showCreateModal && (
                    <CreateEventModal
                        onClose={() => setShowCreateModal(false)}
                        onEventCreated={handleEventCreated}
                    />
                )}
            </div>
        </div>
    );
};

export default Dashboard;
