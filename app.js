/* ============================================
   SEGUROS RIPLEY × INSURAMA — App Logic
   ============================================ */

// ---- TARIFF TABLE ----
const TARIFAS = [
  { min: 0,       max: 100000,  prima: 38723  },
  { min: 100001,  max: 200000,  prima: 59066  },
  { min: 200001,  max: 300000,  prima: 83166  },
  { min: 300001,  max: 400000,  prima: 114268 },
  { min: 400001,  max: 500000,  prima: 133013 },
  { min: 500001,  max: 600000,  prima: 159264 },
  { min: 600001,  max: 700000,  prima: 178424 },
  { min: 700001,  max: 800000,  prima: 193509 },
  { min: 800001,  max: 900000,  prima: 211953 },
  { min: 900001,  max: 1000000, prima: 237852 },
  { min: 1000001, max: 1500000, prima: 328499 },
  { min: 1500001, max: 2000000, prima: 381656 },
];

// ---- FAQ DATA ----
const FAQS = [
  {
    q: '¿Desde cuándo está activo el seguro?',
    a: 'Al pagar el seguro, el equipo queda protegido de inmediato. Dentro de 48–72 hrs recibirás un correo de bienvenida para acceder a la APP Insurama. Si deseas anular, tienes 30 días corridos para hacerlo.',
  },
  {
    q: '¿Cuánto es el deducible?',
    a: 'El deducible es el 30% del valor del equipo, que el cliente paga al declarar el siniestro. El 70% restante es cubierto mediante una Gift Card Ripley.',
  },
  {
    q: '¿Cómo se declara un siniestro?',
    a: 'Todo se hace 100% online a través de la APP de Insurama o el portal web cliente.insurama.cl. El cliente nunca necesita ir a la tienda.',
  },
  {
    q: '¿Qué pasa si me roban el celular en el extranjero?',
    a: 'El seguro cubre en cualquier parte del mundo hasta 90 días continuos. Para robo en el extranjero, es obligatorio denunciarlo en el país donde ocurrió y bloquear el IMEI en la compañía telefónica. La gestión se completa cuando el cliente vuelve a Chile.',
  },
  {
    q: '¿Se puede proteger el celular de un familiar?',
    a: 'Sí. El titular del seguro es quien debe hacer la denuncia, pero el dispositivo está cubierto sin importar quién lo use.',
  },
  {
    q: '¿Reemplazan el equipo o indemnizarán?',
    a: 'En caso de robo o daño irreparable, Insurama entrega una Gift Card Ripley por el 70% del valor del equipo (luego de aplicar el deducible del 30%).',
  },
  {
    q: '¿Puedo proteger un equipo reacondicionado?',
    a: 'No. Por ahora solo se cubren equipos nuevos.',
  },
  {
    q: '¿El seguro cubre pérdida o extravío?',
    a: 'No. El seguro cubre robo con violencia y daños accidentales, pero no pérdida, extravío ni hurto sin violencia.',
  },
  {
    q: '¿Qué pasa si cambio el equipo?',
    a: 'Si hay un cambio de equipo, el cliente debe notificar a Insurama para actualizar la materia protegida al nuevo equipo.',
  },
  {
    q: '¿Qué no está cubierto?',
    a: 'No se cubren: rayaduras o desgaste normal, daños intencionales, pérdida o extravío, accesorios no originales, daños eléctricos de fábrica, ni equipos reacondicionados.',
  },
];

// ---- HELPERS ----
function fmt(n) {
  return Math.round(n).toLocaleString('es-CL');
}

function getTarifa(price) {
  return TARIFAS.find((t) => price >= t.min && price <= t.max) || null;
}

// ---- TAB SWITCHING ----
function switchTab(tabName) {
  document.querySelectorAll('.tab-content').forEach((el) => el.classList.remove('active'));
  document.querySelectorAll('.nav-tab').forEach((el) => el.classList.remove('active'));
  document.getElementById('tab-' + tabName).classList.add('active');
  document.querySelector('[data-tab="' + tabName + '"]').classList.add('active');
  window.scrollTo({ top: 0, behavior: 'smooth' });
}

// ---- INPUT HANDLER ----
function handleInput(el) {
  const raw = el.value.replace(/\D/g, '');
  if (!raw) {
    el.value = '';
    document.getElementById('cotizadorResult').innerHTML = '';
    document.getElementById('plansSection').style.display = 'none';
    return;
  }
  const n = parseInt(raw, 10);
  el.value = fmt(n);

  const tarifa = getTarifa(n);
  const resultEl = document.getElementById('cotizadorResult');

  if (!tarifa) {
    resultEl.innerHTML = `
      <div class="out-range-msg">
        <i class="ti ti-alert-circle"></i>
        Precio fuera de rango. Máximo $2.000.000
      </div>`;
    document.getElementById('plansSection').style.display = 'none';
    return;
  }

  // Inline result: show 3 mini plan cards
  const mensual24 = tarifa.prima * 2 / 24;
  const mensual12 = tarifa.prima / 12;
  resultEl.innerHTML = `
    <div class="result-row">
      <div class="result-plan" onclick="openPlan(this,'ext')">
        <div class="result-plan-name"><i class="ti ti-shield-check"></i> Ext. Garantía</div>
        <div class="result-price"><sup>$</sup>${fmt(mensual24)}<span>/mes</span></div>
        <div class="result-total">Total anual: $${fmt(tarifa.prima * 2)}</div>
      </div>
      <div class="result-plan featured" onclick="openPlan(this,'todo')">
        <div class="result-plan-name"><i class="ti ti-shield"></i> Todo Riesgo <span class="badge-rec">★ MEJOR</span></div>
        <div class="result-price"><sup>$</sup>${fmt(mensual24)}<span>/mes</span></div>
        <div class="result-total">Total anual: $${fmt(tarifa.prima * 2)}</div>
      </div>
      <div class="result-plan" onclick="openPlan(this,'robo')">
        <div class="result-plan-name"><i class="ti ti-lock"></i> Robo y Hurto</div>
        <div class="result-price"><sup>$</sup>${fmt(mensual12)}<span>/mes</span></div>
        <div class="result-total">Total anual: $${fmt(tarifa.prima)}</div>
      </div>
    </div>`;

  renderFullPlans(tarifa.prima);
}

