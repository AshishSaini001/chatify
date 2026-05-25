# Real-Time Chat Application

A production-ready real-time chat application built with React, Node.js, Socket.io, and OpenAI integration.

## 🚀 Features

### Core Features
- **Real-time Messaging**: Instant messaging with Socket.io
- **One-to-One Chat**: Private conversations between users
- **Group Chat**: Create and manage group conversations
- **User Authentication**: JWT-based secure authentication
- **User Profiles**: Customizable profiles with avatars and status
- **Online Status**: Real-time online/offline indicators
- **Typing Indicators**: See when others are typing
- **Message Status**: Read receipts and delivery confirmations

### Advanced Features
- **AI Integration**: 
  - AI chatbot assistant
  - Smart reply suggestions
  - Message summarization
  - Spam detection
  - Emoji suggestions
- **Message Features**:
  - Text, image, and file sharing
  - Message reactions
  - Edit and delete messages
  - Reply to messages
  - Pin important messages
- **Search & Discovery**:
  - Search users and messages
  - Find conversations
  - Filter by date/content

### UI/UX Features
- **Modern Design**: Dark mode by default with light mode option
- **Responsive Layout**: Works on desktop and mobile
- **Smooth Animations**: Framer Motion powered transitions
- **Real-time Notifications**: Toast notifications for events
- **Infinite Scroll**: Efficient message loading

## 🛠 Tech Stack

### Frontend
- **React 18** - Modern React with hooks
- **Vite** - Fast build tool and dev server
- **Redux Toolkit** - State management
- **TailwindCSS** - Utility-first CSS framework
- **Socket.io Client** - Real-time communication
- **Framer Motion** - Animation library
- **Axios** - HTTP client
- **React Hot Toast** - Notification system
- **React Icons** - Icon library

### Backend
- **Node.js** - Runtime environment
- **Express.js** - Web framework
- **Socket.io** - Real-time WebSocket server
- **Prisma** - Modern ORM for PostgreSQL
- **JWT** - Authentication tokens
- **bcryptjs** - Password hashing
- **OpenAI API** - AI integration
- **Multer** - File upload handling
- **Express Rate Limit** - Rate limiting
- **Helmet** - Security headers

### Database
- **MySQL** - Primary database
- **Prisma ORM** - Database management

## 📋 Prerequisites

- Node.js (v16 or higher)
- MySQL (v8 or higher)
- npm or yarn
- OpenAI API key (for AI features)

## 🚀 Quick Start

### 1. Clone the Repository

```bash
git clone <repository-url>
cd realtime-chat
```

### 2. Backend Setup

```bash
cd backend

# Install dependencies
npm install

# Copy environment variables
cp .env.example .env

# Edit .env with your configuration
# DATABASE_URL, JWT_SECRET, OPENAI_API_KEY are required

# Install Prisma client
npx prisma generate

# Run database migrations
npx prisma migrate dev

# Start the development server
npm run dev
```

The backend will start on `http://localhost:5000`

### 3. Frontend Setup

```bash
cd frontend

# Install dependencies
npm install

# Copy environment variables
cp .env.example .env

# Edit .env if needed (defaults should work for development)

# Start the development server
npm run dev
```

The frontend will start on `http://localhost:3000`

### 4. Access the Application

Open your browser and navigate to `http://localhost:3000`

## 📁 Project Structure

```
realtime-chat/
├── backend/
│   ├── controllers/     # Route controllers
│   ├── middleware/      # Custom middleware
│   ├── models/          # Database models
│   ├── routes/          # API routes
│   ├── services/        # Business logic
│   ├── socket/          # Socket.io handlers
│   ├── config/          # Configuration files
│   ├── utils/           # Utility functions
│   ├── prisma/          # Database schema and migrations
│   └── uploads/         # File upload directory
├── frontend/
│   ├── src/
│   │   ├── components/   # Reusable components
│   │   ├── pages/        # Page components
│   │   ├── hooks/        # Custom React hooks
│   │   ├── services/     # API services
│   │   ├── store/        # Redux store and slices
│   │   ├── layouts/      # Layout components
│   │   ├── assets/       # Static assets
│   │   └── utils/        # Utility functions
│   └── public/          # Public files
└── README.md
```

## 🔧 Configuration

### Backend Environment Variables

Create a `.env` file in the backend directory:

```env
# Server Configuration
PORT=5000
NODE_ENV=development
CLIENT_URL=http://localhost:3000

# Database (MySQL)
DATABASE_URL="mysql://username:password@localhost:3306/chatapp"

# JWT
JWT_SECRET=your-super-secret-jwt-key-here
JWT_EXPIRE=7d

# OpenAI
OPENAI_API_KEY=your-openai-api-key-here

# File Upload
UPLOAD_PATH=./uploads
MAX_FILE_SIZE=10485760
```

### Frontend Environment Variables

Create a `.env` file in the frontend directory:

```env
# API Configuration
VITE_API_URL=http://localhost:5000/api
VITE_SOCKET_URL=http://localhost:5000

# Application Configuration
VITE_APP_NAME=Real-Time Chat
VITE_APP_VERSION=1.0.0

# File Upload Configuration
VITE_MAX_FILE_SIZE=10485760
VITE_ALLOWED_FILE_TYPES=image/jpeg,image/png,image/gif,image/webp,application/pdf,text/plain
```

## 📊 Database Schema

The application uses PostgreSQL with the following main tables:

- **users** - User accounts and profiles
- **messages** - One-to-one messages
- **groups** - Group chat information
- **group_members** - Group membership
- **group_messages** - Group chat messages
- **message_reactions** - Message reactions
- **pinned_messages** - Pinned messages

See `backend/prisma/schema.prisma` for the complete schema.

## 🔌 API Documentation

### Authentication Endpoints

- `POST /api/auth/register` - Register new user
- `POST /api/auth/login` - User login
- `GET /api/auth/me` - Get current user
- `POST /api/auth/logout` - User logout

### User Endpoints

- `GET /api/users` - Get all users (with search)
- `GET /api/users/:id` - Get user by ID
- `PUT /api/users/update` - Update profile
- `GET /api/users/online` - Get online users

### Chat Endpoints

- `GET /api/chat/list` - Get chat list
- `GET /api/chat/:userId` - Get chat history
- `POST /api/chat/send` - Send message
- `PUT /api/chat/edit/:messageId` - Edit message
- `DELETE /api/chat/delete/:messageId` - Delete message
- `POST /api/chat/react/:messageId` - Add reaction
- `DELETE /api/chat/react/:messageId/:emoji` - Remove reaction

### Group Endpoints

- `POST /api/groups/create` - Create group
- `GET /api/groups/my-groups` - Get user groups
- `GET /api/groups/:groupId` - Get group details
- `GET /api/groups/:groupId/messages` - Get group messages
- `POST /api/groups/:groupId/messages` - Send group message
- `POST /api/groups/:groupId/add-members` - Add members
- `DELETE /api/groups/:groupId/members/:userId` - Remove member
- `POST /api/groups/:groupId/leave` - Leave group

### AI Endpoints

- `POST /api/ai/suggest-reply` - Get reply suggestions
- `POST /api/ai/summarize` - Summarize conversation
- `POST /api/ai/detect-spam` - Detect spam
- `POST /api/ai/chatbot` - AI chatbot
- `POST /api/ai/smart-reply` - Get smart reply
- `POST /api/ai/emoji-suggestions` - Get emoji suggestions

## 🔌 Socket Events

### Client to Server

- `connection` - Connect to server
- `disconnect` - Disconnect from server
- `join_room` - Join chat room
- `leave_room` - Leave chat room
- `typing_start` - Start typing
- `typing_stop` - Stop typing
- `mark_messages_read` - Mark messages as read
- `join_group` - Join group room
- `leave_group` - Leave group room
- `group_typing_start` - Start typing in group
- `group_typing_stop` - Stop typing in group

### Server to Client

- `online_users` - List of online users
- `new_message` - New message received
- `message_edited` - Message edited
- `message_deleted` - Message deleted
- `user_typing` - User typing indicator
- `messages_read` - Messages read notification
- `new_group_message` - New group message
- `group_user_typing` - Group typing indicator
- `members_added` - Members added to group
- `member_removed` - Member removed from group
- `member_role_updated` - Member role updated
- `member_left` - Member left group

## 🚀 Deployment

### Frontend Deployment (Vercel)

1. Install Vercel CLI: `npm i -g vercel`
2. Build the frontend: `cd frontend && npm run build`
3. Deploy: `vercel --prod`

### Backend Deployment (Render/Railway)

1. Push your code to GitHub
2. Connect your repository to Render/Railway
3. Set environment variables
4. Deploy automatically

### Database (Supabase)

1. Create a new Supabase project
2. Get the connection string
3. Update your `DATABASE_URL` environment variable
4. Run migrations: `npx prisma migrate deploy`

## 🧪 Testing

```bash
# Backend tests
cd backend
npm test

# Frontend tests (if implemented)
cd frontend
npm test
```

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch: `git checkout -b feature/amazing-feature`
3. Commit your changes: `git commit -m 'Add amazing feature'`
4. Push to the branch: `git push origin feature/amazing-feature`
5. Open a Pull Request

## 📝 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## 🆘 Support

If you have any questions or issues, please open an issue on GitHub.

## 🙏 Acknowledgments

- [Socket.io](https://socket.io/) for real-time communication
- [Prisma](https://www.prisma.io/) for modern database access
- [TailwindCSS](https://tailwindcss.com/) for utility-first CSS
- [OpenAI](https://openai.com/) for AI integration
- [Framer Motion](https://www.framer.com/motion/) for beautiful animations
