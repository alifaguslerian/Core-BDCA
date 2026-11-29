import {
  pgTable,
  pgEnum,
  uuid,
  text,
  integer,
  boolean,
  timestamp,
  index,
} from "drizzle-orm/pg-core";
import { relations } from "drizzle-orm";

export const userRoleEnum = pgEnum("user_role", ["admin", "member"]);

export const memberStatusEnum = pgEnum("member_status", [
  "active",
  "alumni",
  "inactive",
]);

export const linkPlatformEnum = pgEnum("link_platform", [
  "github",
  "instagram",
  "linkedin",
  "x",
  "portfolio",
  "website",
  "email",
  "custom",
]);

export const users = pgTable(
  "users",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    email: text("email").notNull().unique(),
    passwordHash: text("password_hash").notNull(),
    role: userRoleEnum("role").notNull().default("member"),
    slug: text("slug").notNull().unique(),
    memberCode: text("member_code"),
    fullName: text("full_name").notNull(),
    displayName: text("display_name"),
    division: text("division").notNull(),
    position: text("position").notNull(),
    batch: text("batch").notNull(),
    status: memberStatusEnum("status").notNull().default("active"),
    bio: text("bio"),
    avatarUrl: text("avatar_url"),
    createdAt: timestamp("created_at", { withTimezone: true })
      .defaultNow()
      .notNull(),
    updatedAt: timestamp("updated_at", { withTimezone: true })
      .defaultNow()
      .notNull(),
  },
  (table) => [
    index("users_slug_idx").on(table.slug),
    index("users_status_idx").on(table.status),
    index("users_division_idx").on(table.division),
    index("users_batch_idx").on(table.batch),
  ]
);

export const memberLinks = pgTable(
  "member_links",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    userId: uuid("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    platform: linkPlatformEnum("platform").notNull().default("website"),
    title: text("title").notNull(),
    url: text("url").notNull(),
    sortOrder: integer("sort_order").notNull().default(0),
    isVisible: boolean("is_visible").notNull().default(true),
    createdAt: timestamp("created_at", { withTimezone: true })
      .defaultNow()
      .notNull(),
    updatedAt: timestamp("updated_at", { withTimezone: true })
      .defaultNow()
      .notNull(),
  },
  (table) => [
    index("member_links_user_order_idx").on(table.userId, table.sortOrder),
  ]
);

export const usersRelations = relations(users, ({ many }) => ({
  links: many(memberLinks),
}));

export const memberLinksRelations = relations(memberLinks, ({ one }) => ({
  user: one(users, {
    fields: [memberLinks.userId],
    references: [users.id],
  }),
}));

export type UserRecord = typeof users.$inferSelect;
export type NewUserRecord = typeof users.$inferInsert;
export type MemberLinkRecord = typeof memberLinks.$inferSelect;
export type NewMemberLinkRecord = typeof memberLinks.$inferInsert;
