import { pgTable, serial, text, timestamp, integer, index } from "drizzle-orm/pg-core";
import { pgTable, serial, text, timestamp, integer, index, primaryKey } from "drizzle-orm/pg-core";

// Brothers: community members who offer their skills and labor.
// Skill listings ("brothers" table kept for compatibility): people of any background offering their skills.
export const brothers = pgTable("brothers", {
  id: serial().primaryKey(),
  name: text().notNull(),
  },
  (t) => [index("offers_wish_idx").on(t.wishId)],
);

// ---------- Social network ----------

// Members: lightweight public profiles. Each member holds a secret token (hashed here) in their browser.
export const members = pgTable("members", {
  id: serial().primaryKey(),
  name: text().notNull(),
  avatar: text().notNull().default("😊"),
  bio: text().notNull().default(""),
  tokenHash: text("token_hash").notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

// Groups people create and join. Members of a group can post to it and chat.
export const chatGroups = pgTable("chat_groups", {
  id: serial().primaryKey(),
  name: text().notNull(),
  description: text().notNull().default(""),
  emoji: text().notNull().default("🎉"),
  ownerId: integer("owner_id")
    .notNull()
    .references(() => members.id, { onDelete: "cascade" }),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const groupMembers = pgTable(
  "group_members",
  {
    groupId: integer("group_id")
      .notNull()
      .references(() => chatGroups.id, { onDelete: "cascade" }),
    memberId: integer("member_id")
      .notNull()
      .references(() => members.id, { onDelete: "cascade" }),
    joinedAt: timestamp("joined_at").defaultNow().notNull(),
  },
  (t) => [primaryKey({ columns: [t.groupId, t.memberId] }), index("group_members_member_idx").on(t.memberId)],
);

// Posts: text with an optional photo or video (file lives in Netlify Blobs under mediaKey).
export const posts = pgTable(
  "posts",
  {
    id: serial().primaryKey(),
    authorId: integer("author_id")
      .notNull()
      .references(() => members.id, { onDelete: "cascade" }),
    groupId: integer("group_id").references(() => chatGroups.id, { onDelete: "cascade" }),
    body: text().notNull().default(""),
    mood: text().notNull().default(""),
    mediaKey: text("media_key").notNull().default(""),
    mediaType: text("media_type").notNull().default(""),
    shareCount: integer("share_count").notNull().default(0),
    createdAt: timestamp("created_at").defaultNow().notNull(),
  },
  (t) => [index("posts_group_idx").on(t.groupId), index("posts_author_idx").on(t.authorId)],
);

export const postLikes = pgTable(
  "post_likes",
  {
    postId: integer("post_id")
      .notNull()
      .references(() => posts.id, { onDelete: "cascade" }),
    memberId: integer("member_id")
      .notNull()
      .references(() => members.id, { onDelete: "cascade" }),
    createdAt: timestamp("created_at").defaultNow().notNull(),
  },
  (t) => [primaryKey({ columns: [t.postId, t.memberId] })],
);

export const comments = pgTable(
  "comments",
  {
    id: serial().primaryKey(),
    postId: integer("post_id")
      .notNull()
      .references(() => posts.id, { onDelete: "cascade" }),
    authorId: integer("author_id")
      .notNull()
      .references(() => members.id, { onDelete: "cascade" }),
    body: text().notNull(),
    createdAt: timestamp("created_at").defaultNow().notNull(),
  },
  (t) => [index("comments_post_idx").on(t.postId)],
);

// Group chat messages.
export const groupMessages = pgTable(
  "group_messages",
  {
    id: serial().primaryKey(),
    groupId: integer("group_id")
      .notNull()
      .references(() => chatGroups.id, { onDelete: "cascade" }),
    authorId: integer("author_id")
      .notNull()
      .references(() => members.id, { onDelete: "cascade" }),
    body: text().notNull(),
    createdAt: timestamp("created_at").defaultNow().notNull(),
  },
  (t) => [index("group_messages_group_idx").on(t.groupId, t.id)],
);