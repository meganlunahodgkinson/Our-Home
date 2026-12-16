
// ---- STATE ----
const today = new Date();
const DOW = ['Sun','Mon','Tue','Wed','Thu','Fri','Sat'];
const MONTHS = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];
let currentPerson = 'megan';

// ---- STORAGE ----
function save(key, val) { try { localStorage.setItem(key, JSON.stringify(val)); } catch(e){} if (window.HomeSync) window.HomeSync.push(key); }
function load(key, def) { try { const v = localStorage.getItem(key); return v ? JSON.parse(v) : def; } catch(e){ return def; } }

// ---- CHORE DATA ----
const choreData = {
  daily: [
    { id:'d1', label:'Wash dishes', who:'eddie', note:'whoever didn\'t cook' },
    { id:'d2', label:'Wipe kitchen counters and stovetop', who:'megan' },
    { id:'d3', label:'Clean dining table and chairs', who:'megan' },
    { id:'d4', label:'Tidy lounge', who:'megan' },
    { id:'d5', label:'Make the bed', who:'both' },
    { id:'d6', label:'Empty cat litter and vacuum surrounds', who:'both' },
    { id:'d7', label:'Empty rubbish when full', who:'eddie' },
    { id:'d8', label:'General kitchen tidy after cooking', who:'both' },
    { id:'d9', label:'Put away personal belongings', who:'both' },
    { id:'d10', label:'Refill cat feeder and water bowl', who:'megan' },
  ],
  '2-3days': [
    { id:'t1', label:'Quick vacuum kitchen floor', who:'megan' },
    { id:'t2', label:'Wipe bathroom basin and taps', who:'eddie' },
    { id:'t3', label:'Quick clean toilet', who:'eddie' },
  ],
  weekly: [
    { id:'w1', label:'Vacuum entire apartment, mezzanine and balcony', who:'megan' },
    { id:'w2', label:'Wipe all surfaces: lounge, bedroom, furniture', who:'eddie' },
    { id:'w3', label:'Full bathroom clean', who:'eddie' },
    { id:'w4', label:'Water plants', who:'megan' },
    { id:'w5', label:'Change bed linen (non-domestic weeks)', who:'both' },
    { id:'w6', label:'Clean balcony ashtray', who:'eddie' },
    { id:'w7', label:'Load washing machine', who:'both' },
    { id:'w8', label:'Hang washing to dry', who:'both' },
    { id:'w9', label:'Take down, fold and pack away washing', who:'both' },
    { id:'w10', label:'Ironing', who:'megan' },
    { id:'w11', label:'Grocery shopping', who:'both' },
  ],
  fortnightly: [
    { id:'f1', label:'Thoroughly clean bathroom, tiles, glass, toilet, basin and floors', who:'domestic' },
    { id:'f2', label:'Full vacuum entire apartment', who:'domestic' },
    { id:'f3', label:'Mop all floors', who:'domestic' },
    { id:'f4', label:'Thoroughly clean kitchen', who:'domestic' },
    { id:'f5', label:'Clean kitchen cupboard fronts', who:'domestic' },
    { id:'f6', label:'Clean air fryer', who:'domestic' },
    { id:'f7', label:'Clean windows and window tracks', who:'domestic' },
    { id:'f8', label:'Clean mirrors and glass', who:'domestic' },
    { id:'f9', label:'Wipe all furniture and surfaces', who:'domestic' },
    { id:'f10', label:'Change bed linen', who:'domestic' },
    { id:'f11', label:'Thoroughly clean balcony', who:'domestic' },
    { id:'f12', label:'Clean braai', who:'domestic' },
    { id:'f13', label:'Clean inside fridge', who:'domestic' },
    { id:'f14', label:'Clean inside kitchen cupboards', who:'domestic' },
    { id:'f15', label:'Clean oven', who:'domestic' },
    { id:'f16', label:'Clean washing machine filter', who:'domestic' },
    { id:'f17', label:'Run washing machine cleaning cycle', who:'domestic' },
  ]
};

// ---- HABIT DATA ----
const habitData = [
  { id:'h1', ic:'cup', label:'Juice shot on empty stomach' },
  { id:'h2', ic:'activity', label:'40+ mins exercise' },
  { id:'h3', ic:'moon', label:'Sleep before 10pm' },
  { id:'h4', ic:'drop', label:'Drink 2L water' },
  { id:'h5', ic:'no', label:'No sweets or chocolate' },
  { id:'h6', ic:'glass', label:'No alcohol' },
  { id:'h7', ic:'smoke', label:'Max 10 cigarettes' },
];

// ---- EVENTS DATA ----
let eventsData = load('events', []);

// ---- SUNDAY CHECKLIST ----

// ---- CURRENT FREQ / FILTER ----
let choreFreq = 'daily';
let choreWho = 'all';
let eventFilter = 'all';

// ---- SCREENS ----
function switchScreen(name) {
  document.querySelectorAll('.screen').forEach(s => s.classList.remove('active'));
  document.querySelectorAll('.nav-item').forEach(n => n.classList.remove('active'));
  document.getElementById('screen-' + name).classList.add('active');
  const g = NAVGROUP[name];
  if (lastIn[g] !== undefined) lastIn[g] = name;
  const nav = document.getElementById('nav-' + g);
  if (nav) nav.classList.add('active');
  if (name === 'home') updateHome();
  if (name === 'meals') renderMeals();
  if (name === 'events') renderEvents();
  if (name === 'ideas') renderIdeas();
  if (name === 'trips') renderTrips();
  if (name === 'schedule') renderSched();
  if (name === 'plan') renderPlanScreen();
  if (name === 'reminders') renderRems();
  if (name === 'maintenance') renderMnts();
  if (name === 'wishlist') renderWishes();
  if (name === 'habits') renderCustomHabits();
  window.scrollTo(0, 0);
}

// ---- PERSON ----
function setPerson(p) {
  currentPerson = p;
  document.getElementById('pill-megan').classList.toggle('active', p === 'megan');
  document.getElementById('pill-eddie').classList.toggle('active', p === 'eddie');
  document.getElementById('home-name').textContent = p === 'megan' ? 'Megan' : 'Eddie';
  updateHome();
}

// ---- GREETING ----
function getGreeting() {
  const h = today.getHours();
  if (h < 12) return 'Good morning';
  if (h < 17) return 'Good afternoon';
  return 'Good evening';
}

// ---- WHO LABEL ----
function whoLabel(who) {
  if (who === 'megan') return '<span class="chip chip-megan">Megan</span>';
  if (who === 'eddie') return '<span class="chip chip-eddie">Eddie</span>';
  if (who === 'both') return '<span class="chip chip-together">Both</span>';
  if (who === 'domestic') return '<span class="chip" style="background:var(--beige-mid);color:var(--text-mid);">Domestic</span>';
  return '';
}

// ---- TOAST ----
function showToast(msg) {
  const t = document.getElementById('toast');
  t.textContent = msg;
  t.classList.add('show');
  setTimeout(() => t.classList.remove('show'), 2000);
}

// ---- CHORES ----

function filterChores(who) {
  choreWho = who;
  ['all','megan','eddie'].forEach(w => {
    document.getElementById('chore-filter-' + w).classList.toggle('active', w === who);
  });
  renderChores();
}
function filterChoreFreq(freq, btn) {
  choreFreq = freq;
  btn.parentElement.querySelectorAll('.filter-tab').forEach(b => b.classList.remove('active'));
  btn.classList.add('active');
  renderChores();
}

function renderChores() {
  renderDomBanner();
  let list = choreData[choreFreq] || [];
  if (choreFreq === 'weekly' && isDomWeek() === true) list = list.filter(c => c.id !== 'w5');
  const done = getChoresDone(choreFreq);
  const el = document.getElementById('chore-list');
  const filtered = choreWho === 'all' ? list : list.filter(c =>
    c.who === choreWho || c.who === 'both' || (choreWho !== 'domestic' && c.who === 'domestic')
  );
  if (!filtered.length) { el.innerHTML = '<div style="color:var(--text-light);font-size:14px;padding:12px 0;">No tasks here.</div>'; return; }
  el.innerHTML = filtered.map(c => `
    <div class="check-item" onclick="toggleChore('${c.id}','${choreFreq}')">
      <div class="check-box ${done[c.id] ? 'done' : ''}">
        <svg viewBox="0 0 12 12" fill="none" stroke="white" stroke-width="2.5">
          <polyline points="2,6 5,9 10,3"/>
        </svg>
      </div>
      <div class="check-label ${done[c.id] ? 'done' : ''}">${c.label}${c.note ? '<div style="font-size:11px;color:var(--text-light);margin-top:2px;">'+c.note+'</div>' : ''}</div>
      <div class="check-who">${whoLabel(c.who)}</div>
    </div>
  `).join('');
}

// ---- HABITS ----
function getHabitKey() { return 'habits_' + ymd(new Date()); }
function getHabitsDone() { return load(getHabitKey(), {}); }
function toggleHabit(id) {
  const done = getHabitsDone();
  done[id] = !done[id];
  save(getHabitKey(), done);
  renderHabits();
  updateHome();
  if (done[id]) showToast('Nice work');
}

function renderHabits() {
  const done = getHabitsDone();
  const count = habitData.filter(h => done[h.id]).length;
  const pct = count / habitData.length;
  const circ = 213.6;
  const offset = circ - (circ * pct);
  document.getElementById('habit-ring').style.strokeDashoffset = offset;
  document.getElementById('habit-score-text').textContent = count + ' of ' + habitData.length;

  // streak dots (last 7 days)
  const dots = document.getElementById('streak-dots');
  dots.innerHTML = Array.from({length:7}, (_,i) => {
    const d = new Date(today); d.setDate(d.getDate() - 6 + i);
    const key = 'habits_' + ymd(d);
    const data = load(key, {});
    const c = habitData.filter(h => data[h.id]).length;
    const isToday = i === 6;
    return `<div class="streak-dot ${c >= 5 ? 'done' : 'miss'}" title="${DOW[d.getDay()]}">${DOW[d.getDay()][0]}</div>`;
  }).join('');

  const el = document.getElementById('habit-list');
  el.innerHTML = habitData.map(h => `
    <div class="habit-row" onclick="toggleHabit('${h.id}')">
      <div class="habit-icon">${ic(h.ic)}</div>
      <div class="habit-info">
        <div class="habit-name" style="${done[h.id] ? 'color:var(--text-light);text-decoration:line-through;' : ''}">${h.label}</div>
      </div>
      <div class="habit-toggle ${done[h.id] ? 'on' : ''}">
        <div class="habit-knob"></div>
      </div>
    </div>
  `).join('');
}

// ---- HOME HABITS PREVIEW ----
function renderHomeHabits() {
  const done = getHabitsDone();
  const el = document.getElementById('home-habits-preview');
  el.innerHTML = habitData.map(h => `
    <div class="check-item" onclick="toggleHabit('${h.id}');renderHomeHabits();updateHome();">
      <div class="check-box ${done[h.id] ? 'done' : ''}">
        <svg viewBox="0 0 12 12" fill="none" stroke="white" stroke-width="2.5">
          <polyline points="2,6 5,9 10,3"/>
        </svg>
      </div>
      <div class="ico-wrap">${ic(h.ic)}</div>
      <div class="check-label ${done[h.id] ? 'done' : ''}">${h.label}</div>
    </div>
  `).join('');
}

// ---- EVENTS ----
function parseYmd(s) { const a = s.split('-').map(Number); return new Date(a[0], a[1]-1, a[2]); }
function evNext(e) {
  const base = parseYmd(e.date);
  const now = new Date(); now.setHours(0,0,0,0);
  if (!e.yearly) return base;
  let d = new Date(now.getFullYear(), base.getMonth(), base.getDate());
  if (d < now) d = new Date(now.getFullYear() + 1, base.getMonth(), base.getDate());
  return d;
}
function evDays(e) {
  const now = new Date(); now.setHours(0,0,0,0);
  return Math.round((evNext(e) - now) / 86400000);
}
function renderEvents() {
  const types = [['all','All'],['birthday','Birthday'],['outing','Outing'],['dinner','Dinner'],['other','Other']];
  document.getElementById('ev-filters').innerHTML = types.map(t => `<button class="filter-tab ${eventFilter===t[0]?'active':''}" onclick="filterEvents('${t[0]}')">${t[1]}</button>`).join('');
  const el = document.getElementById('event-list');
  const sorted = eventsData
    .filter(e => eventFilter === 'all' || e.type === eventFilter)
    .map(e => ({ ...e, days: evDays(e), when: evNext(e) }))
    .filter(e => e.days >= 0)
    .sort((a,b) => a.days - b.days);
  if (!sorted.length) { el.innerHTML = '<div style="color:var(--text-light);font-size:14px;padding:4px 0;">Nothing saved yet</div>'; return; }
  el.innerHTML = sorted.map(e => {
    const g = (e.gifts||[]).length;
    return `<div class="event-row" onclick="viewEvent('${e.id}')" style="cursor:pointer">
      <div class="event-date"><div class="event-date-num">${e.when.getDate()}</div><div class="event-date-mon">${MONTHS[e.when.getMonth()]}</div></div>
      <div class="event-info"><div class="event-name">${esc(e.label)}</div>
      <div class="event-sub">${e.days === 0 ? 'Today' : e.days === 1 ? 'Tomorrow' : 'In ' + e.days + ' days'}${g ? ', ' + g + (g===1?' present idea':' present ideas') : ''}</div></div>
      <div class="event-tag">${e.type}</div></div>`;
  }).join('');
}
function filterEvents(t) { eventFilter = t; renderEvents(); }
function eventForm() {
  openSheet(`<h3>New event</h3>
    <input class="field" id="ev-name" placeholder="Name">
    <input class="field" id="ev-date" type="date">
    <select class="field" id="ev-type" onchange="document.getElementById('ev-yearly').checked=(this.value==='birthday')">
      <option value="birthday">Birthday</option><option value="outing">Outing or concert</option><option value="dinner">Dinner</option><option value="other">Other</option>
    </select>
    <label class="check-line"><input type="checkbox" id="ev-yearly" checked> Repeats every year</label>
    <button class="btn-primary" onclick="saveEvent()">Save</button>
    <button class="btn-ghost" style="margin-top:8px" onclick="closeSheet()">Cancel</button>`);
}
function saveEvent() {
  const name = document.getElementById('ev-name').value.trim();
  const date = document.getElementById('ev-date').value;
  if (!name || !date) { showToast('Add a name and date'); return; }
  eventsData.push({ id:'e'+Date.now(), label:name, date:date, type:document.getElementById('ev-type').value, yearly:document.getElementById('ev-yearly').checked, gifts:[] });
  save('events', eventsData); closeSheet(); renderEvents(); updateHome();
}
function viewEvent(id) {
  const e = eventsData.find(x => x.id === id); if (!e) return;
  const d = evNext(e);
  openSheet(`<h3>${esc(e.label)}</h3>
    <div style="font-size:13px;color:var(--text-mid);margin-bottom:14px">${d.getDate()} ${MONTHS[d.getMonth()]} ${d.getFullYear()}${e.yearly?', every year':''}</div>
    <div class="card-title">Present ideas</div>
    ${(e.gifts||[]).map((g,n) => `<div class="ing" style="display:flex;justify-content:space-between"><span>${esc(g)}</span><span class="x" onclick="giftDel('${id}',${n})">×</span></div>`).join('')}
    <div class="add-row" style="margin-top:10px"><input id="gift-in" placeholder="Add an idea" onkeydown="if(event.key==='Enter')giftAdd('${id}')"><button onclick="giftAdd('${id}')">+</button></div>
    <button class="btn-primary" style="margin-bottom:8px" onclick="eventIcs('${id}')">Add to Apple Calendar</button>
    <button class="btn-ghost" onclick="eventRemove('${id}')">Remove event</button>`);
}
function giftAdd(id) {
  const e = eventsData.find(x => x.id === id); const v = document.getElementById('gift-in').value.trim();
  if (!e || !v) return; (e.gifts = e.gifts || []).push(v); save('events', eventsData); viewEvent(id); renderEvents();
}
function giftDel(id, n) { const e = eventsData.find(x => x.id === id); e.gifts.splice(n,1); save('events', eventsData); viewEvent(id); renderEvents(); }
function eventRemove(id) { eventsData = eventsData.filter(x => x.id !== id); save('events', eventsData); closeSheet(); renderEvents(); updateHome(); }

