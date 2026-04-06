/**
 * JEGADESH PORTFOLIO — script.js
 * Features: Typing effect, Scroll Reveal, Progress Bar,
 *           Active Nav, Skill Bars, Back-to-top,
 *           Firebase Firestore Contact Form
 *
 * ── HOW TO CONNECT YOUR FIREBASE PROJECT ────────────
 *  1. Go to https://console.firebase.google.com
 *  2. Create / open your project
 *  3. Click the </> (Web) icon to register a Web App
 *  4. Copy the firebaseConfig values shown and paste
 *     them into the firebaseConfig object below
 *  5. In Firebase Console → Firestore Database
 *     → Create database (start in test mode for dev)
 *  6. Open index.html with type="module" on this script
 *     (already set — just open index.html in a browser)
 * ────────────────────────────────────────────────────
 */

// =====================================================
// FIREBASE IMPORTS  (CDN ESM — no build tool needed)
// =====================================================
import { initializeApp } from
  "https://www.gstatic.com/firebasejs/10.12.2/firebase-app.js";

import {
  getFirestore,
  collection,
  addDoc,
  serverTimestamp
} from "https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore.js";

// =====================================================
// FIREBASE CONFIG  ← paste YOUR values here
// =====================================================
const firebaseConfig = {
apiKey: "AIzaSyA-ud08ZEbktNHl-6X0M7CSb5W8E-hhuuo",
  authDomain: "portfolio-2ce84.firebaseapp.com",
  projectId: "portfolio-2ce84",
  storageBucket: "portfolio-2ce84.firebasestorage.app",
  messagingSenderId: "457036388490",
  appId: "1:457036388490:web:a6d9953295eaa932c33573"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);

// Initialize Firestore database
const db = getFirestore(app);

// =====================================================
// 1. TYPING EFFECT
// =====================================================
const typingEl    = document.getElementById('typing-text');
const typingWords = [
  'Full Stack Developer',
  'Frontend Engineer',
  'Backend Developer',
  'UI/UX Enthusiast',
  'Problem Solver'
];
let wordIndex = 0, charIndex = 0, isDeleting = false;

function type() {
  const currentWord = typingWords[wordIndex];

  if (isDeleting) {
    typingEl.textContent = currentWord.substring(0, charIndex - 1);
    charIndex--;
  } else {
    typingEl.textContent = currentWord.substring(0, charIndex + 1);
    charIndex++;
  }

  let delay = isDeleting ? 60 : 110;

  if (!isDeleting && charIndex === currentWord.length) {
    delay = 1800; isDeleting = true;
  } else if (isDeleting && charIndex === 0) {
    isDeleting = false;
    wordIndex  = (wordIndex + 1) % typingWords.length;
    delay      = 300;
  }
  setTimeout(type, delay);
}

window.addEventListener('load', () => { setTimeout(type, 1400); });

// =====================================================
// 2. SCROLL PROGRESS BAR
// =====================================================
const progressBar = document.getElementById('scroll-progress');

window.addEventListener('scroll', () => {
  const scrollTop = window.scrollY;
  const docHeight = document.documentElement.scrollHeight - window.innerHeight;
  progressBar.style.width = ((scrollTop / docHeight) * 100) + '%';
});

// =====================================================
// 3. STICKY NAVBAR
// =====================================================
const navbar = document.getElementById('navbar');

window.addEventListener('scroll', () => {
  navbar.classList.toggle('scrolled', window.scrollY > 60);
});

// =====================================================
// 4. ACTIVE NAV LINK
// =====================================================
const sections = document.querySelectorAll('section[id]');
const navLinks  = document.querySelectorAll('#navMenu .nav-link');

function highlightNav() {
  const scrollPos = window.scrollY + 100;
  sections.forEach(section => {
    const top    = section.offsetTop;
    const height = section.offsetHeight;
    const id     = section.getAttribute('id');
    if (scrollPos >= top && scrollPos < top + height) {
      navLinks.forEach(link => {
        link.classList.remove('active');
        if (link.getAttribute('href') === '#' + id) link.classList.add('active');
      });
    }
  });
}
window.addEventListener('scroll', highlightNav);
window.addEventListener('load',   highlightNav);

// =====================================================
// 5. SCROLL REVEAL
// =====================================================
const revealEls = document.querySelectorAll('.reveal');