function openPlan(el, type) {
  document.querySelectorAll('.result-plan').forEach((p) => p.classList.remove('featured'));
  el.classList.add('featured');
  document.getElementById('plansSection').scrollIntoView({ behavior: 'smooth' });
}

// ---- FULL PLANS RENDER ----
function renderFullPlans(prima) {
  const section = document.getElementById('plansSection');
  section.style.display = 'block';
  const grid = document.getElementById('plansGrid');

  const plans = [
    {
      name: 'Ext. Garantía',
      sub: 'EXTENSIÓN DE GARANTÍA DEL FABRICANTE',
      headerClass: 'ph-purple',
      featured: false,
      icon: 'ti-shield-check',
      options: [
        { meses: 24, rec: true,  mensual: prima * 2 / 24,   total: prima * 2    },
        { meses: 12, rec: false, mensual: prima / 12,        total: prima        },
      ],
    },
    {
      name: 'Todo Riesgo',
      sub: 'DAÑO ACCIDENTAL + ROBO + HURTO',
      headerClass: 'ph-dark',
      featured: true,
      icon: 'ti-shield',
      options: [
        { meses: 24, rec: true,  mensual: prima * 2 / 24,   total: prima * 2    },
        { meses: 18, rec: false, mensual: prima * 1.5 / 18, total: prima * 1.5  },
        { meses: 12, rec: false, mensual: prima / 12,        total: prima        },
      ],
    },
    {
      name: 'Robo y Hurto',
      sub: 'PROTECCIÓN CONTRA SUSTRACCIÓN',
      headerClass: 'ph-gray',
      featured: false,
      icon: 'ti-lock',
      options: [
        { meses: 24, rec: false, mensual: prima * 2 / 24,   total: prima * 2    },
        { meses: 18, rec: false, mensual: prima * 1.5 / 18, total: prima * 1.5  },
        { meses: 12, rec: true,  mensual: prima / 12,        total: prima        },
      ],
    },
  ];

  grid.innerHTML = plans.map((plan) => `
    <div class="plan-card${plan.featured ? ' featured' : ''}">
      <div class="plan-header ${plan.headerClass}">
        ${plan.featured ? '<span class="plan-featured-badge">★ MÁS COMPLETO</span>' : ''}
        <h3><i class="ti ${plan.icon}" style="margin-right:6px;font-size:14px"></i>${plan.name}</h3>
        <p>${plan.sub}</p>
      </div>
      <div class="plan-body">
        ${plan.options.map((opt, i) => `
          <div class="plan-option${i === 0 ? ' sel' : ''}" onclick="selectOpt(this)">
            <div class="plan-opt-top">
              <span class="plan-opt-label">
                ${opt.meses} meses
                ${opt.rec ? '<span class="plan-opt-rec">RECOMENDADO</span>' : ''}
              </span>
              <span class="plan-opt-price">$${fmt(opt.mensual)}<small>/mes</small></span>
            </div>
            <div class="plan-opt-total">Total del período: $${fmt(opt.total)}</div>
          </div>`).join('')}
        <button class="plan-cta"><i class="ti ti-shopping-cart"></i> Contratar este plan</button>
      </div>
    </div>`).join('');
}

function selectOpt(el) {
  el.closest('.plan-body').querySelectorAll('.plan-option').forEach((o) => o.classList.remove('sel'));
  el.classList.add('sel');
}

// ---- FAQ RENDER ----
function renderFAQ() {
  const container = document.getElementById('faqList');
  if (!container) return;
  container.innerHTML = FAQS.map((f, i) => `
    <div class="faq-item">
      <button class="faq-q" onclick="toggleFaq(${i})">
        <span>${f.q}</span>
        <i class="ti ti-plus" id="faq-icon-${i}"></i>
      </button>
      <div class="faq-a" id="faq-a-${i}">${f.a}</div>
    </div>`).join('');
}

function toggleFaq(i) {
  const answer = document.getElementById('faq-a-' + i);
  const icon   = document.getElementById('faq-icon-' + i);
  const isOpen = answer.classList.contains('open');
  document.querySelectorAll('.faq-a').forEach((el) => el.classList.remove('open'));
  document.querySelectorAll('.faq-q i').forEach((el) => el.classList.remove('open'));
  if (!isOpen) {
    answer.classList.add('open');
    icon.classList.add('open');
  }
}

// ---- CONTACT FORM ----
function submitForm() {
  document.getElementById('formContent').style.display = 'none';
  const msg = document.getElementById('successMsg');
  msg.style.display = 'flex';
}

// ---- INIT ----
document.addEventListener('DOMContentLoaded', () => {
  renderFAQ();
});