// ---- SUNDAY CHECKLIST ----

// ---- TODAY SCHEDULE HINT ----
const scheduleHints = {
  0:'Planning together',
  1:'Movie night',
  2:'Self care + running',
  3:'Catch up together',
  4:'Catch up together',
  5:'Date night',
  6:'Breakfast and running'
};

// ---- UPDATE HOME ----
function updateHome() {
  document.getElementById('greeting-text').textContent = getGreeting();
  document.getElementById('home-name').textContent = currentPerson === 'megan' ? 'Megan' : 'Eddie';
  const dateStr = today.toLocaleDateString('en-GB',{weekday:'long',day:'numeric',month:'long'});
  document.getElementById('today-date').textContent = dateStr;
  document.getElementById('today-day-label').textContent = DOW[today.getDay()];
  document.getElementById('today-schedule-hint').textContent = todayHint();

  // Chores count (daily)
  const dailyList = choreData.daily;
  const dailyDone = getChoresDone('daily');
  const doneCount = dailyList.filter(c => dailyDone[c.id]).length;
  document.getElementById('chores-done-count').textContent = doneCount + '/' + dailyList.length;

  // Habits count
  const hDone = getHabitsDone();
  const hCount = habitData.filter(h => hDone[h.id]).length;
  document.getElementById('habits-done-count').textContent = hCount + '/' + habitData.length;

  // Next event
  const upcoming = eventsData
    .map(e => ({ ...e, days: evDays(e) }))
    .filter(e => e.days >= 0)
    .sort((a,b) => a.days - b.days);
  if (upcoming.length) {
    document.getElementById('next-event-days').textContent = upcoming[0].days === 0 ? 'Today' : upcoming[0].days + 'd';
    document.getElementById('next-event-name').textContent = upcoming[0].label;
  }

  // Highlight today in schedule
  const dayMap = {1:'mon',2:'tue',3:'wed',4:'thu',5:'fri',6:'sat',0:'sun'};
  document.querySelectorAll('.day-label').forEach(el => el.classList.remove('today'));
  const todayId = 'sched-' + dayMap[today.getDay()];
  const todayRow = document.getElementById(todayId);
  if (todayRow) todayRow.querySelector('.day-label').classList.add('today');

  renderHomeHabits();
  renderHomeMeals();
  renderHomeTasks();
  renderHomeRems();
  renderCustomHabits();
  renderHomeSoon();
}

// ================= PHASE 2: MEALS =================
function ymd(d){ const z=new Date(d); return z.getFullYear()+'-'+String(z.getMonth()+1).padStart(2,'0')+'-'+String(z.getDate()).padStart(2,'0'); }
function esc(s){ return String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c])); }
const SLOTS=[['b','Bkfst'],['l','Lunch'],['d','Dinner']];
let mealTab='plan', weekOffset=0, sheetCtx=null;
function seedMerge(key, seeds) {
  const flag = 'seeded_' + key + '_v1';
  let cur = load(key, []);
  if (!load(flag, false)) {
    const have = new Set(cur.map(x => x.id));
    seeds.forEach(x => { if (!have.has(x.id)) cur.push(x); });
    save(key, cur); save(flag, true);
  }
  return cur;
}
const SEED_RECIPES = [{"id": "sr1", "name": "Tuna Hand-Roll Salad", "ingredients": ["Tuna", "Red cabbage", "Red onion", "Carrots", "Jalapeños", "Japanese chilli oil, small amount", "Sesame oil", "Soy sauce", "Mayonnaise", "Seaweed sheets"], "notes": "Mix tuna and chopped vegetables with the sauces and oils. Serve with seaweed sheets for making hand rolls.", "fav": false}, {"id": "sr2", "name": "Cowboy Caviar", "ingredients": ["Butter beans", "Black beans", "Sweetcorn", "Green pepper", "Red onion", "Sweet pickled jalapeños", "Kalamata olives", "Lemon juice", "Olive oil", "Red wine vinegar", "Honey", "Garlic powder", "Black pepper", "Avocado, for your portion only", "Cottage cheese, for your portion", "Tortilla or nacho chips, for serving"], "notes": "Mix ingredients together and allow the flavours to develop. Add avocado and cottage cheese to your individual portion. Serve with tortilla chips. No chickpeas.", "fav": false}, {"id": "sr3", "name": "Cowboy Caviar (Meal-Prep Version)", "ingredients": ["Bell peppers, finely diced", "Red onion, finely diced", "Cucumber, finely diced", "Tomato, finely diced", "Pickled jalapeños", "Pickled onions", "Charred corn", "Nacho chips, for serving", "Cottage cheese, for serving"], "notes": "Char the corn and allow it to cool before adding. Mix everything together. Keeps for approximately two to three days in the fridge. Serve with nacho chips and cottage cheese.", "fav": false}, {"id": "sr4", "name": "Creamy Zucchini, Spinach and Cottage Cheese Pasta", "ingredients": ["Pasta", "Zucchini, 2 medium", "Onion, 1", "Garlic, 2 to 3 cloves", "Baby spinach, 2 generous handfuls", "Cottage cheese, ½ to ¾ cup", "Grated white cheddar, ¼ cup, plus extra", "Olive oil", "Lemon juice", "Chilli flakes", "Italian herbs or oregano", "Salt", "Black pepper", "Pasta water, as needed"], "notes": "Sauté onion, garlic and zucchini for 8 to 10 minutes until soft and golden. Blend cottage cheese with lemon juice, pepper and pasta water until smooth. Wilt spinach, then combine everything with pasta over low heat. Finish with cheddar. Caramelising the zucchini and using pasta water makes the sauce particularly creamy.", "fav": false}, {"id": "sr5", "name": "Sweet Potato Rice Bowl with Whipped Feta Dressing", "ingredients": ["Sweet potatoes", "Brown rice", "Gochujang", "Bell peppers", "Cucumber", "Jalapeños", "Kalamata olives", "Frozen corn", "Feta", "Yoghurt", "Chives"], "notes": "Roast sweet potatoes. Roast peppers whole in the air fryer, then cut them afterwards. Fry frozen corn separately. Make a whipped feta dressing with yoghurt and chives. Assemble over brown rice. No peas or basil.", "fav": false}, {"id": "sr6", "name": "Miso Sesame Fish and Cabbage Rice Bowl", "ingredients": ["Sushi rice, 1 cup uncooked", "Green cabbage, ½", "Green pepper, 1", "Edamame beans, 1 cup", "Pickled ginger", "Cooked fish fillets, 2", "White miso, 1 tbsp", "Soy sauce, 1½ tbsp", "Sesame oil, 1 tbsp", "Honey, 1 tsp", "Rice vinegar or lime juice, 1 tbsp", "Warm water, 1 to 2 tbsp", "Garlic, optional", "Sesame seeds, optional", "Spring onion, optional"], "notes": "Cook sushi rice. Stir-fry cabbage and green pepper, heat edamame and flake the cooked fish. Whisk together the miso, soy sauce, sesame oil, honey, vinegar or lime and warm water. Assemble the bowl and drizzle with sauce.", "fav": false}, {"id": "sr7", "name": "Banana Bread (Classic Version)", "ingredients": ["Very ripe bananas, 3", "Melted butter, ½ cup (115 g)", "Sugar, ¾ cup (150 g)", "Eggs, 2", "Vanilla extract, 1 tsp", "Flour, 1½ cups (190 g)", "Baking soda, 1 tsp", "Salt, ½ tsp", "Cinnamon, optional, ½ tsp", "Chocolate chips or walnuts, optional, ½ cup"], "notes": "Bake at 175°C in a 9 x 5 inch loaf pan for 50 to 60 minutes. Cool in the pan for 10 minutes, then transfer to a rack for 30 minutes.", "fav": false}, {"id": "sr8", "name": "Banana Bread (Brown Sugar Version)", "ingredients": ["Bananas, 3", "Melted butter, ⅓ cup (75 g)", "Brown sugar, ½ cup (100 g)", "Egg, 1", "Vanilla extract, 1 tsp", "Flour, 1½ cups (190 g)", "Baking soda, 1 tsp", "Salt, ½ tsp", "Cinnamon, ½ tsp", "Chocolate chips or walnuts, optional, ½ cup"], "notes": "Bake at 180°C (160°C fan) for 50 to 60 minutes. Cool for 10 to 15 minutes.", "fav": false}];
let recipes=seedMerge('recipes',SEED_RECIPES);
let shop=load('shop',[]);
let topups=load('topups',[]);

function mealTabSet(t){
  mealTab=t;
  ['plan','shop','recipes'].forEach(x=>{
    document.getElementById('mt-'+x).classList.toggle('on',x===t);
    document.getElementById('meal-'+x).style.display = x===t?'block':'none';
  });
  renderMeals();
}
function renderMeals(){ if(mealTab==='plan')renderPlan(); else if(mealTab==='shop')renderShop(); else renderRecipes(); }
function getPlan(k){ return load('plan_'+k,{}); }
function getRecipe(id){ return recipes.find(r=>r.id===id); }

function renderPlan(){
  const start=new Date(); start.setHours(0,0,0,0);
  start.setDate(start.getDate()-((start.getDay()+6)%7)+weekOffset*7);
  const end=new Date(start); end.setDate(end.getDate()+6);
  const label=start.getDate()+' '+MONTHS[start.getMonth()]+' to '+end.getDate()+' '+MONTHS[end.getMonth()];
  const names=['Mon','Tue','Wed','Thu','Fri','Sat','Sun'];
  const todayKey=ymd(new Date());
  let h=`<div class="week-nav"><button onclick="weekOffset--;renderPlan()">‹</button><span>${weekOffset===0?'This week':label}</span><button onclick="weekOffset++;renderPlan()">›</button></div>`;
  for(let i=0;i<7;i++){
    const d=new Date(start); d.setDate(start.getDate()+i);
    const k=ymd(d), p=getPlan(k);
    h+=`<div class="day-card ${k===todayKey?'today':''}"><div class="day-card-head">${names[i]} ${d.getDate()} ${MONTHS[d.getMonth()]}</div>`;
    SLOTS.forEach(([s,n])=>{
      const v=p[s]?p[s].text:'';
      h+=`<div class="slot" onclick="openSlot('${k}','${s}')"><div class="slot-k">${n}</div><div class="slot-v ${v?'':'empty'}">${v?esc(v):'+'}</div></div>`;
    });
    h+='</div>';
  }
  h+=`<div class="row-btns"><button class="btn-primary" onclick="addWeekToShop()">Add this week to shopping</button></div>`;
  document.getElementById('meal-plan').innerHTML=h;
}

function openSheet(html){ document.getElementById('sheet').innerHTML=html; document.getElementById('sheet-bg').classList.add('open'); }
function closeSheet(){ document.getElementById('sheet-bg').classList.remove('open'); }

function openSlot(k,s){
  sheetCtx={k,s};
  let h=`<h3>Pick a meal</h3>`;
  if(recipes.length){
    h+=`<div class="card-title" style="margin-top:4px">Saved recipes</div>`;
    h+=recipes.map(r=>`<div class="recipe-row" onclick="pickRecipe('${r.id}')"><div class="recipe-dot">${ic("bowl")}</div><div style="flex:1;font-size:14px">${esc(r.name)}</div></div>`).join('');
  }
  h+=`<div class="card-title" style="margin-top:14px">Or type it</div>
    <input class="field" id="slot-text" placeholder="e.g. Takeaway">
    <button class="btn-primary" onclick="saveSlotText()">Save</button>
    <button class="btn-ghost" style="margin-top:8px" onclick="clearSlot()">Clear</button>`;
  openSheet(h);
}
function setSlot(val){
  const p=getPlan(sheetCtx.k);
  if(val) p[sheetCtx.s]=val; else delete p[sheetCtx.s];
  save('plan_'+sheetCtx.k,p);
  closeSheet(); renderPlan(); updateHome();
}
function pickRecipe(id){ const r=getRecipe(id); if(r) setSlot({text:r.name,rid:id}); }
function saveSlotText(){ const t=document.getElementById('slot-text').value.trim(); setSlot(t?{text:t}:null); }
function clearSlot(){ setSlot(null); }

