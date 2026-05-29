-- CreateTable
CREATE TABLE "SchemaRegistry" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "name" TEXT NOT NULL,
    "description" TEXT,
    "schemaJson" JSONB NOT NULL,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL
);

-- CreateTable
CREATE TABLE "CallLog" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "requestId" TEXT NOT NULL,
    "schemaId" TEXT NOT NULL,
    "model" TEXT NOT NULL,
    "prompt" TEXT NOT NULL,
    "rawResponse" TEXT,
    "parsedOutput" JSONB,
    "isValid" BOOLEAN NOT NULL,
    "retries" INTEGER NOT NULL DEFAULT 0,
    "latencyMs" INTEGER NOT NULL,
    "estimatedPromptTokens" INTEGER NOT NULL DEFAULT 0,
    "estimatedCompletionTokens" INTEGER NOT NULL DEFAULT 0,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "CallLog_schemaId_fkey" FOREIGN KEY ("schemaId") REFERENCES "SchemaRegistry" ("id") ON DELETE RESTRICT ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "FailureLog" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "callLogId" TEXT,
    "schemaId" TEXT,
    "attempt" INTEGER NOT NULL,
    "errorType" TEXT NOT NULL,
    "message" TEXT NOT NULL,
    "rawResponse" TEXT,
    "validationErrors" JSONB,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "FailureLog_callLogId_fkey" FOREIGN KEY ("callLogId") REFERENCES "CallLog" ("id") ON DELETE SET NULL ON UPDATE CASCADE,
    CONSTRAINT "FailureLog_schemaId_fkey" FOREIGN KEY ("schemaId") REFERENCES "SchemaRegistry" ("id") ON DELETE SET NULL ON UPDATE CASCADE
);

-- CreateIndex
CREATE UNIQUE INDEX "SchemaRegistry_name_key" ON "SchemaRegistry"("name");

-- CreateIndex
CREATE UNIQUE INDEX "CallLog_requestId_key" ON "CallLog"("requestId");
