import { AccountPageHeader } from "@/features/account/components/account-page-header";

type LegalDocumentPageProps = {
  title: string;
  sections: Array<{ heading: string; body: string }>;
};

export function LegalDocumentPage({ title, sections }: LegalDocumentPageProps) {
  return (
    <div className="space-y-8">
      <AccountPageHeader
        title={title}
        description="Placeholder policy copy for development — replace before go-live."
      />
      <div className="prose prose-sm max-w-none space-y-6 text-foreground prose-headings:font-semibold prose-headings:tracking-tight prose-p:text-muted-foreground">
        {sections.map((section) => (
          <section key={section.heading}>
            <h2 className="text-lg">{section.heading}</h2>
            <p className="mt-2 leading-relaxed">{section.body}</p>
          </section>
        ))}
      </div>
    </div>
  );
}