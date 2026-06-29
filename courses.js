import { initializeApp } from "https://www.gstatic.com/firebasejs/12.15.0/firebase-app.js";
import { 
  getAuth, 
  signInWithPopup,
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  signOut,
  onAuthStateChanged,
  GoogleAuthProvider
} from "https://www.gstatic.com/firebasejs/12.15.0/firebase-auth.js";
import { 
  getFirestore,
  collection,
  addDoc,
  getDocs,
  doc,
  getDoc,
  updateDoc,
  query,
  where,
  serverTimestamp
} from "https://www.gstatic.com/firebasejs/12.15.0/firebase-firestore.js";

// ===== FIREBASE - COURSES PROJECT =====
const firebaseConfig = {
  apiKey: "AIzaSyADgMZJdaaofiaxvfajuwisyvHsKAXG8SI",
  authDomain: "courses-7uz.firebaseapp.com",
  projectId: "courses-7uz",
  storageBucket: "courses-7uz.firebasestorage.app",
  messagingSenderId: "775497717786",
  appId: "1:775497717786:web:6ba565815cd79781e2d9a3",
  measurementId: "G-VB2V5S79RR"
};

const app = initializeApp(firebaseConfig);
const auth = getAuth(app);
const db = getFirestore(app);
const googleProvider = new GoogleAuthProvider();