function renderHomeMeals(){
  const el=document.getElementById('home-meals'); if(!el) return;
  const p=getPlan(ymd(new Date()));
  const rows=SLOTS.filter(([s])=>p[s]).map(([s,n])=>`<div class="slot" style="border-top:none;cursor:default"><div class="slot-k">${n}</div><div class="slot-v">${esc(p[s].text)}</div></div>`);
  el.innerHTML=rows.length?rows.join(''):'<div style="font-size:13px;color:var(--text-light)">Nothing planned yet</div>';
}

// ---- SHOPPING ----
function saveShop(){ save('shop',shop); }
function addShopItem(t){
  t=t.trim(); if(!t) return false;
  if(shop.some(i=>!i.done && (i.t.toLowerCase()===t.toLowerCase() || ingKey(i.t)===ingKey(t)))) return false;
  shop.push({id:'i'+Date.now()+Math.random().toString(36).slice(2,6),t,done:false});
  return true;
}
function renderShop(){
  const open=shop.filter(i=>!i.done), done=shop.filter(i=>i.done);
  let h=`<div class="card"><div class="add-row"><input id="shop-in" placeholder="Add item" onkeydown="if(event.key==='Enter')shopAdd()"><button onclick="shopAdd()">+</button></div>`;
  h+=open.length?open.map(i=>`<div class="check-item" onclick="shopToggle('${i.id}')"><div class="check-box"><svg viewBox="0 0 12 12" fill="none" stroke="white" stroke-width="2.5"><polyline points="2,6 5,9 10,3"/></svg></div><div class="check-label">${esc(i.t)}</div></div>`).join(''):'<div style="font-size:13px;color:var(--text-light)">List is empty</div>';
  h+='</div>';
  h+=`<div class="card"><div class="card-title">Top ups</div><div class="chips">`;
  h+=topups.map((t,n)=>`<span class="tchip" onclick="topupAdd(${n})">${esc(t)}<i onclick="event.stopPropagation();topupRemove(${n})">×</i></span>`).join('');
  h+=`</div><div class="add-row" style="margin-top:${topups.length?12:0}px;margin-bottom:0"><input id="topup-in" placeholder="Save a usual item" onkeydown="if(event.key==='Enter')topupSave()"><button onclick="topupSave()">+</button></div>
    <div style="font-size:11px;color:var(--text-light);margin-top:8px">Tap one to add it to the list</div></div>`;
  if(done.length){
    h+=`<div class="card"><div class="card-title">Got it</div>`;
    h+=done.map(i=>`<div class="check-item" onclick="shopToggle('${i.id}')"><div class="check-box done"><svg viewBox="0 0 12 12" fill="none" stroke="white" stroke-width="2.5"><polyline points="2,6 5,9 10,3"/></svg></div><div class="check-label done">${esc(i.t)}</div></div>`).join('');
    h+=`<button class="btn-ghost" style="margin-top:12px" onclick="shopClearDone()">Clear ticked items</button></div>`;
  }
  document.getElementById('meal-shop').innerHTML=h;
}
function shopAdd(){ const el=document.getElementById('shop-in'); if(addShopItem(el.value)){ saveShop(); } renderShop(); }
function shopToggle(id){ const i=shop.find(x=>x.id===id); if(i){ i.done=!i.done; const k=ingKey(i.t); if(k){ if(i.done){ if(have.indexOf(k)<0) have.push(k); } else { have=have.filter(x=>x!==k); soon=soon.filter(x=>x!==k); } save('have',have); save('soon',soon); } saveShop(); renderShop(); } }
function shopClearDone(){ shop=shop.filter(i=>!i.done); saveShop(); renderShop(); }
function topupSave(){ const el=document.getElementById('topup-in'); const t=el.value.trim(); if(t&&!topups.includes(t)){ topups.push(t); save('topups',topups); } renderShop(); }
function topupRemove(n){ topups.splice(n,1); save('topups',topups); renderShop(); }
function topupAdd(n){ if(addShopItem(topups[n])){ saveShop(); showToast('Added'); } else showToast('Already on the list'); renderShop(); }

// ---- RECIPES ----
function recipeForm(){
  openSheet(`<h3>New recipe</h3>
    <input class="field" id="r-name" placeholder="Name">
    <textarea class="field" id="r-ing" placeholder="Ingredients, one per line"></textarea>
    <textarea class="field" id="r-notes" placeholder="Method or notes (optional)"></textarea>
    <button class="btn-primary" onclick="recipeSave()">Save</button>
    <button class="btn-ghost" style="margin-top:8px" onclick="closeSheet()">Cancel</button>`);
}
function recipeSave(){
  const name=document.getElementById('r-name').value.trim();
  if(!name){ showToast('Add a name'); return; }
  const ingredients=document.getElementById('r-ing').value.split('\n').map(x=>x.trim()).filter(Boolean);
  const notes=document.getElementById('r-notes').value.trim();
  recipes.push({id:'r'+Date.now(),name,ingredients,notes,fav:false});
  save('recipes',recipes); closeSheet(); renderRecipes();
}
function recipeFav(id){ const r=getRecipe(id); r.fav=!r.fav; save('recipes',recipes); closeSheet(); renderRecipes(); }
function recipeRemove(id){ recipes=recipes.filter(r=>r.id!==id); save('recipes',recipes); closeSheet(); renderRecipes(); }

// ================= PHASE 3 =================
const NAVGROUP = {plan:'together',reminders:'daily',maintenance:'house',wishlist:'house',home:'home',chores:'daily',habits:'daily',meals:'meals',schedule:'together',events:'together',ideas:'together',trips:'trips'};
const SEGS = {house:[['maintenance','Maintenance'],['wishlist','Wishlist']], daily:[['chores','Chores'],['habits','Habits'],['reminders','Reminders']], together:[['schedule','Week'],['events','Events'],['ideas','Ideas'],['plan','Plan']]};
const lastIn = {daily:'chores', together:'schedule', house:'maintenance'};
function goGroup(g) { if (g==='home'||g==='meals'||g==='trips') switchScreen(g); else switchScreen(lastIn[g]); }
function buildSegs() {
  Object.keys(SEGS).forEach(g => SEGS[g].forEach(pair => {
    const el = document.getElementById('screen-' + pair[0]); if (!el) return;
    const old = el.querySelector('.seg[data-seg]'); if (old) old.remove();
    const d = document.createElement('div'); d.className = 'seg'; d.setAttribute('data-seg','1');
    d.innerHTML = SEGS[g].map(x => `<button class="${x[0]===pair[0]?'on':''}" onclick="switchScreen('${x[0]}')">${x[1]}</button>`).join('');
    el.querySelector('.header').after(d);
  }));
}

const ICONS = {
  clipboard:'<path d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2"/><rect x="9" y="3" width="6" height="4" rx="1"/>',
  check:'<circle cx="12" cy="12" r="9"/><path d="M8 12l3 3 5-6"/>',
  calendar:'<rect x="3" y="4" width="18" height="18" rx="2"/><path d="M16 2v4M8 2v4M3 10h18"/>',
  heart:'<path d="M20.84 4.61a5.5 5.5 0 00-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 00-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 000-7.78z"/>',
  tv:'<rect x="3" y="5" width="18" height="12" rx="2"/><path d="M8 21h8"/>',
  coffee:'<path d="M4 8h13v6a5 5 0 01-5 5H9a5 5 0 01-5-5z"/><path d="M17 10h2a2 2 0 010 4h-2"/>',
  moon:'<path d="M20 14.5A8 8 0 019.5 4 8 8 0 1020 14.5z"/>',
  film:'<rect x="3" y="4" width="18" height="16" rx="2"/><path d="M3 9h18M3 15h18M8 4v16M16 4v16"/>',
  compass:'<circle cx="12" cy="12" r="9"/><path d="M15.5 8.5l-2 5-5 2 2-5z"/>',
  cup:'<path d="M6 4h12l-1.5 16h-9z"/><path d="M7 9h10"/>',
  activity:'<polyline points="3 12 7 12 10 5 14 19 17 12 21 12"/>',
  drop:'<path d="M12 3s6 6.5 6 11a6 6 0 01-12 0c0-4.5 6-11 6-11z"/>',
  no:'<circle cx="12" cy="12" r="8"/><path d="M6.5 17.5l11-11"/>',
  glass:'<path d="M7 3h10l-1 7a4 4 0 01-8 0z"/><path d="M12 14v7M9 21h6"/>',
  smoke:'<path d="M3 15h13v4H3z"/><path d="M19 15v4M22 15v4M17 4c0 3 3 3 3 6"/>',
  bowl:'<path d="M3 11h18a8 8 0 01-8 8h-2a8 8 0 01-8-8z"/><path d="M8 7c0-1.5 1-1.5 1-3M13 7c0-1.5 1-1.5 1-3"/>',
  star:'<polygon points="12 3 14.8 9 21 9.8 16.5 14.2 17.7 21 12 17.6 6.3 21 7.5 14.2 3 9.8 9.2 9"/>'
};
function ic(n) { return '<svg class="ico" viewBox="0 0 24 24">' + (ICONS[n] || '') + '</svg>'; }
function fillIcons() { document.querySelectorAll('[data-ic]').forEach(e => { e.innerHTML = ic(e.dataset.ic); }); }
const TICK = '<svg viewBox="0 0 12 12" fill="none" stroke="white" stroke-width="2.5"><polyline points="2,6 5,9 10,3"/></svg>';

// ---- IDEAS ----
const IDEA_TAGS = ['Free','Local','Outdoors','Romantic','At home','Adventure'];
const SEED_IDEAS = [{"id": "si1", "name": "Axe throwing", "tags": [], "notes": "", "done": true}, {"id": "si2", "name": "Motocross", "tags": [], "notes": "", "done": false}, {"id": "si3", "name": "Silver mine dam with Elephant's Eye hike", "tags": ["Outdoors"], "notes": "", "done": true}, {"id": "si4", "name": "West coast flowers (2027)", "tags": ["Outdoors"], "notes": "", "done": false}, {"id": "si5", "name": "Shooting range", "tags": [], "notes": "", "done": false}, {"id": "si6", "name": "Rage room", "tags": [], "notes": "", "done": false}, {"id": "si7", "name": "Sex on the beach", "tags": [], "notes": "", "done": false}, {"id": "si8", "name": "Go karting", "tags": [], "notes": "", "done": false}, {"id": "si9", "name": "Rollerskating", "tags": [], "notes": "", "done": false}, {"id": "si10", "name": "Kayaking", "tags": ["Outdoors"], "notes": "", "done": false}, {"id": "si11", "name": "Rock climbing", "tags": [], "notes": "", "done": false}, {"id": "si12", "name": "Camping in Beaverlac", "tags": ["Outdoors"], "notes": "", "done": false}, {"id": "si13", "name": "Aquarium", "tags": [], "notes": "", "done": false}, {"id": "si14", "name": "Recreation of first date", "tags": [], "notes": "", "done": false}, {"id": "si15", "name": "Bike ride to Simon's Town", "tags": ["Outdoors"], "notes": "", "done": true}, {"id": "si16", "name": "Ice skating", "tags": [], "notes": "", "done": false}, {"id": "si17", "name": "Bird watching at the west coast", "tags": ["Outdoors"], "notes": "", "done": false}, {"id": "si18", "name": "Sleep in a house boat", "tags": [], "notes": "", "done": false}, {"id": "si19", "name": "Overnight hike in Cape Point", "tags": ["Outdoors"], "notes": "", "done": false}, {"id": "si20", "name": "Airbnb cave", "tags": [], "notes": "", "done": false}, {"id": "si21", "name": "Play Exploding Kittens", "tags": ["At home"], "notes": "", "done": false}, {"id": "si22", "name": "Go supping in Noordhoek on the lake", "tags": ["Outdoors"], "notes": "", "done": false}, {"id": "si23", "name": "Boat ride in Noordhoek on the lake", "tags": ["Outdoors"], "notes": "", "done": true}, {"id": "si24", "name": "Take mushrooms in nature", "tags": ["Outdoors"], "notes": "", "done": false}, {"id": "si25", "name": "Watch a rugby game at the stadium", "tags": [], "notes": "", "done": true}, {"id": "si26", "name": "Bodega for ramen", "tags": [], "notes": "", "done": false}, {"id": "si27", "name": "Water colour painting", "tags": [], "notes": "", "done": false}, {"id": "si28", "name": "Pot planting and gardening", "tags": [], "notes": "", "done": false}, {"id": "si29", "name": "Sushi night", "tags": [], "notes": "", "done": false}, {"id": "si30", "name": "Painting date night", "tags": [], "notes": "", "done": true}, {"id": "si31", "name": "High tea at Mount Nelson", "tags": [], "notes": "", "done": false}, {"id": "si32", "name": "Bake cakes together", "tags": ["At home"], "notes": "", "done": false}, {"id": "si33", "name": "Disposable camera date", "tags": [], "notes": "", "done": false}, {"id": "si34", "name": "Pottery class date", "tags": [], "notes": "", "done": false}, {"id": "si35", "name": "Bookstore date", "tags": [], "notes": "", "done": false}, {"id": "si36", "name": "Play padel", "tags": [], "notes": "", "done": false}, {"id": "si37", "name": "Comedy show", "tags": [], "notes": "", "done": false}, {"id": "si38", "name": "Jazz night", "tags": [], "notes": "", "done": false}, {"id": "si39", "name": "Watch the ballet", "tags": [], "notes": "", "done": false}, {"id": "si40", "name": "Watch an opera", "tags": [], "notes": "", "done": false}, {"id": "si41", "name": "Go bowling", "tags": [], "notes": "", "done": false}, {"id": "si42", "name": "Papier mache bowls date", "tags": [], "notes": "", "done": false}, {"id": "si43", "name": "Tobogganing", "tags": [], "notes": "", "done": false}, {"id": "si44", "name": "Markets", "tags": [], "notes": "", "done": false}, {"id": "si45", "name": "Cape Point drive and beach day", "tags": ["Outdoors"], "notes": "", "done": false}, {"id": "si46", "name": "Oude Kraal braai day", "tags": ["Outdoors"], "notes": "", "done": false}, {"id": "si47", "name": "Walk from Sea Point to Noordhoek", "tags": ["Outdoors"], "notes": "", "done": false}, {"id": "si48", "name": "Hike up Constantia Neck to the dam", "tags": ["Outdoors"], "notes": "", "done": false}, {"id": "si49", "name": "City Code mystery game", "tags": [], "notes": "", "done": false}, {"id": "si50", "name": "Tokai forest walk and picnic", "tags": ["Outdoors"], "notes": "", "done": false}, {"id": "si51", "name": "Kirstenbosch gardens", "tags": ["Outdoors"], "notes": "", "done": false}, {"id": "si52", "name": "Millers Point beach in Simon's Town", "tags": ["Outdoors"], "notes": "", "done": false}];
let ideas = seedMerge('ideas', SEED_IDEAS);
let ideaFilter = 'All';
function ideasFiltered() {
  return ideas.slice().sort((a,b) => (a.done?1:0)-(b.done?1:0)).filter(i => ideaFilter==='All' || (ideaFilter==='To do' && !i.done) || (ideaFilter==='Done' && i.done) || (i.tags||[]).includes(ideaFilter));
}
function ideaDone(id) { const i = ideas.find(x => x.id === id); i.done = !i.done; save('ideas', ideas); closeSheet(); renderIdeas(); }
function ideaRemove(id) { ideas = ideas.filter(x => x.id !== id); save('ideas', ideas); closeSheet(); renderIdeas(); }
function ideaSurprise() {
  const pool = ideasFiltered().filter(i => !i.done);
  if (!pool.length) { showToast('No ideas to pick from'); return; }
  viewIdea(pool[Math.floor(Math.random() * pool.length)].id);
}

