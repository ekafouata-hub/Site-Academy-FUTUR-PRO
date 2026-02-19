function initElementSdk() {
  const defaultConfig = {
    hero_title: "Devenez un professionnel du digital en 3 mois.",
    hero_subtitle: "Des formations pratiques, accessibles et orientÃ©es emploi. Rejoignez la nouvelle gÃ©nÃ©ration de talents africains.",
    cta_button: "S'inscrire maintenant",
    formations_title: "Nos Formations",
    stats_title: "Pourquoi nous choisir ?",
    background_color: "#0b1f4d",
    surface_color: "#13377a",
    text_color: "#f8fafc",
    primary_action: "#f47c20",
    secondary_action: "#ffffff"
  };

  if (!window.elementSdk) return;

  window.elementSdk.init({
    defaultConfig,
    onConfigChange: async (config) => {
      const heroTitle = document.getElementById('hero-title');
      if (heroTitle) {
        const titleText = config.hero_title || defaultConfig.hero_title;
        heroTitle.innerHTML = titleText.replace(/(professionnel du digital)/gi, '<span class="gradient-text">$1</span>');
      }

      const heroSubtitle = document.getElementById('hero-subtitle');
      if (heroSubtitle) {
        heroSubtitle.textContent = config.hero_subtitle || defaultConfig.hero_subtitle;
      }

      const ctaButton = document.getElementById('cta-button');
      if (ctaButton) {
        ctaButton.textContent = config.cta_button || defaultConfig.cta_button;
      }

      const formationsTitle = document.getElementById('formations-title');
      if (formationsTitle) {
        formationsTitle.textContent = config.formations_title || defaultConfig.formations_title;
      }

      const statsTitle = document.getElementById('stats-title');
      if (statsTitle) {
        statsTitle.textContent = config.stats_title || defaultConfig.stats_title;
      }

      const bgColor = config.background_color || defaultConfig.background_color;
      const surfaceColor = config.surface_color || defaultConfig.surface_color;
      const textColor = config.text_color || defaultConfig.text_color;
      const primaryAction = config.primary_action || defaultConfig.primary_action;
      const secondaryAction = config.secondary_action || defaultConfig.secondary_action;

      document.documentElement.style.setProperty('--bg-color', bgColor);
      document.documentElement.style.setProperty('--surface-color', surfaceColor);
      document.documentElement.style.setProperty('--text-color', textColor);
      document.documentElement.style.setProperty('--primary-action', primaryAction);
      document.documentElement.style.setProperty('--secondary-action', secondaryAction);

      const appWrapper = document.getElementById('app-wrapper');
      if (appWrapper) {
        appWrapper.style.backgroundColor = bgColor;
      }
    },
    mapToCapabilities: (config) => ({
      recolorables: [
        {
          get: () => config.background_color || defaultConfig.background_color,
          set: (value) => {
            config.background_color = value;
            window.elementSdk.setConfig({ background_color: value });
          }
        },
        {
          get: () => config.surface_color || defaultConfig.surface_color,
          set: (value) => {
            config.surface_color = value;
            window.elementSdk.setConfig({ surface_color: value });
          }
        },
        {
          get: () => config.text_color || defaultConfig.text_color,
          set: (value) => {
            config.text_color = value;
            window.elementSdk.setConfig({ text_color: value });
          }
        },
        {
          get: () => config.primary_action || defaultConfig.primary_action,
          set: (value) => {
            config.primary_action = value;
            window.elementSdk.setConfig({ primary_action: value });
          }
        },
        {
          get: () => config.secondary_action || defaultConfig.secondary_action,
          set: (value) => {
            config.secondary_action = value;
            window.elementSdk.setConfig({ secondary_action: value });
          }
        }
      ],
      borderables: [],
      fontEditable: undefined,
      fontSizeable: undefined
    }),
    mapToEditPanelValues: (config) => new Map([
      ["hero_title", config.hero_title || defaultConfig.hero_title],
      ["hero_subtitle", config.hero_subtitle || defaultConfig.hero_subtitle],
      ["cta_button", config.cta_button || defaultConfig.cta_button],
      ["formations_title", config.formations_title || defaultConfig.formations_title],
      ["stats_title", config.stats_title || defaultConfig.stats_title]
    ])
  });
}

