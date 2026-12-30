// Site settings: change these values when you have the real details.
// Anything left empty stays hidden on the site until you fill it in.
window.SITE_SETTINGS = {
  // Business phone number as people should see it, e.g. "0161 123 4567". Not a personal mobile.
  phoneDisplay: "",
  // The same number for the tap-to-call link, international format with no spaces, e.g. "+441611234567"
  phoneDial: "",

  // Where quote requests go (also used by the email link)
  enquiryEmail: "fresh.lease@gmail.com",

  // When you answer the phone and reply to enquiries, e.g. "Monday to Saturday, 8am to 6pm"
  hours: "",

  // Business details shown in the footer and privacy notice once set.
  // For example "Jane Smith, trading as FreshLease" or "FreshLease Ltd". Leave empty until confirmed.
  businessName: "",
  // Companies House number, only if FreshLease is a limited company.
  companyNumber: "",

  // Formspree form ID (the part after formspree.io/f/). Set the form's email to your enquiry inbox in Formspree.
  // While this is empty, the form opens the customer's email app with their request filled in instead.
  formspreeId: "",

  // Web address of the "Ask Gizmo" chat server (the Cloudflare Worker in chat/), e.g. "https://freshlease-chat.yourname.workers.dev".
  // The chat button stays hidden until this is set. See chat/README.md.
  chatUrl: "",

  // Stripe Payment Links for the "Book now" buttons, one per property size, e.g. "https://buy.stripe.com/...".
  // While a link is empty, its button goes to the quote form with that size picked instead.
  bookStudio: "",
  book1Bed: "",
  book2Bed: "",
  book3Bed: ""
};