// ---- TRIPS ----
let trips = load('trips', []);
let tripOpen = null, tripTab = 'todo';
function saveTrips() { save('trips', trips); }
function curTrip() { return trips.find(t => t.id === tripOpen); }
function money(n) { return Number(n || 0).toLocaleString('en-GB'); }
function fmtRange(t) {
  if (!t.start) return '';
  const a = parseYmd(t.start); let s = a.getDate() + ' ' + MONTHS[a.getMonth()];
  if (t.end) { const b = parseYmd(t.end); s += ' to ' + b.getDate() + ' ' + MONTHS[b.getMonth()]; }
  return s;
}
function renderTrips() {
  const lv = document.getElementById('trips-list-view'), dv = document.getElementById('trip-detail-view');
  if (tripOpen && curTrip()) { lv.style.display = 'none'; dv.style.display = 'block'; renderTripDetail(); return; }
  tripOpen = null; lv.style.display = 'block'; dv.style.display = 'none';
  const row = t => `<div class="recipe-row" onclick="openTrip('${t.id}')"><div class="recipe-dot">${ic('compass')}</div><div style="flex:1"><div style="font-size:14px;font-weight:500">${esc(t.name)}</div><div style="font-size:11px;color:var(--text-light)">${esc(fmtRange(t) || 'No dates yet')}</div></div></div>`;
  const planned = trips.filter(t => t.status !== 'idea').sort((a,b) => (a.start||'9999').localeCompare(b.start||'9999'));
  const ideasT = trips.filter(t => t.status === 'idea');
  let h = '';
  if (planned.length) h += `<div class="section-label">Planned</div><div class="card">${planned.map(row).join('')}</div>`;
  if (ideasT.length) h += `<div class="section-label">Ideas</div><div class="card">${ideasT.map(row).join('')}</div>`;
  if (!trips.length) h = '<div class="card"><div style="font-size:13px;color:var(--text-light)">No trips saved yet</div></div>';
  document.getElementById('trips-groups').innerHTML = h;
}
function tripForm() {
  openSheet(`<h3>New trip</h3>
    <input class="field" id="tr-name" placeholder="Where to">
    <select class="field" id="tr-status"><option value="planned">Planned</option><option value="idea">Just an idea</option></select>
    <div style="display:flex;gap:8px"><input class="field" id="tr-start" type="date"><input class="field" id="tr-end" type="date"></div>
    <input class="field" id="tr-target" type="number" inputmode="decimal" placeholder="Budget (optional)">
    <button class="btn-primary" style="margin-top:6px" onclick="tripSave()">Save</button>
    <button class="btn-ghost" style="margin-top:8px" onclick="closeSheet()">Cancel</button>`);
}
function tripSave() {
  const name = document.getElementById('tr-name').value.trim();
  if (!name) { showToast('Add a destination'); return; }
  trips.push({ id:'t'+Date.now(), name, status:document.getElementById('tr-status').value, start:document.getElementById('tr-start').value, end:document.getElementById('tr-end').value, target:Number(document.getElementById('tr-target').value) || 0, todo:[], pack:[], spend:[] });
  saveTrips(); closeSheet(); renderTrips();
}
function openTrip(id) { tripOpen = id; tripTab = 'todo'; renderTrips(); window.scrollTo(0,0); }
function closeTrip() { tripOpen = null; renderTrips(); }
function tripTabSet(t) { tripTab = t; renderTripDetail(); }
function renderTripDetail() {
  const t = curTrip();
  const tabs = [['todo','To do'],['pack','Packing'],['spend','Budget']];
  let h = `<div class="week-nav"><button onclick="closeTrip()">‹</button><span>${esc(fmtRange(t) || (t.status==='idea' ? 'Idea' : ''))}</span><button onclick="tripOptions()" style="font-size:12px;width:auto;padding:0 14px;border-radius:17px">Options</button></div>
    <div style="padding:0 20px 14px"><div class="header-title" style="font-size:28px">${esc(t.name)}</div></div>
    <div class="seg">${tabs.map(x => `<button class="${tripTab===x[0]?'on':''}" onclick="tripTabSet('${x[0]}')">${x[1]}</button>`).join('')}</div><div class="card">`;
  if (tripTab === 'spend') {
    const total = t.spend.reduce((a,b) => a + Number(b.amt||0), 0);
    h += `<div class="sum-row"><div class="sum"><b>${money(total)}</b><span>Planned</span></div>${t.target ? `<div class="sum"><b>${money(t.target - total)}</b><span>Left</span></div>` : ''}</div>
      <div class="add-row"><input id="sp-name" placeholder="Item" style="flex:2"><input id="sp-amt" type="number" inputmode="decimal" placeholder="Amount" style="flex:1"><button onclick="tripAdd('spend')">+</button></div>`;
    h += t.spend.map(i => `<div class="check-item" style="cursor:default"><div class="check-label">${esc(i.t)}</div><div style="font-size:14px">${money(i.amt)}</div><span class="x" onclick="tripDel('spend','${i.id}')">×</span></div>`).join('');
  } else {
    h += `<div class="add-row"><input id="trip-in" placeholder="${tripTab==='todo'?'Add something to do':'Add to packing list'}" onkeydown="if(event.key==='Enter')tripAdd('${tripTab}')"><button onclick="tripAdd('${tripTab}')">+</button></div>`;
    h += t[tripTab].map(i => `<div class="check-item" onclick="tripToggle('${tripTab}','${i.id}')"><div class="check-box ${i.done?'done':''}">${TICK}</div><div class="check-label ${i.done?'done':''}">${esc(i.t)}</div><span class="x" onclick="event.stopPropagation();tripDel('${tripTab}','${i.id}')">×</span></div>`).join('');
    if (tripTab === 'pack' && t.pack.some(i => i.done)) h += `<button class="btn-ghost" style="margin-top:12px" onclick="tripResetPack()">Untick everything</button>`;
  }
  h += '</div>';
  document.getElementById('trip-detail-view').innerHTML = h;
}
function tripAdd(key) {
  const t = curTrip();
  if (key === 'spend') {
    const n = document.getElementById('sp-name').value.trim(), a = Number(document.getElementById('sp-amt').value);
    if (!n) return; t.spend.push({ id:'s'+Date.now(), t:n, amt:a || 0 });
  } else {
    const v = document.getElementById('trip-in').value.trim(); if (!v) return;
    t[key].push({ id:'x'+Date.now(), t:v, done:false });
  }
  saveTrips(); renderTripDetail();
}
function tripToggle(key, id) { const i = curTrip()[key].find(x => x.id === id); i.done = !i.done; saveTrips(); renderTripDetail(); }
function tripDel(key, id) { const t = curTrip(); t[key] = t[key].filter(x => x.id !== id); saveTrips(); renderTripDetail(); }
function tripResetPack() { curTrip().pack.forEach(i => i.done = false); saveTrips(); renderTripDetail(); }
function tripOptions() {
  const t = curTrip();
  openSheet(`<h3>${esc(t.name)}</h3>
    <button class="btn-primary" onclick="tripStatus()">${t.status==='idea' ? 'Move to planned' : 'Save as an idea'}</button>
    <button class="btn-ghost" style="margin-top:8px" onclick="tripRemove()">Remove trip</button>`);
}
function tripStatus() { const t = curTrip(); t.status = t.status==='idea' ? 'planned' : 'idea'; saveTrips(); closeSheet(); renderTripDetail(); }
function tripRemove() { trips = trips.filter(x => x.id !== tripOpen); tripOpen = null; saveTrips(); closeSheet(); renderTrips(); }

// ================= PHASE 4 AND 5 =================
const DAYS_LONG = ['Sunday','Monday','Tuesday','Wednesday','Thursday','Friday','Saturday'];
const WHO_NAME = {both:'Both', megan:'Megan', eddie:'Eddie'};

// ---- TASKS ----
let tasks = load('tasks', []);
function saveTasks() { save('tasks', tasks); }
function mineTasks() { return tasks.filter(t => t.who === 'both' || t.who === currentPerson); }
function renderHomeTasks() {
  const el = document.getElementById('home-tasks'); if (!el) return;
  const mine = mineTasks();
  const ordered = mine.filter(t => !t.done).concat(mine.filter(t => t.done));
  let h = ordered.map(t => `<div class="check-item" onclick="taskToggle('${t.id}')"><div class="check-box ${t.done?'done':''}">${TICK}</div><div class="check-label ${t.done?'done':''}">${esc(t.t)}</div><div class="check-who">${whoLabel(t.who)}</div></div>`).join('');
  if (!mine.length) h = '<div style="font-size:13px;color:var(--text-light)">No tasks</div>';
  if (mine.some(t => t.done)) h += '<button class="btn-ghost" style="margin-top:12px" onclick="taskClear()">Clear ticked</button>';
  el.innerHTML = h;
}
function taskAdd() {
  const i = document.getElementById('task-in'); const v = i.value.trim(); if (!v) return;
  const w = document.getElementById('task-who').value;
  tasks.push({ id:'k'+Date.now(), t:v, who: w === 'me' ? currentPerson : 'both', done:false });
  saveTasks(); i.value = ''; renderHomeTasks();
}
function taskToggle(id) { const t = tasks.find(x => x.id === id); t.done = !t.done; saveTasks(); renderHomeTasks(); }
function taskClear() { tasks = tasks.filter(t => !(t.done && (t.who === 'both' || t.who === currentPerson))); saveTasks(); renderHomeTasks(); }

// ---- OWN HABITS ----
let chabits = load('chabits', []);
function chKey() { return 'chabits_' + ymd(new Date()); }
function renderCustomHabits() {
  const el = document.getElementById('chabit-list'); if (!el) return;
  document.getElementById('ch-title').textContent = (currentPerson === 'megan' ? 'Megan' : 'Eddie') + "'s own habits";
  const mine = chabits.filter(h => h.who === currentPerson); const done = load(chKey(), {});
  el.innerHTML = mine.length ? mine.map(h => `<div class="check-item" onclick="chToggle('${h.id}')"><div class="check-box ${done[h.id]?'done':''}">${TICK}</div><div class="check-label ${done[h.id]?'done':''}">${esc(h.name)}</div><span class="x" onclick="event.stopPropagation();chDel('${h.id}')">×</span></div>`).join('') : '<div style="font-size:13px;color:var(--text-light)">None yet</div>';
}
function chAdd() { const i = document.getElementById('ch-in'); const v = i.value.trim(); if (!v) return; chabits.push({ id:'c'+Date.now(), name:v, who:currentPerson }); save('chabits', chabits); i.value = ''; renderCustomHabits(); }
function chToggle(id) { const d = load(chKey(), {}); d[id] = !d[id]; save(chKey(), d); renderCustomHabits(); }
function chDel(id) { chabits = chabits.filter(h => h.id !== id); save('chabits', chabits); renderCustomHabits(); }

