import React from 'react';
import { User, Crown, Calendar } from 'lucide-react';

const MembersSection = ({ event }) => {
    const formatDate = (dateString) => {
        return new Date(dateString).toLocaleDateString('en-US', {
            year: 'numeric',
            month: 'short',
            day: 'numeric',
        });
    };

    return (
        <div className="space-y-6">
            {/* Header */}
            <div className="flex justify-between items-center">
                <h2 className="text-xl font-semibold text-gray-900 dark:text-white">
                    Members ({event.members.length})
                </h2>
            </div>

            {/* Event Info */}
            <div className="card">
                <h3 className="font-medium text-gray-900 dark:text-white mb-4">Event Information</h3>
                <div className="space-y-2 text-sm">
                    <div className="flex items-center gap-2 text-gray-600 dark:text-gray-400">
                        <Calendar className="h-4 w-4" />
                        <span>Created {formatDate(event.createdAt)}</span>
                    </div>
                    <div className="flex items-center gap-2 text-gray-600 dark:text-gray-400">
                        <Crown className="h-4 w-4" />
                        <span>Organized by {event.createdBy.username}</span>
                    </div>
                </div>
            </div>

            {/* Members List */}
            <div className="card">
                <h3 className="font-medium text-gray-900 dark:text-white mb-4">Members</h3>
                <div className="space-y-3">
                    {event.members.map((member) => {
                        const isCreator = member._id === event.createdBy._id;

                        return (
                            <div key={member._id} className="flex items-center gap-3 p-3 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors duration-200">
                                <div className="w-10 h-10 bg-gradient-to-br from-blue-500 to-purple-600 rounded-full flex items-center justify-center text-white font-medium">
                                    {member.username.charAt(0).toUpperCase()}
                                </div>

                                <div className="flex-1">
                                    <div className="flex items-center gap-2">
                                        <span className="font-medium text-gray-900 dark:text-white">
                                            {member.username}
                                        </span>
                                        {isCreator && (
                                            <Crown className="h-4 w-4 text-yellow-500" title="Event Creator" />
                                        )}
                                    </div>
                                    <p className="text-sm text-gray-500 dark:text-gray-400">
                                        {member.email}
                                    </p>
                                </div>

                                <div className="text-xs text-gray-400 dark:text-gray-500">
                                    {isCreator ? 'Creator' : 'Member'}
                                </div>
                            </div>
                        );
                    })}
                </div>
            </div>

            {/* Share Instructions */}
            <div className="card bg-blue-50 dark:bg-blue-900 border-blue-200 dark:border-blue-700">
                <h3 className="font-medium text-blue-900 dark:text-blue-100 mb-2">
                    Invite More People
                </h3>
                <p className="text-sm text-blue-700 dark:text-blue-200">
                    Share the event link to invite more people to collaborate. Anyone with the link can join and participate in planning.
                </p>
            </div>
        </div>
    );
};

export default MembersSection;
