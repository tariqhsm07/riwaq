// RIWAQ — Family Coffee Corner
// JavaScript

const $ = q => document.querySelector(q);

const modal = $('dialog');
const panel = $('#panel');

const pics = Array.from(
  document.querySelectorAll('article img'),
  img => img.getAttribute('src')
);

// Drinks

const names = [
  'أمريكانو',
  'إسبريسو',
  'شاي الأعشاب',
  'قهوة تركية',
  'كابتشينو',
  'في ٦٠'
];

const en = [
  'AMERICANO',
  'ESPRESSO',
  'HERBAL TEA',
  'TURKISH COFFEE',
  'CAPPUCCINO',
  'V60'
];

// Family Members

const people = [
  'أبوهم',
  'أمهم',
  'طارق',
  'رغد',
  'لميس',
  'وفاء',
  'سامي',
  'ضيف'
];

const filters = [
  'الكل',
  'القهوة',
  'الشاي',
  'المفضلة'
];

// Coffee Database

let db = {
  beans: [
    [
      'إثيوبي ياسمين',
      'ياسمين، عنب، خوخ'
    ],
    [
      'إثيوبي استوائي',
      'باشن فروت، مانجو، فراولة، حلاوة، حموضة، إيحاءات زهرية'
    ]
  ],

  fav: [],
  orders: [],
  saved: []
};

// Local Storage

try {
  const stored = JSON.parse(
    localStorage.getItem('riwaq1')
  );

  if (stored) {
    db = stored;
  }
} catch (error) {
  console.log('Storage unavailable');
}

let tab = 0;
let draft;
let edit = -1;

// Safe Text

function esc(value) {
  return String(value)
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;');
}

// Save Data

function save() {
  try {
    localStorage.setItem(
      'riwaq1',
      JSON.stringify(db)
    );
  } catch (error) {
    console.log('Unable to save');
  }

  render();
}

// Open Window

function show(html) {
  panel.innerHTML = html;

  if (!modal.open) {
    modal.showModal();
  }

  modal.scrollTop = 0;
}

modal.onclick = event => {
  if (event.target === modal) {
    modal.close();
  }
};

// Main Menu

function render() {

  $('#num').textContent =
    db.orders.reduce(
      (total, item) => total + item.qty,
      0
    );

  $('#tabs').innerHTML =
    filters.map((item, i) => `
      <button
        class="${tab === i ? 'active' : ''}"
        onclick="tab=${i};render()">
        ${item}
      </button>
    `).join('');

  $('#usual').innerHTML =
    db.saved.length
    ? 'نفس المعتاد؟ ' +
      db.saved.map((item, i) => `
        <button onclick="
          openDrink(${item.i},-1,db.saved[${i}])
        ">
          ${esc(item.person)}
          · ${names[item.i]}
        </button>
      `).join('')
    : '';

  $('article').innerHTML =
    names.map((name, i) => {

      const liked = db.fav.includes(i);

      if (tab === 1 && i === 2) {
        return '';
      }

      if (tab === 2 && i !== 2) {
        return '';
      }

      if (tab === 3 && !liked) {
        return '';
      }

      return `
        <div class="card">

          <button
            class="pic"
            onclick="openDrink(${i})">

            <img
              src="${pics[i]}"
              alt="${name}">

          </button>

          <button
            class="heart circle ${liked ? 'liked' : ''}"
            aria-label="تفضيل ${name}"
            aria-pressed="${liked}"
            onclick="favorite(${i})">

            <svg viewBox="0 0 24 24">
              <path d="
                M12 21L3 12
                C-3 4 7 -1 12 6
                C17 -1 27 4 21 12Z
              "/>
            </svg>

          </button>

          <div class="row">

            <div>
              <h3>${name}</h3>
              <span class="eng">
                ${en[i]}
              </span>
            </div>

            <button
              class="circle add"
              aria-label="أضف ${name}"
              onclick="openDrink(${i})">
              +
            </button>

          </div>

        </div>
      `;

    }).join('') ||

    `<p class="empty">
      اضغط على القلب بجانب مشروبك
      عشان يظهر هنا 🤎
    </p>`;
}

// Favourites

function favorite(i) {

  if (db.fav.includes(i)) {

    db.fav = db.fav.filter(
      value => value !== i
    );

  } else {

    db.fav.push(i);
  }

  save();
}

// Coffee Beans

function bean(item, i, chosen, fn) {

  return `
    <button
      class="bean ${chosen ? 'active' : ''}"
      onclick="${fn}(${i})">

      ${esc(item[0])}
      ${chosen ? '✓' : ''}

      <small>
        ${esc(item[1])}
      </small>

    </button>
  `;
}