// ---- REMINDERS ----
let rems = load('rems', []);
const REP = [['daily','Every day'],['weekdays','Weekdays'],['weekly','Weekly'],['once','Once']];
function remDue(r, d) {
  const dow = d.getDay();
  if (r.rep === 'daily') return true;
  if (r.rep === 'weekdays') return dow >= 1 && dow <= 5;
  if (r.rep === 'weekly') return Number(r.day) === dow;
  if (r.rep === 'once') return r.date === ymd(d);
  return false;
}
function repText(r) {
  if (r.rep === 'weekly') return 'Every ' + DAYS_LONG[Number(r.day)];
  if (r.rep === 'once') return r.date;
  return (REP.find(x => x[0] === r.rep) || ['',''])[1];
}
function remRow(r, click) {
  return `<div class="recipe-row" ${click ? `onclick="viewRem('${r.id}')"` : 'style="cursor:default"'}><div class="recipe-dot" style="width:auto;min-width:50px;padding:0 8px;font-size:12px;font-weight:600;color:var(--sage)">${esc(r.time)}</div><div style="flex:1"><div style="font-size:14px;font-weight:500">${esc(r.title)}</div><div style="font-size:11px;color:var(--text-light)">${esc(repText(r))}, ${WHO_NAME[r.who]}</div></div></div>`;
}
function renderRems() {
  const list = rems.slice().sort((a,b) => a.time.localeCompare(b.time));
  document.getElementById('rem-list').innerHTML = list.length ? list.map(r => remRow(r, true)).join('') : '<div style="font-size:13px;color:var(--text-light)">No reminders yet</div>';
}
function renderHomeRems() {
  const el = document.getElementById('home-rems'); if (!el) return;
  const now = new Date();
  const list = rems.filter(r => remDue(r, now) && (r.who === 'both' || r.who === currentPerson)).sort((a,b) => a.time.localeCompare(b.time));
  document.getElementById('home-rem-card').style.display = list.length ? 'block' : 'none';
  el.innerHTML = list.map(r => remRow(r, false)).join('');
}
function remForm() {
  openSheet(`<h3>New reminder</h3>
    <input class="field" id="rm-title" placeholder="What">
    <input class="field" id="rm-time" type="time">
    <select class="field" id="rm-rep" onchange="remRepChange()">${REP.map(x => `<option value="${x[0]}">${x[1]}</option>`).join('')}</select>
    <select class="field" id="rm-day" style="display:none">${DAYS_LONG.map((n,i) => `<option value="${i}">${n}</option>`).join('')}</select>
    <input class="field" id="rm-date" type="date" style="display:none">
    <select class="field" id="rm-who"><option value="both">Both</option><option value="megan">Megan</option><option value="eddie">Eddie</option></select>
    <button class="btn-primary" style="margin-top:6px" onclick="remSave()">Save</button>
    <button class="btn-ghost" style="margin-top:8px" onclick="closeSheet()">Cancel</button>`);
}
function remRepChange() {
  const v = document.getElementById('rm-rep').value;
  document.getElementById('rm-day').style.display = v === 'weekly' ? 'block' : 'none';
  document.getElementById('rm-date').style.display = v === 'once' ? 'block' : 'none';
}
function remSave() {
  const title = document.getElementById('rm-title').value.trim(), time = document.getElementById('rm-time').value, rep = document.getElementById('rm-rep').value;
  const date = document.getElementById('rm-date').value;
  if (!title || !time) { showToast('Add a name and time'); return; }
  if (rep === 'once' && !date) { showToast('Add a date'); return; }
  rems.push({ id:'m'+Date.now(), title, time, rep, day:Number(document.getElementById('rm-day').value), date, who:document.getElementById('rm-who').value });
  save('rems', rems); closeSheet(); renderRems(); renderHomeRems();
}
function viewRem(id) {
  const r = rems.find(x => x.id === id); if (!r) return;
  openSheet(`<h3>${esc(r.title)}</h3>
    <div style="font-size:13px;color:var(--text-mid);margin-bottom:14px">${esc(r.time)}, ${esc(repText(r))}, ${WHO_NAME[r.who]}</div>
    <button class="btn-primary" onclick="remIcs('${id}')">Add to Apple Calendar</button>
    <button class="btn-ghost" style="margin-top:8px" onclick="remRemove('${id}')">Remove</button>`);
}
function remRemove(id) { rems = rems.filter(r => r.id !== id); save('rems', rems); closeSheet(); renderRems(); renderHomeRems(); }

// ---- CALENDAR FILE (ICS) ----
function icsEsc(s) { return String(s).replace(/\\/g,'\\\\').replace(/;/g,'\;').replace(/,/g,'\\,').replace(/\n/g,'\\n'); }
function icsStamp() { return new Date().toISOString().replace(/[-:]/g,'').replace(/\.\d+Z/,'Z'); }
function icsRem(r) {
  const t = r.time.split(':'); const codes = ['SU','MO','TU','WE','TH','FR','SA'];
  let start = new Date(); start.setHours(0,0,0,0);
  if (r.rep === 'once') start = parseYmd(r.date);
  else if (r.rep === 'weekly') { while (start.getDay() !== Number(r.day)) start.setDate(start.getDate() + 1); }
  else if (r.rep === 'weekdays') { while (start.getDay() === 0 || start.getDay() === 6) start.setDate(start.getDate() + 1); }
  const ds = ymd(start).replace(/-/g,'') + 'T' + t[0].padStart(2,'0') + t[1] + '00';
  const rr = r.rep === 'daily' ? 'RRULE:FREQ=DAILY' : r.rep === 'weekdays' ? 'RRULE:FREQ=WEEKLY;BYDAY=MO,TU,WE,TH,FR' : r.rep === 'weekly' ? 'RRULE:FREQ=WEEKLY;BYDAY=' + codes[Number(r.day)] : '';
  return ['BEGIN:VEVENT','UID:'+r.id+'@our-home','DTSTAMP:'+icsStamp(),'DTSTART:'+ds,'DURATION:PT15M',rr,'SUMMARY:'+icsEsc(r.title),'BEGIN:VALARM','TRIGGER:PT0M','ACTION:DISPLAY','DESCRIPTION:'+icsEsc(r.title),'END:VALARM','END:VEVENT'].filter(Boolean);
}
function icsEvent(e) {
  const nx = parseYmd(e.date); nx.setDate(nx.getDate() + 1);
  return ['BEGIN:VEVENT','UID:'+e.id+'@our-home','DTSTAMP:'+icsStamp(),'DTSTART;VALUE=DATE:'+e.date.replace(/-/g,''),'DTEND;VALUE=DATE:'+ymd(nx).replace(/-/g,''),e.yearly?'RRULE:FREQ=YEARLY':'','SUMMARY:'+icsEsc(e.label),'BEGIN:VALARM','TRIGGER:-PT15H','ACTION:DISPLAY','DESCRIPTION:'+icsEsc(e.label),'END:VALARM','END:VEVENT'].filter(Boolean);
}
function icsWrap(lines) { return ['BEGIN:VCALENDAR','VERSION:2.0','PRODID:-//Our Home//EN','CALSCALE:GREGORIAN'].concat(lines, ['END:VCALENDAR']).join('\r\n'); }
async function downloadIcs(name, lines) {
  try {
    const file = new File([icsWrap(lines)], name, { type:'text/calendar' });
    if (navigator.canShare && navigator.canShare({ files:[file] })) { await navigator.share({ files:[file] }); return; }
    const a = document.createElement('a'); a.href = URL.createObjectURL(file); a.download = name;
    document.body.appendChild(a); a.click(); a.remove();
    showToast('Open the file to add it');
  } catch (e) { if (e && e.name === 'AbortError') return; showToast('Could not make the file'); }
}
function remIcs(id) { downloadIcs('reminder.ics', icsRem(rems.find(r => r.id === id))); }
function remExportAll() { if (!rems.length) { showToast('No reminders yet'); return; } downloadIcs('reminders.ics', [].concat.apply([], rems.map(icsRem))); }
function eventIcs(id) { downloadIcs('event.ics', icsEvent(eventsData.find(e => e.id === id))); }
function eventsExportAll() { if (!eventsData.length) { showToast('No events yet'); return; } downloadIcs('events.ics', [].concat.apply([], eventsData.map(icsEvent))); }

// ---- MAINTENANCE ----
let mnts = load('mnts', []);
function mntDue(m) {
  if (!m.last || !m.every) return null;
  const d = parseYmd(m.last);
  if (m.unit === 'weeks') d.setDate(d.getDate() + 7 * m.every); else d.setMonth(d.getMonth() + Number(m.every));
  return d;
}
function mntDays(m) { const d = mntDue(m); if (!d) return null; const n = new Date(); n.setHours(0,0,0,0); return Math.round((d - n) / 86400000); }
function mntText(m) {
  if (!m.last) return 'Not logged yet';
  const n = mntDays(m);
  if (n === null) { const d = parseYmd(m.last); return 'Last done ' + d.getDate() + ' ' + MONTHS[d.getMonth()] + ' ' + d.getFullYear(); }
  if (n < 0) return 'Overdue by ' + (-n) + (n === -1 ? ' day' : ' days');
  if (n === 0) return 'Due today';
  return 'Due in ' + n + (n === 1 ? ' day' : ' days');
}
function renderMnts() {
  const list = mnts.slice().sort((a,b) => { const x = mntDays(a), y = mntDays(b); return (x === null ? 99999 : x) - (y === null ? 99999 : y); });
  document.getElementById('mnt-list').innerHTML = list.length ? list.map(m => `<div class="recipe-row" onclick="viewMnt('${m.id}')"><div class="recipe-dot">${ic('check')}</div><div style="flex:1"><div style="font-size:14px;font-weight:500">${esc(m.name)}</div><div class="bad ${mntDays(m) !== null && mntDays(m) < 0 ? 'overdue' : ''}" style="color:var(--text-light)">${esc(mntText(m))}</div></div></div>`).join('') : '<div style="font-size:13px;color:var(--text-light)">Nothing logged yet</div>';
}
function mntForm() {
  openSheet(`<h3>New item</h3>
    <input class="field" id="mn-name" placeholder="What">
    <div class="card-title" style="margin-top:6px">Last done (optional)</div>
    <input class="field" id="mn-last" type="date">
    <div class="card-title" style="margin-top:6px">Repeat every (optional)</div>
    <div style="display:flex;gap:8px"><input class="field" id="mn-every" type="number" inputmode="numeric" placeholder="Number"><select class="field" id="mn-unit"><option value="months">Months</option><option value="weeks">Weeks</option></select></div>
    <textarea class="field" id="mn-notes" placeholder="Notes (optional)" style="min-height:60px"></textarea>
    <button class="btn-primary" onclick="mntSave()">Save</button>
    <button class="btn-ghost" style="margin-top:8px" onclick="closeSheet()">Cancel</button>`);
}
function mntSave() {
  const name = document.getElementById('mn-name').value.trim(); if (!name) { showToast('Add a name'); return; }
  const last = document.getElementById('mn-last').value;
  mnts.push({ id:'n'+Date.now(), name, last, hist: last ? [last] : [], every:Number(document.getElementById('mn-every').value) || 0, unit:document.getElementById('mn-unit').value, notes:document.getElementById('mn-notes').value.trim() });
  save('mnts', mnts); closeSheet(); renderMnts();
}
function viewMnt(id) {
  const m = mnts.find(x => x.id === id); if (!m) return;
  const hist = (m.hist || []).slice().sort().reverse();
  openSheet(`<h3>${esc(m.name)}</h3>
    <div style="font-size:13px;color:var(--text-mid);margin-bottom:12px">${esc(mntText(m))}${m.every ? ', every ' + m.every + ' ' + m.unit : ''}</div>
    ${m.notes ? `<div style="font-size:14px;color:var(--text-mid);white-space:pre-wrap;margin-bottom:12px">${esc(m.notes)}</div>` : ''}
    ${hist.length ? '<div class="card-title">History</div>' + hist.map(d => { const x = parseYmd(d); return `<div class="ing">${x.getDate()} ${MONTHS[x.getMonth()]} ${x.getFullYear()}</div>`; }).join('') : ''}
    <button class="btn-primary" style="margin-top:14px" onclick="mntDone('${id}')">Done today</button>
    <button class="btn-ghost" style="margin-top:8px" onclick="mntRemove('${id}')">Remove</button>`);
}
function mntDone(id) { const m = mnts.find(x => x.id === id); const t = ymd(new Date()); m.last = t; (m.hist = m.hist || []).push(t); save('mnts', mnts); closeSheet(); renderMnts(); }
function mntRemove(id) { mnts = mnts.filter(x => x.id !== id); save('mnts', mnts); closeSheet(); renderMnts(); }

// ---- WISHLIST ----
let wishes = load('wishes', []);
let wlFilter = 'To get';
function wishGot(id) { const w = wishes.find(x => x.id === id); w.got = !w.got; save('wishes', wishes); closeSheet(); renderWishes(); }
function wishRemove(id) { wishes = wishes.filter(x => x.id !== id); save('wishes', wishes); closeSheet(); renderWishes(); }

// ================= MEAL MATCHING =================
const DESC = new Set(['finely','diced','fresh','frozen','very','ripe','melted','grated','baby','cooked','generous','optional','whole','small','large','medium','plain','chopped','charred']);
const BASICS = new Set(['salt','black pepper','pepper','pasta water','warm water','water']);
const SYN = {'red onion':'onion','green pepper':'bell pepper','sweetcorn':'corn','sweet pickled jalapeño':'pickled jalapeño','tortilla chip':'nacho chip'};
function ingBase(s) { return String(s).split(',')[0].replace(/\(.*?\)/g,'').trim(); }
function ingKey(s) {
  let t = ingBase(s).toLowerCase();
  if (/tortilla or nacho/.test(t)) t = 'nacho chips';
  t = t.split(' or ')[0];
  let k = t.split(/\s+/).filter(w => w && !DESC.has(w)).join(' ');
  if (/oes$/.test(k)) k = k.slice(0,-2); else if (/s$/.test(k) && !/(ss|us)$/.test(k)) k = k.slice(0,-1);
  return SYN[k] || k;
}
function ingLabel(g) {
  let t = ingBase(g);
  if (/tortilla or nacho/i.test(t)) t = 'Nacho chips';
  t = t.split(/ or /i)[0];
  return cap(t.split(/\s+/).filter(w => w && !DESC.has(w.toLowerCase())).join(' '));
}
function cap(t) { return t.charAt(0).toUpperCase() + t.slice(1); }
function recKeys(r) {
  const out = [];
  (r.ingredients || []).forEach(g => { const k = ingKey(g); if (k && !BASICS.has(k) && out.indexOf(k) < 0) out.push(k); });
  return out;
}
function ingIndex() {
  const m = {};
  recipes.forEach(r => (r.ingredients || []).forEach(g => {
    const k = ingKey(g); if (!k || BASICS.has(k)) return;
    if (!m[k]) m[k] = { label: ingLabel(g), rec: [] };
    if (m[k].rec.indexOf(r.id) < 0) m[k].rec.push(r.id);
  }));
  return m;
}
function overlapOf(a, b) { const B = new Set(recKeys(b)); return recKeys(a).filter(k => B.has(k)); }

