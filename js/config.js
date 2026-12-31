// Site settings: change these values when you have the real details.
// Anything left empty stays hidden on the site until you fill it in.
window.SITE_SETTINGS = {
  // Business phone number as people should see it, e.g. "0161 123 4567". Not a personal mobile.
  phoneDisplay: "07388 281210",
  // The same number for the tap-to-call link, international format with no spaces, e.g. "+441611234567"
  phoneDial: "+447388281210",

  // Where quote requests go (also used by the email link)
  enquiryEmail: "fresh.lease@gmail.com",

  // When you answer the phone and reply to enquiries, e.g. "Monday to Saturday, 8am to 6pm"
  hours: "",

  // Business details shown in the footer and privacy notice once set.
  // For example "Jane Smith, trading as FreshLease" or "FreshLease Ltd". Leave empty until confirmed.
  businessName: "",
  // Companies House number, only if FreshLease is a limited company.
  companyNumber: "",

  // Web address of the "Ask Gizmo" chat server (the Cloudflare Worker in chat/), e.g. "https://freshlease-chat.yourname.workers.dev".
  // The chat button stays hidden until this is set. See chat/README.md.
  chatUrl: "",

  // Web address of the payment server (the Cloudflare Worker in pay/), e.g. "https://freshlease-pay.yourname.workers.dev".
  // It sends people to Stripe to pay for their booking. While this is empty, the booking form emails the booking instead. See pay/README.md.
  payUrl: "https://freshlease-pay.shaundavidfinch.workers.dev"
};
