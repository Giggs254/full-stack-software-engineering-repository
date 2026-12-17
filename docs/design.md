
# Community Platform – Core Design Document

## 1. User Stories

1. As a visitor, I want to view available communities so that I can discover groups that match my interests.
2. As a visitor, I want to search communities by name or description so that I can quickly find relevant communities.
3. As a user, I want to create an account so that I can participate in the platform.
4. As a registered user, I want to create a community so that I can bring people with shared interests together.
5. As a registered user, I want to view community details so that I can understand its purpose before joining.
6. As a registered user, I want to join a community so that I can participate in its activities.
7. As a community administrator, I want to manage community membership so that I can maintain an organized community.

## 2. Roles

The platform currently supports the following community-level roles:

- **ADMIN:** The user who creates a community automatically receives this role.
- **MEMBER:** A user who joins an existing community receives this role.

Platform authentication and platform-wide administrator roles are planned for a later stage.

For the current implementation, the acting user's ID is supplied in the request body as `userId`. Authentication will replace this approach in a future module.

## 3. Entities

### 3.1 User

Represents a person registered on the platform.

- `id`: Unique MongoDB ObjectId.
- `name`: User's display name.
- `email`: User's unique email address.
- `profile`: Embedded profile containing:
  - `bio`: Short user biography.
  - `location`: User's location.
  - `avatar`: User's profile image reference.
- `skills`: Array of user skills.
- `createdAt`: Account creation date and time.
- `updatedAt`: Date and time the account was last updated.

Passwords and authentication credentials are not included in the current implementation.

### 3.2 Community

Represents a group created around a shared interest or purpose.

- `id`: Unique MongoDB ObjectId.
- `name`: Community name.
- `description`: Explanation of the community's purpose.
- `type`: Community category or classification.
- `slug`: Unique URL-friendly identifier generated from the community name.
- `createdBy`: ObjectId referencing the user who created the community.
- `createdAt`: Community creation date and time.
- `updatedAt`: Date and time the community was last updated.

The community collection has:
- A unique index on `slug`.
- A text index on `name` and `description` to support community searches.

### 3.3 Membership

Represents the relationship between a user and a community.

- `id`: Unique MongoDB ObjectId.
- `userId`: ObjectId referencing the member.
- `communityId`: ObjectId referencing the community.
- `role`: Membership role (`admin` or `member`).
- `createdAt`: Date and time the membership was created.
- `updatedAt`: Date and time the membership was last updated.

A compound unique index on `userId` and `communityId` prevents a user from joining the same community more than once.

When a community is created, its creator is automatically added as an administrator. Users who subsequently join are assigned the member role.

## 4. API Design

All API endpoints use the `/api` prefix and exchange JSON data.

| Method | Endpoint | Description |
|---|---|---|
| POST | `/api/users` | Create a new user. |
| GET | `/api/users/:id` | Retrieve a user by ID. |
| GET | `/api/communities` | Retrieve all communities. Supports an optional `search` query parameter. |
| GET | `/api/communities/:id` | Retrieve a community by ID. |
| POST | `/api/communities` | Create a community and automatically register its creator as an admin. |
| POST | `/api/communities/:id/members` | Add a user to a community as a member. |

### Request body examples

**Create user**

```json
{
  "name": "Test User",
  "email": "testuser@example.com",
  "profile": {
    "bio": "Software developer",
    "location": "Nairobi",
    "avatar": "profile.png"
  },
  "skills": ["JavaScript", "TypeScript"]
}
```

**Create community**

```json
{
  "name": "Technology Hub",
  "description": "A community for software developers.",
  "type": "technology",
  "userId": "VALID_USER_OBJECT_ID"
}
```

**Join a community**

```json
{
  "userId": "VALID_USER_OBJECT_ID"
}
```

## 5. Storage Strategy

The application uses MongoDB as its persistent database, accessed through Mongoose and NestJS.

The following collections are implemented:

- `users`: Stores user accounts and embedded profile information.
- `communities`: Stores community details and creator references.
- `memberships`: Stores relationships between users and communities.

Mongoose schemas define the structure of each collection, while indexes enforce uniqueness and support searching.

## 6. Validation and Error Handling

Request bodies are validated using DTOs with `class-validator` and `class-transformer`.

The application uses a global validation pipe to reject invalid request data and unexpected properties.

MongoDB ObjectIds are validated using a custom pipe. Invalid IDs return HTTP 400.

The application also handles common database errors:

- **400 Bad Request:** Invalid request data or ObjectId.
- **404 Not Found:** Requested user or community does not exist.
- **409 Conflict:** Duplicate email, community slug, or membership.
- **500 Internal Server Error:** Other database operation failures.

## 7. Future Implementation

The following features are planned for later modules:

- User authentication and authorization.
- Community member listing and administration.
- Community posts and comments.
- Community moderation.
- Platform-level administrator functionality.
