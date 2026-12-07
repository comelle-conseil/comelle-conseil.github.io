/**
 * Com'elle — Interactions légères (Vanilla JS)
 * - Header dynamique & lien actif au scroll
 * - Menu mobile hamburger accessible
 * - Pré-remplissage intelligent du formulaire (Pack Express & services)
 * - Validation client + confirmation visuelle + fallback mailto:
 * - Modale Mentions légales (<dialog>)
 */

(() => {
  'use strict';

  const CONTACT_EMAIL = 'info.comelle@gmail.com';
  const WEB3FORMS_ENDPOINT = 'https://api.web3forms.com/submit';
  const WEB3FORMS_ACCESS_KEY = '26e9be32-5e67-407f-8cf1-e0fb9774916d';

  const SUBJECT_OBJECT_MAP = {
    'Pack Boost Visibilité Express - 490 €': "Demande d'information : Pack Boost Visibilité Express (490 €)",
    'Abonnement mensuel': "Demande d'information : Abonnement mensuel Com'elle",
    'Cartes de visite & Supports Print': "Demande de devis : Cartes de visite, Flyers, Kakémonos ou Textiles",
    'Identité visuelle / Print': "Demande d'information : Identité visuelle & Supports Print",
    'Réseaux sociaux': "Demande d'information : Stratégie & Animation Réseaux Sociaux",
    'Autre demande': "Demande d'information — Com'elle"
  };

  /* ------------------------------------------------------------------------
     1. Header au scroll & mise en évidence de la section active
     ------------------------------------------------------------------------ */
  const header = document.getElementById('site-header');
  const navLinks = Array.from(document.querySelectorAll('.nav-link'));
  const observedSections = ['offre-express', 'abonnements', 'accompagnements', 'a-propos', 'contact']
    .map((id) => document.getElementById(id))
    .filter(Boolean);

  function updateHeaderState() {
    if (!header) return;
    header.classList.toggle('is-scrolled', window.scrollY > 12);
  }

  function updateActiveNavLink() {
    if (observedSections.length === 0) return;

    const headerHeight = header ? header.offsetHeight : 78;
    const scrollMarker = window.scrollY + headerHeight + 120;
    let currentId = '';

    // Si l'utilisateur atteint le bas de page, active la dernière section (Contact)
    const atBottom =
      window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 24;

    if (atBottom) {
      currentId = observedSections[observedSections.length - 1].id;
    } else {
      for (const section of observedSections) {
        if (section.offsetTop <= scrollMarker) {
          currentId = section.id;
        }
      }
    }

    navLinks.forEach((link) => {
      const matches = Boolean(currentId) && link.getAttribute('href') === `#${currentId}`;
      link.classList.toggle('is-active', matches);
    });
  }

  let scrollTicking = false;
  function handleScroll() {
    if (scrollTicking) return;
    scrollTicking = true;
    window.requestAnimationFrame(() => {
      updateHeaderState();
      updateActiveNavLink();
      scrollTicking = false;
    });
  }

  window.addEventListener('scroll', handleScroll, { passive: true });
  window.addEventListener('resize', handleScroll, { passive: true });
  updateHeaderState();
  updateActiveNavLink();

  /* ------------------------------------------------------------------------
     2. Menu mobile hamburger
     ------------------------------------------------------------------------ */
  const menuToggle = document.getElementById('menu-toggle');
  const mobileMenu = document.getElementById('mobile-menu');

  function setMobileMenuOpen(isOpen) {
    if (!menuToggle || !mobileMenu) return;
    menuToggle.setAttribute('aria-expanded', String(isOpen));
    menuToggle.setAttribute(
      'aria-label',
      isOpen ? 'Fermer le menu de navigation' : 'Ouvrir le menu de navigation'
    );
    mobileMenu.hidden = !isOpen;
  }

  if (menuToggle && mobileMenu) {
    menuToggle.addEventListener('click', () => {
      const isCurrentlyOpen = menuToggle.getAttribute('aria-expanded') === 'true';
      setMobileMenuOpen(!isCurrentlyOpen);
    });

    mobileMenu.querySelectorAll('a').forEach((link) => {
      link.addEventListener('click', () => setMobileMenuOpen(false));
    });

    document.addEventListener('keydown', (event) => {
      if (event.key === 'Escape' && menuToggle.getAttribute('aria-expanded') === 'true') {
        setMobileMenuOpen(false);
        menuToggle.focus();
      }
    });

    window.addEventListener('resize', () => {
      if (window.innerWidth > 1024 && !mobileMenu.hidden) {
        setMobileMenuOpen(false);
      }
    });
  }

  /* ------------------------------------------------------------------------
     3. Pré-remplissage du formulaire depuis les boutons CTA
     ------------------------------------------------------------------------ */
  const contactForm = document.getElementById('contact-form');
  const formSuccess = document.getElementById('form-success');
  const prefillBanner = document.getElementById('prefill-banner');
  const prefillBannerText = document.getElementById('prefill-banner-text');

  const nameInput = document.getElementById('contact-name');
  const emailInput = document.getElementById('contact-email');
  const phoneInput = document.getElementById('contact-phone');
  const subjectSelect = document.getElementById('contact-subject');
  const objectInput = document.getElementById('contact-object');
  const messageInput = document.getElementById('contact-message');

  let lastAutoObject = '';

  function restoreFormIfHidden() {
    if (contactForm && contactForm.hidden) {
      contactForm.hidden = false;
    }
    if (formSuccess && !formSuccess.hidden) {
      formSuccess.hidden = true;
    }
  }

  function applyPrefill(subjectValue, objectValue) {
    restoreFormIfHidden();

    if (subjectSelect && subjectValue) {
      const hasOption = Array.from(subjectSelect.options).some((opt) => opt.value === subjectValue);
      if (hasOption) {
        subjectSelect.value = subjectValue;
        clearFieldError(subjectSelect, 'error-subject');
      }
    }

    if (objectInput && objectValue) {
      objectInput.value = objectValue;
      lastAutoObject = objectValue;
      objectInput.classList.add('is-highlighted');
      window.setTimeout(() => objectInput.classList.remove('is-highlighted'), 1800);
    }

    if (prefillBanner && prefillBannerText && objectValue) {
      prefillBannerText.textContent = `Objet pré-rempli : « ${objectValue} »`;
      prefillBanner.hidden = false;
    }

    // Donne le focus au premier champ après la transition de scroll
    window.setTimeout(() => {
      if (nameInput) {
        nameInput.focus({ preventScroll: true });
      }
    }, 450);
  }

  document.querySelectorAll('[data-prefill-subject]').forEach((trigger) => {
    trigger.addEventListener('click', () => {
      const subjectValue = trigger.getAttribute('data-prefill-subject') || '';
      const objectValue =
        trigger.getAttribute('data-prefill-object') ||
        SUBJECT_OBJECT_MAP[subjectValue] ||
        '';
      applyPrefill(subjectValue, objectValue);
    });
  });

  if (subjectSelect && objectInput) {
    subjectSelect.addEventListener('change', () => {
      const selected = subjectSelect.value;
      const suggestedObject = SUBJECT_OBJECT_MAP[selected] || '';
      const currentObject = objectInput.value.trim();

      if (!currentObject || currentObject === lastAutoObject) {
        objectInput.value = suggestedObject;
        lastAutoObject = suggestedObject;
      }
    });
  }

  /* ------------------------------------------------------------------------
     4. Validation client & soumission (confirmation + fallback mailto:)
     ------------------------------------------------------------------------ */
  const mailtoFallbackLink = document.getElementById('mailto-fallback-link');
  const formSuccessSummary = document.getElementById('form-success-summary');
  const copyEmailBtn = document.getElementById('copy-email-btn');
  const resetFormBtn = document.getElementById('reset-form-btn');

  function setFieldError(field, errorId, message) {
    if (!field) return;
    field.setAttribute('aria-invalid', 'true');
    const errorEl = document.getElementById(errorId);
    if (errorEl) {
      errorEl.textContent = message;
    }
  }

  function clearFieldError(field, errorId) {
    if (!field) return;
    field.removeAttribute('aria-invalid');
    const errorEl = document.getElementById(errorId);
    if (errorEl) {
      errorEl.textContent = '';
    }
  }

  function validateEmail(value) {
    return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(value);
  }

  function validatePhone(value) {
    if (!value) return true;
    const digits = value.replace(/\D/g, '');
    return digits.length >= 8 && digits.length <= 15;
  }

  function validateForm() {
    let firstInvalidField = null;

    const nameVal = nameInput ? nameInput.value.trim() : '';
    if (nameVal.length < 2) {
      setFieldError(nameInput, 'error-name', 'Merci d’indiquer votre nom ou celui de votre entreprise.');
      firstInvalidField = firstInvalidField || nameInput;
    } else {
      clearFieldError(nameInput, 'error-name');
    }

    const emailVal = emailInput ? emailInput.value.trim() : '';
    if (!emailVal || !validateEmail(emailVal)) {
      setFieldError(emailInput, 'error-email', 'Merci de saisir une adresse email valide.');
      firstInvalidField = firstInvalidField || emailInput;
    } else {
      clearFieldError(emailInput, 'error-email');
    }

    const phoneVal = phoneInput ? phoneInput.value.trim() : '';
    if (!validatePhone(phoneVal)) {
      setFieldError(phoneInput, 'error-phone', 'Le numéro de téléphone semble incomplet (au moins 8 chiffres).');
      firstInvalidField = firstInvalidField || phoneInput;
    } else {
      clearFieldError(phoneInput, 'error-phone');
    }

    const subjectVal = subjectSelect ? subjectSelect.value.trim() : '';
    if (!subjectVal) {
      setFieldError(subjectSelect, 'error-subject', 'Merci de sélectionner un sujet.');
      firstInvalidField = firstInvalidField || subjectSelect;
    } else {
      clearFieldError(subjectSelect, 'error-subject');
    }

    const messageVal = messageInput ? messageInput.value.trim() : '';
    if (messageVal.length < 10) {
      setFieldError(messageInput, 'error-message', 'Merci de détailler votre message (au moins 10 caractères).');
      firstInvalidField = firstInvalidField || messageInput;
    } else {
      clearFieldError(messageInput, 'error-message');
    }

    if (firstInvalidField) {
      firstInvalidField.focus();
      return false;
    }
    return true;
  }

  // Efface l'erreur dès que l'utilisateur corrige un champ
  [
    [nameInput, 'error-name'],
    [emailInput, 'error-email'],
    [phoneInput, 'error-phone'],
    [subjectSelect, 'error-subject'],
    [messageInput, 'error-message']
  ].forEach(([field, errorId]) => {
    if (!field) return;
    const eventName = field.tagName === 'SELECT' ? 'change' : 'input';
    field.addEventListener(eventName, () => clearFieldError(field, errorId));
  });

  function buildMailtoUrl({ name, email, phone, subject, objectLine, message }) {
    const emailSubject = objectLine || SUBJECT_OBJECT_MAP[subject] || `Contact Com'elle — ${subject}`;
    const bodyLines = [
      'Bonjour Mélanie,',
      '',
      message,
      '',
      '---',
      `Nom / Entreprise : ${name}`,
      `Email : ${email}`,
      `Téléphone : ${phone || 'Non renseigné'}`,
      `Sujet : ${subject}`
    ];

    const params = new URLSearchParams({
      subject: emailSubject,
      body: bodyLines.join('\n')
    });

    // Remplace '+' par '%20' pour une compatibilité optimale avec tous les clients mail
    return `mailto:${CONTACT_EMAIL}?${params.toString().replace(/\+/g, '%20')}`;
  }

  const submitBtn = document.getElementById('submit-btn');
  const submitBtnLabel = document.getElementById('submit-btn-label');
  const honeyInput = document.getElementById('contact-honey');
  const formSuccessIcon = document.getElementById('form-success-icon');
  const formSuccessTitle = document.getElementById('form-success-title');
  const formFallbackActions = document.getElementById('form-fallback-actions');

  let lastSubmissionSucceeded = false;

  function showFormFeedback({ succeeded, name, subjectLine, mailtoUrl }) {
    if (mailtoFallbackLink && mailtoUrl) {
      mailtoFallbackLink.setAttribute('href', mailtoUrl);
    }

    if (formSuccessIcon) {
      formSuccessIcon.classList.toggle('is-warning', !succeeded);
    }

    if (formSuccessTitle) {
      formSuccessTitle.textContent = succeeded
        ? 'Votre message a bien été envoyé !'
        : 'Envoi direct momentanément indisponible';
    }

    if (formSuccessSummary) {
      formSuccessSummary.innerHTML = '';
      if (succeeded) {
        const text1 = document.createTextNode(
          `Merci ${name} ! Votre demande (« ${subjectLine} ») a été transmise directement à `
        );
        const strongEmail = document.createElement('strong');
        strongEmail.textContent = CONTACT_EMAIL;
        const text2 = document.createTextNode(
          '. Mélanie vous répond sous 24 à 48h ouvrées.'
        );
        formSuccessSummary.append(text1, strongEmail, text2);
      } else {
        const text1 = document.createTextNode(
          `La connexion au service d'envoi direct n'a pas abouti. Vous pouvez envoyer votre demande immédiatement via votre messagerie vers `
        );
        const strongEmail = document.createElement('strong');
        strongEmail.textContent = CONTACT_EMAIL;
        const text2 = document.createTextNode(
          ' ou copier l’adresse ci-dessous.'
        );
        formSuccessSummary.append(text1, strongEmail, text2);
      }
    }

    if (formFallbackActions) {
      formFallbackActions.hidden = succeeded;
    }

    if (resetFormBtn) {
      resetFormBtn.textContent = succeeded ? 'Envoyer un autre message' : 'Revenir au formulaire';
    }

    if (prefillBanner) {
      prefillBanner.hidden = true;
    }

    contactForm.hidden = true;
    if (formSuccess) {
      formSuccess.hidden = false;
      formSuccess.focus();
    }
  }

  if (contactForm) {
    contactForm.addEventListener('submit', async (event) => {
      event.preventDefault();

      if (!validateForm()) return;

      // Protection anti-spam (honeypot)
      if (honeyInput && honeyInput.value.trim() !== '') {
        lastSubmissionSucceeded = true;
        contactForm.reset();
        showFormFeedback({
          succeeded: true,
          name: 'Merci',
          subjectLine: 'Votre demande'
        });
        return;
      }

      const payload = {
        name: nameInput.value.trim(),
        email: emailInput.value.trim(),
        phone: phoneInput.value.trim(),
        subject: subjectSelect.value.trim(),
        objectLine: objectInput ? objectInput.value.trim() : '',
        message: messageInput.value.trim()
      };

      const emailSubject =
        payload.objectLine || SUBJECT_OBJECT_MAP[payload.subject] || `Contact Com'elle — ${payload.subject}`;
      const mailtoUrl = buildMailtoUrl(payload);

      if (submitBtn) submitBtn.disabled = true;
      if (submitBtnLabel) submitBtnLabel.textContent = 'Envoi en cours…';

      try {
        const response = await fetch(WEB3FORMS_ENDPOINT, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Accept: 'application/json'
          },
          body: JSON.stringify({
            access_key: WEB3FORMS_ACCESS_KEY,
            subject: emailSubject,
            from_name: "Site Com'elle",
            replyto: payload.email,
            'Nom / Entreprise': payload.name,
            email: payload.email,
            'Téléphone': payload.phone || 'Non renseigné',
            Sujet: payload.subject,
            Objet: emailSubject,
            Message: payload.message,
            botcheck: ''
          })
        });

        let data = null;
        try {
          data = await response.json();
        } catch {
          data = null;
        }

        const isDelivered = response.ok && Boolean(data && data.success === true);

        if (!isDelivered) {
          throw new Error((data && data.message) || 'Web3Forms delivery failed');
        }

        lastSubmissionSucceeded = true;
        contactForm.reset();
        lastAutoObject = '';
        showFormFeedback({
          succeeded: true,
          name: payload.name,
          subjectLine: emailSubject,
          mailtoUrl
        });
      } catch {
        lastSubmissionSucceeded = false;
        showFormFeedback({
          succeeded: false,
          name: payload.name,
          subjectLine: emailSubject,
          mailtoUrl
        });
      } finally {
        if (submitBtn) submitBtn.disabled = false;
        if (submitBtnLabel) submitBtnLabel.textContent = 'Envoyer ma demande';
      }
    });
  }

  if (copyEmailBtn) {
    copyEmailBtn.addEventListener('click', async () => {
      const originalLabel = `Copier ${CONTACT_EMAIL}`;
      try {
        await navigator.clipboard.writeText(CONTACT_EMAIL);
        copyEmailBtn.textContent = 'Adresse copiée !';
      } catch {
        copyEmailBtn.textContent = CONTACT_EMAIL;
      }
      window.setTimeout(() => {
        copyEmailBtn.textContent = originalLabel;
      }, 2400);
    });
  }

  if (resetFormBtn && contactForm && formSuccess) {
    resetFormBtn.addEventListener('click', () => {
      if (lastSubmissionSucceeded) {
        contactForm.reset();
        lastAutoObject = '';
      }
      formSuccess.hidden = true;
      contactForm.hidden = false;
      if (prefillBanner) prefillBanner.hidden = true;
      if (nameInput) nameInput.focus();
    });
  }

  /* ------------------------------------------------------------------------
     5. Modale Paiement en ligne (Stripe Payment Links + Virement SEPA)
     ------------------------------------------------------------------------ */
  const paymentModal = document.getElementById('payment-modal');
  const closePaymentBtn = document.getElementById('close-payment');
  const paymentRadios = Array.from(document.querySelectorAll('input[name="payment-item"]'));
  const paymentTabs = Array.from(document.querySelectorAll('[data-payment-method]'));
  const panelCard = document.getElementById('panel-card');
  const panelTransfer = document.getElementById('panel-transfer');
  const cardPanelNote = document.getElementById('card-panel-note');
  const paymentCardCta = document.getElementById('payment-card-cta');
  const transferPanelNote = document.getElementById('transfer-panel-note');
  const bankDetailsBox = document.getElementById('bank-details-box');
  const bankBeneficiary = document.getElementById('bank-beneficiary');
  const bankIban = document.getElementById('bank-iban');
  const bankBicRow = document.getElementById('bank-bic-row');
  const bankBic = document.getElementById('bank-bic');
  const bankReference = document.getElementById('bank-reference');
  const copyIbanBtn = document.getElementById('copy-iban-btn');
  const copyRefBtn = document.getElementById('copy-ref-btn');
  const paymentTransferCta = document.getElementById('payment-transfer-cta');

  const PAYMENT_ITEMS = {
    packDeposit: {
      label: 'Acompte 50 % — Pack Boost Visibilité Express',
      amount: '245 €',
      ref: 'COMELLE-PACK-245',
      formSubject: 'Pack Boost Visibilité Express - 490 €'
    },
    packFull: {
      label: 'Règlement intégral — Pack Boost Visibilité Express',
      amount: '490 €',
      ref: 'COMELLE-PACK-490',
      formSubject: 'Pack Boost Visibilité Express - 490 €'
    },
    customQuote: {
      label: 'Prestation sur devis',
      amount: 'montant du devis',
      ref: 'COMELLE-DEVIS',
      formSubject: 'Autre demande'
    }
  };

  function getPaymentConfig() {
    return (
      window.COMELLE_PAYMENT_CONFIG || {
        providerName: 'Stripe (CB, Google Pay & Apple Pay)',
        links: { packDeposit: '', packFull: '', customQuote: '' },
        bankTransfer: {
          enabled: true,
          beneficiary: "Com'elle — Mélanie Poulain-Jamilloux",
          iban: '',
          bic: ''
        }
      }
    );
  }

  function isSafeHttpsUrl(url) {
    if (!url || typeof url !== 'string') return false;
    try {
      const parsed = new URL(url.trim());
      return parsed.protocol === 'https:';
    } catch {
      return false;
    }
  }

  function getSelectedPaymentKey() {
    const checked = paymentRadios.find((radio) => radio.checked);
    return checked && PAYMENT_ITEMS[checked.value] ? checked.value : 'packDeposit';
  }

  function setPaymentTab(method) {
    paymentTabs.forEach((tab) => {
      const isSelected = tab.getAttribute('data-payment-method') === method;
      tab.classList.toggle('is-active', isSelected);
      tab.setAttribute('aria-selected', String(isSelected));
    });
    if (panelCard) panelCard.hidden = method !== 'card';
    if (panelTransfer) panelTransfer.hidden = method !== 'transfer';
  }

  function refreshPaymentModalState() {
    const config = getPaymentConfig();
    const key = getSelectedPaymentKey();
    const item = PAYMENT_ITEMS[key];
    const configuredLink = config.links ? config.links[key] : '';
    const hasLiveCardLink = isSafeHttpsUrl(configuredLink);

    if (cardPanelNote) {
      cardPanelNote.textContent = hasLiveCardLink
        ? `Paiement chiffré via ${config.providerName}. Vous allez être redirigé(e) vers une page de règlement sécurisée ; une facture acquittée vous est envoyée par email.`
        : `Le règlement direct par CB / Google Pay / Apple Pay est en cours d'activation. Demandez votre lien de paiement sécurisé en un clic (ou choisissez l'onglet Virement SEPA à 0 € de frais).`;
    }

    if (paymentCardCta) {
      if (hasLiveCardLink) {
        paymentCardCta.textContent =
          key === 'customQuote'
            ? 'Régler mon devis en ligne (CB / Google Pay)'
            : `Payer ${item.amount} en ligne (CB / Google Pay)`;
      } else {
        paymentCardCta.textContent =
          key === 'customQuote'
            ? 'Recevoir mon lien de paiement par email'
            : `Recevoir mon lien de paiement (${item.amount}) par email`;
      }
    }

    const bankCfg = config.bankTransfer || {};
    const ibanValue = (bankCfg.iban || '').trim();
    const bicValue = (bankCfg.bic || '').trim();
    const hasIban = ibanValue.length > 0;

    if (bankReference) bankReference.textContent = item.ref;
    if (bankBeneficiary && bankCfg.beneficiary) {
      bankBeneficiary.textContent = bankCfg.beneficiary;
    }

    if (hasIban) {
      if (bankIban) bankIban.textContent = ibanValue;
      if (bankBic && bankBicRow) {
        bankBic.textContent = bicValue;
        bankBicRow.hidden = bicValue.length === 0;
      }
      if (bankDetailsBox) bankDetailsBox.hidden = false;
      if (transferPanelNote) {
        transferPanelNote.innerHTML =
          'Virement bancaire instantané SEPA — <strong>0 € de frais bancaires</strong>. Indiquez la référence ci-dessous puis confirmez votre règlement.';
      }
      if (paymentTransferCta) {
        paymentTransferCta.textContent =
          key === 'customQuote'
            ? 'Confirmer mon virement par email'
            : `Confirmer mon virement de ${item.amount}`;
      }
    } else {
      if (bankDetailsBox) bankDetailsBox.hidden = true;
      if (transferPanelNote) {
        transferPanelNote.innerHTML =
          'Virement bancaire instantané SEPA — <strong>0 € de frais bancaires</strong>. Recevez le RIB Com’elle immédiatement par retour d’email avec votre référence de commande.';
      }
      if (paymentTransferCta) {
        paymentTransferCta.textContent =
          key === 'customQuote'
            ? 'Demander le RIB pour régler mon devis (0 € de frais)'
            : `Demander le RIB pour régler ${item.amount} (0 € de frais)`;
      }
    }
  }

  function redirectPaymentToContact(subjectValue, objectValue, defaultMessage) {
    if (paymentModal && paymentModal.open) {
      paymentModal.close();
    }
    const contactSection = document.getElementById('contact');
    if (contactSection) {
      contactSection.scrollIntoView({ behavior: 'smooth' });
    }
    applyPrefill(subjectValue, objectValue);
    if (messageInput && !messageInput.value.trim()) {
      messageInput.value = defaultMessage;
      clearFieldError(messageInput, 'error-message');
    }
  }

  async function copyTextWithFeedback(button, textToCopy) {
    if (!button || !textToCopy) return;
    const prev = button.textContent;
    try {
      await navigator.clipboard.writeText(textToCopy);
      button.textContent = 'Copié !';
    } catch {
      button.textContent = 'Erreur';
    }
    window.setTimeout(() => {
      button.textContent = prev;
    }, 1800);
  }

  if (paymentModal && typeof paymentModal.showModal === 'function') {
    document.querySelectorAll('[data-open-payment]').forEach((trigger) => {
      trigger.addEventListener('click', () => {
        const targetKey = trigger.getAttribute('data-open-payment') || 'packDeposit';
        const matchingRadio = paymentRadios.find((r) => r.value === targetKey);
        if (matchingRadio) matchingRadio.checked = true;
        setPaymentTab('card');
        refreshPaymentModalState();
        paymentModal.showModal();
      });
    });

    if (closePaymentBtn) {
      closePaymentBtn.addEventListener('click', () => paymentModal.close());
    }

    paymentModal.addEventListener('click', (event) => {
      if (event.target === paymentModal) {
        paymentModal.close();
      }
    });

    paymentRadios.forEach((radio) => {
      radio.addEventListener('change', refreshPaymentModalState);
    });

    paymentTabs.forEach((tab) => {
      tab.addEventListener('click', () => {
        setPaymentTab(tab.getAttribute('data-payment-method') || 'card');
      });
    });

    if (paymentCardCta) {
      paymentCardCta.addEventListener('click', () => {
        const config = getPaymentConfig();
        const key = getSelectedPaymentKey();
        const item = PAYMENT_ITEMS[key];
        const liveUrl = config.links ? config.links[key] : '';

        if (isSafeHttpsUrl(liveUrl)) {
          window.open(liveUrl.trim(), '_blank', 'noopener,noreferrer');
          return;
        }

        const objText =
          key === 'customQuote'
            ? 'Demande de lien de paiement en ligne : Prestation sur devis'
            : `Demande de lien de paiement en ligne : ${item.label} (${item.amount})`;
        const msgText =
          key === 'customQuote'
            ? 'Bonjour Mélanie, je souhaite recevoir le lien de paiement en ligne pour régler ma prestation sur devis.'
            : `Bonjour Mélanie, je souhaite recevoir le lien de paiement sécurisé (CB / Google Pay / Apple Pay) pour régler : ${item.label} (${item.amount}).`;

        redirectPaymentToContact(item.formSubject, objText, msgText);
      });
    }

    if (paymentTransferCta) {
      paymentTransferCta.addEventListener('click', () => {
        const config = getPaymentConfig();
        const key = getSelectedPaymentKey();
        const item = PAYMENT_ITEMS[key];
        const hasIban = Boolean(config.bankTransfer && (config.bankTransfer.iban || '').trim());

        const objText = hasIban
          ? `Confirmation de virement SEPA (${item.ref}) : ${item.label}`
          : `Demande de RIB (virement SEPA sans frais) : ${item.label} (${item.amount})`;
        const msgText = hasIban
          ? `Bonjour Mélanie, je viens d'effectuer le virement SEPA (${item.amount}) avec la référence ${item.ref} pour : ${item.label}.`
          : `Bonjour Mélanie, je souhaite recevoir le RIB Com'elle afin de régler par virement SEPA sans frais : ${item.label} (${item.amount}) — Réf. ${item.ref}.`;

        redirectPaymentToContact(item.formSubject, objText, msgText);
      });
    }

    if (copyIbanBtn && bankIban) {
      copyIbanBtn.addEventListener('click', () => {
        copyTextWithFeedback(copyIbanBtn, bankIban.textContent.trim());
      });
    }

    if (copyRefBtn && bankReference) {
      copyRefBtn.addEventListener('click', () => {
        copyTextWithFeedback(copyRefBtn, bankReference.textContent.trim());
      });
    }

    refreshPaymentModalState();
  }

  /* ------------------------------------------------------------------------
     6. Modale Mentions légales (<dialog>)
     ------------------------------------------------------------------------ */
  const openLegalBtn = document.getElementById('open-legal');
  const closeLegalBtn = document.getElementById('close-legal');
  const legalModal = document.getElementById('legal-modal');

  if (openLegalBtn && legalModal && typeof legalModal.showModal === 'function') {
    openLegalBtn.addEventListener('click', () => {
      legalModal.showModal();
    });

    if (closeLegalBtn) {
      closeLegalBtn.addEventListener('click', () => {
        legalModal.close();
      });
    }

    // Fermeture au clic sur le fond (backdrop)
    legalModal.addEventListener('click', (event) => {
      if (event.target === legalModal) {
        legalModal.close();
      }
    });
  }

  /* ------------------------------------------------------------------------
     6. Année courante dans le footer
     ------------------------------------------------------------------------ */
  const yearEl = document.getElementById('current-year');
  if (yearEl) {
    const year = new Date().getFullYear();
    if (year >= 2026) {
      yearEl.textContent = String(year);
    }
  }
})();