// ===== COURSES DATA WITH REAL YOUTUBE VIDEOS =====
// ESLATMA: YouTube videolari embed qilingan - bu haqiqiy YouTube darslari
// Ba'zi videolar YouTube tomonidan embed qilishni bloklashi mumkin
const SAMPLE_COURSES = [
  {
    id: 1,
    title: "JavaScript To'liq Kurs",
    instructor: "freeCodeCamp",
    category: "dasturlash",
    description: "JavaScript asosidan to oxirigacha. DOM, API, Async/Await va zamonaviy ES6+ xususiyatlar. Bu freeCodeCamp YouTube kanalidan haqiqiy dars.",
    image: "🟨",
    lessons: 45,
    duration: "20 soat",
    progress: 0,
    videos: [
      { id: "PkZNo7MFNFg", title: "JS Full Course for Beginners (freeCodeCamp)", duration: "3:26:42" },
      { id: "W6NZfCO5SIk", title: "JavaScript Tutorial for Beginners (Programming with Mosh)", duration: "48 daqiqa" },
      { id: "Qqx_wzMmJCo", title: "JavaScript DOM Manipulation (Traversy Media)", duration: "1:09:03" }
    ],
    quiz: [
      { question: "JavaScript-ni qaysi yilda yaratilgan?", options: ["1993", "1995", "1997", "1999"], correct: 1 },
      { question: "console.log() nima uchun ishlatiladi?", options: ["Hisoblash", "Debug/Chiqarish", "Stil berish", "HTML yaratish"], correct: 1 }
    ]
  },
  {
    id: 2,
    title: "ChatGPT va AI Asoslari",
    instructor: "AI Uzbekistan / Various",
    category: "ai",
    description: "ChatGPT, Gemini va boshqa AI vositalarini o'rganing. Prompt engineering va AI bilan ishlash. YouTube'dagi mashhur AI darslari.",
    image: "🧠",
    lessons: 20,
    duration: "8 soat",
    progress: 0,
    videos: [
      { id: "JTxsNm9IdYU", title: "ChatGPT Tutorial - Complete Beginners Guide", duration: "39 daqiqa" },
      { id: "oc_8JOIiDqE", title: "Prompt Engineering Full Course (freeCodeCamp)", duration: "2:07:00" },
      { id: "qbIk7-JPB2c", title: "AI Tools Every Developer Should Know", duration: "52 daqiqa" }
    ],
    quiz: [
      { question: "ChatGPT qaysi kompaniya mahsuloti?", options: ["Google", "Meta", "OpenAI", "Microsoft"], correct: 2 },
      { question: "Prompt Engineering nima?", options: ["Kod yozish", "AI ga to'g'ri savol berish san'ati", "Dizayn qilish", "Server sozlash"], correct: 1 }
    ]
  },
  {
    id: 3,
    title: "Web Dizayn - HTML & CSS",
    instructor: "Kevin Powell / Traversy Media",
    category: "design",
    description: "HTML, CSS va responsive dizayn. Zamonaviy veb-sayt yaratishni o'rganing. YouTube'dagi eng mashhur web dizayn darslari.",
    image: "🎨",
    lessons: 38,
    duration: "18 soat",
    progress: 25,
    videos: [
      { id: "qz0aGYrrlhU", title: "HTML Tutorial for Beginners (Programming with Mosh)", duration: "1:01:39" },
      { id: "OXGznpKZ_sA", title: "CSS Full Course (Kevin Powell)", duration: "11:38:25" },
      { id: "srvUrASNj0s", title: "Flexbox in 15 Minutes (Web Dev Simplified)", duration: "15 daqiqa" }
    ],
    quiz: [
      { question: "CSS-da flex container uchun qaysi xususiyat ishlatiladi?", options: ["display: grid", "display: flex", "display: block", "display: inline"], correct: 1 }
    ]
  },
  {
    id: 4,
    title: "React Framework",
    instructor: "Traversy Media / freeCodeCamp",
    category: "dasturlash",
    description: "React framework-ni o'rganing va interactive web apps yarating. Hooks, Context, Router. YouTube'dagi eng yaxshi React darslari.",
    image: "⚛️",
    lessons: 52,
    duration: "25 soat",
    progress: 0,
    videos: [
      { id: "w7ejDZ8SWv8", title: "React JS Crash Course (Traversy Media)", duration: "1:48:48" },
      { id: "bMknfKXIFA8", title: "React Course - Full Tutorial (freeCodeCamp)", duration: "11:55:27" },
      { id: "4UZrsTqkcW4", title: "React Hooks Explained (freeCodeCamp)", duration: "1:08:13" }
    ],
    quiz: [
      { question: "React-da state o'zgarganda nima bo'ladi?", options: ["Sahifa to'liq yangilanadi", "Faqat o'zgargan qism yangilanadi", "Hech narsa bo'lmaydi", "Xatolik chiqadi"], correct: 1 }
    ]
  },
  {
    id: 5,
    title: "Python Dasturlash",
    instructor: "freeCodeCamp / Mosh",
    category: "dasturlash",
    description: "Python dasturlash tilini asosidan o'rganing. Ma'lumotlar tahlili, avtomatlashtirish. YouTube'dagi eng mashhur Python darslari.",
    image: "🐍",
    lessons: 60,
    duration: "28 soat",
    progress: 0,
    videos: [
      { id: "rfscVS0vtbw", title: "Learn Python - Full Course (freeCodeCamp)", duration: "4:26:51" },
      { id: "HGOBQPFzWKo", title: "Python Beginner Tutorial (Programming with Mosh)", duration: "6:14:07" },
      { id: "_uQrJ0TkZlc", title: "Python Full Course for Beginners (Tech with Tim)", duration: "6:27:03" }
    ],
    quiz: [
      { question: "Python-da ro'yxat (list) qanday belgilanadi?", options: ["{1, 2, 3}", "[1, 2, 3]", "(1, 2, 3)", "<1, 2, 3>"], correct: 1 }
    ]
  },
  {
    id: 6,
    title: "Machine Learning Asoslari",
    instructor: "freeCodeCamp / Stanford",
    category: "ai",
    description: "Supervised, unsupervised learning. Neural networks, model training. YouTube'dagi eng yaxshi ML darslari.",
    image: "🔬",
    lessons: 55,
    duration: "30 soat",
    progress: 0,
    videos: [
      { id: "NWONeJKn9Kc", title: "Machine Learning Full Course (freeCodeCamp)", duration: "9:52:19" },
      { id: "ukzFI9rgwfU", title: "Machine Learning for Beginners (freeCodeCamp)", duration: "2:17:49" },
      { id: "GwIo3gDZCVQ", title: "Deep Learning Crash Course (freeCodeCamp)", duration: "1:25:39" }
    ],
    quiz: [
      { question: "Machine Learning-da 'overfitting' nima?", options: ["Model juda yaxshi ishlaydi", "Model train ma'lumotini yodlab qoladi", "Model tez ishlaydi", "Xatolik bo'lmaydi"], correct: 1 }
    ]
  },
  {
    id: 7,
    title: "UI/UX Dizayn va Figma",
    instructor: "DesignCourse / Flux Academy",
    category: "design",
    description: "Figma, dizayn prinsiplari, foydalanuvchi tajribasi. YouTube'dagi professional UI/UX darslari.",
    image: "🎯",
    lessons: 48,
    duration: "24 soat",
    progress: 75,
    videos: [
      { id: "c9Wg6Cb_YlU", title: "UI Design Tutorial for Beginners (DesignCourse)", duration: "1:07:04" },
      { id: "FM0jHjNz33M", title: "Figma UI UX Design Tutorial (freeCodeCamp)", duration: "2:29:48" },
      { id: "II-6dDzc-80", title: "UX Design Fundamentals (Google)", duration: "1:03:01" }
    ],
    quiz: [
      { question: "UI va UX farqi nima?", options: ["Bir xil narsa", "UI - ko'rinish, UX - foydalanuvchi tajribasi", "UI - foydalanuvchi, UX - interfeys", "Farqi yo'q"], correct: 1 }
    ]
  },
  {
    id: 8,
    title: "Git va GitHub",
    instructor: "Traversy Media / freeCodeCamp",
    category: "dasturlash",
    description: "Version control, branch, merge, pull request. Jamoaviy ishlash uchun Git. YouTube'dagi eng yaxshi Git darslari.",
    image: "🔀",
    lessons: 25,
    duration: "10 soat",
    progress: 0,
    videos: [
      { id: "RGOj5yH7evk", title: "Git and GitHub Crash Course (Traversy Media)", duration: "1:08:29" },
      { id: "8JJ101D3knE", title: "Git Tutorial for Beginners (Programming with Mosh)", duration: "1:30:14" },
      { id: "DVRQoVRzMIY", title: "GitHub Actions Tutorial (TechWorld with Nana)", duration: "2:05:40" }
    ],
    quiz: [
      { question: "Git-da yangi branch yaratish uchun qaysi buyruq?", options: ["git new branch", "git branch <name>", "git create <name>", "git start <name>"], correct: 1 }
    ]
  }
];

