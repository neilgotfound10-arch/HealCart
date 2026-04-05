export function getDaysLeft(expiryDate) {
  if (!expiryDate) return null;
  const now = new Date();
  const exp = new Date(expiryDate);

  // Compare dates at local midnight for friendlier UX.
  const nowMidnight = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const expMidnight = new Date(exp.getFullYear(), exp.getMonth(), exp.getDate());

  const diffMs = expMidnight.getTime() - nowMidnight.getTime();
  return Math.floor(diffMs / (24 * 60 * 60 * 1000));
}

export function getExpiryStatus(daysLeft) {
  if (daysLeft === null) return { status: "active", color: "bg-sky-600" };
  if (daysLeft < 0) return { status: "expired", color: "bg-red-600" };
  if (daysLeft <= 7) return { status: "active", color: "bg-red-600" };
  if (daysLeft <= 15) return { status: "active", color: "bg-yellow-500 text-black" };
  return { status: "active", color: "bg-emerald-600" };
}

export function buildExpiryInsights(items, warnDays = 7) {
  const total = items.length;
  const expiringSoon = items.filter((it) => {
    const daysLeft = getDaysLeft(it.expiryDate);
    return daysLeft !== null && daysLeft >= 0 && daysLeft <= warnDays;
  }).length;
  const expired = items.filter((it) => {
    const daysLeft = getDaysLeft(it.expiryDate);
    return daysLeft !== null && daysLeft < 0;
  }).length;
  return { total, expiringSoon, expired };
}

export function buildExpiryReminders(items, warnDays = 7) {
  const aboutToExpire = [];
  const expired = [];

  for (const it of items) {
    const daysLeft = getDaysLeft(it.expiryDate);
    if (daysLeft === null) continue;
    if (daysLeft < 0) {
      expired.push({ ...it, daysLeft });
    } else if (daysLeft <= warnDays) {
      aboutToExpire.push({ ...it, daysLeft });
    }
  }

  // Sort so expired show first, then nearest expiry.
  aboutToExpire.sort((a, b) => a.daysLeft - b.daysLeft);
  expired.sort((a, b) => a.daysLeft - b.daysLeft);

  return { aboutToExpire, expired };
}

