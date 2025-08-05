import {
  users,
  posts,
  connections,
  messages,
  comments,
  likes,
  type User,
  type UpsertUser,
  type Post,
  type InsertPost,
  type Connection,
  type InsertConnection,
  type Message,
  type InsertMessage,
  type Comment,
  type InsertComment,
} from "@shared/schema";
import { db } from "./db";
import { eq, desc, and, or, ilike, ne, count } from "drizzle-orm";

export interface IStorage {
  // User operations (required for Replit Auth)
  getUser(id: string): Promise<User | undefined>;
  upsertUser(user: UpsertUser): Promise<User>;
  
  // User search and profile operations
  searchUsers(query: string, filter?: string): Promise<User[]>;
  updateUserProfile(id: string, updates: Partial<User>): Promise<User>;
  
  // Post operations
  createPost(post: InsertPost): Promise<Post>;
  getPosts(limit?: number, offset?: number): Promise<(Post & { author: User; isLiked?: boolean; likesCount: number; commentsCount: number })[]>;
  getPostsByUser(userId: string): Promise<Post[]>;
  deletePost(postId: string, userId: string): Promise<boolean>;
  
  // Connection operations
  createConnection(connection: InsertConnection): Promise<Connection>;
  updateConnectionStatus(id: string, status: string): Promise<Connection>;
  getUserConnections(userId: string): Promise<(Connection & { requester: User; addressee: User })[]>;
  getConnectionStatus(requesterId: string, addresseeId: string): Promise<Connection | undefined>;
  
  // Like operations
  toggleLike(userId: string, postId: string): Promise<boolean>;
  isPostLiked(userId: string, postId: string): Promise<boolean>;
  
  // Comment operations
  createComment(comment: InsertComment): Promise<Comment & { user: User }>;
  getPostComments(postId: string): Promise<(Comment & { user: User })[]>;
  
  // Message operations
  createMessage(message: InsertMessage): Promise<Message>;
  getConversations(userId: string): Promise<{ user: User; lastMessage: Message }[]>;
  getMessages(userId: string, otherUserId: string): Promise<(Message & { sender: User; receiver: User })[]>;
  markMessagesAsRead(userId: string, otherUserId: string): Promise<void>;
}