let currentUser = null;
let enrolledCourses = [];
let currentCourse = null;
let currentVideoIndex = 0;

// ===== AUTH FUNCTIONS =====

// Google kirish - popup usuli
async function loginGoogle() {
  try {
    const result = await signInWithPopup(auth, googleProvider);
    await saveUserToDb(result.user);
    closeLoginModal();
  } catch (error) {
    console.error("Google Login xatoligi:", error);
    if (error.code === "auth/popup-blocked") {
      alert("❌ Popup bloklandi! Brauzering popup ruxsatini yoqing.");
    } else if (error.code === "auth/cancelled-popup-request") {
      // Foydalanuvchi o'zi yopdi - xatolik ko'rsatmaslik
    } else {
      alert("❌ Google bilan kirish xatoligi: " + error.message);
    }
  }
}

// Email / Parol kirish
async function loginEmail() {
  const emailVal = document.getElementById("email").value.trim();
  const passwordVal = document.getElementById("password").value;

  if (!emailVal || !passwordVal) {
    alert("Email va parolni kiriting!");
    return;
  }
  if (passwordVal.length < 6) {
    alert("Parol kamida 6 ta belgidan iborat bo'lishi kerak!");
    return;
  }

  const btn = document.querySelector(".auth-btn");
  btn.textContent = "Kirilmoqda...";
  btn.disabled = true;

  try {
    let user;
    try {
      // Avval mavjud akkaunt bilan kirish
      const result = await signInWithEmailAndPassword(auth, emailVal, passwordVal);
      user = result.user;
      console.log("✅ Mavjud akkaunt bilan kirildi");
    } catch (err) {
      // Akkaunt yo'q yoki parol noto'g'ri
      if (
        err.code === "auth/user-not-found" ||
        err.code === "auth/invalid-credential" ||
        err.code === "auth/invalid-email"
      ) {
        // Yangi akkaunt yaratish
        const result = await createUserWithEmailAndPassword(auth, emailVal, passwordVal);
        user = result.user;
        console.log("✅ Yangi akkaunt yaratildi");
      } else {
        throw err;
      }
    }
    await saveUserToDb(user, emailVal);
    closeLoginModal();
  } catch (error) {
    console.error("Email Login xatoligi:", error);
    let msg = "Kirish xatoligi!";
    if (error.code === "auth/wrong-password") msg = "❌ Parol noto'g'ri!";
    else if (error.code === "auth/too-many-requests") msg = "❌ Ko'p urinish! Keyinroq qaytib keling.";
    else if (error.code === "auth/network-request-failed") msg = "❌ Internet aloqasi yo'q!";
    else msg = "❌ " + error.message;
    alert(msg);
  } finally {
    btn.textContent = "Kirish / Ro'yxatdan o'tish";
    btn.disabled = false;
  }
}