let have = load('have', []);
let recMode = 'all';
let combo = [];

// ---- PICKER (choose ingredients for shopping) ----
let pk = { items: [], title: '' };
function itemsFromRecipes(list) {
  const seen = {}, out = [];
  list.forEach(r => (r.ingredients || []).forEach(g => {
    const k = ingKey(g); if (!k) return;
    if (seen[k]) { seen[k].n++; return; }
    const it = { label: g, k, n: 1 }; seen[k] = it; out.push(it);
  }));
  const hv = new Set(have);
  return out.map(i => ({ label: i.label, sub: hv.has(i.k) ? 'You have this' : (i.n > 1 ? 'Used in ' + i.n + ' meals' : ''), on: !hv.has(i.k) }));
}
function openPicker(title, items) {
  pk = { title, items: items.map(x => ({ label:x.label, sub:x.sub || '', on:x.on !== false })) };
  const n = pk.items.filter(i => i.on).length;
  openSheet(`<h3>${esc(title)}</h3>
    <div style="display:flex;gap:8px;margin-bottom:6px"><button class="btn-ghost" style="padding:8px" onclick="pkAll(true)">Select all</button><button class="btn-ghost" style="padding:8px" onclick="pkAll(false)">Select none</button></div>
    ${pk.items.map((i,x) => `<div class="check-item" onclick="pkToggle(${x})"><div class="check-box ${i.on?'done':''}" id="pk-b-${x}">${TICK}</div><div class="check-label">${esc(i.label)}${i.sub ? `<div style="font-size:11px;color:var(--text-light);margin-top:2px">${esc(i.sub)}</div>` : ''}</div></div>`).join('')}
    <button class="btn-primary" style="margin-top:14px" id="pk-btn" onclick="pkDone()">Add ${n} to shopping</button>`);
}
function pkCount() { document.getElementById('pk-btn').textContent = 'Add ' + pk.items.filter(i => i.on).length + ' to shopping'; }
function pkToggle(x) { pk.items[x].on = !pk.items[x].on; document.getElementById('pk-b-' + x).classList.toggle('done', pk.items[x].on); pkCount(); }
function pkAll(v) { pk.items.forEach((i,x) => { i.on = v; document.getElementById('pk-b-' + x).classList.toggle('done', v); }); pkCount(); }
function pkDone() {
  let n = 0; pk.items.filter(i => i.on).forEach(i => { if (addShopItem(i.label)) n++; });
  saveShop(); closeSheet(); showToast(n + ' added');
  if (mealTab === 'shop') renderShop();
}
function recipeToShop(id) { const r = getRecipe(id); if (r) openPicker(r.name, itemsFromRecipes([r])); }
function addWeekToShop() {
  const start = new Date(); start.setHours(0,0,0,0);
  start.setDate(start.getDate() - ((start.getDay() + 6) % 7) + weekOffset * 7);
  const list = [];
  for (let i = 0; i < 7; i++) {
    const d = new Date(start); d.setDate(start.getDate() + i);
    const p = getPlan(ymd(d));
    SLOTS.forEach(sl => { const v = p[sl[0]]; if (v && v.rid) { const r = getRecipe(v.rid); if (r && list.indexOf(r) < 0) list.push(r); } });
  }
  if (!list.length) { showToast('No saved recipes planned'); return; }
  openPicker('This week', itemsFromRecipes(list));
}
function comboToShop() { const sel = recipes.filter(r => combo.indexOf(r.id) >= 0); if (sel.length) openPicker('Chosen meals', itemsFromRecipes(sel)); }

// ---- RECIPES SCREEN ----
function renderRecipes() {
  const modes = [['all','All'],['overlap','Overlap'],['have','I have']];
  let h = `<div class="seg">${modes.map(m => `<button class="${recMode===m[0]?'on':''}" onclick="recMode='${m[0]}';renderRecipes()">${m[1]}</button>`).join('')}</div>`;
  if (recMode === 'all') h += recipesAllHtml();
  else if (recMode === 'overlap') h += overlapHtml();
  else h += haveHtml();
  document.getElementById('meal-recipes').innerHTML = h;
  if (recMode === 'have') haveRefresh();
}
function recipesAllHtml() {
  let h = '<div class="card">';
  h += recipes.length ? recipes.map(r => `<div class="recipe-row" onclick="viewRecipe('${r.id}')"><div class="recipe-dot">${ic(r.fav?'star':'bowl')}</div><div style="flex:1"><div style="font-size:14px;font-weight:500">${esc(r.name)}</div><div style="font-size:11px;color:var(--text-light)">${(r.ingredients||[]).length} ingredients</div></div></div>`).join('') : '<div style="font-size:13px;color:var(--text-light);padding-bottom:4px">No recipes saved yet</div>';
  return h + '<button class="btn-primary" style="margin-top:14px" onclick="recipeForm()">Save a recipe</button></div>';
}
function viewRecipe(id) {
  const r = getRecipe(id); if (!r) return;
  let best = null;
  recipes.forEach(o => { if (o.id === id) return; const n = overlapOf(r, o).length; if (n && (!best || n > best.n)) best = { o, n }; });
  openSheet(`<h3>${esc(r.name)}</h3>
    ${(r.ingredients||[]).map(g => `<div class="ing">${esc(g)}</div>`).join('')}
    ${r.notes ? `<div style="font-size:13px;color:var(--text-mid);margin-top:12px;white-space:pre-wrap">${esc(r.notes)}</div>` : ''}
    ${best ? `<div style="font-size:12px;color:var(--text-mid);margin-top:12px">Shares the most with ${esc(best.o.name)}, ${best.n} ingredient${best.n===1?'':'s'}</div>` : ''}
    <button class="btn-primary" style="margin-top:16px" onclick="recipeToShop('${id}')">Choose ingredients for shopping</button>
    <button class="btn-ghost" style="margin-top:8px" onclick="recipeFav('${id}')">${r.fav?'Remove star':'Star as a favourite'}</button>
    <button class="btn-ghost" style="margin-top:8px" onclick="recipeRemove('${id}')">Remove recipe</button>`);
}

// ---- OVERLAP ----
function comboToggle(id) { const n = combo.indexOf(id); if (n >= 0) combo.splice(n,1); else combo.push(id); renderRecipes(); }
function fitList(sel) {
  const U = new Set(); sel.forEach(r => recKeys(r).forEach(k => U.add(k)));
  return recipes.filter(r => sel.indexOf(r) < 0).map(r => { const ks = recKeys(r); const add = ks.filter(k => !U.has(k)).length; return { r, add, share: ks.length - add }; })
    .filter(x => x.share > 0).sort((a,b) => a.add - b.add || b.share - a.share).slice(0,3);
}
function overlapHtml() {
  if (recipes.length < 2) return '<div class="card"><div style="font-size:13px;color:var(--text-light)">Save at least two recipes to compare them</div></div>';
  combo = combo.filter(id => getRecipe(id));
  const sel = recipes.filter(r => combo.indexOf(r.id) >= 0);
  const idx = ingIndex();
  let h = `<div class="card"><div class="card-title">Shop for together</div><div class="chips">${recipes.map(r => `<span class="tchip ${combo.indexOf(r.id)>=0?'sel':''}" onclick="comboToggle('${r.id}')">${esc(r.name)}</span>`).join('')}</div>`;
  if (sel.length >= 2) {
    const cnt = {}; let sum = 0;
    sel.forEach(r => recKeys(r).forEach(k => { cnt[k] = (cnt[k] || 0) + 1; sum++; }));
    const union = Object.keys(cnt).length;
    const shared = Object.keys(cnt).filter(k => cnt[k] > 1);
    h += `<div class="sum-row" style="margin-top:14px"><div class="sum"><b>${union}</b><span>To buy</span></div><div class="sum"><b>${sum - union}</b><span>Overlap</span></div></div>`;
    if (shared.length) h += `<div style="font-size:12px;color:var(--text-mid)">Shared: ${esc(shared.map(k => idx[k] ? idx[k].label : cap(k)).join(', '))}</div>`;
  } else {
    h += '<div style="font-size:12px;color:var(--text-light);margin-top:12px">Pick two or more meals to see how much they overlap</div>';
  }
  if (sel.length) {
    const fits = fitList(sel);
    if (fits.length) h += `<div class="card-title" style="margin-top:16px">Fits well with these</div>` + fits.map(f => `<div class="recipe-row" onclick="comboToggle('${f.r.id}')"><div style="flex:1"><div style="font-size:14px;font-weight:500">${esc(f.r.name)}</div><div style="font-size:11px;color:var(--text-light)">Shares ${f.share}, ${f.add === 0 ? 'nothing new to buy' : f.add + ' new to buy'}</div></div></div>`).join('');
    h += `<button class="btn-primary" style="margin-top:14px" onclick="comboToShop()">Choose ingredients for shopping</button>`;
  }
  h += '</div>';
  const multi = Object.keys(idx).filter(k => idx[k].rec.length > 1).sort((a,b) => idx[b].rec.length - idx[a].rec.length || a.localeCompare(b));
  h += `<div class="card"><div class="card-title">Used in more than one meal</div>`;
  h += multi.length ? multi.map(k => `<div class="ing"><div style="font-weight:500">${esc(idx[k].label)}</div><div style="font-size:11px;color:var(--text-light)">${esc(idx[k].rec.map(id => getRecipe(id).name).join(', '))}</div></div>`).join('') : '<div style="font-size:13px;color:var(--text-light)">No shared ingredients yet</div>';
  return h + '</div>';
}

// ---- I HAVE ----
function haveHtml() {
  return `<div class="card"><div class="card-title">What do you have</div>
    <input class="field" id="have-in" placeholder="Type an ingredient" oninput="haveRefresh()" onkeydown="if(event.key==='Enter')haveEnter()">
    <div class="chips" id="have-sel" style="margin-top:12px"></div>
    <div class="chips" id="have-sugg" style="margin-top:12px"></div>
    <button class="btn-ghost" style="margin-top:12px" onclick="haveClear()">Clear list</button></div>
    <div class="card"><div class="card-title">Meals you could make</div><div id="have-res"></div></div>`;
}
function haveAdd(k) { if (k && have.indexOf(k) < 0) have.push(k); save('have', have); const i = document.getElementById('have-in'); if (i) i.value = ''; haveRefresh(); }
function haveEnter() { const i = document.getElementById('have-in'); const t = i.value.trim(); if (t) haveAdd(ingKey(t)); }

// ================= EDITABLE WEEK, IDEAS, WISHLIST =================
const ORDER = ['mon','tue','wed','thu','fri','sat','sun'];
const DAYK = ['sun','mon','tue','wed','thu','fri','sat'];
const DAYN = {mon:'Monday',tue:'Tuesday',wed:'Wednesday',thu:'Thursday',fri:'Friday',sat:'Saturday',sun:'Sunday'};
const WHON = {megan:'Megan', eddie:'Eddie', together:'Together'};
function mk(id, who, text) { return { id, who, text, time:'' }; }
const SCHED_SEED = {
  mon:[mk('sm1','megan','Exercise'),mk('sm2','eddie','Running'),mk('sm3','together','Movie night')],
  tue:[mk('sm4','megan','Exercise'),mk('sm5','megan','Self care night'),mk('sm6','eddie','Personal time')],
  wed:[mk('sm7','megan','Exercise'),mk('sm8','megan','Friends and family'),mk('sm9','eddie','Running'),mk('sm10','together','Catch up time')],
  thu:[mk('sm11','megan','Exercise'),mk('sm12','megan','Friends and family'),mk('sm13','together','Catch up time')],
  fri:[mk('sm14','megan','Exercise'),mk('sm15','together','Date night')],
  sat:[mk('sm16','eddie','Running'),mk('sm17','together','Breakfast together')],
  sun:[mk('sm18','together','Weekly planning')]
};
let schedMaster = load('sched_master', null);
if (!schedMaster) { schedMaster = JSON.parse(JSON.stringify(SCHED_SEED)); save('sched_master', schedMaster); }
let schedOffset = 0, schedCtx = null, schedScope = 'week';

