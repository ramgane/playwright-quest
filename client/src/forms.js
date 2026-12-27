// Contact and reviews, together on /contact
import { show } from './copyToast';
import './contact.css';

const MOODS = ['Poor', 'Okay', 'Good', 'Great', 'Loved it'];

// Custom face icons, one per rating: eyes and mouth change with the mood
const EYES = '<circle cx="36" cy="42" r="6"/><circle cx="64" cy="42" r="6"/>';
const MOUTH = (d) => `<path class="line" d="${d}"/>`;
const FEATURES = [
  EYES + MOUTH('M33 72q17-18 34 0'),
  EYES + MOUTH('M35 69q15-8 30 0'),
  EYES + MOUTH('M35 66h30'),
  EYES + MOUTH('M32 60q18 20 36 0'),
  MOUTH('M28 44q8-12 16 0M56 44q8-12 16 0') + '<path d="M29 57h42q-4 24-21 24T29 57z"/>',
];
// The offset circles give each face its thickness
const face = (rating) => `<svg class="cx-face r${rating}" viewBox="0 0 100 108" aria-hidden="true">${[57, 55, 53].map((y) => `<circle class="side" cx="50" cy="${y}" r="46"/>`).join('')}<circle class="front" cx="50" cy="50" r="46"/><ellipse class="shine" cx="35" cy="21" rx="18" ry="9" transform="rotate(-28 35 21)"/><g class="ink">${FEATURES[rating - 1]}</g></svg>`;

const field = (id, label, control) => `<div class="cx-field">${control}<label for="${id}">${label}</label></div>`;

const picker = `<fieldset class="cx-rating"><legend>How was it?</legend><div class="cx-faces">${MOODS.map((mood, i) =>
  `<label class="cx-pick"><input type="radio" name="rating" value="${i + 1}" aria-label="${mood}, ${i + 1} out of 5"${i === 4 ? ' checked' : ''}>${face(i + 1)}<span aria-hidden="true">${mood}</span></label>`).join('')}</div></fieldset>`;

const PAGE = `<div class="cx">
<section class="cx-hero">
  <div class="cx-intro">
    <h1>Tell us about your quest</h1>
    <p>Ask a question, share an idea, or rate your time here.</p>
    <div class="cx-jump"><a href="#message">Send a message</a><a href="#reviews">Write a review</a></div>
  </div>
  <div class="cx-scene" aria-hidden="true"><div class="cx-world">
    <div class="cx-ring"></div>
    <img class="cx-island" src="/img/8.webp" alt="">
    <span class="cx-float f1">${face(5)}</span><span class="cx-float f2">${face(3)}</span><span class="cx-float f3">${face(2)}</span>
    <span class="cx-mail"><i></i></span>
  </div></div>
</section>
<div class="cx-desk">
  <section id="message" class="cx-card">
    <div class="cx-env" aria-hidden="true"><span class="cx-mail"><i></i></span></div>
    <h2>Send a message</h2>
    <form data-form="contact">
      ${field('contact-name', 'Name', '<input id="contact-name" name="name" required maxlength="80" autocomplete="name" placeholder=" ">')}
      ${field('contact-email', 'Email', '<input id="contact-email" name="email" type="email" required maxlength="120" autocomplete="email" placeholder=" ">')}
      ${field('contact-message', 'Message', '<textarea id="contact-message" name="message" required maxlength="2000" rows="5" placeholder=" "></textarea>')}
      <button type="submit">Send message</button>
    </form>
  </section>
  <section id="reviews" class="cx-card cx-mint">
    <div class="cx-buddy" aria-hidden="true">${face(5)}</div>
    <h2>Rate your quest</h2>
    <form data-form="review">
      ${picker}
      ${field('review-name', 'Your name', '<input id="review-name" name="name" required maxlength="80" placeholder=" ">')}
      ${field('review-comment', 'Comment', '<textarea id="review-comment" name="comment" required maxlength="1000" rows="3" placeholder=" "></textarea>')}
      <button type="submit">Post review</button>
    </form>
  </section>
</div>
<section class="cx-wall">
  <h2>What learners say</h2>
  <p data-review-status>Loading reviews…</p>
  <ul data-review-list></ul>
</section></div>`;

