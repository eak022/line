-- AlterTable
ALTER TABLE "user" ALTER COLUMN "updatedAt" DROP DEFAULT;

-- DropEnum
DROP TYPE "UserNamePrefixEnum";