// Coffee Collection

function stock() {

  show(`
    <h2>محاصيل البيت</h2>

    <p class="muted">
      اضغط على المحصول لتعديل اسمه وإيحاءاته.
    </p>

    ${db.beans.map((item, i) =>
      bean(item, i, false, 'changeBean')
    ).join('')}

    <button
      class="wide primary"
      onclick="changeBean(-1)">

      ＋ إضافة محصول جديد

    </button>
  `);
}

// Add or Edit Beans

function changeBean(i) {

  const item = db.beans[i] || ['', ''];

  show(`
    <h2>
      ${i < 0 ? 'محصول جديد' : 'تعديل المحصول'}
    </h2>

    <form id="beanForm">

      <label>اسم البن</label>

      <input
        id="title"
        required
        maxlength="42"
        placeholder="مثلاً إثيوبي"
        value="${esc(item[0])}">

      <label>الإيحاءات</label>

      <input
        id="notes"
        required
        maxlength="120"
        placeholder="ياسمين، عنب، خوخ"
        value="${esc(item[1])}">

      <button class="primary wide">
        حفظ المحصول
      </button>

    </form>

    <button
      class="wide"
      onclick="stock()">
      رجوع
    </button>
  `);

  $('#beanForm').onsubmit = event => {

    event.preventDefault();

    const data = [
      $('#title').value.trim(),
      $('#notes').value.trim()
    ];

    if (!data.every(Boolean)) {
      return;
    }

    if (i < 0) {
      db.beans.push(data);
    } else {
      db.beans[i] = data;
    }

    save();
    stock();
  };
}

// Drink Recommendation

function quiz() {

  show(`
    <h2>وش خاطرك اليوم؟</h2>

    <button
      class="wide"
      onclick="black()">
      قهوة سوداء ☕
    </button>

    <button
      class="wide"
      onclick="openDrink(4)">
      قهوة بالحليب 🥛
    </button>

    <button
      class="wide"
      onclick="openDrink(2)">
      شاي أعشاب 🌿
    </button>
  `);
}

function black() {

  show(`
    <h2>كيف تحب فنجانك؟</h2>

    <button
      class="wide"
      onclick="openDrink(0)">
      خفيف وأطوّل معه
    </button>

    <button
      class="wide"
      onclick="openDrink(1)">
      مركّز وفي رشفة
    </button>

    <button
      class="wide"
      onclick="openDrink(3)">
      برغوة على الطريقة التركية
    </button>

    <button
      class="wide"
      onclick="openDrink(5)">
      تقطير يبرز الإيحاءات
    </button>
  `);
}

// Customise Drink

function openDrink(i, j = -1, old = null) {

  edit = j;

  draft = old
    ? { ...old }
    : {
        i: i,
        qty: 1,
        person: '',
        b: 0,
        temp: 0,
        shot: 1,
        sugar: 0
      };

  show(`

    <h2>${names[i]}</h2>

    <img src="${pics[i]}" alt="${names[i]}">

    <label>لمَن المشروب؟</label>

    <div class="options">

      ${people.map((person, n) => `
        <button onclick="choose(${n})">
          ${person}
        </button>
      `).join('')}

    </div>

    <input
      id="who"
      maxlength="22"
      placeholder="أو اكتب اسمك هنا"
      value="${esc(draft.person)}">

    ${i !== 2 ? `
      <label>اختار البن</label>
      <div id="beans"></div>
    ` : ''}

    ${[0, 2].includes(i)
      ? opts(
          'temp',
          'طريقة التقديم',
          ['حار', 'مثلّج']
        )
      : ''
    }

    ${[0, 1, 4].includes(i)
      ? opts(
          'shot',
          'عدد الشوتات',
          ['سنجل', 'دبل']
        )
      : ''
    }

    ${opts(
      'sugar',
      'السكر',
      ['بدون', 'ملعقة', 'ملعقتين']
    )}

    <label>

      <input
        type="checkbox"
        id="keep"
        style="width:auto;accent-color:#173f34">

      حفظه كطلبي المعتاد

    </label>

    <small class="muted">${familyTopic() ? 'يُرسل الاسم وتفاصيل الطلب عبر ntfy. يقدر من معه رابط العائلة يشوف التنبيهات.' : 'الحفظ على جهازك فقط. افتح رابط العائلة لإرسال التنبيهات.'}</small>
    <div class="row bottom">

      <button
        class="circle"
        onclick="step(-1)">
        −
      </button>

      <b id="qty">${draft.qty}</b>

      <button
        class="circle"
        onclick="step(1)">
        +
      </button>

      <button
        class="primary"
        onclick="add()">

        ${edit < 0
          ? 'أضف للطلبات'
          : 'حفظ التعديل'
        }

      </button>

    </div>

  `);

  if (i !== 2) {
    pick(draft.b);
  }
}