export class DatabaseStorage implements IStorage {
  // User operations
  async getUser(id: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.id, id));
    return user;
  }

  async upsertUser(userData: UpsertUser): Promise<User> {
    const [user] = await db
      .insert(users)
      .values(userData)
      .onConflictDoUpdate({
        target: users.id,
        set: {
          ...userData,
          updatedAt: new Date(),
        },
      })
      .returning();
    return user;
  }

  async searchUsers(query: string, filter?: string): Promise<User[]> {
    let whereClause = or(
      ilike(users.firstName, `%${query}%`),
      ilike(users.lastName, `%${query}%`),
      ilike(users.email, `%${query}%`),
      ilike(users.specialty, `%${query}%`),
      ilike(users.institution, `%${query}%`)
    );

    if (filter && filter !== "all") {
      whereClause = and(
        whereClause,
        eq(users.professionalStatus, filter)
      );
    }

    return await db.select().from(users).where(whereClause).limit(20);
  }

  async updateUserProfile(id: string, updates: Partial<User>): Promise<User> {
    const [user] = await db
      .update(users)
      .set({ ...updates, updatedAt: new Date() })
      .where(eq(users.id, id))
      .returning();
    return user;
  }

  // Post operations
  async createPost(post: InsertPost): Promise<Post> {
    const [newPost] = await db.insert(posts).values(post).returning();
    return newPost;
  }

  async getPosts(limit = 20, offset = 0): Promise<(Post & { author: User; isLiked?: boolean; likesCount: number; commentsCount: number })[]> {
    const result = await db
      .select({
        post: posts,
        author: users,
      })
      .from(posts)
      .innerJoin(users, eq(posts.authorId, users.id))
      .orderBy(desc(posts.createdAt))
      .limit(limit)
      .offset(offset);

    // Get likes and comments count for each post
    const enrichedPosts = await Promise.all(
      result.map(async ({ post, author }) => {
        const [likesResult] = await db
          .select({ count: count() })
          .from(likes)
          .where(eq(likes.postId, post.id));

        const [commentsResult] = await db
          .select({ count: count() })
          .from(comments)
          .where(eq(comments.postId, post.id));

        return {
          ...post,
          author,
          likesCount: likesResult.count,
          commentsCount: commentsResult.count,
        };
      })
    );

    return enrichedPosts;
  }

  async getPostsByUser(userId: string): Promise<Post[]> {
    return await db
      .select()
      .from(posts)
      .where(eq(posts.authorId, userId))
      .orderBy(desc(posts.createdAt));
  }

  async deletePost(postId: string, userId: string): Promise<boolean> {
    const result = await db
      .delete(posts)
      .where(and(eq(posts.id, postId), eq(posts.authorId, userId)));
    return (result.rowCount || 0) > 0;
  }

  // Connection operations
  async createConnection(connection: InsertConnection): Promise<Connection> {
    const [newConnection] = await db.insert(connections).values(connection).returning();
    return newConnection;
  }

  async updateConnectionStatus(id: string, status: string): Promise<Connection> {
    const [connection] = await db
      .update(connections)
      .set({ status })
      .where(eq(connections.id, id))
      .returning();
    return connection;
  }

  async getUserConnections(userId: string): Promise<(Connection & { requester: User; addressee: User })[]> {
    const result = await db
      .select({
        connection: connections,
        requester: users,
      })
      .from(connections)
      .innerJoin(users, eq(connections.requesterId, users.id))
      .where(
        and(
          or(eq(connections.requesterId, userId), eq(connections.addresseeId, userId)),
          eq(connections.status, "accepted")
        )
      );

    // Get addressee details separately to avoid alias conflicts
    const enrichedConnections = await Promise.all(
      result.map(async ({ connection, requester }) => {
        const [addressee] = await db
          .select()
          .from(users)
          .where(eq(users.id, connection.addresseeId));
        
        return {
          ...connection,
          requester,
          addressee,
        };
      })
    );

    return enrichedConnections;
  }

  async getConnectionStatus(requesterId: string, addresseeId: string): Promise<Connection | undefined> {
    const [connection] = await db
      .select()
      .from(connections)
      .where(
        or(
          and(eq(connections.requesterId, requesterId), eq(connections.addresseeId, addresseeId)),
          and(eq(connections.requesterId, addresseeId), eq(connections.addresseeId, requesterId))
        )
      );
    return connection;
  }

  // Like operations
  async toggleLike(userId: string, postId: string): Promise<boolean> {
    const [existingLike] = await db
      .select()
      .from(likes)
      .where(and(eq(likes.userId, userId), eq(likes.postId, postId)));

    if (existingLike) {
      await db.delete(likes).where(eq(likes.id, existingLike.id));
      return false;
    } else {
      await db.insert(likes).values({ userId, postId });
      return true;
    }
  }

  async isPostLiked(userId: string, postId: string): Promise<boolean> {
    const [like] = await db
      .select()
      .from(likes)
      .where(and(eq(likes.userId, userId), eq(likes.postId, postId)));
    return !!like;
  }

  // Comment operations
  async createComment(comment: InsertComment): Promise<Comment & { user: User }> {
    const [newComment] = await db.insert(comments).values(comment).returning();
    const [user] = await db.select().from(users).where(eq(users.id, comment.userId));
    return { ...newComment, user };
  }

  async getPostComments(postId: string): Promise<(Comment & { user: User })[]> {
    const result = await db
      .select({
        comment: comments,
        user: users,
      })
      .from(comments)
      .innerJoin(users, eq(comments.userId, users.id))
      .where(eq(comments.postId, postId))
      .orderBy(desc(comments.createdAt));

    return result.map(({ comment, user }) => ({ ...comment, user }));
  }

  // Message operations
  async createMessage(message: InsertMessage): Promise<Message> {
    const [newMessage] = await db.insert(messages).values(message).returning();
    return newMessage;
  }

  async getConversations(userId: string): Promise<{ user: User; lastMessage: Message }[]> {
    // Get latest message for each conversation
    const conversations = await db
      .select({
        message: messages,
        otherUser: users,
      })
      .from(messages)
      .innerJoin(
        users,
        or(
          and(eq(messages.senderId, userId), eq(users.id, messages.receiverId)),
          and(eq(messages.receiverId, userId), eq(users.id, messages.senderId))
        )
      )
      .where(or(eq(messages.senderId, userId), eq(messages.receiverId, userId)))
      .orderBy(desc(messages.createdAt));

    // Group by conversation and get the latest message
    const conversationMap = new Map();
    conversations.forEach(({ message, otherUser }) => {
      const otherUserId = message.senderId === userId ? message.receiverId : message.senderId;
      if (!conversationMap.has(otherUserId)) {
        conversationMap.set(otherUserId, { user: otherUser, lastMessage: message });
      }
    });

    return Array.from(conversationMap.values());
  }

  async getMessages(userId: string, otherUserId: string): Promise<(Message & { sender: User; receiver: User })[]> {
    const result = await db
      .select({
        message: messages,
        sender: users,
        receiver: users,
      })
      .from(messages)
      .innerJoin(users, eq(messages.senderId, users.id))
      .innerJoin(users, eq(messages.receiverId, users.id))
      .where(
        or(
          and(eq(messages.senderId, userId), eq(messages.receiverId, otherUserId)),
          and(eq(messages.senderId, otherUserId), eq(messages.receiverId, userId))
        )
      )
      .orderBy(messages.createdAt);

    return result.map(({ message, sender, receiver }) => ({
      ...message,
      sender,
      receiver,
    }));
  }

  async markMessagesAsRead(userId: string, otherUserId: string): Promise<void> {
    await db
      .update(messages)
      .set({ isRead: true })
      .where(
        and(
          eq(messages.senderId, otherUserId),
          eq(messages.receiverId, userId),
          eq(messages.isRead, false)
        )
      );
  }
}

export const storage = new DatabaseStorage();
