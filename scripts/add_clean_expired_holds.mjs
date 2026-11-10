import fs from 'node:fs';

const filePath = 'packages/database/src/venue-seating-services.ts';
let content = fs.readFileSync(filePath, 'utf8');
const isCrlf = content.includes('\r\n');
const nl = isCrlf ? '\r\n' : '\n';

const functionToAdd = `
/**
 * ISS-02 Resolution:
 * Explicit vacuum/cleanup of expired holds.
 * Transitions seats whose holdExpiresAt <= now back to AVAILABLE.
 */
export async function cleanExpiredSeatHolds(eventId?: string): Promise<number> {
  const now = new Date();
  const whereClause: any = {
    status: "HELD",
    holdExpiresAt: { lte: now },
  };
  if (eventId) {
    whereClause.eventId = eventId;
  }
  const result = await prisma.venueSeat.updateMany({
    where: whereClause,
    data: {
      status: "AVAILABLE",
      currentHoldToken: null,
      holdExpiresAt: null,
      holderIdentifier: null,
    },
  });
  return result.count;
}
`;

if (!content.includes('export async function cleanExpiredSeatHolds')) {
  content = content.trimEnd() + (isCrlf ? functionToAdd.replace(/\n/g, '\r\n') : functionToAdd) + nl;
  fs.writeFileSync(filePath, content, 'utf8');
  console.log('cleanExpiredSeatHolds added successfully.');
} else {
  console.log('cleanExpiredSeatHolds already exists.');
}