async function saveUserToDb(user, email = null) {
  try {
    const userRef = doc(db, "users", user.uid);
    const snap = await getDoc(userRef);
    if (!snap.exists()) {
      await addDoc(collection(db, "users"), {
        uid: user.uid,
        email: email || user.email,
        displayName: user.displayName || (email ? email.split("@")[0] : "User"),
        enrolledCourses: [],
        createdAt: serverTimestamp(),
        lastLogin: serverTimestamp()
      });
    } else {
      await updateDoc(userRef, { lastLogin: serverTimestamp() });
    }
  } catch (err) {
    console.warn("DB saqlash:", err.message);
  }
}

function logout() {
  signOut(auth).then(() => {
    currentUser = null;
    enrolledCourses = [];
    updateNavAuth();
    renderCourses("all");
  });
}

// ===== MODAL FUNCTIONS =====
function openLoginModal() {
  document.getElementById("auth-modal").classList.remove("hidden");
}

function closeLoginModal() {
  document.getElementById("auth-modal").classList.add("hidden");
}

// ===== NAV AUTH UPDATE =====
function updateNavAuth() {
  const loginBtn = document.getElementById("nav-login-btn");
  const logoutBtn = document.getElementById("nav-logout-btn");
  const avatar = document.getElementById("user-avatar");

  if (currentUser) {
    loginBtn.style.display = "none";
    logoutBtn.style.display = "inline-block";
    avatar.style.display = "flex";
    avatar.textContent = (currentUser.displayName || currentUser.email || "U")[0].toUpperCase();
  } else {
    loginBtn.style.display = "inline-block";
    logoutBtn.style.display = "none";
    avatar.style.display = "none";
  }
}

// ===== LOAD USER DATA =====
async function loadUserData() {
  if (!currentUser) return;
  try {
    const q = query(collection(db, "users"), where("uid", "==", currentUser.uid));
    const snap = await getDocs(q);
    if (!snap.empty) {
      enrolledCourses = snap.docs[0].data().enrolledCourses || [];
    }
    updateNavAuth();
    renderCourses("all");
  } catch (error) {
    console.error("Ma'lumot yuklash xatoligi:", error);
    updateNavAuth();
    renderCourses("all");
  }
}