async function initDataSdk() {
  if (!window.dataSdk) return 0;

  const dataHandler = {
    onDataChanged(data) {
      window.__currentRecordCount = data.length;
    }
  };

  const result = await window.dataSdk.init(dataHandler);
  if (!result.isOk) {
    console.error("Failed to initialize data SDK");
  }

  return window.__currentRecordCount || 0;
}

function initMobileMenu() {
  const mobileMenuBtn = document.getElementById('mobile-menu-btn');
  const mobileMenu = document.getElementById('mobile-menu');
  if (!mobileMenuBtn || !mobileMenu) return;

  mobileMenuBtn.addEventListener('click', () => {
    mobileMenu.classList.toggle('hidden');
  });

  mobileMenu.querySelectorAll('a').forEach((link) => {
    link.addEventListener('click', () => {
      mobileMenu.classList.add('hidden');
    });
  });
}

function initFormSubmission() {
  const form = document.getElementById('inscription-form');
  const submitBtn = document.getElementById('submit-btn');
  const btnText = document.getElementById('btn-text');
  const btnArrow = document.getElementById('btn-arrow');
  const btnSpinner = document.getElementById('btn-spinner');
  const successMessage = document.getElementById('success-message');
  const errorMessage = document.getElementById('error-message');
  const errorText = document.getElementById('error-text');
  const limitMessage = document.getElementById('limit-message');

  if (!form) return;

  form.addEventListener('submit', async (e) => {
    e.preventDefault();

    successMessage.classList.add('hidden');
    errorMessage.classList.add('hidden');
    limitMessage.classList.add('hidden');

    if ((window.__currentRecordCount || 0) >= 999) {
      limitMessage.classList.remove('hidden');
      return;
    }

    submitBtn.disabled = true;
    btnText.textContent = 'Envoi en cours...';
    btnArrow.classList.add('hidden');
    btnSpinner.classList.remove('hidden');

    const formData = {
      nom: document.getElementById('nom').value,
      email: document.getElementById('email').value,
      telephone: document.getElementById('telephone').value,
      formation: document.getElementById('formation').value,
      createdAt: new Date().toISOString()
    };

    try {
      const emailResponse = await fetch('/api/inscription-email', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData)
      });

      if (!emailResponse.ok) {
        let serverMessage = 'Une erreur est survenue. Veuillez reessayer.';
        try {
          const payload = await emailResponse.json();
          if (payload?.error) serverMessage = payload.error;
        } catch (_) {
          // Keep default message when response is not JSON.
        }
        throw new Error(serverMessage);
      }

      if (window.dataSdk) {
        const result = await window.dataSdk.create(formData);
        if (result.isOk) {
          window.__currentRecordCount = (window.__currentRecordCount || 0) + 1;
        }
      }

      successMessage.classList.remove('hidden');
      form.reset();
    } catch (error) {
      let message = error?.message || 'Une erreur est survenue. Veuillez reessayer.';
      if (message === 'Failed to fetch') {
        message =
          "Impossible de contacter le serveur. Verifiez que 'npm start' tourne et ouvrez le site via http://localhost:3000.";
      }
      if (errorText) {
        errorText.textContent = message;
      }
      errorMessage.classList.remove('hidden');
    }

    submitBtn.disabled = false;
    btnText.textContent = 'Envoyer ma demande';
    btnArrow.classList.remove('hidden');
    btnSpinner.classList.add('hidden');
  });
}


function initPageLoadAnimation() {
  const blocks = document.querySelectorAll('nav, section, footer');
  if (!blocks.length) return;

  blocks.forEach((block) => {
    block.classList.add('load-reveal', 'reveal-ready');
  });

  requestAnimationFrame(() => {
    blocks.forEach((block, index) => {
      setTimeout(() => {
        block.classList.add('reveal-visible');
      }, index * 120);
    });
  });
}

