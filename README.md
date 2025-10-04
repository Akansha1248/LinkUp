# LinkUp - Collaborative Event Planner

A minimalist, collaborative event planner for college students and friend groups. Quickly create an event, share a link, and decide on the details together with polls, shared task lists, and a dedicated event chat.

## Features

- 🚀 **Quick Event Creation** - Set up events in seconds
- 🔗 **Easy Sharing** - Share a unique link to invite collaborators
- 💬 **Real-time Chat** - Discuss plans with instant messaging
- 📊 **Collaborative Polls** - Make decisions together with voting
- ✅ **Shared Task Lists** - Manage to-dos collaboratively
- 👥 **Member Management** - See who's participating
- 🌓 **Dark/Light Mode** - Comfortable viewing experience
- 📱 **Mobile-first Design** - Works great on all devices

## Tech Stack

### Frontend

- **React 18** with Vite for fast development
- **Tailwind CSS** for styling
- **React Router** for navigation
- **Axios** for API calls
- **Socket.io Client** for real-time features
- **Lucide React** for icons
- **React Hot Toast** for notifications

### Backend

- **Node.js** with Express.js
- **MongoDB** with Mongoose ODM
- **Socket.io** for real-time communication
- **JWT** for authentication
- **bcryptjs** for password hashing
- **Express Rate Limit** for API protection

## Project Structure

```
linkup/
├── package.json              # Root package.json with workspaces
├── packages/
│   ├── client/              # React frontend
│   │   ├── src/
│   │   │   ├── components/  # Reusable components
│   │   │   ├── contexts/    # React contexts
│   │   │   ├── pages/       # Page components
│   │   │   └── ...
│   │   └── package.json
│   └── server/              # Express backend
│       ├── config/          # Database configuration
│       ├── middleware/      # Custom middleware
│       ├── models/          # Mongoose models
│       ├── routes/          # API routes
│       ├── index.js         # Server entry point
│       └── package.json
├── vercel.json              # Vercel deployment config
└── README.md
```

## Getting Started

### Prerequisites

- Node.js (v18 or higher)
- MongoDB (local or cloud instance)
- npm or yarn

### Installation

1. **Clone the repository**

   ```bash
   git clone <repository-url>
   cd linkup
   ```

2. **Install dependencies**

   ```bash
   npm install
   npm run install:all
   ```

3. **Environment Setup**

   Create a `.env` file in `packages/server/`:

   ```env
   MONGO_URI=mongodb://localhost:27017/linkup
   JWT_SECRET=your_very_long_and_secure_jwt_secret_key
   PORT=5000
   NODE_ENV=development
   ```

4. **Start the development servers**

   ```bash
   npm run dev
   ```

   This will start:
   - Frontend dev server on <http://localhost:5173>
   - Backend server on <http://localhost:5000>

### Scripts

- `npm run dev` - Start both frontend and backend in development mode
- `npm run build` - Build the frontend for production
- `npm run start` - Start the backend server in production mode
- `npm run install:all` - Install dependencies for all packages

## API Endpoints

### Authentication

- `POST /api/auth/register` - Register a new user
- `POST /api/auth/login` - Login user
- `GET /api/auth/verify` - Verify JWT token

### Events

- `POST /api/events` - Create a new event
- `GET /api/events` - Get user's events
- `GET /api/events/:uniqueUrl` - Get event by unique URL
- `POST /api/events/:uniqueUrl/join` - Join an event

### Polls

- `POST /api/polls/:eventId` - Create a poll
- `POST /api/polls/:pollId/vote` - Vote on a poll
- `GET /api/polls/:eventId` - Get event polls

### Todos

- `POST /api/todos/:eventId` - Create a todo
- `PUT /api/todos/:todoId` - Toggle todo completion
- `GET /api/todos/:eventId` - Get event todos
- `DELETE /api/todos/:todoId` - Delete a todo

### Messages

- `POST /api/messages/:eventId` - Send a message
- `GET /api/messages/:eventId` - Get event messages

## Real-time Features

The application uses Socket.io for real-time collaboration:

- **Chat Messages** - Instant message delivery
- **Poll Updates** - Live vote counts
- **Todo Updates** - Real-time task management
- **Member Presence** - See who's online

## Deployment

### Vercel Deployment

1. **Connect to Vercel**

   ```bash
   vercel
   ```

2. **Set Environment Variables** in Vercel dashboard:
   - `MONGO_URI` - Your MongoDB connection string
   - `JWT_SECRET` - Your JWT secret key
   - `NODE_ENV` - Set to "production"

3. **Deploy**

   ```bash
   vercel --prod
   ```

The application will be available at your Vercel domain.

### Manual Deployment

1. **Build the frontend**

   ```bash
   cd packages/client
   npm run build
   ```

2. **Deploy backend** to your preferred platform (Railway, Heroku, etc.)

3. **Deploy frontend** to static hosting (Netlify, Vercel, etc.)

## Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Add tests if applicable
5. Submit a pull request

## License

This project is licensed under the MIT License - see the LICENSE file for details.

## Support

For support, email <your-email@example.com> or create an issue in the repository.
