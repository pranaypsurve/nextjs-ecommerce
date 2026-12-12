export const FAQ_ITEMS = [
  {
    question: "How long does delivery take?",
    answer:
      "Standard shipping within India typically takes 5–7 business days after your order is confirmed. Express options may appear at checkout when available.",
  },
  {
    question: "Can I change or cancel my order?",
    answer:
      "Contact us within 24 hours of placing an order if it has not shipped. Custom or made-to-order pieces may not be cancellable once production starts.",
  },
  {
    question: "What payment methods do you accept?",
    answer:
      "We accept major cards and UPI through our payment partners. All amounts are shown in INR unless noted otherwise.",
  },
  {
    question: "How do I track my package?",
    answer:
      "You will receive tracking details by email when your order ships. Signed-in customers can also view order status under My orders.",
  },
] as const;

export const POLICY_LINKS = [
  {
    slug: "terms-of-use",
    title: "Terms of Use",
    description: "Rules for browsing and purchasing on Prasiddhi Collections.",
  },
  {
    slug: "privacy-policy",
    title: "Privacy Policy",
    description: "How we collect, use, and protect your data.",
  },
  {
    slug: "return-policy",
    title: "Return Policy",
    description: "Eligibility, timelines, and how to start a return.",
  },
  {
    slug: "grievance-redressal",
    title: "Grievance Redressal",
    description: "How to raise complaints and expected response times.",
  },
] as const;

export type PolicySlug = (typeof POLICY_LINKS)[number]["slug"];

export const POLICY_BODY: Record<
  PolicySlug,
  { title: string; sections: Array<{ heading: string; body: string }> }
> = {
  "terms-of-use": {
    title: "Terms of Use",
    sections: [
      {
        heading: "Overview",
        body: "These terms govern your use of the Prasiddhi Collections website and purchases made through it. This is placeholder legal copy for development only.",
      },
      {
        heading: "Accounts",
        body: "You are responsible for keeping your login credentials secure and for activity under your account. Provide accurate profile information including your mobile number for order updates.",
      },
      {
        heading: "Orders",
        body: "All orders are subject to acceptance and availability. Prices and promotions may change without notice until you complete checkout.",
      },
    ],
  },
  "privacy-policy": {
    title: "Privacy Policy",
    sections: [
      {
        heading: "Data we collect",
        body: "We collect contact details (name, email, phone), shipping addresses, order history, and technical logs needed to run the store securely.",
      },
      {
        heading: "How we use it",
        body: "To fulfil orders, provide support, prevent fraud, and improve our services. We do not sell your personal data to third parties.",
      },
      {
        heading: "Your choices",
        body: "You may update profile details in your account. Contact us to request access or deletion where applicable law allows.",
      },
    ],
  },
  "return-policy": {
    title: "Return Policy",
    sections: [
      {
        heading: "Window",
        body: "Unused items with tags attached may be returned within 14 days of delivery unless marked final sale or made-to-order.",
      },
      {
        heading: "Process",
        body: "Email support with your order number and reason. We will share return instructions if your item qualifies.",
      },
      {
        heading: "Refunds",
        body: "Approved refunds are processed to the original payment method within 7–10 business days after we receive and inspect the item.",
      },
    ],
  },
  "grievance-redressal": {
    title: "Grievance Redressal",
    sections: [
      {
        heading: "Contact",
        body: "For complaints regarding orders, privacy, or conduct on our platform, email care@prasiddhi.example (placeholder) or write to Prasiddhi Collections Customer Care, Mumbai, India.",
      },
      {
        heading: "Response time",
        body: "We aim to acknowledge grievances within 48 hours and resolve or escalate within 15 business days.",
      },
      {
        heading: "Escalation",
        body: "If you are not satisfied with our response, you may pursue remedies available under applicable consumer protection laws in your jurisdiction.",
      },
    ],
  },
};