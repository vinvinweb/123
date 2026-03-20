import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { EmptyState } from "@/components/ui/empty-state";
import type { Contact } from "@/lib/types";

export function ContactPanel({ contacts }: { contacts: Contact[] }) {
  if (!contacts.length) {
    return <EmptyState title="No contacts found" description="Contact discovery has not surfaced decision-makers yet." />;
  }

  return (
    <Card>
      <div className="flex items-center justify-between">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.24em] text-steel">Contact Discovery</p>
          <h3 className="mt-2 text-2xl font-semibold text-ink">Decision-maker panel</h3>
        </div>
        <Badge tone="execution">{contacts.length} contacts</Badge>
      </div>
      <div className="mt-6 space-y-4">
        {contacts.map((contact) => (
          <div key={contact.id} className="rounded-3xl border border-ink/10 bg-panel px-5 py-4">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <p className="text-lg font-semibold text-ink">{contact.name}</p>
                <p className="text-sm text-steel">
                  {contact.title} · {contact.department}
                </p>
              </div>
              <Badge tone="neutral">Confidence {contact.confidence}</Badge>
            </div>
            <div className="mt-3 flex flex-wrap gap-3 text-sm text-steel">
              <span>{contact.contactType}</span>
              {contact.email ? <span>{contact.email}</span> : null}
              {contact.linkedinUrl ? (
                <a href={contact.linkedinUrl} className="font-semibold text-operator underline-offset-4 hover:underline">
                  LinkedIn
                </a>
              ) : null}
            </div>
          </div>
        ))}
      </div>
    </Card>
  );
}