function mondayOf(d) { const x = new Date(d); x.setHours(0,0,0,0); x.setDate(x.getDate() - ((x.getDay() + 6) % 7)); return x; }
function weekKey(mon) { return 'sched_wk_' + ymd(mon); }
function weekData(mon) { return load(weekKey(mon), null) || schedMaster; }
function schedApply(mon, scope, fn) {
  const k = weekKey(mon);
  if (scope === 'master') {
    fn(schedMaster); save('sched_master', schedMaster);
    const w = load(k, null); if (w) { fn(w); save(k, w); }
  } else {
    let w = load(k, null); if (!w) w = JSON.parse(JSON.stringify(schedMaster));
    fn(w); save(k, w);
  }
}
function whoChip(w) { return `<span class="chip chip-${w==='together'?'together':w}">${WHON[w]}</span>`; }
function sortEntries(list) {
  return list.map((e,n) => ({e,n})).sort((a,b) => {
    const x = a.e.time || '', y = b.e.time || '';
    if (!x && y) return -1; if (x && !y) return 1;
    return x.localeCompare(y) || a.n - b.n;
  }).map(o => o.e);
}
function renderSched() {
  const el = document.getElementById('sched-days'); if (!el) return;
  const mon = mondayOf(new Date()); mon.setDate(mon.getDate() + schedOffset * 7);
  const end = new Date(mon); end.setDate(end.getDate() + 6);
  const custom = !!load(weekKey(mon), null);
  const data = weekData(mon);
  const todayKey = ymd(new Date());
  let h = `<div class="week-nav"><button onclick="schedOffset--;renderSched()">‹</button><span>${schedOffset===0?'This week':mon.getDate()+' '+MONTHS[mon.getMonth()]+' to '+end.getDate()+' '+MONTHS[end.getMonth()]}</span><button onclick="schedOffset++;renderSched()">›</button></div>`;
  if (custom) h += `<div style="margin:0 16px 10px;display:flex;justify-content:space-between;align-items:center;font-size:12px;color:var(--text-mid)"><span>Changed for this week</span><button class="btn-ghost" style="width:auto;padding:6px 12px;font-size:12px" onclick="schedReset()">Reset to usual</button></div>`;
  ORDER.forEach((dk, i) => {
    const d = new Date(mon); d.setDate(mon.getDate() + i);
    const list = sortEntries(data[dk] || []);
    h += `<div class="day-card ${ymd(d)===todayKey?'today':''}"><div class="day-card-head">${DAYN[dk].slice(0,3)} ${d.getDate()} ${MONTHS[d.getMonth()]}</div>`;
    h += list.map(e => `<div class="slot" onclick="schedEdit('${e.id}')"><div class="slot-k" style="width:42px">${esc(e.time || '')}</div><div class="slot-v">${esc(e.text)}</div>${whoChip(e.who)}</div>`).join('');
    h += `<div class="slot" onclick="schedAdd('${dk}')"><div class="slot-v empty">+</div></div></div>`;
  });
  el.innerHTML = h;
}
function schedReset() { save(weekKey(curMon()), null); renderSched(); showToast('Back to the usual week'); }
function curMon() { const m = mondayOf(new Date()); m.setDate(m.getDate() + schedOffset * 7); return m; }
function schedAdd(dk) { schedSheet(curMon(), null, dk); }
function schedEdit(id) { schedSheet(curMon(), id, null); }
function schedFind(data, id) { for (let i = 0; i < DAYK.length; i++) { const e = (data[DAYK[i]] || []).find(x => x.id === id); if (e) return { e, k:DAYK[i] }; } return null; }
function schedSheet(mon, id, dk) {
  const data = weekData(mon);
  let e = { who:'together', text:'', time:'' }, day = dk || 'mon';
  if (id) { const f = schedFind(data, id); if (f) { e = f.e; day = f.k; } }
  schedCtx = { mon, id }; schedScope = 'week';
  openSheet(`<h3>${id ? 'Edit' : 'Add'}</h3>
    <input class="field" id="sc-text" placeholder="What" value="${esc(e.text)}">
    <select class="field" id="sc-day">${ORDER.map(k => `<option value="${k}" ${k===day?'selected':''}>${DAYN[k]}</option>`).join('')}</select>
    <div style="display:flex;gap:8px"><select class="field" id="sc-who">${Object.keys(WHON).map(k => `<option value="${k}" ${k===e.who?'selected':''}>${WHON[k]}</option>`).join('')}</select><input class="field" id="sc-time" type="time" value="${esc(e.time || '')}"></div>
    <div class="seg" style="margin:6px 0 12px"><button id="sc-s-week" class="on" onclick="schedScopeSet('week')">This week only</button><button id="sc-s-master" onclick="schedScopeSet('master')">Every week</button></div>
    <button class="btn-primary" onclick="schedSave()">Save</button>
    ${id ? '<button class="btn-ghost" style="margin-top:8px" onclick="schedRemove()">Remove</button>' : ''}
    <button class="btn-ghost" style="margin-top:8px" onclick="closeSheet()">Cancel</button>`);
}
function schedScopeSet(v) { schedScope = v; document.getElementById('sc-s-week').classList.toggle('on', v === 'week'); document.getElementById('sc-s-master').classList.toggle('on', v === 'master'); }
function schedSave() {
  const text = document.getElementById('sc-text').value.trim(); if (!text) { showToast('Add a name'); return; }
  const day = document.getElementById('sc-day').value;
  const ne = { id: schedCtx.id || 'se' + Date.now(), who:document.getElementById('sc-who').value, text, time:document.getElementById('sc-time').value };
  schedApply(schedCtx.mon, schedScope, d => { DAYK.forEach(k => { d[k] = (d[k] || []).filter(x => x.id !== ne.id); }); (d[day] = d[day] || []).push(JSON.parse(JSON.stringify(ne))); });
  closeSheet(); renderSched(); updateHome();
}
function schedRemove() {
  const id = schedCtx.id;
  schedApply(schedCtx.mon, schedScope, d => { DAYK.forEach(k => { d[k] = (d[k] || []).filter(x => x.id !== id); }); });
  closeSheet(); renderSched(); updateHome();
}
function todayHint() {
  const list = sortEntries(weekData(mondayOf(new Date()))[DAYK[new Date().getDay()]] || []).filter(e => e.who === 'together' || e.who === currentPerson);
  return list.slice(0,2).map(e => (e.time ? e.time + ' ' : '') + e.text).join(', ') || 'Nothing planned';
}

// ---- IDEAS (editable, schedulable) ----
function allTags() { const t = IDEA_TAGS.slice(); ideas.forEach(i => (i.tags || []).forEach(x => { if (t.indexOf(x) < 0) t.push(x); })); return t; }
function renderIdeas() {
  const fl = ['All'].concat(allTags(), ['To do','Done']);
  document.getElementById('idea-filters').innerHTML = fl.map(t => `<button class="filter-tab ${ideaFilter===t?'active':''}" data-f="${esc(t)}" onclick="ideaFilter=this.dataset.f;renderIdeas()">${esc(t)}</button>`).join('');
  const list = ideasFiltered();
  document.getElementById('idea-list').innerHTML = list.length ? list.map(i => `<div class="recipe-row" onclick="viewIdea('${i.id}')"><div class="recipe-dot">${ic(i.done?'check':'compass')}</div><div style="flex:1"><div style="font-size:14px;font-weight:500;${i.done?'color:var(--text-light)':''}">${esc(i.name)}</div><div style="font-size:11px;color:var(--text-light)">${esc((i.tags||[]).join(', ') || 'No tags')}</div></div><span class="x" style="font-size:24px;padding:0 8px;color:var(--sage)" onclick="event.stopPropagation();ideaSchedule('${i.id}')">+</span></div>`).join('') : '<div style="font-size:13px;color:var(--text-light)">Nothing here yet</div>';
}
function ideaForm(id) {
  const i = id ? ideas.find(x => x.id === id) : null; const sel = i ? (i.tags || []) : [];
  openSheet(`<h3>${i ? 'Edit idea' : 'New idea'}</h3>
    <input class="field" id="id-name" placeholder="What is it" value="${i ? esc(i.name) : ''}">
    <div class="chips" id="id-chips" style="margin:6px 0 10px">${allTags().map(t => `<span class="tchip ${sel.indexOf(t)>=0?'sel':''}" data-tag="${esc(t)}" onclick="this.classList.toggle('sel')">${esc(t)}</span>`).join('')}</div>
    <div class="add-row"><input id="id-newtag" placeholder="New tag" onkeydown="if(event.key==='Enter')ideaAddTag()"><button onclick="ideaAddTag()">+</button></div>
    <textarea class="field" id="id-notes" placeholder="Notes or link (optional)" style="min-height:70px">${i ? esc(i.notes || '') : ''}</textarea>
    <button class="btn-primary" onclick="ideaSave(${i ? "'" + id + "'" : 'null'})">Save</button>
    <button class="btn-ghost" style="margin-top:8px" onclick="closeSheet()">Cancel</button>`);
}
function ideaAddTag() {
  const inp = document.getElementById('id-newtag'); const t = inp.value.trim(); if (!t) return;
  const exist = Array.prototype.find.call(document.querySelectorAll('#id-chips .tchip'), e => e.dataset.tag.toLowerCase() === t.toLowerCase());
  if (exist) exist.classList.add('sel');
  else { const sp = document.createElement('span'); sp.className = 'tchip sel'; sp.dataset.tag = t; sp.textContent = t; sp.onclick = function() { this.classList.toggle('sel'); }; document.getElementById('id-chips').appendChild(sp); }
  inp.value = '';
}
function ideaSave(id) {
  const name = document.getElementById('id-name').value.trim();
  if (!name) { showToast('Add a name'); return; }
  const tags = Array.prototype.map.call(document.querySelectorAll('#id-chips .tchip.sel'), e => e.dataset.tag);
  const notes = document.getElementById('id-notes').value.trim();
  if (id) { const i = ideas.find(x => x.id === id); i.name = name; i.tags = tags; i.notes = notes; }
  else ideas.push({ id:'i' + Date.now(), name, tags, notes, done:false });
  save('ideas', ideas); closeSheet(); renderIdeas();
}
function viewIdea(id) {
  const i = ideas.find(x => x.id === id); if (!i) return;
  openSheet(`<h3>${esc(i.name)}</h3>
    <div style="font-size:12px;color:var(--text-light);margin-bottom:10px">${esc((i.tags||[]).join(', ') || 'No tags')}</div>
    ${i.notes ? `<div style="font-size:14px;color:var(--text-mid);white-space:pre-wrap;margin-bottom:14px">${esc(i.notes)}</div>` : ''}
    <button class="btn-primary" onclick="ideaSchedule('${id}')">Add to a day</button>
    <button class="btn-ghost" style="margin-top:8px" onclick="ideaForm('${id}')">Edit</button>
    <button class="btn-ghost" style="margin-top:8px" onclick="ideaDone('${id}')">${i.done ? 'Mark as not done' : 'Mark as done'}</button>
    <button class="btn-ghost" style="margin-top:8px" onclick="ideaRemove('${id}')">Remove</button>`);
}
function ideaSchedule(id) {
  const i = ideas.find(x => x.id === id); if (!i) return;
  openSheet(`<h3>${esc(i.name)}</h3>
    <div class="card-title">Add to a day</div>
    <input class="field" id="is-date" type="date" value="${ymd(new Date())}">
    <div style="display:flex;gap:8px"><select class="field" id="is-who"><option value="together">Together</option><option value="megan">Megan</option><option value="eddie">Eddie</option></select><input class="field" id="is-time" type="time"></div>
    <button class="btn-primary" style="margin-top:6px" onclick="ideaScheduleSave('${id}')">Add to our week</button>
    <button class="btn-ghost" style="margin-top:8px" onclick="closeSheet()">Cancel</button>`);
}
function ideaScheduleSave(id) {
  const i = ideas.find(x => x.id === id); const d = document.getElementById('is-date').value;
  if (!d) { showToast('Pick a day'); return; }
  const dt = parseYmd(d), k = DAYK[dt.getDay()];
  const ne = { id:'se' + Date.now(), who:document.getElementById('is-who').value, text:i.name, time:document.getElementById('is-time').value, idea:id };
  schedApply(mondayOf(dt), 'week', data => { (data[k] = data[k] || []).push(ne); });
  closeSheet(); showToast('Added to ' + DAYN[k] + ' ' + dt.getDate() + ' ' + MONTHS[dt.getMonth()]); renderSched(); updateHome();
}

// ---- WISHLIST (editable, with budget) ----
function renderWishes() {
  document.getElementById('wl-filters').innerHTML = ['To get','Got','All'].map(t => `<button class="filter-tab ${wlFilter===t?'active':''}" onclick="wlFilter='${t}';renderWishes()">${t}</button>`).join('');
  const list = wishes.filter(w => wlFilter === 'All' || (wlFilter === 'Got' ? w.got : !w.got));
  const total = list.filter(w => !w.got).reduce((a,w) => a + Number(w.budget || 0), 0);
  let h = total > 0 ? `<div class="sum-row"><div class="sum"><b>${money(total)}</b><span>Budget to get</span></div></div>` : '';
  h += list.length ? list.map(w => `<div class="recipe-row" onclick="viewWish('${w.id}')"><div class="recipe-dot">${ic(w.got?'check':'heart')}</div><div style="flex:1"><div style="font-size:14px;font-weight:500;${w.got?'color:var(--text-light)':''}">${esc(w.name)}</div>${w.note ? `<div style="font-size:11px;color:var(--text-light)">${esc(w.note)}</div>` : ''}</div>${w.budget ? `<div style="font-size:13px;color:var(--text-mid)">${money(w.budget)}</div>` : ''}</div>`).join('') : '<div style="font-size:13px;color:var(--text-light)">Nothing here yet</div>';
  document.getElementById('wl-list').innerHTML = h;
}
function wishForm(id) {
  const w = id ? wishes.find(x => x.id === id) : null;
  openSheet(`<h3>${w ? 'Edit wish' : 'New wish'}</h3>
    <input class="field" id="ws-name" placeholder="What" value="${w ? esc(w.name) : ''}">
    <input class="field" id="ws-budget" type="number" inputmode="decimal" placeholder="Budget (optional)" value="${w && w.budget ? w.budget : ''}">
    <textarea class="field" id="ws-note" placeholder="Notes or link (optional)" style="min-height:70px">${w ? esc(w.note || '') : ''}</textarea>
    <button class="btn-primary" onclick="wishSave(${w ? "'" + id + "'" : 'null'})">Save</button>
    <button class="btn-ghost" style="margin-top:8px" onclick="closeSheet()">Cancel</button>`);
}
function wishSave(id) {
  const name = document.getElementById('ws-name').value.trim(); if (!name) { showToast('Add a name'); return; }
  const budget = Number(document.getElementById('ws-budget').value) || 0, note = document.getElementById('ws-note').value.trim();
  if (id) { const w = wishes.find(x => x.id === id); w.name = name; w.budget = budget; w.note = note; }
  else wishes.push({ id:'w' + Date.now(), name, budget, note, got:false });
  save('wishes', wishes); closeSheet(); renderWishes();
}
function viewWish(id) {
  const w = wishes.find(x => x.id === id); if (!w) return;
  openSheet(`<h3>${esc(w.name)}</h3>
    ${w.budget ? `<div style="font-size:13px;color:var(--text-mid);margin-bottom:10px">Budget ${money(w.budget)}</div>` : ''}
    ${w.note ? `<div style="font-size:14px;color:var(--text-mid);white-space:pre-wrap;margin-bottom:14px">${esc(w.note)}</div>` : ''}
    <button class="btn-primary" onclick="wishGot('${id}')">${w.got ? 'Move back to to get' : 'Mark as got'}</button>
    <button class="btn-ghost" style="margin-top:8px" onclick="wishForm('${id}')">Edit</button>
    <button class="btn-ghost" style="margin-top:8px" onclick="wishRemove('${id}')">Remove</button>`);
}

