import React from 'react';
import { Link } from 'react-router-dom';
import { Calendar, Users, ExternalLink, User } from 'lucide-react';

const EventCard = ({ event }) => {
    const formatDate = (dateString) => {
        return new Date(dateString).toLocaleDateString('en-US', {
            year: 'numeric',
            month: 'short',
            day: 'numeric',
        });
    };

    const shareLink = `${window.location.origin}/event/${event.uniqueUrl}`;

    const copyToClipboard = async (e) => {
        e.preventDefault();
        e.stopPropagation();

        try {
            await navigator.clipboard.writeText(shareLink);
            // You could add a toast notification here
        } catch (err) {
            console.error('Failed to copy link:', err);
        }
    };

    return (
        <Link
            to={`/event/${event.uniqueUrl}`}
            className="card hover:shadow-xl transition-shadow duration-200 group"
        >
            <div className="flex flex-col h-full">
                {/* Header */}
                <div className="flex items-start justify-between mb-3">
                    <h3 className="text-lg font-semibold text-gray-900 dark:text-white group-hover:text-blue-600 dark:group-hover:text-blue-400 transition-colors duration-200">
                        {event.title}
                    </h3>
                    <button
                        onClick={copyToClipboard}
                        className="p-1 hover:bg-gray-100 dark:hover:bg-gray-700 rounded transition-colors duration-200"
                        title="Copy share link"
                    >
                        <ExternalLink className="h-4 w-4 text-gray-400 hover:text-blue-600" />
                    </button>
                </div>

                {/* Description */}
                {event.description && (
                    <p className="text-gray-600 dark:text-gray-400 text-sm mb-3 line-clamp-2">
                        {event.description}
                    </p>
                )}

                {/* Metadata */}
                <div className="mt-auto space-y-2">
                    <div className="flex items-center text-sm text-gray-500 dark:text-gray-400">
                        <Calendar className="h-4 w-4 mr-2" />
                        <span>Created {formatDate(event.createdAt)}</span>
                    </div>

                    <div className="flex items-center justify-between">
                        <div className="flex items-center text-sm text-gray-500 dark:text-gray-400">
                            <Users className="h-4 w-4 mr-2" />
                            <span>{event.members.length} member{event.members.length !== 1 ? 's' : ''}</span>
                        </div>

                        <div className="flex items-center text-sm text-gray-500 dark:text-gray-400">
                            <User className="h-4 w-4 mr-1" />
                            <span className="text-xs">by {event.createdBy.username}</span>
                        </div>
                    </div>
                </div>
            </div>
        </Link>
    );
};

export default EventCard;
