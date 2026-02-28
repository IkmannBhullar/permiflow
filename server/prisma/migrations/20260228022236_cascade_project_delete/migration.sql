-- DropForeignKey
ALTER TABLE "Inspection" DROP CONSTRAINT "Inspection_projectId_fkey";

-- DropForeignKey
ALTER TABLE "Permit" DROP CONSTRAINT "Permit_projectId_fkey";

-- AddForeignKey
ALTER TABLE "Permit" ADD CONSTRAINT "Permit_projectId_fkey" FOREIGN KEY ("projectId") REFERENCES "Project"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Inspection" ADD CONSTRAINT "Inspection_projectId_fkey" FOREIGN KEY ("projectId") REFERENCES "Project"("id") ON DELETE CASCADE ON UPDATE CASCADE;
