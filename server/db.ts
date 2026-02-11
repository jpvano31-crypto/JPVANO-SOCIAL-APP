import { eq, and, desc, sql, like } from "drizzle-orm";
import { drizzle } from "drizzle-orm/mysql2";
import mysql from "mysql2/promise";
import {
  users,
  posts,
  comments,
  stories,
  reels,
  followers,
  likes,
  messages,
  notifications,
  hashtags,
  savedPosts,
  blockedUsers,
  InsertPost,
  InsertComment,
  InsertStory,
  InsertMessage,
  InsertNotification,
  InsertLike,
  InsertFollower,
  InsertSavedPost,
  InsertBlockedUser,
  User,
} from "../drizzle/schema";

let db: ReturnType<typeof drizzle> | null = null;

async function getDb() {
  if (!db) {
    const connection = await mysql.createConnection({
      host: process.env.DB_HOST || "localhost",
      user: process.env.DB_USER || "root",
      password: process.env.DB_PASSWORD || "",
      database: process.env.DB_NAME || "jpvano",
    });
    db = drizzle(connection);
  }
  return db;
}

// ==================== USUÁRIOS ====================

export async function getUserByOpenId(openId: string) {
  const database = await getDb();
  if (!database) return null;
  return database.select().from(users).where(eq(users.openId, openId)).get();
}

export async function upsertUser(data: any) {
  const database = await getDb();
  if (!database) throw new Error("Database not available");
  
  const existing = await getUserByOpenId(data.openId);
  
  if (existing) {
    await database.update(users).set(data).where(eq(users.openId, data.openId));
    return existing.id;
  } else {
    const result = await database.insert(users).values(data);
    return result.insertId;
  }
}

export async function getUserById(userId: number) {
  const database = await getDb();
  if (!database) return null;
  return database.select().from(users).where(eq(users.id, userId)).get();
}

export async function getUserByUsername(username: string) {
  const database = await getDb();
  if (!database) return null;
  return database.select().from(users).where(eq(users.username, username)).get();
}

export async function updateUserProfile(userId: number, data: Partial<User>) {
  const database = await getDb();
  if (!database) throw new Error("Database not available");
  await database.update(users).set(data).where(eq(users.id, userId));
}

export async function searchUsers(query: string, limit = 20) {
  const database = await getDb();
  if (!database) return [];
  return database
    .select()
    .from(users)
    .where(like(users.username, `%${query}%`))
    .limit(limit);
}

export async function getAllUsers(limit = 100) {
  const database = await getDb();
  if (!database) return [];
  return database.select().from(users).limit(limit);
}

// ==================== POSTS ====================

export async function createPost(data: InsertPost) {
  const database = await getDb();
  if (!database) throw new Error("Database not available");
  const result = await database.insert(posts).values(data);
  return result.insertId;
}

export async function getPostById(postId: number) {
  const database = await getDb();
  if (!database) return null;
  return database.select().from(posts).where(eq(posts.id, postId)).get();
}

export async function getUserPosts(userId: number, limit = 20, offset = 0) {
  const database = await getDb();
  if (!database) return [];
  return database
    .select()
    .from(posts)
    .where(eq(posts.userId, userId))
    .orderBy(desc(posts.createdAt))
    .limit(limit)
    .offset(offset);
}

export async function getFeedPosts(userId: number, limit = 20, offset = 0) {
  const database = await getDb();
  if (!database) return [];
  
  const followingIds = await database
    .select({ followingId: followers.followingId })
    .from(followers)
    .where(eq(followers.followerId, userId));

  const ids = followingIds.map((f) => f.followingId);
  if (ids.length === 0) return [];

  return database
    .select()
    .from(posts)
    .where(sql`${posts.userId} IN (${sql.join(ids)})`)
    .orderBy(desc(posts.likesCount), desc(posts.createdAt))
    .limit(limit)
    .offset(offset);
}

export async function updatePost(postId: number, data: Partial<InsertPost>) {
  const database = await getDb();
  if (!database) throw new Error("Database not available");
  await database.update(posts).set(data).where(eq(posts.id, postId));
}

export async function deletePost(postId: number) {
  const database = await getDb();
  if (!database) throw new Error("Database not available");
  await database.delete(posts).where(eq(posts.id, postId));
}

export async function getTrendingPosts(limit = 20) {
  const database = await getDb();
  if (!database) return [];
  return database
    .select()
    .from(posts)
    .orderBy(desc(posts.likesCount), desc(posts.createdAt))
    .limit(limit);
}