// Select Family Member

function choose(n) {

  $('#who').value = people[n];

  const buttons =
    panel.querySelectorAll(
      '.options:first-of-type button'
    );

  buttons.forEach((button, i) => {
    button.classList.toggle(
      'active',
      i === n
    );
  });
}

// Quantity

function step(value) {

  draft.qty = Math.min(
    30,
    Math.max(1, draft.qty + value)
  );

  $('#qty').textContent = draft.qty;
}

// Drink Options

function opts(key, title, list) {

  return `
    <label>${title}</label>

    <div class="options">

      ${list.map((item, i) => `
        <button
          class="${draft[key] === i ? 'active' : ''}"
          onclick="selectOpt(this,'${key}',${i})">

          ${item}

        </button>
      `).join('')}

    </div>
  `;
}

function selectOpt(button, key, i) {

  draft[key] = i;

  for (const item of button.parentNode.children) {

    item.classList.toggle(
      'active',
      item === button
    );
  }
}

// Select Coffee Beans

function pick(i) {

  draft.b = i;

  $('#beans').innerHTML =
    db.beans.map((item, j) =>
      bean(item, j, j === i, 'pick')
    ).join('');
}

// The family link carries the topic in its fragment, never in the public source.
function familyTopic() {
  const key = new URLSearchParams(location.hash.slice(1)).get('family');
  return /^[a-f0-9]{32}$/.test(key || '') ? 'riwaq-' + key : '';
}
function notifyOrder(order, action) {
  const topic = familyTopic();
  if (!topic) return;
  const body = [
    '☕ رِواق · ' + action,
    String(order.person).replace(/[\r\n]/g,' ').slice(0,40) + ' · ' + names[order.i] + ' × ' + order.qty,
    [order.temp ? 'مثلّج' : 'حار', order.i !== 2 && db.beans[order.b]?.[0]?.slice(0,60),
     [0,1,4].includes(order.i) && ['سنجل','دبل'][order.shot],
     ['بدون سكر','ملعقة سكر','ملعقتين سكر'][order.sugar]].filter(Boolean).join(' · ')
  ].join('\n');
  const row = document.createElement('div');
  row.setAttribute('role','status');
  row.style.cssText='padding:10px;text-align:center;background:#fff4df;color:#243e36;border-radius:12px;margin:8px auto;max-width:94%';
  panel.prepend(row);
  const id = Array.from(crypto.getRandomValues(new Uint8Array(4)), n => n.toString(16).padStart(2,'0')).join('');
  const message = body + '\n#' + id;
  async function send() {
    row.textContent = 'جارٍ إرسال التنبيه…';
    const control = new AbortController();
    const timer = setTimeout(() => control.abort(), 15000);
    let reason = 'تعذّر الاتصال بخدمة ntfy';
    try {
      const result = await fetch('https://ntfy.sh/', {
        method:'POST', signal:control.signal, credentials:'omit', referrerPolicy:'no-referrer',
        body:JSON.stringify({topic, title:'رِواق ☕', message})
      });
      if (!result.ok) {
        reason = 'ردّت خدمة ntfy بالرمز ' + result.status;
        throw Error();
      }
      reason = 'ردّ غير متوقع من ntfy';
      const receipt = await result.json();
      if (receipt.event !== 'message' || receipt.topic !== topic) throw Error();
      row.textContent = '✓ استلمت خدمة ntfy التنبيه رقم ' + id;
    } catch {
      if (control.signal.aborted) reason = 'انتهت مهلة الاتصال';
      if (navigator.onLine === false) reason = 'الجهاز غير متصل بالإنترنت';
      row.textContent = reason + ' · لم يتأكد الإرسال. تحقّق من القناة قبل المحاولة لتجنب تكرار التنبيه. رقم ' + id;
      const form = document.createElement('form');
      form.method = 'post';
      form.enctype = 'text/plain';
      form.action = 'https://ntfy.sh/' + topic;
      form.target = '_blank';
      form.rel = 'noreferrer noopener';
      const field = document.createElement('input');
      field.type = 'hidden';
      field.name = 'Riwaq';
      field.value = message;
      const direct = document.createElement('button');
      direct.type = 'submit';
      direct.textContent = 'إرسال مباشر في صفحة جديدة';
      form.append(field, direct);
      row.append(form);
    } finally { clearTimeout(timer); }
  }
  send();
}

// Add Order

