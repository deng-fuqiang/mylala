# Mylala Project Documentation

## Project Overview
Mylala is a backend management system built on Node.js, offering features such as user management, group management, and exhibition image management. The system uses JWT for authentication and implements RESTful API endpoints via the Express framework.

## Features
- **User Management**: Supports user registration, login, retrieving user lists, updating user information, deleting users, and bulk user deletion.
- **Group Management**: Supports retrieving all groups, retrieving a single group, creating groups, updating group information, and deleting groups.
- **Exhibition Image Management**: Supports uploading exhibition images, retrieving all exhibition images, searching exhibition images, retrieving metadata field configurations, and creating, updating, and deleting metadata fields and exhibition images.
- **Access Control**: Ensures secure API access through JWT authentication and permission validation middleware.

## Technology Stack
- **Backend**: Node.js + Express
- **Database**: Local file-based simulated database (JSON format)
- **Authentication**: JWT (JSON Web Token)
- **Frontend Interface**: HTML + JavaScript (including admin dashboard interface)

## Directory Structure
```
mylala/
├── models/               # Data model definitions
│   ├── exhibitionModel.js # Exhibition image data model
│   ├── groupModel.js      # Group data model
│   └── userModel.js       # User data model
├── routes/               # API route definitions
│   ├── exhibitionRoutes.js# Exhibition image-related routes
│   ├── groupRoutes.js     # Group-related routes
│   └── userRoutes.js      # User-related routes
├── public/               # Static resource files
│   ├── admin.html         # Admin dashboard page
│   └── index.html         # User registration/login page
├── server.js              # Server entry point
├── API_DOCUMENTATION.md  # API documentation
├── package.json           # Project configuration file
└── .gitignore             # Git ignore configuration
```

## Installation and Setup
1. **Install Dependencies**
   ```bash
   npm install
   ```

2. **Start the Server**
   ```bash
   node server.js
   ```

3. **Access URLs**
   - Frontend Page: `http://localhost:3000`
   - Admin Dashboard: `http://localhost:3000/admin.html`

## API Documentation
Refer to the [API_DOCUMENTATION.md](API_DOCUMENTATION.md) file for detailed request parameters, response formats, and sample code for all API endpoints.

## Contribution Guidelines
Contributions via Issues and Pull Requests are welcome. Please follow the project's coding style and ensure all tests pass before submitting.

## License
This project is licensed under the MIT License. See the LICENSE file for details.