export async function getPostsByCountry(country: string, limit = 20) {
  const database = await getDb();
  if (!database) return [];
  return database
    .select()
    .from(posts)
    .where(eq(posts.country, country))
    .orderBy(desc(posts.likesCount), desc(posts.createdAt))
    .limit(limit);
}

// ==================== COMENTÁRIOS ====================

export async function createComment(data: InsertComment) {
  const database = await getDb();
  if (!database) throw new Error("Database not available");
  const result = await database.insert(comments).values(data);
  
  await database
    .update(posts)
    .set({ commentsCount: sql`${posts.commentsCount} + 1` })
    .where(eq(posts.id, data.postId));
  
  return result.insertId;
}

export async function getPostComments(postId: number, limit = 20, offset = 0) {
  const database = await getDb();
  if (!database) return [];
  return database
    .select()
    .from(comments)
    .where(eq(comments.postId, postId))
    .orderBy(desc(comments.createdAt))
    .limit(limit)
    .offset(offset);
}

export async function deleteComment(commentId: number) {
  const database = await getDb();
  if (!database) throw new Error("Database not available");
  
  const comment = await database.select().from(comments).where(eq(comments.id, commentId)).get();
  if (comment) {
    await database
      .update(posts)
      .set({ commentsCount: sql`${posts.commentsCount} - 1` })
      .where(eq(posts.id, comment.postId));
  }
  
  await database.delete(comments).where(eq(comments.id, commentId));
}

// ==================== STORIES ====================

export async function createStory(data: InsertStory) {
  const database = await getDb();
  if (!database) throw new Error("Database not available");
  const result = await database.insert(stories).values(data);
  return result.insertId;
}

export async function getUserStories(userId: number) {
  const database = await getDb();
  if (!database) return [];
  return database
    .select()
    .from(stories)
    .where(and(eq(stories.userId, userId), sql`${stories.expiresAt} > NOW()`))
    .orderBy(desc(stories.createdAt));
}

export async function deleteExpiredStories() {
  const database = await getDb();
  if (!database) throw new Error("Database not available");
  await database.delete(stories).where(sql`${stories.expiresAt} <= NOW()`);
}

// ==================== REELS ====================

export async function createReel(data: InsertPost) {
  const database = await getDb();
  if (!database) throw new Error("Database not available");
  const result = await database.insert(reels).values(data);
  return result.insertId;
}

export async function getReels(limit = 20, offset = 0) {
  const database = await getDb();
  if (!database) return [];
  return database
    .select()
    .from(reels)
    .orderBy(desc(reels.createdAt))
    .limit(limit)
    .offset(offset);
}

export async function getUserReels(userId: number) {
  const database = await getDb();
  if (!database) return [];
  return database
    .select()
    .from(reels)
    .where(eq(reels.userId, userId))
    .orderBy(desc(reels.createdAt));
}

// ==================== SEGUIDORES ====================

export async function followUser(followerId: number, followingId: number) {
  const database = await getDb();
  if (!database) throw new Error("Database not available");
  
  await database.insert(followers).values({ followerId, followingId });
}

export async function unfollowUser(followerId: number, followingId: number) {
  const database = await getDb();
  if (!database) throw new Error("Database not available");
  
  await database
    .delete(followers)
    .where(and(eq(followers.followerId, followerId), eq(followers.followingId, followingId)));
}

export async function isFollowing(followerId: number, followingId: number) {
  const database = await getDb();
  if (!database) return false;
  
  const result = await database
    .select()
    .from(followers)
    .where(and(eq(followers.followerId, followerId), eq(followers.followingId, followingId)))
    .get();
  
  return !!result;
}

export async function getUserFollowers(userId: number) {
  const database = await getDb();
  if (!database) return [];
  return database
    .select()
    .from(followers)
    .where(eq(followers.followingId, userId));
}

export async function getUserFollowing(userId: number) {
  const database = await getDb();
  if (!database) return [];
  return database
    .select()
    .from(followers)
    .where(eq(followers.followerId, userId));
}

// ==================== CURTIDAS ====================

export async function likePost(userId: number, postId: number) {
  const database = await getDb();
  if (!database) throw new Error("Database not available");
  
  await database.insert(likes).values({
    userId,
    targetId: postId,
    targetType: "post",
  });
  
  await database
    .update(posts)
    .set({ likesCount: sql`${posts.likesCount} + 1` })
    .where(eq(posts.id, postId));
}

