/*
  Warnings:

  - A unique constraint covering the columns `[title]` on the table `Auction` will be added. If there are existing duplicate values, this will fail.

*/
-- CreateIndex
CREATE UNIQUE INDEX "Auction_title_key" ON "public"."Auction"("title");
