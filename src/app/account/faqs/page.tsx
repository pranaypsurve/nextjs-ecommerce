import { AccountPageHeader } from "@/features/account/components/account-page-header";
import { FAQ_ITEMS } from "@/features/account/content/legal-dummy";

export default function AccountFaqsPage() {
  return (
    <div className="space-y-8">
      <AccountPageHeader
        title="FAQs"
        description="Quick answers about orders, delivery, and your account."
      />
      <dl className="divide-y divide-border/70 rounded-xl border border-border/70 bg-card">
        {FAQ_ITEMS.map((item) => (
          <div key={item.question} className="px-5 py-5 sm:px-6">
            <dt className="font-medium text-foreground">{item.question}</dt>
            <dd className="mt-2 text-sm leading-relaxed text-muted-foreground">
              {item.answer}
            </dd>
          </div>
        ))}
      </dl>
    </div>
  );
}