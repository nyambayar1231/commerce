ALTER TYPE "public"."permission" ADD VALUE 'MANAGE_APPS';--> statement-breakpoint
CREATE TABLE "app" (
	"id" uuid PRIMARY KEY DEFAULT uuidv7() NOT NULL,
	"name" text NOT NULL,
	"is_active" boolean DEFAULT true NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "app_name_not_empty" CHECK (btrim("app"."name") <> '')
);
--> statement-breakpoint
CREATE TABLE "app_permission" (
	"app_id" uuid NOT NULL,
	"code" "permission" NOT NULL,
	CONSTRAINT "app_permission_app_id_code_pk" PRIMARY KEY("app_id","code")
);
--> statement-breakpoint
CREATE TABLE "app_token" (
	"id" uuid PRIMARY KEY DEFAULT uuidv7() NOT NULL,
	"app_id" uuid NOT NULL,
	"name" text DEFAULT '' NOT NULL,
	"token_hash" text NOT NULL,
	"token_last_4" text NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "app_token_token_hash_unique" UNIQUE("token_hash")
);
--> statement-breakpoint
ALTER TABLE "app_permission" ADD CONSTRAINT "app_permission_app_id_app_id_fk" FOREIGN KEY ("app_id") REFERENCES "public"."app"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "app_token" ADD CONSTRAINT "app_token_app_id_app_id_fk" FOREIGN KEY ("app_id") REFERENCES "public"."app"("id") ON DELETE cascade ON UPDATE no action;