function add() {

  draft.person =
    $('#who').value.trim() || 'ضيف';

  if ($('#keep').checked) {

    db.saved = [
      { ...draft },

      ...db.saved.filter(
        item => item.person !== draft.person
      )
    ];
  }

  if (edit < 0) {

    db.orders.push({ ...draft });

  } else {

    db.orders[edit] = { ...draft };
  }

  const action = edit < 0 ? 'طلب جديد' : 'تعديل طلب';
  const submitted = { ...draft };
  save();
  bag();
  notifyOrder(submitted, action);
}

// Remove Order

function removeOrder(i) {

  const [removed] = db.orders.splice(i, 1);
  save();
  bag();
  if (removed) notifyOrder(removed, 'إلغاء طلب');
}

// Preparation Calculator

function calc() {

  const grams = db.beans.map(() => 0);

  let milk = 0;
  let water = 0;
  let tea = 0;
  let sugar = 0;
  let ice = 0;

  db.orders.forEach(order => {

    const i = order.i;
    const q = order.qty;

    if (i !== 2) {

      let amount;

      if (i === 3) {
        amount = 7;
      } else if (i === 5) {
        amount = 15;
      } else {
        amount = (order.shot + 1) * 9;
      }

      grams[order.b] += q * amount;

    } else {

      tea += q;
    }

    if (i === 4) {
      milk += 120 * q;
    }

    if (order.temp) {
      ice += q;
    }

    const waterAmounts = [
      order.temp ? 100 : 150,
      0,
      order.temp ? 150 : 220,
      70,
      0,
      250
    ];

    water += q * waterAmounts[i];

    sugar += order.sugar * q;
  });

  let result = '';

  grams.forEach((amount, i) => {

    if (amount > 0) {

      result += `
        ${esc(db.beans[i][0])}
        · ${amount} غرام
        <br>
      `;
    }
  });

  if (milk) {
    result += `${milk} مل حليب<br>`;
  }

  if (water) {
    result += `${water} مل ماء إضافي<br>`;
  }

  if (tea) {
    result += `${tea} كيس أعشاب<br>`;
  }

  if (ice) {
    result += `${ice} كوب مع ثلج<br>`;
  }

  if (sugar) {
    result += `${sugar} ملعقة سكر<br>`;
  }

  return result;
}

// Orders Window

function bag() {

  if (!db.orders.length) {

    show(`

      <h2>طلبات البيت</h2>

      <p>ما حد طلب بعد ☕</p>

      <button
        class="wide primary"
        onclick="modal.close()">

        شوف المنيو

      </button>
    `);

    return;
  }

  const ordersHTML =
    db.orders.map((order, j) => {

      const details = [

        order.i !== 2
          ? esc(db.beans[order.b][0])
          : '',

        [0, 1, 4].includes(order.i)
          ? ['سنجل', 'دبل'][order.shot]
          : '',

        order.temp
          ? 'مثلّج'
          : 'حار',

        [
          'بدون سكر',
          'ملعقة سكر',
          'ملعقتين سكر'
        ][order.sugar]

      ].filter(Boolean).join(' · ');

      return `

        <div class="line">

          <b>
            ${esc(order.person)}
            · ${names[order.i]}
            × ${order.qty}
          </b>

          <small class="muted">
            ${details}
          </small>

          <div class="options">

            <button
              class="txt"
              onclick="openDrink(
                ${order.i},
                ${j},
                db.orders[${j}]
              )">

              تعديل

            </button>

            <button
              class="txt"
              onclick="removeOrder(${j})">

              حذف

            </button>

          </div>

        </div>
      `;

    }).join('');

  show(`

    <h2>طلبات البيت</h2>

    ${ordersHTML}

    <div class="calc">

      <b>مقادير التحضير التقريبية</b>

      <br>

      ${calc()}

      <small class="muted">
        الماء لا يشمل استخلاص الإسبريسو.
        اطحن بنّ كل مشروب حسب طريقة تحضيره.
      </small>

    </div>

    <button
      class="wide"
      onclick="modal.close()">

      ＋ طلب لشخص ثاني

    </button>

    <button
      class="wide primary"
      onclick="ready()">

      الطلبات جاهزة ✓

    </button>
  `);
}

// Order Completed

function ready() {

  show(`

    <h2>بالعافية عليكم 🤎</h2>

    <p>
      جهزنا ${$('#num').textContent}
      من مشروبات البيت
    </p>

    <p class="muted">
      بلمسة الباريستا رغد ☕
    </p>

    <button
      class="wide primary"
      onclick="finishOrders()">

      إنهاء الطلبات والبدء من جديد

    </button>

    <button
      class="wide"
      onclick="bag()">

      رجوع للطلبات

    </button>
  `);
}

function finishOrders() {

  db.orders = [];

  save();

  modal.close();
}

// Start Riwaq

render();
