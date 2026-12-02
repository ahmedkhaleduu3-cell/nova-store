// The store owner. Everyone else with the `admin` role also gets the dashboard.
export const OWNER_EMAIL = "ahmedkhaleduu3@gmail.com";

export function isAdmin(user) {
  if (!user) return false;
  return user.role === "admin" || String(user.email || "").toLowerCase() === OWNER_EMAIL;
}