// ===== COURSE FUNCTIONS =====
function renderCourses(category) {
  const grid = document.getElementById("courses-grid");
  let filtered = SAMPLE_COURSES;
  if (category !== "all") {
    filtered = SAMPLE_COURSES.filter(c => c.category === category);
  }

  document.querySelectorAll(".filter-btn").forEach(btn => btn.classList.remove("active"));
  const activeBtn = document.querySelector(`.filter-btn[data-cat="${category}"]`);
  if (activeBtn) activeBtn.classList.add("active");

  grid.innerHTML = filtered.map(course => `
    <div class="course-card" onclick="openCourseModal(${course.id})">
      <div class="course-image">
        <span class="course-emoji">${course.image}</span>
        <span class="course-cat-badge">${getCategoryLabel(course.category)}</span>
      </div>
      <div class="course-content">
        <h3 class="course-title">${course.title}</h3>
        <p class="course-instructor">👨‍🏫 ${course.instructor}</p>
        <div class="course-meta">
          <div class="meta-item">📹 <strong>${course.lessons}</strong> dars</div>
          <div class="meta-item">⏱️ <strong>${course.duration}</strong></div>
        </div>
        <div class="course-progress">
          <div class="progress-bar">
            <div class="progress-fill" style="width: ${course.progress}%"></div>
          </div>
          <div class="progress-text">Progress: ${course.progress}%</div>
        </div>
        <button class="enroll-btn ${enrolledCourses.includes(course.id) ? 'enrolled' : ''}"
          onclick="enrollCourse(event, ${course.id})">
          ${enrolledCourses.includes(course.id) ? "✓ Ro'yxatdan o'tgan" : "Ro'yxatdan o'tish"}
        </button>
      </div>
    </div>
  `).join("");
}

function getCategoryLabel(cat) {
  const labels = { ai: "🤖 AI", dasturlash: "💻 Dasturlash", design: "🎨 Dizayn" };
  return labels[cat] || cat;
}

function filterCourses(category) {
  renderCourses(category);
}

function openCourseModal(courseId) {
  currentCourse = SAMPLE_COURSES.find(c => c.id === courseId);
  if (!currentCourse) return;

  currentVideoIndex = 0;
  document.getElementById("course-modal").classList.remove("hidden");
  document.getElementById("modal-title").textContent = currentCourse.title;
  document.getElementById("course-description").textContent = currentCourse.description;

  renderVideoList();
  loadVideo(0);
  renderQuiz();
  renderForum();
  showTab_internal("video");
}

function renderVideoList() {
  const list = document.getElementById("video-list");
  list.innerHTML = currentCourse.videos.map((v, i) => `
    <div class="video-item ${i === currentVideoIndex ? 'active' : ''}" onclick="loadVideo(${i})">
      <span class="video-num">${i + 1}</span>
      <div class="video-info">
        <div class="video-item-title">${v.title}</div>
        <div class="video-item-dur">⏱ ${v.duration}</div>
      </div>
      <span class="play-icon">▶</span>
    </div>
  `).join("");
}

function loadVideo(index) {
  currentVideoIndex = index;
  const video = currentCourse.videos[index];
  const iframe = document.getElementById("video-player");
  // privacy-enhanced rejim va embed ruxsati uchun nocookie domain
  iframe.src = `https://www.youtube-nocookie.com/embed/${video.id}?rel=0&modestbranding=1`;

  document.querySelectorAll(".video-item").forEach((el, i) => {
    el.classList.toggle("active", i === index);
  });
}

function renderQuiz() {
  const container = document.getElementById("quiz-container");
  if (!currentCourse.quiz.length) {
    container.innerHTML = `<p style="color: var(--muted); text-align: center; padding: 2rem;">Bu kurs uchun hozircha test mavjud emas.</p>`;
    return;
  }
  container.innerHTML = currentCourse.quiz.map((q, i) => `
    <div class="quiz-question">
      <div class="quiz-question-text">Savol ${i + 1}: ${q.question}</div>
      <div class="quiz-options">
        ${q.options.map((opt, j) => `
          <div class="quiz-option" onclick="selectAnswer(${i}, ${j})">${opt}</div>
        `).join("")}
      </div>
    </div>
  `).join("");
}

function renderForum() {
  document.getElementById("forum-posts").innerHTML = `
    <div class="forum-post">
      <div class="post-author">💬 O'quvchi</div>
      <div class="post-content">Bu kursni o'rganish juda foydali edi!</div>
      <div class="post-time">2 soat oldin</div>
    </div>
  `;
}