function initAiAssistant() {
  const toggleBtn = document.getElementById('ai-chat-toggle');
  const widget = document.getElementById('ai-chat-widget');
  const closeBtn = document.getElementById('ai-chat-close');
  const form = document.getElementById('ai-chat-form');
  const input = document.getElementById('ai-chat-input');
  const messagesBox = document.getElementById('ai-chat-messages');

  if (!toggleBtn || !widget || !closeBtn || !form || !input || !messagesBox) return;

  const history = [];
  const knowledgeBase = [
    {
      keywords: ['bonjour', 'salut', 'bonsoir', 'hello'],
      reply:
        "Bonjour et bienvenue chez FUTURPRO. Je peux vous aider sur les formations, la duree, l'inscription, les contacts et les debouches."
    },
    {
      keywords: ['formation', 'programme', 'cours', 'offre'],
      reply:
        "Nous proposons 3 formations principales: Design Graphique (3 mois), Marketing Digital (3 mois) et Bureautique Pro (2 mois). Souhaitez-vous le detail d'une formation ?"
    },
    {
      keywords: ['design', 'graphique', 'photoshop', 'illustrator', 'logo'],
      reply:
        "La formation Design Graphique dure 3 mois. Elle couvre Photoshop, Illustrator, la creation de logos, l'identite visuelle et la constitution d'un portfolio professionnel."
    },
    {
      keywords: ['marketing', 'digital', 'seo', 'ads', 'facebook', 'google'],
      reply:
        "La formation Marketing Digital dure 3 mois. Elle inclut strategie reseaux sociaux, Google Ads, Facebook Ads, analyse de donnees et SEO."
    },
    {
      keywords: ['bureautique', 'excel', 'word', 'powerpoint', 'power bi'],
      reply:
        "La formation Bureautique Pro dure 2 mois. Elle couvre Excel avance, Power BI, Word, PowerPoint et les outils de collaboration."
    },
    {
      keywords: ['duree', 'temps', 'combien de temps', 'mois'],
      reply:
        "Durees: Design Graphique (3 mois), Marketing Digital (3 mois), Bureautique Pro (2 mois)."
    },
    {
      keywords: ['inscription', 'inscrire', 'candidature', 'postuler', 'formulaire'],
      reply:
        "Pour vous inscrire, allez a la section 'Inscription', completez le formulaire (nom, email, telephone, formation) puis validez. L'equipe vous recontacte sous 24h."
    },
    {
      keywords: ['prix', 'tarif', 'cout', 'frais', 'combien ca coute'],
      reply:
        "Les tarifs ne sont pas affiches dans cette page. Je vous conseille de remplir le formulaire d'inscription ou de contacter l'equipe pour recevoir les prix actualises."
    },
    {
      keywords: ['certificat', 'certification', 'diplome', 'attestation'],
      reply:
        "La page met en avant un parcours certifiant et pratique. Pour le type exact de certificat (format, reconnaissance), contactez l'equipe FUTURPRO."
    },
    {
      keywords: ['debouche', 'emploi', 'travail', 'job', 'carriere', 'freelance'],
      reply:
        "Les formations sont orientees emploi et pratique. D'apres la page, elles visent des opportunites en entreprise, agence et freelance."
    },
    {
      keywords: ['contact', 'email', 'telephone', 'adresse', 'abidjan'],
      reply:
        "Contact FUTURPRO: contact@futurpro.africa | +225 07 00 00 00 | Abidjan, Cote d'Ivoire."
    },
    {
      keywords: ['horaire', 'planning', 'quand', 'date', 'prochaine session'],
      reply:
        "La page indique 'Inscriptions ouvertes 2026'. Pour les dates exactes de demarrage et horaires, contactez directement l'equipe."
    },
    {
      keywords: ['merci', 'super', 'parfait'],
      reply: "Avec plaisir. Si vous voulez, je peux vous recommander la meilleure formation selon votre objectif."
    }
  ];

  const normalizeText = (value) =>
    value
      .toLowerCase()
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .replace(/[^a-z0-9\s]/g, ' ')
      .replace(/\s+/g, ' ')
      .trim();

  const suggestByProfile = (message) => {
    const text = normalizeText(message);
    if (/(debut|commencer|zero|novice)/.test(text)) {
      return "Si vous debutez, Bureautique Pro est souvent une bonne entree, puis vous pouvez evoluer vers Marketing Digital ou Design Graphique.";
    }
    if (/(reseaux|vente|publicite|communication|business)/.test(text)) {
      return "D'apres votre besoin, Marketing Digital semble le plus adapte.";
    }
    if (/(creatif|visuel|logo|canva|photoshop|design)/.test(text)) {
      return "D'apres votre besoin, Design Graphique semble le plus adapte.";
    }
    if (/(bureau|administratif|excel|reporting|tableau)/.test(text)) {
      return "D'apres votre besoin, Bureautique Pro semble le plus adapte.";
    }
    return '';
  };

  const getLocalAssistantReply = (message) => {
    const text = normalizeText(message);
    if (!text) return "Je n'ai pas bien compris votre message. Pouvez-vous reformuler ?";

    let bestMatch = null;
    let bestScore = 0;

    for (const item of knowledgeBase) {
      let score = 0;
      for (const keyword of item.keywords) {
        if (text.includes(normalizeText(keyword))) score += 1;
      }
      if (score > bestScore) {
        bestScore = score;
        bestMatch = item;
      }
    }

    if (bestMatch && bestScore > 0) {
      const suggestion = suggestByProfile(message);
      return suggestion ? `${bestMatch.reply}\n\n${suggestion}` : bestMatch.reply;
    }

    const fallbackSuggestion = suggestByProfile(message);
    if (fallbackSuggestion) return fallbackSuggestion;

    return "Je peux vous aider sur: formations, duree, inscription, contact, debouches, certificats et tarifs. Posez une question plus precise.";
  };

  const appendMessage = (role, text) => {
    const bubble = document.createElement('div');
    bubble.className = `ai-msg ${role === 'user' ? 'user' : 'bot'}`;
    bubble.textContent = text;
    messagesBox.appendChild(bubble);
    messagesBox.scrollTop = messagesBox.scrollHeight;
  };

  appendMessage(
    'assistant',
    "Bienvenu !\nJe suis l'assistant de l'Academy FUTUR PRO. Je suis la pour repondre a tout vos question, par ou on commence ?."
  );

  toggleBtn.addEventListener('click', () => {
    widget.classList.toggle('hidden');
    if (!widget.classList.contains('hidden')) {
      input.focus();
    }
  });

  closeBtn.addEventListener('click', () => {
    widget.classList.add('hidden');
  });

  form.addEventListener('submit', (event) => {
    event.preventDefault();
    const userText = input.value.trim();
    if (!userText) return;

    appendMessage('user', userText);
    history.push({ role: 'user', content: userText });
    input.value = '';

    const assistantText = getLocalAssistantReply(userText);
    appendMessage('assistant', assistantText);
    history.push({ role: 'assistant', content: assistantText });
  });
}

function initSmoothScroll() {
  document.querySelectorAll('a[href^="#"]').forEach((anchor) => {
    anchor.addEventListener('click', function (e) {
      const href = this.getAttribute('href');
      if (!href || href === '#') return;

      const target = document.querySelector(href);
      if (!target) return;

      e.preventDefault();
      const nav = document.querySelector('nav');
      const navOffset = nav ? nav.offsetHeight + 12 : 0;
      const targetTop = target.getBoundingClientRect().top + window.pageYOffset - navOffset;

      window.scrollTo({
        top: Math.max(0, targetTop),
        behavior: 'smooth'
      });
    });
  });
}

async function initApp() {
  initElementSdk();
  await initDataSdk();
  initMobileMenu();
  initFormSubmission();
  initSmoothScroll();
  initAiAssistant();
}

document.addEventListener('DOMContentLoaded', () => {
  initPageLoadAnimation();
  initApp();
});


