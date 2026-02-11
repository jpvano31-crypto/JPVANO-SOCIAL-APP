import { z } from "zod";
import { router, protectedProcedure, publicProcedure } from "./_core/trpc";
import * as db from "./db";
import { storagePut } from "./storage";

const uploadFile = storagePut;

export const appRouter = router({
  // ==================== HEALTH ====================
  health: publicProcedure.query(() => ({ status: "ok" })),

  // ==================== USUÁRIOS ====================
  users: router({
    getProfile: protectedProcedure.query(({ ctx }) => {
      return db.getUserById(ctx.user.id);
    }),

    getPublicProfile: publicProcedure
      .input(z.object({ username: z.string() }))
      .query(({ input }) => {
        return db.getUserByUsername(input.username);
      }),

    updateProfile: protectedProcedure
      .input(
        z.object({
          name: z.string().optional(),
          bio: z.string().optional(),
          profilePhoto: z.string().optional(),
          country: z.string().optional(),
          accountType: z.enum(["personal", "creator", "business"]).optional(),
          isPrivate: z.boolean().optional(),
        })
      )
      .mutation(({ ctx, input }) => {
        return db.updateUserProfile(ctx.user.id, input);
      }),

    searchUsers: publicProcedure
      .input(z.object({ query: z.string() }))
      .query(({ input }) => {
        return db.searchUsers(input.query);
      }),

    getAllUsers: protectedProcedure.query(({ ctx }) => {
      if (ctx.user.role !== "admin") throw new Error("Unauthorized");
      return db.getAllUsers();
    }),
  }),

  // ==================== POSTS ====================
  posts: router({
    create: protectedProcedure
      .input(
        z.object({
          type: z.enum(["photo", "video", "carousel"]),
          mediaUrls: z.array(z.string()),
          caption: z.string().optional(),
          hashtags: z.array(z.string()).optional(),
          location: z.string().optional(),
          country: z.string(),
        })
      )
      .mutation(({ ctx, input }) => {
        return db.createPost({
          userId: ctx.user.id,
          type: input.type,
          mediaUrls: input.mediaUrls,
          caption: input.caption,
          hashtags: input.hashtags,
          location: input.location,
          country: input.country,
          language: "pt-BR",
        });
      }),

    getById: publicProcedure
      .input(z.object({ id: z.number() }))
      .query(({ input }) => {
        return db.getPostById(input.id);
      }),

    getUserPosts: publicProcedure
      .input(z.object({ userId: z.number(), limit: z.number().default(20), offset: z.number().default(0) }))
      .query(({ input }) => {
        return db.getUserPosts(input.userId, input.limit, input.offset);
      }),

    getFeed: protectedProcedure
      .input(z.object({ limit: z.number().default(20), offset: z.number().default(0) }))
      .query(({ ctx, input }) => {
        return db.getFeedPosts(ctx.user.id, input.limit, input.offset);
      }),

    getTrending: publicProcedure
      .input(z.object({ limit: z.number().default(20) }))
      .query(({ input }) => {
        return db.getTrendingPosts(input.limit);
      }),

    getByCountry: publicProcedure
      .input(z.object({ country: z.string(), limit: z.number().default(20) }))
      .query(({ input }) => {
        return db.getPostsByCountry(input.country, input.limit);
      }),

    update: protectedProcedure
      .input(z.object({ id: z.number(), caption: z.string().optional() }))
      .mutation(({ ctx, input }) => {
        return db.updatePost(input.id, { caption: input.caption });
      }),

    delete: protectedProcedure
      .input(z.object({ id: z.number() }))
      .mutation(({ input }) => {
        return db.deletePost(input.id);
      }),
  }),

  // ==================== COMENTÁRIOS ====================
  comments: router({
    create: protectedProcedure
      .input(z.object({ postId: z.number(), text: z.string() }))
      .mutation(({ ctx, input }) => {
        return db.createComment({
          postId: input.postId,
          userId: ctx.user.id,
          text: input.text,
        });
      }),

    getPostComments: publicProcedure
      .input(z.object({ postId: z.number(), limit: z.number().default(20), offset: z.number().default(0) }))
      .query(({ input }) => {
        return db.getPostComments(input.postId, input.limit, input.offset);
      }),

    delete: protectedProcedure
      .input(z.object({ id: z.number() }))
      .mutation(({ input }) => {
        return db.deleteComment(input.id);
      }),
  }),

  // ==================== STORIES ====================
  stories: router({
    create: protectedProcedure
      .input(z.object({ mediaUrl: z.string(), mediaType: z.enum(["photo", "video"]), text: z.string().optional() }))
      .mutation(({ ctx, input }) => {
        const expiresAt = new Date(Date.now() + 24 * 60 * 60 * 1000);
        return db.createStory({
          userId: ctx.user.id,
          mediaUrl: input.mediaUrl,
          mediaType: input.mediaType,
          text: input.text,
          expiresAt,
        });
      }),

    getUserStories: publicProcedure
      .input(z.object({ userId: z.number() }))
      .query(({ input }) => {
        return db.getUserStories(input.userId);
      }),

    deleteExpired: protectedProcedure.mutation(() => {
      return db.deleteExpiredStories();
    }),
  }),

  // ==================== REELS ====================
  reels: router({
    create: protectedProcedure
      .input(z.object({ mediaUrls: z.array(z.string()).optional(), duration: z.number(), caption: z.string().optional() }))
      .mutation(({ ctx, input }) => {
        return db.createReel({
          userId: ctx.user.id,
          type: "video",
          mediaUrls: input.mediaUrls,
          caption: input.caption,
        });
      }),

    getAll: publicProcedure
      .input(z.object({ limit: z.number().default(20), offset: z.number().default(0) }))
      .query(({ input }) => {
        return db.getReels(input.limit, input.offset);
      }),

    getUserReels: publicProcedure
      .input(z.object({ userId: z.number() }))
      .query(({ input }) => {
        return db.getUserReels(input.userId);
      }),
  }),

  // ==================== SEGUIDORES ====================
  followers: router({
    follow: protectedProcedure
      .input(z.object({ userId: z.number() }))
      .mutation(({ ctx, input }) => {
        return db.followUser(ctx.user.id, input.userId);
      }),

    unfollow: protectedProcedure
      .input(z.object({ userId: z.number() }))
      .mutation(({ ctx, input }) => {
        return db.unfollowUser(ctx.user.id, input.userId);
      }),

    isFollowing: protectedProcedure
      .input(z.object({ userId: z.number() }))
      .query(({ ctx, input }) => {
        return db.isFollowing(ctx.user.id, input.userId);
      }),

    getFollowers: publicProcedure
      .input(z.object({ userId: z.number() }))
      .query(({ input }) => {
        return db.getUserFollowers(input.userId);
      }),

    getFollowing: publicProcedure
      .input(z.object({ userId: z.number() }))
      .query(({ input }) => {
        return db.getUserFollowing(input.userId);
      }),
  }),

  // ==================== CURTIDAS ====================
  likes: router({
    like: protectedProcedure
      .input(z.object({ postId: z.number() }))
      .mutation(({ ctx, input }) => {
        return db.likePost(ctx.user.id, input.postId);
      }),

    unlike: protectedProcedure
      .input(z.object({ postId: z.number() }))
      .mutation(({ ctx, input }) => {
        return db.unlikePost(ctx.user.id, input.postId);
      }),

    hasLiked: protectedProcedure
      .input(z.object({ postId: z.number() }))
      .query(({ ctx, input }) => {
        return db.hasUserLikedPost(ctx.user.id, input.postId);
      }),
  }),

  // ==================== MENSAGENS ====================
  messages: router({
    send: protectedProcedure
      .input(
        z.object({
          recipientId: z.number(),
          content: z.string().optional(),
          mediaUrl: z.string().optional(),
          mediaType: z.enum(["text", "photo", "video", "audio"]).default("text"),
        })
      )
      .mutation(({ ctx, input }) => {
        return db.createMessage({
          senderId: ctx.user.id,
          recipientId: input.recipientId,
          content: input.content,
          mediaUrl: input.mediaUrl,
          mediaType: input.mediaType,
        });
      }),

    getConversation: protectedProcedure
      .input(z.object({ userId: z.number(), limit: z.number().default(50) }))
      .query(({ ctx, input }) => {
        return db.getConversation(ctx.user.id, input.userId, input.limit);
      }),

    getConversations: protectedProcedure.query(({ ctx }) => {
      return db.getUserConversations(ctx.user.id);
    }),
  }),

  // ==================== NOTIFICAÇÕES ====================
  notifications: router({
    getAll: protectedProcedure
      .input(z.object({ limit: z.number().default(20) }))
      .query(({ ctx, input }) => {
        return db.getUserNotifications(ctx.user.id, input.limit);
      }),

    markAsRead: protectedProcedure
      .input(z.object({ id: z.number() }))
      .mutation(({ input }) => {
        return db.markNotificationAsRead(input.id);
      }),
  }),

  // ==================== POSTS SALVOS ====================
  savedPosts: router({
    save: protectedProcedure
      .input(z.object({ postId: z.number() }))
      .mutation(({ ctx, input }) => {
        return db.savePost(ctx.user.id, input.postId);
      }),

    unsave: protectedProcedure
      .input(z.object({ postId: z.number() }))
      .mutation(({ ctx, input }) => {
        return db.unsavePost(ctx.user.id, input.postId);
      }),

    getAll: protectedProcedure.query(({ ctx }) => {
      return db.getUserSavedPosts(ctx.user.id);
    }),

    hasSaved: protectedProcedure
      .input(z.object({ postId: z.number() }))
      .query(({ ctx, input }) => {
        return db.hasUserSavedPost(ctx.user.id, input.postId);
      }),
  }),

  // ==================== BLOQUEADOS ====================
  blockedUsers: router({
    block: protectedProcedure
      .input(z.object({ userId: z.number() }))
      .mutation(({ ctx, input }) => {
        return db.blockUser(ctx.user.id, input.userId);
      }),

    unblock: protectedProcedure
      .input(z.object({ userId: z.number() }))
      .mutation(({ ctx, input }) => {
        return db.unblockUser(ctx.user.id, input.userId);
      }),

    isBlocked: protectedProcedure
      .input(z.object({ userId: z.number() }))
      .query(({ ctx, input }) => {
        return db.isUserBlocked(ctx.user.id, input.userId);
      }),

    getBlockedList: protectedProcedure.query(({ ctx }) => {
      return db.getUserBlockedList(ctx.user.id);
    }),
  }),

  // ==================== UPLOAD ====================
  upload: protectedProcedure
    .input(z.object({ file: z.string(), filename: z.string() }))
    .mutation(async ({ ctx, input }) => {
      return uploadFile(input.file, input.filename);
    }),
});

export type AppRouter = typeof appRouter;
