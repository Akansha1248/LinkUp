import React, { createContext, useContext, useReducer, useEffect } from 'react';
import axios from 'axios';
import toast from 'react-hot-toast';

const AuthContext = createContext();

const initialState = {
    user: null,
    token: null,
    isLoading: true,
    isAuthenticated: false,
};

const authReducer = (state, action) => {
    switch (action.type) {
        case 'LOGIN_SUCCESS':
            return {
                ...state,
                user: action.payload.user,
                token: action.payload.token,
                isAuthenticated: true,
                isLoading: false,
            };
        case 'LOGOUT':
            return {
                ...state,
                user: null,
                token: null,
                isAuthenticated: false,
                isLoading: false,
            };
        case 'SET_LOADING':
            return {
                ...state,
                isLoading: action.payload,
            };
        case 'AUTH_ERROR':
            return {
                ...state,
                user: null,
                token: null,
                isAuthenticated: false,
                isLoading: false,
            };
        default:
            return state;
    }
};

export const AuthProvider = ({ children }) => {
    const [state, dispatch] = useReducer(authReducer, initialState);

    useEffect(() => {
        const token = localStorage.getItem('linkup_token');
        if (token) {
            // Set up axios default header
            axios.defaults.headers.common['Authorization'] = `Bearer ${token}`;

            // Verify token validity
            axios.get('/api/auth/verify')
                .then(response => {
                    dispatch({
                        type: 'LOGIN_SUCCESS',
                        payload: {
                            user: response.data.user,
                            token: token,
                        },
                    });
                })
                .catch(() => {
                    localStorage.removeItem('linkup_token');
                    delete axios.defaults.headers.common['Authorization'];
                    dispatch({ type: 'AUTH_ERROR' });
                });
        } else {
            dispatch({ type: 'SET_LOADING', payload: false });
        }
    }, []);

    const login = async (email, password) => {
        try {
            dispatch({ type: 'SET_LOADING', payload: true });
            const response = await axios.post('/api/auth/login', { email, password });

            const { token, user } = response.data;

            localStorage.setItem('linkup_token', token);
            axios.defaults.headers.common['Authorization'] = `Bearer ${token}`;

            dispatch({
                type: 'LOGIN_SUCCESS',
                payload: { user, token },
            });

            toast.success('Login successful!');
            return { success: true };
        } catch (error) {
            dispatch({ type: 'AUTH_ERROR' });
            const message = error.response?.data?.message || 'Login failed';
            toast.error(message);
            return { success: false, message };
        }
    };

    const register = async (username, email, password) => {
        try {
            dispatch({ type: 'SET_LOADING', payload: true });
            const response = await axios.post('/api/auth/register', {
                username,
                email,
                password,
            });

            const { token, user } = response.data;

            localStorage.setItem('linkup_token', token);
            axios.defaults.headers.common['Authorization'] = `Bearer ${token}`;

            dispatch({
                type: 'LOGIN_SUCCESS',
                payload: { user, token },
            });

            toast.success('Registration successful!');
            return { success: true };
        } catch (error) {
            dispatch({ type: 'AUTH_ERROR' });
            const message = error.response?.data?.message || 'Registration failed';
            toast.error(message);
            return { success: false, message };
        }
    };

    const logout = () => {
        localStorage.removeItem('linkup_token');
        delete axios.defaults.headers.common['Authorization'];
        dispatch({ type: 'LOGOUT' });
        toast.success('Logged out successfully');
    };

    const value = {
        ...state,
        login,
        register,
        logout,
    };

    return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

export const useAuth = () => {
    const context = useContext(AuthContext);
    if (!context) {
        throw new Error('useAuth must be used within an AuthProvider');
    }
    return context;
};