// ================= CHORE RESETS, USE SOON, SUNDAY PLAN =================
let soon = load('soon', []);
function daysSince(s) { const n = new Date(); n.setHours(0,0,0,0); return Math.round((n - parseYmd(s)) / 86400000); }
function domAnchor() { return load('dom_anchor', ''); }
function weeksFromAnchor() { const a = domAnchor(); const am = a ? mondayOf(parseYmd(a)) : mondayOf(new Date(1970,0,5)); return Math.round((mondayOf(new Date()) - am) / 604800000); }
function isDomWeek() { if (!domAnchor()) return null; return (((weeksFromAnchor() % 2) + 2) % 2) === 0; }
function fortnightStart() { const m = mondayOf(new Date()); m.setDate(m.getDate() - 7 * (((weeksFromAnchor() % 2) + 2) % 2)); return m; }
function getChoreKey(freq) {
  if (freq === 'daily') return 'chores_daily_' + ymd(new Date());
  if (freq === 'weekly') return 'chores_weekly_' + ymd(mondayOf(new Date()));
  if (freq === 'fortnightly') return 'chores_fortnightly_' + ymd(fortnightStart());
  return 'chores_other';
}
function getChoresDone(freq) {
  if (freq === '2-3days') { const last = load('chores_last', {}), out = {}; Object.keys(last).forEach(id => { out[id] = daysSince(last[id]) < 2; }); return out; }
  return load(getChoreKey(freq), {});
}
function toggleChore(id, freq) {
  let on;
  if (freq === '2-3days') {
    const last = load('chores_last', {});
    if (last[id] && daysSince(last[id]) < 2) { delete last[id]; on = false; } else { last[id] = ymd(new Date()); on = true; }
    save('chores_last', last);
  } else {
    const done = getChoresDone(freq); done[id] = !done[id]; on = done[id]; save(getChoreKey(freq), done);
  }
  renderChores(); updateHome();
  if (on) showToast('Done');
}
function renderDomBanner() {
  const el = document.getElementById('dom-banner'); if (!el) return;
  if (choreFreq !== 'fortnightly') { el.innerHTML = ''; return; }
  const a = domAnchor(), st = isDomWeek();
  el.innerHTML = `<div class="card"><div class="card-title">Domestic worker</div><div style="font-size:13px;color:var(--text-mid);margin-bottom:10px">${a ? (st ? 'This is a visit week' : 'This is an off week') : 'Pick any visit date, past or future, so I know which weeks'}</div><input class="field" type="date" value="${esc(a)}" onchange="domSet(this.value)"></div>`;
}
function domSet(v) { save('dom_anchor', v); renderChores(); }

// ---- USE SOON ----
function haveRemove(k) { have = have.filter(x => x !== k); soon = soon.filter(x => x !== k); save('have', have); save('soon', soon); haveRefresh(); renderHomeSoon(); }
function haveClear() { have = []; soon = []; save('have', have); save('soon', soon); haveRefresh(); renderHomeSoon(); }
function haveSoonToggle(k) { const n = soon.indexOf(k); if (n >= 0) soon.splice(n,1); else soon.push(k); save('soon', soon); haveRefresh(); renderHomeSoon(); }
function haveRefresh() {
  if (!document.getElementById('have-sel')) return;
  const idx = ingIndex();
  const q = (document.getElementById('have-in') || { value:'' }).value.trim().toLowerCase();
  const lab = k => idx[k] ? idx[k].label : cap(k);
  document.getElementById('have-sel').innerHTML = have.length
    ? have.map(k => `<span class="tchip sel ${soon.indexOf(k)>=0?'soon':''}" data-k="${esc(k)}" onclick="haveSoonToggle(this.dataset.k)">${esc(lab(k))}<i data-k="${esc(k)}" onclick="event.stopPropagation();haveRemove(this.dataset.k)">×</i></span>`).join('') + '<div style="width:100%;font-size:11px;color:var(--text-light)">Tap one to mark it use soon</div>'
    : '<div style="font-size:12px;color:var(--text-light)">Nothing added yet</div>';
  const keys = Object.keys(idx).filter(k => have.indexOf(k) < 0 && (!q || k.indexOf(q) >= 0)).sort((a,b) => idx[b].rec.length - idx[a].rec.length || a.localeCompare(b)).slice(0,36);
  let sg = keys.map(k => `<span class="tchip" data-k="${esc(k)}" onclick="haveAdd(this.dataset.k)">${esc(lab(k))}</span>`).join('');
  const qk = q ? ingKey(q) : '';
  if (qk && !idx[qk] && have.indexOf(qk) < 0) sg = `<span class="tchip sel" data-k="${esc(qk)}" onclick="haveAdd(this.dataset.k)">Add ${esc(q)}</span>` + sg;
  document.getElementById('have-sugg').innerHTML = sg;
  const hs = new Set(have), ss = new Set(soon);
  const rows = recipes.map(r => { const ks = recKeys(r); return { r, ks, got: ks.filter(k => hs.has(k)), miss: ks.filter(k => !hs.has(k)), hit: ks.filter(k => ss.has(k) && hs.has(k)) }; })
    .filter(x => x.got.length).sort((a,b) => b.hit.length - a.hit.length || a.miss.length - b.miss.length || b.got.length - a.got.length);
  document.getElementById('have-res').innerHTML = !have.length ? '<div style="font-size:13px;color:var(--text-light)">Add what you have to see matching meals</div>' :
    rows.length ? rows.map(x => `<div class="recipe-row" onclick="viewRecipe('${x.r.id}')"><div style="flex:1"><div style="font-size:14px;font-weight:500">${esc(x.r.name)}</div><div style="font-size:11px;color:var(--text-light)">${x.hit.length ? 'Uses ' + esc(x.hit.map(lab).join(', ')) + '. ' : ''}Have ${x.got.length} of ${x.ks.length}${x.miss.length ? '. Need ' + esc(x.miss.slice(0,4).map(lab).join(', ')) + (x.miss.length > 4 ? ' and ' + (x.miss.length - 4) + ' more' : '') : '. You have everything'}</div></div></div>`).join('') : '<div style="font-size:13px;color:var(--text-light)">None of your recipes use these</div>';
}
function renderHomeSoon() {
  const c = document.getElementById('home-soon-card'); if (!c) return;
  if (!soon.length) { c.style.display = 'none'; return; }
  c.style.display = 'block';
  const idx = ingIndex(); const lab = k => idx[k] ? idx[k].label : cap(k);
  let best = null;
  recipes.forEach(r => { const n = recKeys(r).filter(k => soon.indexOf(k) >= 0).length; if (n && (!best || n > best.n)) best = { r, n }; });
  document.getElementById('home-soon').innerHTML = `<div style="font-size:14px">${esc(soon.map(lab).join(', '))}</div>` + (best ? `<div style="font-size:12px;color:var(--text-light);margin-top:6px">Try ${esc(best.r.name)}</div>` : '');
}

// ---- SUNDAY PLAN ----
const sundayItems = [
  { id:'s1', label:'Work commitments for the week' },
  { id:'s2', label:'Running and exercise sessions scheduled' },
  { id:'s3', label:'Personal commitments scheduled' },
  { id:'s4', label:'Date night and quality time planned' },
  { id:'s5', label:'Household responsibilities allocated' },
  { id:'s6', label:'Shopping and errands planned' },
  { id:'s7', label:'Any changes or new commitments discussed' }
];
let planOffset = 1;
function planMon() { const m = mondayOf(new Date()); m.setDate(m.getDate() + planOffset * 7); return m; }
function planGo(where) {
  if (where === 'schedule') { schedOffset = planOffset; switchScreen('schedule'); }
  else if (where === 'meals') { weekOffset = planOffset; mealTabSet('plan'); switchScreen('meals'); }
  else if (where === 'shop') { mealTabSet('shop'); switchScreen('meals'); }
  else if (where === 'have') { recMode = 'have'; mealTabSet('recipes'); switchScreen('meals'); }
  else if (where === 'events') switchScreen('events');
  else switchScreen(where);
}
function renderPlanScreen() {
  const el = document.getElementById('plan-body'); if (!el) return;
  const mon = planMon(); const end = new Date(mon); end.setDate(end.getDate() + 6);
  const data = weekData(mon);
  const label = planOffset === 1 ? 'Next week' : planOffset === 0 ? 'This week' : mon.getDate() + ' ' + MONTHS[mon.getMonth()] + ' to ' + end.getDate() + ' ' + MONTHS[end.getMonth()];
  let h = `<div class="week-nav"><button onclick="planOffset--;renderPlanScreen()">‹</button><span>${label}</span><button onclick="planOffset++;renderPlanScreen()">›</button></div>`;
  h += `<div class="card"><div class="card-title">Our week</div>` + ORDER.map(dk => `<div class="ing" style="display:flex;gap:12px"><span style="width:34px;font-weight:600;color:var(--text-mid)">${DAYN[dk].slice(0,3)}</span><span style="flex:1;font-size:13px">${esc(sortEntries(data[dk] || []).map(e => (e.time ? e.time + ' ' : '') + e.text).join(', ') || 'Nothing')}</span></div>`).join('') + `<button class="btn-ghost" style="margin-top:12px" onclick="planGo('schedule')">Edit week</button></div>`;
  const empty = []; let planned = 0;
  for (let i = 0; i < 7; i++) { const d = new Date(mon); d.setDate(mon.getDate() + i); const p = getPlan(ymd(d)); if (p.d) planned++; else empty.push(DAYN[ORDER[i]].slice(0,3)); }
  h += `<div class="card"><div class="card-title">Dinners</div><div style="font-size:14px">${planned} of 7 planned</div>${empty.length ? `<div style="font-size:12px;color:var(--text-light);margin-top:4px">Still empty: ${empty.join(', ')}</div>` : ''}<button class="btn-ghost" style="margin-top:12px" onclick="planGo('meals')">Plan meals</button></div>`;
  const evs = eventsData.map(e => ({ e, d: evNext(e) })).filter(x => x.d >= mon && x.d <= end).sort((a,b) => a.d - b.d);
  h += `<div class="card"><div class="card-title">Coming up</div>${evs.length ? evs.map(x => `<div class="ing">${x.d.getDate()} ${MONTHS[x.d.getMonth()]}, ${esc(x.e.label)}</div>`).join('') : '<div style="font-size:13px;color:var(--text-light)">Nothing saved this week</div>'}</div>`;
  const open = tasks.filter(t => !t.done && t.who === 'both');
  h += `<div class="card"><div class="card-title">Shared tasks</div>${open.length ? open.map(t => `<div class="ing">${esc(t.t)}</div>`).join('') : '<div style="font-size:13px;color:var(--text-light)">None open</div>'}</div>`;
  const n = shop.filter(i => !i.done).length;
  h += `<div class="card"><div class="card-title">Shopping</div><div style="font-size:14px">${n} item${n === 1 ? '' : 's'} on the list</div><button class="btn-ghost" style="margin-top:12px" onclick="planGo('shop')">Open list</button></div>`;
  if (soon.length) { const idx = ingIndex(); h += `<div class="card"><div class="card-title">Use soon</div><div style="font-size:14px">${esc(soon.map(k => idx[k] ? idx[k].label : cap(k)).join(', '))}</div><button class="btn-ghost" style="margin-top:12px" onclick="planGo('have')">Find a meal</button></div>`; }
  h += `<div class="card"><div class="card-title">Check in</div><div id="sunday-checklist"></div></div>`;
  el.innerHTML = h;
  renderSundayChecklist();
}
function renderSundayChecklist() {
  const el = document.getElementById('sunday-checklist'); if (!el) return;
  const key = 'sunday_' + ymd(planMon());
  const done = load(key, {});
  el.innerHTML = sundayItems.map(s => `<div class="check-item" onclick="toggleSunday('${s.id}','${key}')"><div class="check-box ${done[s.id] ? 'done' : ''}">${TICK}</div><div class="check-label ${done[s.id] ? 'done' : ''}">${s.label}</div></div>`).join('');
}
function toggleSunday(id, key) { const d = load(key, {}); d[id] = !d[id]; save(key, d); renderSundayChecklist(); }

// ---- INIT ----
renderMeals();
updateHome();
renderChores();
renderHabits();
renderEvents();
renderSundayChecklist();
renderSched();
buildSegs();
renderIdeas();
renderTrips();
fillIcons();


// ---- applying changes that arrive from the other phone ----
function reloadState() {
  eventsData = load('events', []); ideas = load('ideas', []); recipes = load('recipes', []);
  shop = load('shop', []); topups = load('topups', []); trips = load('trips', []);
  rems = load('rems', []); mnts = load('mnts', []); wishes = load('wishes', []);
  tasks = load('tasks', []); chabits = load('chabits', []); have = load('have', []); soon = load('soon', []);
  schedMaster = load('sched_master', null) || schedMaster;
}
function rerender() {
  const a = document.querySelector('.screen.active'); if (!a) return;
  const n = a.id.replace('screen-', '');
  const m = { home:updateHome, chores:renderChores, habits:function(){ renderHabits(); renderCustomHabits(); }, meals:renderMeals, schedule:renderSched, events:renderEvents, ideas:renderIdeas, plan:renderPlanScreen, reminders:renderRems, maintenance:renderMnts, wishlist:renderWishes, trips:renderTrips };
  if (m[n]) m[n]();
  if (n !== 'home') updateHome();
}
window.__applyRemote = function () { reloadState(); rerender(); };
