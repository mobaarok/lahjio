// Usage tracking for Admin > Analytics. Kept small on purpose:
// - users/{uid}: name, email, signup date, language, time zone, last_seen_at
// - activity/{uid}_{day}: one note per learner per day they open the app
// Only the learner and admins can read these (see firestore.rules).
import { deleteField, doc, getDoc, serverTimestamp, setDoc, Timestamp } from "firebase/firestore";
import { db } from "../firebase";
import { dayKey } from "./format";

// The phone's time zone, e.g. "Asia/Riyadh". Shown as a country in the admin.
function timeZone() {
  try {
    return Intl.DateTimeFormat().resolvedOptions().timeZone ?? null;
  } catch {
    return null;
  }
}

// Called when a logged-in learner opens the app (and when they change language)
export async function recordVisit(user, locale) {
  const signedUp = Date.parse(user.metadata?.creationTime ?? "");
  // From the login token, the same one the security rules check, so the two
  // always agree (user.emailVerified can be newer than the token)
  const token = await user.getIdTokenResult();

  await Promise.all([
    setDoc(
      doc(db, "users", user.uid),
      {
        name: user.displayName ?? null,
        email: user.email ?? null,
        // Admin > Admins only makes verified emails admins (lib/adminAccess.js)
        email_verified: token.claims.email_verified === true,
        locale,
        time_zone: timeZone(),
        last_seen_at: serverTimestamp(),
        ...(Number.isNaN(signedUp) ? {} : { signed_up_at: Timestamp.fromMillis(signedUp) }),
      },
      { merge: true }
    ),
    markActiveToday(user.uid),
  ]);
}

// Saves the optional phone number from the signup page:
// phone in international form ("+966512345678"), phone_country like "SA"
export async function savePhone(uid, phone, country) {
  await setDoc(doc(db, "users", uid), { phone, phone_country: country }, { merge: true });
}

// Removes the phone number (the learner cleared it on the Account page)
export async function removePhone(uid) {
  await setDoc(doc(db, "users", uid), { phone: deleteField(), phone_country: deleteField() }, { merge: true });
}

// The saved phone number for the Account page, or null if there is none
export async function loadPhone(uid) {
  const snapshot = await getDoc(doc(db, "users", uid));
  const data = snapshot.data() ?? {};
  return data.phone ? { phone: data.phone, country: data.phone_country ?? null } : null;
}

// Called every few minutes while the app is open, for "online now"
export async function recordHeartbeat(uid) {
  await Promise.all([
    setDoc(doc(db, "users", uid), { last_seen_at: serverTimestamp() }, { merge: true }),
    markActiveToday(uid), // keeps the daily note right if the app stays open past midnight
  ]);
}

// The day this app last wrote the daily note, per learner, so heartbeats
// write it once a day instead of every few minutes
const markedDay = {};

function markActiveToday(uid) {
  const day = dayKey();
  if (markedDay[uid] === day) return Promise.resolve();
  markedDay[uid] = day;
  return setDoc(doc(db, "activity", `${uid}_${day}`), { uid, day }).catch((error) => {
    delete markedDay[uid]; // try again at the next heartbeat
    throw error;
  });
}
