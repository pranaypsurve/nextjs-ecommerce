-- Split name into firstName / lastName; add phone

ALTER TABLE "User" ADD COLUMN "firstName" TEXT;
ALTER TABLE "User" ADD COLUMN "lastName" TEXT;
ALTER TABLE "User" ADD COLUMN "phone" TEXT;

UPDATE "User"
SET
  "firstName" = CASE
    WHEN trim(coalesce("name", '')) = '' THEN NULL
    WHEN strpos(trim("name"), ' ') = 0 THEN trim("name")
    ELSE split_part(trim("name"), ' ', 1)
  END,
  "lastName" = CASE
    WHEN trim(coalesce("name", '')) = '' THEN NULL
    WHEN strpos(trim("name"), ' ') = 0 THEN NULL
    ELSE trim(substring(trim("name") from strpos(trim("name"), ' ') + 1))
  END;

ALTER TABLE "User" DROP COLUMN "name";