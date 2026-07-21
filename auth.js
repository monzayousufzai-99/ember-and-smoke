/* =================================================================
   AUTH.JS — Firebase email/password + Google sign-in
   ================================================================= */

const auth = firebase.auth();

let authMode = "login"; // "login" | "signup"

const authScreen   = document.getElementById("authScreen");
const appRoot      = document.getElementById("appRoot");
const authForm     = document.getElementById("authForm");
const authTitle    = document.getElementById("authTitle");
const authSub      = document.getElementById("authSub");
const authError    = document.getElementById("authError");
const nameField    = document.getElementById("nameField");
const nameInput    = document.getElementById("nameInput");
const emailInput   = document.getElementById("emailInput");
const passwordInput= document.getElementById("passwordInput");
const authSubmitBtn= document.getElementById("authSubmitBtn");
const googleBtn    = document.getElementById("googleBtn");
const logoutBtn    = document.getElementById("logoutBtn");

/* ---- tab switching (Log In / Sign Up) ---- */
document.querySelectorAll(".auth-tab").forEach(tab=>{
  tab.addEventListener("click", ()=>{
    document.querySelectorAll(".auth-tab").forEach(t=>t.classList.remove("active"));
    tab.classList.add("active");
    authMode = tab.dataset.tab;
    hideAuthError();

    if(authMode === "signup"){
      authTitle.textContent = "Create your account";
      authSub.textContent   = "Sign up to start ordering BBQ";
      nameField.style.display = "block";
      authSubmitBtn.textContent = "Sign Up";
      passwordInput.setAttribute("autocomplete","new-password");
    } else {
      authTitle.textContent = "Welcome back";
      authSub.textContent   = "Log in to continue ordering";
      nameField.style.display = "none";
      authSubmitBtn.textContent = "Log In";
      passwordInput.setAttribute("autocomplete","current-password");
    }
  });
});

function showAuthError(msg){
  authError.textContent = msg;
  authError.classList.add("show");
}
function hideAuthError(){
  authError.classList.remove("show");
}
function setLoading(isLoading){
  authSubmitBtn.disabled = isLoading;
  authSubmitBtn.innerHTML = isLoading
    ? `<span class="spinner"></span>`
    : (authMode === "signup" ? "Sign Up" : "Log In");
}

/* Friendly error messages instead of raw Firebase codes */
function friendlyError(err){
  const map = {
    "auth/email-already-in-use": "That email is already registered — try logging in instead.",
    "auth/invalid-email": "That doesn't look like a valid email address.",
    "auth/weak-password": "Password should be at least 6 characters.",
    "auth/user-not-found": "No account found with that email. Try signing up.",
    "auth/wrong-password": "Incorrect password. Please try again.",
    "auth/invalid-credential": "Email or password is incorrect.",
    "auth/too-many-requests": "Too many attempts. Please wait a moment and try again.",
    "auth/popup-closed-by-user": "Google sign-in was cancelled.",
    "auth/network-request-failed": "Network error — check your connection."
  };
  return map[err.code] || err.message || "Something went wrong. Please try again.";
}

/* ---- form submit: login or signup ---- */
authForm.addEventListener("submit", async (e)=>{
  e.preventDefault();
  hideAuthError();
  const email = emailInput.value.trim();
  const password = passwordInput.value;
  const name = nameInput.value.trim();

  setLoading(true);
  try{
    if(authMode === "signup"){
      const cred = await auth.createUserWithEmailAndPassword(email, password);
      if(name){
        await cred.user.updateProfile({ displayName: name });
      }
    } else {
      await auth.signInWithEmailAndPassword(email, password);
    }
    authForm.reset();
  }catch(err){
    showAuthError(friendlyError(err));
  }finally{
    setLoading(false);
  }
});

/* ---- Google sign-in ---- */
googleBtn.addEventListener("click", async ()=>{
  hideAuthError();
  const provider = new firebase.auth.GoogleAuthProvider();
  try{
    await auth.signInWithPopup(provider);
  }catch(err){
    showAuthError(friendlyError(err));
  }
});

/* ---- logout ---- */
logoutBtn.addEventListener("click", ()=>{
  auth.signOut();
});

/* ---- react to auth state ---- */
auth.onAuthStateChanged((user)=>{
  if(user){
    authScreen.style.display = "none";
    appRoot.classList.remove("hidden");
    fillProfile(user);
  } else {
    authScreen.style.display = "flex";
    appRoot.classList.add("hidden");
  }
});

function fillProfile(user){
  const name = user.displayName || (user.email ? user.email.split("@")[0] : "Guest");
  const nameEl = document.getElementById("profileName");
  const emailEl = document.getElementById("profileEmail");
  const avatarEl = document.getElementById("profileAvatar");
  if(nameEl) nameEl.textContent = name;
  if(emailEl) emailEl.textContent = user.email || "";
  if(avatarEl) avatarEl.textContent = name.charAt(0);
}