function closeCourseModal() {
  document.getElementById("course-modal").classList.add("hidden");
  const iframe = document.getElementById("video-player");
  iframe.src = "";
}

function showTab(tabName) {
  showTab_internal(tabName);
}

function showTab_internal(tabName) {
  ["video", "quiz", "forum"].forEach(t => {
    const el = document.getElementById("tab-" + t);
    if (el) el.style.display = t === tabName ? "block" : "none";
  });
  document.querySelectorAll(".modal-tab").forEach(t => {
    t.classList.toggle("active", t.dataset.tab === tabName);
  });
}

function selectAnswer(questionIndex, optionIndex) {
  const options = document.querySelectorAll(`.quiz-question:nth-child(${questionIndex + 1}) .quiz-option`);
  options.forEach(opt => opt.classList.remove("selected"));
  options[optionIndex].classList.add("selected");
}

function submitQuiz() {
  let correct = 0;
  const total = currentCourse.quiz.length;
  currentCourse.quiz.forEach((q, i) => {
    const selected = document.querySelector(`.quiz-question:nth-child(${i + 1}) .quiz-option.selected`);
    if (selected) {
      const idx = [...selected.parentElement.children].indexOf(selected);
      if (idx === q.correct) correct++;
    }
  });
  alert(`✅ Natija: ${correct}/${total} to'g'ri javob!`);
}

function postComment() {
  const input = document.getElementById("forum-input");
  const text = input.value.trim();
  if (!text) return;

  const container = document.getElementById("forum-posts");
  const post = document.createElement("div");
  post.className = "forum-post";
  post.innerHTML = `
    <div class="post-author">👤 ${currentUser ? (currentUser.displayName || currentUser.email || "Siz") : "Mehmon"}</div>
    <div class="post-content">${text}</div>
    <div class="post-time">Hozir</div>
  `;
  container.insertBefore(post, container.firstChild);
  input.value = "";
}

async function enrollCourse(e, courseId) {
  e.stopPropagation();

  if (!currentUser) {
    openLoginModal();
    return;
  }

  if (!enrolledCourses.includes(courseId)) {
    enrolledCourses.push(courseId);
    try {
      const q = query(collection(db, "users"), where("uid", "==", currentUser.uid));
      const snap = await getDocs(q);
      if (!snap.empty) {
        await updateDoc(snap.docs[0].ref, {
          enrolledCourses: enrolledCourses,
          lastUpdated: serverTimestamp()
        });
      }
      renderCourses("all");
      alert("✅ Kursga muvaffaqiyatli ro'yxatdan o'tdingiz!");
    } catch (error) {
      console.error("Enroll xatoligi:", error);
      alert("⚠️ Ro'yxatdan o'tishda xatolik");
    }
  }
}

function scrollToCourses() {
  document.getElementById("courses-section").scrollIntoView({ behavior: "smooth" });
}

// ===== AUTH STATE LISTENER =====
onAuthStateChanged(auth, async (user) => {
  currentUser = user;
  if (user) {
    await loadUserData();
    closeLoginModal();
  } else {
    updateNavAuth();
    renderCourses("all");
  }
});

// ===== GLOBAL EXPORTS =====
window.loginGoogle = loginGoogle;
window.loginEmail = loginEmail;
window.logout = logout;
window.openLoginModal = openLoginModal;
window.closeLoginModal = closeLoginModal;
window.openCourseModal = openCourseModal;
window.closeCourseModal = closeCourseModal;
window.showTab = showTab;
window.loadVideo = loadVideo;
window.selectAnswer = selectAnswer;
window.submitQuiz = submitQuiz;
window.postComment = postComment;
window.enrollCourse = enrollCourse;
window.filterCourses = filterCourses;
window.scrollToCourses = scrollToCourses;

console.log("🎓 Courses.uz loaded - Google redirect mode!");