export async function unlikePost(userId: number, postId: number) {
  const database = await getDb();
  if (!database) throw new Error("Database not available");
  
  await database
    .delete(likes)
    .where(and(eq(likes.userId, userId), eq(likes.targetId, postId), eq(likes.targetType, "post")));
  
  await database
    .update(posts)
    .set({ likesCount: sql`${posts.likesCount} - 1` })
    .where(eq(posts.id, postId));
}

export async function hasUserLikedPost(userId: number, postId: number) {
  const database = await getDb();
  if (!database) return false;
  
  const result = await database
    .select()
    .from(likes)
    .where(and(eq(likes.userId, userId), eq(likes.targetId, postId), eq(likes.targetType, "post")))
    .get();
  
  return !!result;
}

// ==================== MENSAGENS ====================

export async function createMessage(data: InsertMessage) {
  const database = await getDb();
  if (!database) throw new Error("Database not available");
  const result = await database.insert(messages).values(data);
  return result.insertId;
}

export async function getConversation(userId1: number, userId2: number, limit = 50) {
  const database = await getDb();
  if (!database) return [];
  
  return database
    .select()
    .from(messages)
    .where(
      sql`(${messages.senderId} = ${userId1} AND ${messages.recipientId} = ${userId2}) OR (${messages.senderId} = ${userId2} AND ${messages.recipientId} = ${userId1})`
    )
    .orderBy(desc(messages.createdAt))
    .limit(limit);
}

export async function getUserConversations(userId: number) {
  const database = await getDb();
  if (!database) return [];
  
  return database
    .select()
    .from(messages)
    .where(sql`${messages.senderId} = ${userId} OR ${messages.recipientId} = ${userId}`)
    .orderBy(desc(messages.createdAt));
}

// ==================== NOTIFICAÇÕES ====================

export async function createNotification(data: InsertNotification) {
  const database = await getDb();
  if (!database) throw new Error("Database not available");
  const result = await database.insert(notifications).values(data);
  return result.insertId;
}

export async function getUserNotifications(userId: number, limit = 20) {
  const database = await getDb();
  if (!database) return [];
  
  return database
    .select()
    .from(notifications)
    .where(eq(notifications.userId, userId))
    .orderBy(desc(notifications.createdAt))
    .limit(limit);
}

export async function markNotificationAsRead(notificationId: number) {
  const database = await getDb();
  if (!database) throw new Error("Database not available");
  
  await database
    .update(notifications)
    .set({ isRead: true })
    .where(eq(notifications.id, notificationId));
}

// ==================== POSTS SALVOS ====================

export async function savePost(userId: number, postId: number) {
  const database = await getDb();
  if (!database) throw new Error("Database not available");
  
  await database.insert(savedPosts).values({ userId, postId });
}

export async function unsavePost(userId: number, postId: number) {
  const database = await getDb();
  if (!database) throw new Error("Database not available");
  
  await database
    .delete(savedPosts)
    .where(and(eq(savedPosts.userId, userId), eq(savedPosts.postId, postId)));
}

export async function getUserSavedPosts(userId: number) {
  const database = await getDb();
  if (!database) return [];
  
  return database
    .select()
    .from(savedPosts)
    .where(eq(savedPosts.userId, userId))
    .orderBy(desc(savedPosts.createdAt));
}

export async function hasUserSavedPost(userId: number, postId: number) {
  const database = await getDb();
  if (!database) return false;
  
  const result = await database
    .select()
    .from(savedPosts)
    .where(and(eq(savedPosts.userId, userId), eq(savedPosts.postId, postId)))
    .all();
  
  return result && result.length > 0;
}

// ==================== BLOQUEADOS ====================

export async function blockUser(userId: number, blockedUserId: number) {
  const database = await getDb();
  if (!database) throw new Error("Database not available");
  
  await database.insert(blockedUsers).values({ userId, blockedUserId });
}

export async function unblockUser(userId: number, blockedUserId: number) {
  const database = await getDb();
  if (!database) throw new Error("Database not available");
  
  await database
    .delete(blockedUsers)
    .where(and(eq(blockedUsers.userId, userId), eq(blockedUsers.blockedUserId, blockedUserId)));
}

export async function isUserBlocked(userId: number, blockedUserId: number) {
  const database = await getDb();
  if (!database) return false;
  
  const result = await database
    .select()
    .from(blockedUsers)
    .where(and(eq(blockedUsers.userId, userId), eq(blockedUsers.blockedUserId, blockedUserId)))
    .all();
  
  return result && result.length > 0;
}

export async function getUserBlockedList(userId: number) {
  const database = await getDb();
  if (!database) return [];
  
  return database
    .select()
    .from(blockedUsers)
    .where(eq(blockedUsers.userId, userId));
}