function revealOnScroll() {
  revealEls.forEach(el => {
    if (el.getBoundingClientRect().top < window.innerHeight - 80) {
      el.classList.add('visible');
      triggerSkillBars(el);
    }
  });
}
window.addEventListener('scroll', revealOnScroll);
window.addEventListener('load',   revealOnScroll);

// =====================================================
// 6. SKILL PROGRESS BARS
// =====================================================
let skillsAnimated = false;

function triggerSkillBars(el) {
  if (!skillsAnimated && el.closest('#about')) {
    skillsAnimated = true;
    document.querySelectorAll('.skill-fill').forEach(bar => {
      setTimeout(() => {
        bar.style.width = bar.getAttribute('data-width') + '%';
      }, 200);
    });
  }
}

// =====================================================
// 7. BACK TO TOP
// =====================================================
const backToTopBtn = document.getElementById('back-to-top');

window.addEventListener('scroll', () => {
  backToTopBtn.classList.toggle('visible', window.scrollY > 400);
});
backToTopBtn.addEventListener('click', () => {
  window.scrollTo({ top: 0, behavior: 'smooth' });
});

// =====================================================
// 8. SMOOTH SCROLL (all anchor links)
// =====================================================
document.querySelectorAll('a[href^="#"]').forEach(anchor => {
  anchor.addEventListener('click', function (e) {
    const targetId = this.getAttribute('href');
    if (targetId === '#') return;
    const target = document.querySelector(targetId);
    if (target) {
      e.preventDefault();
      window.scrollTo({
        top: target.getBoundingClientRect().top + window.scrollY - navbar.offsetHeight,
        behavior: 'smooth'
      });
      const navMenu = document.getElementById('navMenu');
      if (navMenu.classList.contains('show'))
        document.querySelector('.navbar-toggler').click();
    }
  });
});

// =====================================================
// 9. CONTACT FORM  ←  FIREBASE FIRESTORE
// ─────────────────────────────────────────────────────
//  Collection : "contacts"
//  Fields saved each time the form is submitted:
//    • name      — sender's full name
//    • email     — sender's email address
//    • subject   — subject line
//    • message   — message body
//    • timestamp — auto server timestamp (Firestore)
// =====================================================

const sendBtn   = document.getElementById('send-btn');
const formAlert = document.getElementById('form-success');

sendBtn.addEventListener('click', async () => {

  // Read form field values
  const name    = document.getElementById('f-name').value.trim();
  const email   = document.getElementById('f-email').value.trim();
  const subject = document.getElementById('f-subject').value.trim();
  const message = document.getElementById('f-message').value.trim();

  // ── Client-side validation ──
  if (!name || !email || !message) {
    showFormAlert('warning', '⚠️ Please fill in Name, Email and Message.');
    shake(sendBtn);
    return;
  }
  if (!isValidEmail(email)) {
    showFormAlert('warning', '⚠️ Please enter a valid email address.');
    shake(sendBtn);
    return;
  }

  // ── Show loading state ──
  sendBtn.disabled  = true;
  sendBtn.innerHTML = '<span class="spinner"></span> Sending…';

  try {

    // ── Write document to Firestore "contacts" collection ──
    const docRef = await addDoc(collection(db, 'contacts'), {
      name:      name,              // field: name
      email:     email,             // field: email
      subject:   subject || '—',    // field: subject  (optional)
      message:   message,           // field: message
      timestamp: serverTimestamp()  // field: timestamp (server-side)
    });

    console.log('%c✅ Message saved! Doc ID: ' + docRef.id,
      'color:#4caf50;font-weight:bold;');

    // ── Success state ──
    sendBtn.innerHTML        = '<i class="bi bi-check2 me-2"></i>Sent Successfully!';
    sendBtn.style.background = 'linear-gradient(135deg,#47a248,#4caf50)';
    showFormAlert('success', '✅ Your message has been sent! I\'ll get back to you soon.');

    // ── Reset everything after 4 s ──
    setTimeout(() => {
      ['f-name', 'f-email', 'f-subject', 'f-message']
        .forEach(id => { document.getElementById(id).value = ''; });
      sendBtn.innerHTML        = '<i class="bi bi-send-fill me-2"></i>Send Message';
      sendBtn.style.background = '';
      sendBtn.disabled         = false;
      formAlert.classList.add('d-none');
    }, 4000);

  } catch (err) {

    // ── Error state ──
    console.error('Firestore error:', err);
    showFormAlert('error', '❌ Something went wrong. Please try again.');
    sendBtn.innerHTML = '<i class="bi bi-send-fill me-2"></i>Send Message';
    sendBtn.disabled  = false;

  }
});

