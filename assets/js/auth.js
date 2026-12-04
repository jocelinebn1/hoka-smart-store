import { getSessionUser, readKey, writeKey } from "./store.js";
import { openModal, closeModal } from "./ui/modal.js";
import { showToast } from "./ui/toast.js";
import { trackEvent } from "./events.js";

export function signInAs(userId) {
  const users = readKey("users", {});
  if (!users[userId]) return false;
  writeKey("session", { userId });
  trackEvent("sign_in", { userId });
  return true;
}

export function signOut() {
  writeKey("session", { userId: null });
  trackEvent("sign_out", {});
}

export function signUpUser({ name, email, city }) {
  const cleanName = String(name || "").trim();
  const cleanEmail = String(email || "").trim().toLowerCase();
  if (!cleanName || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) {
    return { ok: false, error: "Please enter a valid name and email address." };
  }
  const users = readKey("users", {});
  const existing = Object.values(users).find((u) => u.email.toLowerCase() === cleanEmail);
  if (existing) {
    signInAs(existing.id);
    return { ok: true, user: existing, isNew: false };
  }
  const id = "user-" + Date.now().toString(36);
  const newUser = {
    id,
    name: cleanName,
    email: cleanEmail,
    city: String(city || "Jakarta Pusat").trim() || "Jakarta Pusat",
    personaNote: "Registered Smart Store Member"
  };
  users[id] = newUser;
  writeKey("users", users);

  const points = readKey("points", {});
  points[id] = { balance: 0, ledger: [], badges: [], vouchers: [] };
  writeKey("points", points);

  const profiles = readKey("profile", {});
  profiles[id] = { explicit: null, vector: null, events: [], dismissed: [], onboarded: false, finderDone: false };
  writeKey("profile", profiles);

  writeKey("session", { userId: id });
  trackEvent("sign_up", { userId: id });
  return { ok: true, user: newUser, isNew: true };
}

export function openAuthModal({ reason = "", onSuccess } = {}) {
  const current = getSessionUser();
  if (current) {
    if (typeof onSuccess === "function") onSuccess(current);
    return;
  }

  openModal({
    title: "Sign in to HOKA Smart Store",
    render(body) {
      body.innerHTML = `
        ${reason ? `<div class="inline-alert">${reason}</div>` : ""}
        <p class="mu">Choose a seeded demo persona for quick testing, or sign up with any valid email format.</p>
        <div style="display:grid;gap:8px;margin-bottom:16px">
          <button type="button" class="btn" id="demo-login-dimas">Continue as Dimas Pratama (Runner · Jakarta)</button>
          <button type="button" class="btn alt" id="demo-login-sari">Continue as Sari Wulandari (Gym · Bandung)</button>
        </div>
        <hr style="border:0;border-top:1px solid var(--bd);margin:14px 0">
        <form id="auth-signup-form" novalidate>
          <h3>Create Account / Email Sign In</h3>
          <div id="auth-form-err" class="inline-alert bad" hidden></div>
          <div class="field">
            <label for="auth-name">Full name</label>
            <input id="auth-name" type="text" required placeholder="e.g. Andi Wijaya">
          </div>
          <div class="field">
            <label for="auth-email">Email</label>
            <input id="auth-email" type="email" required placeholder="andi@example.com">
          </div>
          <div class="field">
            <label for="auth-city">City</label>
            <select id="auth-city">
              <option>Jakarta Pusat</option>
              <option>Jakarta Selatan</option>
              <option>Depok</option>
              <option>Bekasi</option>
              <option>Karawang</option>
              <option>Bandung</option>
            </select>
          </div>
          <button type="submit" class="btn neon" style="width:100%">Continue</button>
        </form>
      `;

      const complete = (user, isNew = false) => {
        closeModal();
        showToast(`Signed in as ${user.name}`, "ok");
        if (typeof onSuccess === "function") onSuccess(user, { isNew });
      };

      body.querySelector("#demo-login-dimas").addEventListener("click", () => {
        signInAs("dimas");
        complete(getSessionUser(), false);
      });

      body.querySelector("#demo-login-sari").addEventListener("click", () => {
        signInAs("sari");
        complete(getSessionUser(), false);
      });

      body.querySelector("#auth-signup-form").addEventListener("submit", (e) => {
        e.preventDefault();
        const errBox = body.querySelector("#auth-form-err");
        const name = body.querySelector("#auth-name").value;
        const email = body.querySelector("#auth-email").value;
        const city = body.querySelector("#auth-city").value;
        const res = signUpUser({ name, email, city });
        if (!res.ok) {
          errBox.textContent = res.error;
          errBox.hidden = false;
          return;
        }
        complete(res.user, res.isNew);
      });
    }
  });
}
