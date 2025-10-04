import React, { useState, useEffect } from 'react';
import { Plus, CheckSquare, Square, Trash2, User } from 'lucide-react';
import axios from 'axios';
import toast from 'react-hot-toast';
import { useAuth } from '../contexts/AuthContext';

const TodoSection = ({ event, socket }) => {
    const { user } = useAuth();
    const [todos, setTodos] = useState([]);
    const [isLoading, setIsLoading] = useState(true);
    const [newTask, setNewTask] = useState('');
    const [isCreating, setIsCreating] = useState(false);

    useEffect(() => {
        if (event) {
            fetchTodos();
        }
    }, [event]);

    useEffect(() => {
        if (socket) {
            socket.on('todo_update', handleTodoUpdate);
            return () => socket.off('todo_update', handleTodoUpdate);
        }
    }, [socket]);

    const fetchTodos = async () => {
        try {
            const response = await axios.get(`/api/todos/${event._id}`);
            setTodos(response.data.todos);
        } catch (error) {
            console.error('Error fetching todos:', error);
            toast.error('Failed to load tasks');
        } finally {
            setIsLoading(false);
        }
    };

    const handleTodoUpdate = (data) => {
        if (data.type === 'new_todo') {
            setTodos(prev => [data.todo, ...prev]);
        } else if (data.type === 'todo_toggle') {
            setTodos(prev => prev.map(todo =>
                todo._id === data.todo._id ? data.todo : todo
            ));
        } else if (data.type === 'todo_deleted') {
            setTodos(prev => prev.filter(todo => todo._id !== data.todoId));
        }
    };

    const handleCreateTodo = async (e) => {
        e.preventDefault();

        if (!newTask.trim()) {
            toast.error('Task description is required');
            return;
        }

        setIsCreating(true);

        try {
            await axios.post(`/api/todos/${event._id}`, {
                task: newTask.trim()
            });

            setNewTask('');
            toast.success('Task created successfully!');
        } catch (error) {
            console.error('Error creating todo:', error);
            toast.error('Failed to create task');
        } finally {
            setIsCreating(false);
        }
    };

    const handleToggleTodo = async (todoId) => {
        try {
            await axios.put(`/api/todos/${todoId}`);
        } catch (error) {
            console.error('Error toggling todo:', error);
            toast.error('Failed to update task');
        }
    };

    const handleDeleteTodo = async (todoId) => {
        try {
            await axios.delete(`/api/todos/${todoId}`);
            toast.success('Task deleted successfully!');
        } catch (error) {
            console.error('Error deleting todo:', error);
            toast.error('Failed to delete task');
        }
    };

    const completedTodos = todos.filter(todo => todo.completed);
    const pendingTodos = todos.filter(todo => !todo.completed);

    if (isLoading) {
        return (
            <div className="card h-[600px] flex items-center justify-center">
                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
            </div>
        );
    }

    return (
        <div className="space-y-6">
            {/* Header */}
            <div className="flex justify-between items-center">
                <h2 className="text-xl font-semibold text-gray-900 dark:text-white">Tasks</h2>
                <div className="text-sm text-gray-500 dark:text-gray-400">
                    {completedTodos.length} of {todos.length} completed
                </div>
            </div>

            {/* Create Task Form */}
            <div className="card">
                <form onSubmit={handleCreateTodo} className="flex gap-3">
                    <input
                        type="text"
                        value={newTask}
                        onChange={(e) => setNewTask(e.target.value)}
                        placeholder="Add a new task..."
                        className="flex-1 input-field"
                        maxLength="200"
                        disabled={isCreating}
                    />
                    <button
                        type="submit"
                        disabled={!newTask.trim() || isCreating}
                        className="btn-primary disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                        {isCreating ? (
                            <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white"></div>
                        ) : (
                            <Plus className="h-5 w-5" />
                        )}
                    </button>
                </form>
            </div>

            {/* Pending Tasks */}
            {pendingTodos.length > 0 && (
                <div className="card">
                    <h3 className="font-medium text-gray-900 dark:text-white mb-4">
                        Pending Tasks ({pendingTodos.length})
                    </h3>
                    <div className="space-y-3">
                        {pendingTodos.map((todo) => (
                            <div key={todo._id} className="flex items-center gap-3 p-3 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors duration-200">
                                <button
                                    onClick={() => handleToggleTodo(todo._id)}
                                    className="text-gray-400 hover:text-blue-600 dark:hover:text-blue-400"
                                >
                                    <Square className="h-5 w-5" />
                                </button>

                                <div className="flex-1">
                                    <p className="text-gray-900 dark:text-white">{todo.task}</p>
                                    <p className="text-xs text-gray-500 dark:text-gray-400">
                                        Created by {todo.createdBy.username}
                                    </p>
                                </div>

                                {(todo.createdBy._id === user.id || event.createdBy._id === user.id) && (
                                    <button
                                        onClick={() => handleDeleteTodo(todo._id)}
                                        className="text-gray-400 hover:text-red-600 dark:hover:text-red-400"
                                    >
                                        <Trash2 className="h-4 w-4" />
                                    </button>
                                )}
                            </div>
                        ))}
                    </div>
                </div>
            )}

            {/* Completed Tasks */}
            {completedTodos.length > 0 && (
                <div className="card">
                    <h3 className="font-medium text-gray-900 dark:text-white mb-4">
                        Completed Tasks ({completedTodos.length})
                    </h3>
                    <div className="space-y-3">
                        {completedTodos.map((todo) => (
                            <div key={todo._id} className="flex items-center gap-3 p-3 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors duration-200">
                                <button
                                    onClick={() => handleToggleTodo(todo._id)}
                                    className="text-green-600 hover:text-gray-400"
                                >
                                    <CheckSquare className="h-5 w-5" />
                                </button>

                                <div className="flex-1">
                                    <p className="text-gray-500 dark:text-gray-400 line-through">{todo.task}</p>
                                    <p className="text-xs text-gray-400 dark:text-gray-500">
                                        Completed by {todo.completedBy?.username || 'Unknown'}
                                    </p>
                                </div>

                                {(todo.createdBy._id === user.id || event.createdBy._id === user.id) && (
                                    <button
                                        onClick={() => handleDeleteTodo(todo._id)}
                                        className="text-gray-400 hover:text-red-600 dark:hover:text-red-400"
                                    >
                                        <Trash2 className="h-4 w-4" />
                                    </button>
                                )}
                            </div>
                        ))}
                    </div>
                </div>
            )}

            {/* Empty State */}
            {todos.length === 0 && (
                <div className="card text-center py-8">
                    <CheckSquare className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                    <p className="text-gray-500 dark:text-gray-400">No tasks yet. Add one to get started!</p>
                </div>
            )}
        </div>
    );
};

export default TodoSection;