// ── Utility: show styled alert in the form ──
function showFormAlert(type, msg) {
  const styles = {
    success: { bg: 'rgba(71,162,72,0.15)',  border: 'rgba(71,162,72,0.35)',  color: '#4caf50' },
    warning: { bg: 'rgba(255,193,7,0.12)',  border: 'rgba(255,193,7,0.3)',   color: '#ffc107' },
    error:   { bg: 'rgba(220,53,69,0.12)',  border: 'rgba(220,53,69,0.35)',  color: '#f87171' }
  };
  const s = styles[type] || styles.warning;
  formAlert.textContent         = msg;
  formAlert.style.background    = s.bg;
  formAlert.style.borderColor   = s.border;
  formAlert.style.color         = s.color;
  formAlert.classList.remove('d-none');

  if (type !== 'success') {
    setTimeout(() => { formAlert.classList.add('d-none'); }, 3500);
  }
}

// ── Utility: email validator ──
function isValidEmail(email) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}

// ── Utility: shake animation ──
function shake(el) {
  el.style.animation = 'none';
  void el.offsetHeight;
  el.style.animation = 'shake 0.4s ease';
  setTimeout(() => { el.style.animation = ''; }, 500);
}

// ── Inject keyframes (shake + spinner) ──
const extraStyles = document.createElement('style');
extraStyles.textContent = `
  @keyframes shake {
    0%,100% { transform: translateX(0); }
    20%     { transform: translateX(-8px); }
    40%     { transform: translateX(8px); }
    60%     { transform: translateX(-5px); }
    80%     { transform: translateX(5px); }
  }
  .spinner {
    display: inline-block;
    width: 16px; height: 16px;
    border: 2px solid rgba(19,20,14,0.3);
    border-top-color: var(--onyx, #13140e);
    border-radius: 50%;
    animation: spinAnim 0.7s linear infinite;
    vertical-align: middle;
    margin-right: 8px;
  }
  @keyframes spinAnim { to { transform: rotate(360deg); } }
`;
document.head.appendChild(extraStyles);

// =====================================================
// 10. 3D TILT — hero avatar
// =====================================================
const avatarCard = document.querySelector('.avatar-card');
const hero3dWrap = document.querySelector('.hero-3d-wrapper');

if (hero3dWrap) {
  hero3dWrap.addEventListener('mousemove', (e) => {
    const rect = hero3dWrap.getBoundingClientRect();
    const dx = (e.clientX - rect.left - rect.width  / 2) / (rect.width  / 2);
    const dy = (e.clientY - rect.top  - rect.height / 2) / (rect.height / 2);
    if (avatarCard)
      avatarCard.style.transform =
        `translate(-50%,-50%) perspective(600px) rotateY(${dx*12}deg) rotateX(${-dy*12}deg)`;
  });
  hero3dWrap.addEventListener('mouseleave', () => {
    if (avatarCard) avatarCard.style.transform = 'translate(-50%,-50%)';
  });
}

// =====================================================
// 11. 3D TILT — service cards
// =====================================================
document.querySelectorAll('.service-card').forEach(card => {
  card.addEventListener('mousemove', (e) => {
    const rect = card.getBoundingClientRect();
    const dx = (e.clientX - rect.left - rect.width  / 2) / (rect.width  / 2);
    const dy = (e.clientY - rect.top  - rect.height / 2) / (rect.height / 2);
    card.style.transform =
      `translateY(-8px) perspective(600px) rotateY(${dx*5}deg) rotateX(${-dy*5}deg)`;
  });
  card.addEventListener('mouseleave', () => { card.style.transform = ''; });
});

// =====================================================
// 12. PARALLAX — background shapes
// =====================================================
const bgShapes = document.querySelectorAll('.shape');

window.addEventListener('scroll', () => {
  const scrollY = window.scrollY;
  bgShapes.forEach((shape, i) => {
    shape.style.transform = `translateY(${scrollY * (0.04 + i * 0.02)}px)`;
  });
});

// Dev console greeting
console.log('%c👋 Hey there, fellow dev!',
  'font-size:18px;font-weight:bold;color:#9da33d;');
console.log('%cPortfolio by Jegadesh J — jegadesh145@gmail.com',
  'font-size:13px;color:#dedacf;');
