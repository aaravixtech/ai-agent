/* =========================================================
   app.js – page logic: home, lessons, progress, robot chatbot.
   Content comes from lessons.js (LESSONS and ART).
   ========================================================= */
(function () {
  'use strict';

  const $ = (sel, root = document) => root.querySelector(sel);
  const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

  /* ---------- CONFIG ----------
     To connect a real AI service, put your own backend URL here.
     The page will POST { message, context } and expect JSON { reply }.
     Never put an API key in this file; keep it on your server.
     Leave it empty to use the built-in placeholder tutor (works offline). */
  const AI_ENDPOINT = '';

  /* ---------- Saved progress (stays in this browser) ---------- */
  const STORE_KEY = 'storytutor.progress.v1';
  let progress = loadProgress();
  function loadProgress() { try { return JSON.parse(localStorage.getItem(STORE_KEY)) || {}; } catch (e) { return {}; } }
  function saveProgress() { try { localStorage.setItem(STORE_KEY, JSON.stringify(progress)); } catch (e) { /* private mode */ } }

  /* ---------- App state ---------- */
  const state = {
    lesson: null,        // lesson currently open (or null on the home page)
    step: 0,             // 0..scenes-1 = story, then recap, then quiz questions, then results
    checked: false,      // has the current question been answered correctly?
    firstTry: true,      // for quiz scoring
    score: 0,
    confusion: {}        // how many times the student said "confused" for each scene
  };

  /* =========================================================
     VIEWS
     ========================================================= */
  function showView(name) {
    document.querySelectorAll('.view').forEach(v => v.classList.toggle('active', v.id === name));
    window.scrollTo(0, 0);
  }

  function goHome() {
    stopSpeech();
    state.lesson = null;
    renderHome();
    showView('home');
  }

  function renderHome() {
    $('#lessonGrid').innerHTML = LESSONS.map(l => {
      const p = progress[l.id];
      const badge = p && p.done
        ? `<span class="badge done">✅ Done · ${p.best}/${p.total}</span>`
        : '<span class="badge">New</span>';
      return `<button class="lesson-card" style="--c:${l.color}" data-lesson="${l.id}">
        <span class="emoji">${l.emoji}</span>
        <span class="lc-title">${esc(l.title)}</span>
        <span class="lc-blurb">${esc(l.blurb)}</span>${badge}</button>`;
    }).join('');
    const done = LESSONS.filter(l => progress[l.id] && progress[l.id].done).length;
    $('#overallText').textContent = `${done} of ${LESSONS.length} lessons done`;
    $('#overallBar').style.width = (LESSONS.length ? done / LESSONS.length * 100 : 0) + '%';
  }

  /* =========================================================
     LESSON PLAYER
     Steps: [scene 1..N] → recap → [quiz 1..M] → results
     ========================================================= */
  function startLesson(id) {
    const lesson = LESSONS.find(l => l.id === id);
    if (!lesson) return;
    state.lesson = lesson;
    state.step = 0;
    state.score = 0;
    state.confusion = {};
    showView('lesson');
    renderStep();
  }

  const sceneArt = sc => (typeof sc.art === 'function' ? sc.art() : ART[sc.art]());
  const totalSteps = L => L.scenes.length + 1 + L.quiz.length;

  function renderStep() {
    const L = state.lesson, S = L.scenes.length, total = totalSteps(L), i = state.step;
    state.checked = false;
    state.firstTry = true;
    stopSpeech();

    $('#lessonTitle').textContent = `${L.emoji} ${L.title}`;
    $('#lessonBar').style.width = (i >= total ? 100 : Math.round((i + 1) / total * 100)) + '%';
    $('#lessonStepText').textContent = i >= total ? 'All done! 🎉' : `Step ${i + 1} of ${total}`;

    const body = $('#lessonBody');
    if (i < S) body.innerHTML = sceneHTML(L.scenes[i], i);
    else if (i === S) body.innerHTML = recapHTML(L);
    else if (i < total) body.innerHTML = quizHTML(L, i - S - 1);
    else body.innerHTML = resultsHTML(L);
    window.scrollTo(0, 0);
  }

  function optionsHTML(options) {
    return `<div class="options">${options.map((o, n) => `<button class="opt" data-opt="${n}">${esc(o)}</button>`).join('')}</div>
            <div class="feedback" id="fb" aria-live="polite"></div>`;
  }

  function navHTML(nextLabel) {
    return `<div class="nav"><button data-act="prev">← Back</button>
            <button class="primary" id="nextBtn" data-act="next" ${nextLabel.locked ? 'disabled' : ''}>${nextLabel.text}</button></div>`;
  }

  function sceneHTML(sc, i) {
    return `
      <span class="badge part">${esc(sc.part)} of the story</span>
      <h2>${esc(sc.title)}</h2>
      <div class="stage" id="stage">${sceneArt(sc)}
        <button class="replay" data-act="replay" aria-label="Replay animation">↻ Replay</button></div>
      <div class="card story">
        <p class="story-text">${esc(sc.story)}</p>
        <button class="ghost" data-act="speak">🔊 Read to me</button>
      </div>
      <div class="card plain">
        <h3>Small steps</h3>
        <ol>${sc.steps.map(s => `<li>${esc(s)}</li>`).join('')}</ol>
        <p style="margin-top:.8em"><strong>In plain words:</strong> ${esc(sc.plain)}</p>
      </div>
      <div class="card check">
        <h3>Quick check ✋</h3>
        <p>${esc(sc.check.q)}</p>
        ${optionsHTML(sc.check.options)}
      </div>
      ${navHTML({ text: 'Next →', locked: true })}`;
  }

  function recapHTML(L) {
    return `
      <span class="badge part">Recap</span>
      <h2>What we learned 🌟</h2>
      <div class="card"><ul class="recap-list">${L.recap.map(r => `<li>${esc(r)}</li>`).join('')}</ul>
        <button class="ghost" data-act="speak-recap">🔊 Read to me</button></div>
      <p>Great work! Now let's try a short quiz to see how much you remember.</p>
      ${navHTML({ text: 'Start the quiz →' })}`;
  }

  function quizHTML(L, n) {
    const q = L.quiz[n];
    return `
      <span class="badge part">Quiz · Question ${n + 1} of ${L.quiz.length}</span>
      <div class="card check"><h2>${esc(q.q)}</h2>${optionsHTML(q.options)}</div>
      ${navHTML({ text: n === L.quiz.length - 1 ? 'See my results →' : 'Next question →', locked: true })}`;
  }

  function resultsHTML(L) {
    const Q = L.quiz.length, stars = Math.max(1, Math.ceil(state.score / Q * 3));
    const prev = progress[L.id] || {};
    progress[L.id] = { done: true, best: Math.max(prev.best || 0, state.score), total: Q };
    saveProgress();
    const msg = state.score === Q ? 'Perfect! You are a star learner!' :
      state.score >= Q / 2 ? 'Well done! You learned a lot!' :
      'Good try! Reading the story again will help. You can do it!';
    return `
      <div class="card center">
        <div class="stars" aria-label="${stars} stars">${'⭐'.repeat(stars)}</div>
        <h2>You got ${state.score} out of ${Q}</h2>
        <p>${msg}</p>
      </div>
      <div class="card"><h3>Remember:</h3><ul class="recap-list">${L.recap.map(r => `<li>${esc(r)}</li>`).join('')}</ul></div>
      <div class="nav">
        <button data-act="retry">🔁 Try the quiz again</button>
        <button data-act="restart">📖 Hear the story again</button>
        <button class="primary" data-act="home">🏠 Home</button>
      </div>`;
  }

  function currentItem() {
    const L = state.lesson, S = L.scenes.length, i = state.step;
    if (i < S) return { item: L.scenes[i].check, quiz: false };
    if (i > S) return { item: L.quiz[i - S - 1], quiz: true };
    return null;
  }

  function answer(btn) {
    const cur = currentItem();
    if (!cur || state.checked) return;
    const n = Number(btn.dataset.opt), fb = $('#fb');
    if (n === cur.item.answer) {
      btn.classList.add('correct');
      state.checked = true;
      document.querySelectorAll('.opt').forEach(b => (b.disabled = true));
      fb.textContent = '🎉 Great job! ' + (cur.item.why || '');
      if (cur.quiz && state.firstTry) state.score++;
      $('#nextBtn').disabled = false;
    } else {
      btn.classList.add('wrong');
      btn.disabled = true;
      state.firstTry = false;
      fb.textContent = '🙂 Almost! Try again. Hint: ' + (cur.item.hint || cur.item.why || 'Think about the story.');
    }
  }

  // Click handling for everything inside the lesson body
  $('#lessonBody').addEventListener('click', e => {
    const b = e.target.closest('button');
    if (!b) return;
    if (b.dataset.opt !== undefined) return answer(b);
    const L = state.lesson, S = L.scenes.length;
    switch (b.dataset.act) {
      case 'next':
        state.step++;
        if (state.step === S + 1) state.score = 0;   // quiz begins
        renderStep(); break;
      case 'prev':
        if (state.step === 0) goHome(); else { state.step--; renderStep(); }
        break;
      case 'replay': {                                // re-insert the SVG so animations restart
        const stage = $('#stage'), sc = L.scenes[state.step];
        const old = stage.querySelector('svg'); if (old) old.remove();
        stage.insertAdjacentHTML('afterbegin', sceneArt(sc));
        break;
      }
      case 'speak': speak(L.scenes[state.step].story); break;
      case 'speak-recap': speak(L.recap.join(' ')); break;
      case 'retry': state.step = S + 1; state.score = 0; renderStep(); break;
      case 'restart': state.step = 0; renderStep(); break;
      case 'home': goHome(); break;
    }
  });

  /* ---------- Read-aloud (uses the browser's built-in voice) ---------- */
  function speak(text) {
    if (!('speechSynthesis' in window)) return;
    window.speechSynthesis.cancel();
    const u = new SpeechSynthesisUtterance(text.replace(/[^\w\s.,!?'-]/g, ''));
    u.rate = 0.9;
    window.speechSynthesis.speak(u);
  }
  function stopSpeech() { if ('speechSynthesis' in window) window.speechSynthesis.cancel(); }

  /* =========================================================
     CHATBOT
     ========================================================= */
  const chat = $('#chat'), log = $('#chatLog'), chatInput = $('#chatInput');
  let greeted = false;

  function openChat() {
    chat.classList.add('open');
    $('#launcher').style.display = 'none';
    if (!greeted) {
      greeted = true;
      addMsg('bot', "Hi, I'm Robo! 🤖 I love helping you learn. Ask me anything, or pick a story to start. If something is confusing, just tell me and I'll explain it another way.", lessonChips());
    }
    setTimeout(() => chatInput.focus(), 50);
  }
  function closeChat() {
    chat.classList.remove('open');
    $('#launcher').style.display = '';
  }

  function addMsg(who, text, chips) {
    const div = document.createElement('div');
    div.className = 'msg ' + who;
    div.textContent = text;
    if (chips && chips.length) {
      const wrap = document.createElement('div');
      wrap.className = 'chips';
      chips.forEach(c => {
        const b = document.createElement('button');
        b.textContent = c.label;
        b.addEventListener('click', c.run);
        wrap.appendChild(b);
      });
      div.appendChild(wrap);
    }
    log.appendChild(div);
    log.scrollTop = log.scrollHeight;
    return div;
  }

  async function sendUser(text) {
    text = text.trim();
    if (!text) return;
    addMsg('user', text);
    const typing = addMsg('bot', '');
    typing.classList.add('typing');
    typing.innerHTML = '<span></span><span></span><span></span>';
    const reply = await askAI(text);
    await new Promise(r => setTimeout(r, 450));      // small pause so it feels natural
    typing.remove();
    addMsg('bot', reply.text, reply.chips);
  }

  /* askAI: the ONE place to connect a real AI model.
     If AI_ENDPOINT is set, we call it; if anything fails we fall back to the placeholder tutor. */
  async function askAI(message) {
    if (AI_ENDPOINT) {
      try {
        const res = await fetch(AI_ENDPOINT, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ message, context: chatContext() })
        });
        if (res.ok) {
          const data = await res.json();
          if (data && data.reply) return { text: data.reply, chips: [] };
        }
      } catch (e) { /* fall through to the local tutor */ }
    }
    return localTutor(message);
  }

  // What the AI should know about where the student is right now.
  function chatContext() {
    const sc = currentScene();
    return {
      lesson: state.lesson ? state.lesson.title : null,
      scene: sc ? sc.title : null,
      style: 'Use simple, short, encouraging sentences for young learners. Use everyday examples.'
    };
  }

  function currentScene() {
    if (!state.lesson) return null;
    return state.lesson.scenes[state.step] || null;     // null on recap/quiz/results
  }

  function openLesson(id) { closeChat(); startLesson(id); }
  function lessonChips() {
    return LESSONS.map(l => ({ label: `${l.emoji} ${l.title}`, run: () => openLesson(l.id) }));
  }

  /* ---------- Placeholder tutor (rule-based, no internet needed) ---------- */
  function localTutor(raw) {
    const t = raw.toLowerCase().trim();
    const L = state.lesson, sc = currentScene();

    // 1) Greetings
    if (/^(hi|hello|hey|hola|namaste|good (morning|afternoon|evening))\b/.test(t)) {
      return { text: 'Hello, friend! 😊 What would you like to learn today?', chips: lessonChips() };
    }

    // 2) "I'm confused": explain again, simpler each time
    if (/confus|don'?t (get|understand|know)|do not understand|not sure|\blost\b|too (hard|fast)|stuck|help me|i can'?t|\bhuh\b/.test(t)) {
      if (sc) {
        const key = L.id + ':' + state.step;
        const n = state.confusion[key] = (state.confusion[key] || 0) + 1;
        const chips = [{ label: '↻ Replay the animation', run: () => { closeChat(); const r = document.querySelector('[data-act="replay"]'); if (r) r.click(); } }];
        if (n === 1) {
          return { text: `That's okay, lots of people feel that way! Let me try a different way. 🌈\n\n${sc.easier}\n\nDoes that help?`, chips };
        }
        const steps = sc.steps.map((s, k) => `${k + 1}. ${s}`).join('\n');
        return { text: `No worries at all. Let's go really slowly, one tiny step at a time:\n\n${steps}\n\nThe big idea: ${sc.plain}\n\nYou are doing great! 💪`, chips };
      }
      return { text: "That's okay! Tell me which lesson or word is tricky, or pick a story and I'll go slowly with you. 🌱", chips: lessonChips() };
    }

    // 3) Re-tell as a story
    if (/re-?explain|retell|story|once more|again/.test(t)) {
      const lesson = L || findLesson(t) || LESSONS[0];
      const lines = lesson.scenes.map(s => `${s.part}: ${s.plain}`).join('\n\n');
      return {
        text: `Here is the story of "${lesson.title}" in a nutshell. 📖\n\n${lesson.scenes[0].story}\n\n${lines}\n\nWant to watch it with pictures?`,
        chips: [{ label: `▶ Watch “${lesson.title}”`, run: () => openLesson(lesson.id) }]
      };
    }

    // 4) Quiz / test
    if (/quiz|test|practice/.test(t)) {
      const lesson = L || LESSONS[0];
      return {
        text: 'Quizzes are fun! The quiz comes at the end of the story so you know the ideas first. Let me take you to the story. 🎯',
        chips: [{ label: `▶ Go to “${lesson.title}”`, run: () => openLesson(lesson.id) }]
      };
    }

    // 5) Thanks
    if (/thank|thanks|thx/.test(t)) {
      return { text: "You're so welcome! 🌟 You are a great learner. Ask me anything anytime!", chips: [] };
    }

    // 6) Wants to start / learn something
    if (/\b(start|begin|learn|teach|lesson|show|watch|open)\b/.test(t)) {
      const lesson = findLesson(t);
      if (lesson) return { text: `Great choice! Let's go on the “${lesson.title}” adventure. 🚀`, chips: [{ label: `▶ Start “${lesson.title}”`, run: () => openLesson(lesson.id) }] };
      return { text: 'Here are the stories I can tell you right now. Tap one! 👇', chips: lessonChips() };
    }

    // 7) Questions the lessons' FAQ can answer (current lesson first)
    const ordered = L ? [L, ...LESSONS.filter(x => x !== L)] : LESSONS;
    for (const lesson of ordered) {
      const hit = (lesson.faq || []).find(f => f.keys.some(k => t.includes(k)));
      if (hit) {
        return {
          text: `${hit.answer}\n\nWant to see it as a story?`,
          chips: [{ label: `▶ ${lesson.title}`, run: () => openLesson(lesson.id) }]
        };
      }
    }

    // 8) Topic keyword → suggest the lesson
    const kw = findLesson(t);
    if (kw) return { text: `That sounds like our “${kw.title}” story! 😊`, chips: [{ label: `▶ Start “${kw.title}”`, run: () => openLesson(kw.id) }] };

    // 9) Default: encourage and guide
    return {
      text: "Good question! 🤔 I'm still learning, so I might not know that one yet. Here is what I can help with right now. You can also tell me \"I am confused\" and I'll explain things more slowly.",
      chips: lessonChips()
    };
  }

  function findLesson(t) {
    return LESSONS.find(l => (l.keywords || []).some(k => t.includes(k)) || t.includes(l.title.toLowerCase()));
  }

  /* =========================================================
     WIRING: buttons, forms, keyboard
     ========================================================= */
  $('#robotBtn').addEventListener('click', openChat);
  $('#launcher').addEventListener('click', openChat);
  $('#chatClose').addEventListener('click', closeChat);
  $('#brandLink').addEventListener('click', e => { e.preventDefault(); goHome(); });
  $('#homeBtn').addEventListener('click', goHome);

  // Typing into the robot on the front page opens the chat with that question.
  $('#robotForm').addEventListener('submit', e => {
    e.preventDefault();
    const input = $('#robotInput'), text = input.value;
    input.value = '';
    openChat();
    if (text.trim()) sendUser(text);
  });

  $('#chatForm').addEventListener('submit', e => {
    e.preventDefault();
    const text = chatInput.value;
    chatInput.value = '';
    sendUser(text);
  });

  document.querySelector('.quick').addEventListener('click', e => {
    const b = e.target.closest('button[data-say]');
    if (b) sendUser(b.dataset.say);
  });

  $('#lessonGrid').addEventListener('click', e => {
    const card = e.target.closest('[data-lesson]');
    if (card) startLesson(card.dataset.lesson);
  });

  document.addEventListener('keydown', e => { if (e.key === 'Escape') closeChat(); });

  /* ---------- Go! ---------- */
  renderHome();
})();