export function contactPage(home) {
  document.title = 'Contact and reviews · Playwright Quest';
  const doc = new DOMParser().parseFromString(home.html, 'text/html');
  doc.querySelector('main').innerHTML = PAGE;
  return { ...home, html: doc.body.innerHTML };
}

// The island leans towards the pointer, the big face follows the choice
function mountScene(root) {
  const hero = root.querySelector('.cx-hero');
  if (!hero) return;
  if (!matchMedia('(prefers-reduced-motion: reduce)').matches) {
    hero.addEventListener('pointermove', (e) => {
      const box = hero.getBoundingClientRect();
      hero.style.setProperty('--rx', `${(0.5 - (e.clientY - box.top) / box.height) * 14}deg`);
      hero.style.setProperty('--ry', `${((e.clientX - box.left) / box.width - 0.5) * 20}deg`);
    });
  }
  const review = root.querySelector('[data-form="review"]');
  const buddy = root.querySelector('.cx-buddy');
  const update = () => {
    buddy.innerHTML = face(Number(new FormData(review).get('rating')));
  };
  review.addEventListener('change', update);
  review.addEventListener('reset', () => setTimeout(update));
}

// Restarts a one-off CSS animation
function play(element, name) {
  element.classList.remove(name);
  void element.offsetWidth;
  element.classList.add(name);
}

async function api(url, body) {
  const res = await fetch(url, body && { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.message || 'Something went wrong. Please try again.');
  return data;
}

// textContent only: names and comments come from visitors
function reviewItem({ name, rating, comment, createdAt }) {
  const li = document.createElement('li');
  li.dataset.rating = rating;
  const score = li.appendChild(document.createElement('div'));
  score.className = 'cx-score';
  score.innerHTML = face(rating);
  score.appendChild(document.createElement('span')).textContent = `${MOODS[rating - 1]}, ${rating} out of 5`;
  li.appendChild(document.createElement('p')).textContent = comment;
  const by = li.appendChild(document.createElement('footer'));
  by.appendChild(document.createElement('b')).textContent = name;
  by.appendChild(document.createElement('time')).textContent = new Date(createdAt).toLocaleDateString(undefined, { dateStyle: 'medium' });
  return li;
}

export function mountForms(root) {
  mountScene(root);
  const list = root.querySelector('[data-review-list]');
  const status = root.querySelector('[data-review-status]');
  const showCount = () => {
    const ratings = [...list.children].map((li) => Number(li.dataset.rating));
    const average = ratings.reduce((sum, r) => sum + r, 0) / ratings.length;
    status.textContent = ratings.length
      ? `${average.toFixed(1)} out of 5 from ${ratings.length} recent review${ratings.length > 1 ? 's' : ''}`
      : 'No reviews yet. Yours can be the first.';
  };
  if (list) {
    api('/api/reviews').then((reviews) => {
      list.append(...reviews.map(reviewItem));
      showCount();
    }).catch(() => { status.textContent = 'Reviews could not be loaded.'; });
  }

  root.querySelectorAll('form[data-form]').forEach((form) => form.addEventListener('submit', async (e) => {
    e.preventDefault();
    const review = form.dataset.form === 'review';
    const button = form.querySelector('[type="submit"]');
    button.disabled = true;
    try {
      const saved = await api(review ? '/api/reviews' : '/api/contact', Object.fromEntries(new FormData(form)));
      form.reset();
      if (review) { list.prepend(reviewItem(saved)); showCount(); }
      play(form.closest('.cx-card'), 'cx-sent');
      show(review ? 'Thanks! Your review is posted.' : 'Thanks! Your message has been sent.', true);
    } catch (err) {
      // A network failure is a TypeError with a browser-specific message
      show(err instanceof TypeError ? 'Could not reach the server.' : err.message, false);
    } finally {
      button.disabled = false;
    }
  }));
}
