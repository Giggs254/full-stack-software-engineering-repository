
# Community Platform – Core Design Document

## 1. User Stories

1. As a visitor, I want to view available communities so that I can discover groups that match my interests.
2. As a visitor, I want to search communities by name so that I can quickly find a particular community.
3. As a registered user, I want to create a community so that I can bring people with shared interests together.
4. As a registered user, I want to view community details so that I can understand its purpose before joining.
5. As a community member, I want to create and share posts so that I can participate in discussions.
6. As a community member, I want to comment on posts so that I can interact with other members.
7. As a community owner, I want to manage community membership so that I can maintain a safe and organized community.
8. As a platform administrator, I want to manage users and communities so that I can maintain the platform.

## 2. Roles

The platform uses two levels of roles.

### Platform-level roles

- **USER:** A registered platform user who can discover communities and participate in them.
- **ADMIN:** A platform administrator who oversees users, communities, and platform operations.

### Community-level roles

- **MEMBER:** A user who has joined a community and can participate in its activities.
- **MODERATOR:** A community member responsible for moderating discussions and enforcing community rules.
- **OWNER:** The user who created the community and has full control over its settings and membership.

A platform administrator has platform-wide permissions. Community owners and moderators have permissions limited to their respective communities.

## 3. Entities

### 3.1 User

Represents a person registered on the platform.

- `id`: Unique user identifier.
- `username`: User's display name.
- `email`: User's email address.
- `passwordHash`: Securely hashed password.
- `platformRole`: User's platform-level role.
- `createdAt`: Account creation date and time.

### 3.2 Community

Represents a group created around a shared interest or purpose.

- `id`: Unique community identifier.
- `name`: Community name.
- `description`: Explanation of the community's purpose.
- `type`: Community category or classification.
- `createdAt`: Community creation date and time.
- `ownerId`: Identifier of the user who created the community.

### 3.3 Membership

Represents the relationship between a user and a community.

- `id`: Unique membership identifier.
- `userId`: Identifier of the member.
- `communityId`: Identifier of the community.
- `role`: Member's role within the community.
- `joinedAt`: Date and time the user joined.

### 3.4 Post

Represents content shared within a community.

- `id`: Unique post identifier.
- `communityId`: Identifier of the community containing the post.
- `authorId`: Identifier of the user who created the post.
- `title`: Post title.
- `content`: Post body.
- `createdAt`: Date and time the post was created.
- `updatedAt`: Date and time the post was last updated.

### 3.5 Comment

Represents a response to a post.

- `id`: Unique comment identifier.
- `postId`: Identifier of the post being commented on.
- `authorId`: Identifier of the user who created the comment.
- `content`: Comment text.
- `createdAt`: Date and time the comment was created.
- `updatedAt`: Date and time the comment was last updated.

## 4. API Design

All API endpoints use the `/api` prefix and exchange JSON data.

| Method | Endpoint | Description |
|---|---|---|
| GET | `/api/communities` | Retrieve all communities. Supports an optional `search` query parameter to filter by community name. |
| GET | `/api/communities/:id` | Retrieve a community by its ID. Returns 404 if it does not exist. |
| POST | `/api/communities` | Create a new community. |
| GET | `/api/users/:id` | Retrieve a user's profile. |
| POST | `/api/auth/register` | Register a new user. |
| POST | `/api/auth/login` | Authenticate a user. |
| GET | `/api/communities/:id/members` | Retrieve members of a community. |
| POST | `/api/communities/:id/members` | Add a user to a community. |
| GET | `/api/communities/:id/posts` | Retrieve posts belonging to a community. |
| POST | `/api/communities/:id/posts` | Create a post in a community. |
| GET | `/api/posts/:id/comments` | Retrieve comments on a post. |
| POST | `/api/posts/:id/comments` | Add a comment to a post. |

**Implementation scope:** The initial Communities module implements the first three community endpoints. The remaining endpoints describe the planned platform API and will be implemented in later modules.

## 5. Storage Strategy

The initial Communities module will store community records in an in-memory array inside `CommunitiesService`.

This storage is temporary: all records are lost when the application restarts.

The controller will communicate with the service through defined service methods rather than accessing the array directly. This keeps the controller independent of the storage implementation and makes it possible to replace in-memory storage with MongoDB in the future without changing the controller's responsibilities.
