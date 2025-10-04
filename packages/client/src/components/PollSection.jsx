import React, { useState, useEffect } from 'react';
import { Plus, BarChart3, User } from 'lucide-react';
import axios from 'axios';
import toast from 'react-hot-toast';
import { useAuth } from '../contexts/AuthContext';

const PollSection = ({ event, socket }) => {
    const { user } = useAuth();
    const [polls, setPolls] = useState([]);
    const [isLoading, setIsLoading] = useState(true);
    const [showCreateForm, setShowCreateForm] = useState(false);
    const [newPoll, setNewPoll] = useState({
        question: '',
        options: ['', '']
    });

    useEffect(() => {
        if (event) {
            fetchPolls();
        }
    }, [event]);

    useEffect(() => {
        if (socket) {
            socket.on('poll_update', handlePollUpdate);
            return () => socket.off('poll_update', handlePollUpdate);
        }
    }, [socket]);

    const fetchPolls = async () => {
        try {
            const response = await axios.get(`/api/polls/${event._id}`);
            setPolls(response.data.polls);
        } catch (error) {
            console.error('Error fetching polls:', error);
            toast.error('Failed to load polls');
        } finally {
            setIsLoading(false);
        }
    };

    const handlePollUpdate = (data) => {
        if (data.type === 'new_poll') {
            setPolls(prev => [data.poll, ...prev]);
        } else if (data.type === 'vote_update') {
            setPolls(prev => prev.map(poll =>
                poll._id === data.poll._id ? data.poll : poll
            ));
        }
    };

    const handleCreatePoll = async (e) => {
        e.preventDefault();

        if (!newPoll.question.trim()) {
            toast.error('Question is required');
            return;
        }

        const validOptions = newPoll.options.filter(opt => opt.trim());
        if (validOptions.length < 2) {
            toast.error('At least 2 options are required');
            return;
        }

        try {
            await axios.post(`/api/polls/${event._id}`, {
                question: newPoll.question.trim(),
                options: validOptions.map(text => ({ text: text.trim() }))
            });

            setNewPoll({ question: '', options: ['', ''] });
            setShowCreateForm(false);
            toast.success('Poll created successfully!');
        } catch (error) {
            console.error('Error creating poll:', error);
            toast.error('Failed to create poll');
        }
    };

    const handleVote = async (pollId, optionIndex) => {
        try {
            await axios.post(`/api/polls/${pollId}/vote`, { optionIndex });
            toast.success('Vote recorded!');
        } catch (error) {
            console.error('Error voting:', error);
            toast.error('Failed to record vote');
        }
    };

    const addOption = () => {
        setNewPoll(prev => ({
            ...prev,
            options: [...prev.options, '']
        }));
    };

    const updateOption = (index, value) => {
        setNewPoll(prev => ({
            ...prev,
            options: prev.options.map((opt, i) => i === index ? value : opt)
        }));
    };

    const removeOption = (index) => {
        if (newPoll.options.length > 2) {
            setNewPoll(prev => ({
                ...prev,
                options: prev.options.filter((_, i) => i !== index)
            }));
        }
    };

    if (isLoading) {
        return (
            <div className="card h-[600px] flex items-center justify-center">
                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
            </div>
        );
    }

    return (
        <div className="space-y-6">
            {/* Create Poll Button */}
            <div className="flex justify-between items-center">
                <h2 className="text-xl font-semibold text-gray-900 dark:text-white">Polls</h2>
                <button
                    onClick={() => setShowCreateForm(true)}
                    className="btn-primary"
                >
                    <Plus className="h-4 w-4 mr-2" />
                    Create Poll
                </button>
            </div>

            {/* Create Poll Form */}
            {showCreateForm && (
                <div className="card">
                    <form onSubmit={handleCreatePoll} className="space-y-4">
                        <div>
                            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                                Question
                            </label>
                            <input
                                type="text"
                                value={newPoll.question}
                                onChange={(e) => setNewPoll(prev => ({ ...prev, question: e.target.value }))}
                                className="input-field"
                                placeholder="What do you want to ask?"
                                maxLength="200"
                            />
                        </div>

                        <div>
                            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                                Options
                            </label>
                            {newPoll.options.map((option, index) => (
                                <div key={index} className="flex gap-2 mb-2">
                                    <input
                                        type="text"
                                        value={option}
                                        onChange={(e) => updateOption(index, e.target.value)}
                                        className="input-field"
                                        placeholder={`Option ${index + 1}`}
                                        maxLength="100"
                                    />
                                    {newPoll.options.length > 2 && (
                                        <button
                                            type="button"
                                            onClick={() => removeOption(index)}
                                            className="px-3 py-2 text-red-600 hover:bg-red-50 dark:hover:bg-red-900 rounded-lg"
                                        >
                                            ×
                                        </button>
                                    )}
                                </div>
                            ))}
                            <button
                                type="button"
                                onClick={addOption}
                                className="text-blue-600 dark:text-blue-400 text-sm hover:underline"
                            >
                                + Add Option
                            </button>
                        </div>

                        <div className="flex gap-3">
                            <button
                                type="button"
                                onClick={() => setShowCreateForm(false)}
                                className="btn-secondary"
                            >
                                Cancel
                            </button>
                            <button type="submit" className="btn-primary">
                                Create Poll
                            </button>
                        </div>
                    </form>
                </div>
            )}

            {/* Polls List */}
            {polls.length === 0 ? (
                <div className="card text-center py-8">
                    <BarChart3 className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                    <p className="text-gray-500 dark:text-gray-400">No polls yet. Create one to get started!</p>
                </div>
            ) : (
                <div className="space-y-4">
                    {polls.map((poll) => {
                        const totalVotes = poll.options.reduce((sum, opt) => sum + opt.votes.length, 0);
                        const userVote = poll.options.findIndex(opt =>
                            opt.votes.includes(user.id)
                        );

                        return (
                            <div key={poll._id} className="card">
                                <div className="mb-4">
                                    <h3 className="font-medium text-gray-900 dark:text-white">{poll.question}</h3>
                                    <p className="text-sm text-gray-500 dark:text-gray-400">
                                        Created by {poll.createdBy.username} • {totalVotes} vote{totalVotes !== 1 ? 's' : ''}
                                    </p>
                                </div>

                                <div className="space-y-3">
                                    {poll.options.map((option, index) => {
                                        const percentage = totalVotes > 0 ? (option.votes.length / totalVotes) * 100 : 0;
                                        const isSelected = userVote === index;

                                        return (
                                            <button
                                                key={index}
                                                onClick={() => handleVote(poll._id, index)}
                                                className={`w-full p-3 rounded-lg border text-left transition-colors duration-200 ${isSelected
                                                        ? 'border-blue-500 bg-blue-50 dark:bg-blue-900'
                                                        : 'border-gray-200 dark:border-gray-600 hover:bg-gray-50 dark:hover:bg-gray-700'
                                                    }`}
                                            >
                                                <div className="flex items-center justify-between">
                                                    <span className="text-gray-900 dark:text-white">{option.text}</span>
                                                    <span className="text-sm text-gray-500 dark:text-gray-400">
                                                        {option.votes.length} ({Math.round(percentage)}%)
                                                    </span>
                                                </div>
                                                {totalVotes > 0 && (
                                                    <div className="mt-2 w-full bg-gray-200 dark:bg-gray-700 rounded-full h-2">
                                                        <div
                                                            className={`h-2 rounded-full transition-all duration-300 ${isSelected ? 'bg-blue-500' : 'bg-gray-400 dark:bg-gray-500'
                                                                }`}
                                                            style={{ width: `${percentage}%` }}
                                                        />
                                                    </div>
                                                )}
                                            </button>
                                        );
                                    })}
                                </div>
                            </div>
                        );
                    })}
                </div>
            )}
        </div>
    );
};

export default PollSection;
