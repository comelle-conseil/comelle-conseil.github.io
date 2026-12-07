/**
 * Configuration du paiement en ligne — Com'elle
 *
 * MODE D'EMPLOI (2 minutes pour activer le paiement par carte / Google Pay / Apple Pay) :
 * 1. Créez votre compte gratuit sur https://stripe.com (0 €/mois, paiement à l'usage).
 * 2. Dans Stripe > « Payment Links », créez jusqu'à 3 liens de paiement :
 *    - packDeposit : 245 € (Acompte 50 % — Pack Boost Visibilité Express)
 *    - packFull    : 490 € (Règlement intégral — Pack Boost Visibilité Express)
 *    - customQuote : Montant choisi par le client (Règlement sur devis)
 * 3. Collez chaque URL https://buy.stripe.com/... ci-dessous et poussez sur GitHub.
 *
 * Pour le virement bancaire (0 € de frais), vous pouvez renseigner votre IBAN/BIC pro ci-dessous.
 * Tant qu'un lien ou IBAN est laissé vide, le bouton propose automatiquement au client
 * de recevoir le lien de paiement ou le RIB par email via info.comelle@gmail.com.
 */

window.COMELLE_PAYMENT_CONFIG = {
  providerName: 'Stripe (CB, Google Pay & Apple Pay)',
  links: {
    // Exemple : 'https://buy.stripe.com/xxxxxxxxxxxx'
    packDeposit: '',
    packFull: '',
    customQuote: ''
  },
  bankTransfer: {
    enabled: true,
    beneficiary: "Com'elle — Mélanie Poulain-Jamilloux",
    // Exemple : 'FR76 XXXX XXXX XXXX XXXX XXXX XXX'
    iban: '',
    // Exemple : 'XXXXXXXXXXX'
    bic: ''
  }
};
