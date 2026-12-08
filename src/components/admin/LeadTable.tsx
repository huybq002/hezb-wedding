'use client';

import { Download, Trash2 } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { useMemo, useState, useTransition } from 'react';
import { deleteLead, exportLeadsCsv, updateLead } from '@/lib/actions/leads';
import type { AdminLead } from '@/lib/queries/admin';
import { leadStatuses, type LeadStatus } from '@/lib/validators/lead';
import { confirmDialog } from '@/lib/confirm-dialog';

type Labels = {
  search: string; filterStatus: string; allStatuses: string; exportCsv: string; empty: string; caption: string; customer: string; interest: string;
  statusCol: string; note: string; date: string; actions: string; delete: string; confirmDelete: string; status: Record<LeadStatus, string>;
};

export function LeadTable({ leads, labels }: { leads: AdminLead[]; labels: Labels }) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  const [query, setQuery] = useState('');
  const [status, setStatus] = useState<'all' | LeadStatus>('all');
  const [error, setError] = useState('');
  const [notes, setNotes] = useState<Record<string, string>>({});

  const rows = useMemo(() => {
    const needle = query.trim().toLowerCase();
    return leads.filter((lead) => (status === 'all' || lead.status === status) && (needle === '' || `${lead.name} ${lead.contact} ${lead.message}`.toLowerCase().includes(needle)));
  }, [leads, query, status]);

  function save(lead: AdminLead, patch: { status?: LeadStatus; note?: string }) {
    setError('');
    startTransition(async () => {
      const result = await updateLead(lead.id, { status: patch.status ?? lead.status, note: patch.note ?? notes[lead.id] ?? lead.note });
      if (!result.ok) setError(result.message);
      router.refresh();
    });
  }

  async function remove(lead: AdminLead) {
    if (!await confirmDialog(labels.confirmDelete.replace('{name}', lead.name))) return;
    startTransition(async () => {
      const result = await deleteLead(lead.id);
      if (!result.ok) setError(result.message);
      router.refresh();
    });
  }

  function download() {
    startTransition(async () => {
      const result = await exportLeadsCsv();
      if (!result.ok) { setError(result.message); return; }
      const url = URL.createObjectURL(new Blob([result.csv], { type: 'text/csv;charset=utf-8' }));
      const link = document.createElement('a');
      link.href = url;
      link.download = 'hezb-wedding-leads.csv';
      link.click();
      URL.revokeObjectURL(url);
    });
  }

  return (
    <>
      <div className="filter-row">
        <label className="sr-only" htmlFor="lead-search">{labels.search}</label>
        <input id="lead-search" className="admin-filter-input" type="search" placeholder={labels.search} value={query} onChange={(event) => setQuery(event.target.value)} />
        <label className="sr-only" htmlFor="lead-status">{labels.filterStatus}</label>
        <select id="lead-status" className="filter-link" value={status} onChange={(event) => setStatus(event.target.value as typeof status)}>
          <option value="all">{labels.allStatuses}</option>
          {leadStatuses.map((value) => <option key={value} value={value}>{labels.status[value]}</option>)}
        </select>
        <button type="button" className="btn sm" onClick={download} disabled={pending}><Download size={14} /> {labels.exportCsv}</button>
      </div>
      {error ? <p className="field-error" role="alert">{error}</p> : null}
      {rows.length === 0 ? <p role="status">{labels.empty}</p> : (
        <div className="admin-table-wrap">
          <table className="admin-table">
            <caption className="sr-only">{labels.caption}</caption>
            <thead><tr><th>{labels.customer}</th><th>{labels.interest}</th><th>{labels.statusCol}</th><th>{labels.note}</th><th>{labels.date}</th><th><span className="sr-only">{labels.actions}</span></th></tr></thead>
            <tbody>
              {rows.map((lead) => (
                <tr key={lead.id}>
                  <td><strong>{lead.name}</strong><br /><span className="muted">{lead.contact}</span>{lead.message ? <p className="lead-msg">{lead.message}</p> : null}</td>
                  <td>{lead.templateName || '-'}<br /><span className="muted">{lead.weddingDate}</span></td>
                  <td>
                    <label className="sr-only" htmlFor={`status-${lead.id}`}>{labels.statusCol} {lead.name}</label>
                    <select id={`status-${lead.id}`} value={lead.status} disabled={pending} onChange={(event) => save(lead, { status: event.target.value as LeadStatus })}>
                      {leadStatuses.map((value) => <option key={value} value={value}>{labels.status[value]}</option>)}
                    </select>
                  </td>
                  <td>
                    <label className="sr-only" htmlFor={`note-${lead.id}`}>{labels.note} {lead.name}</label>
                    <textarea id={`note-${lead.id}`} rows={2} defaultValue={lead.note} maxLength={4000} onChange={(event) => setNotes((current) => ({ ...current, [lead.id]: event.target.value }))} onBlur={(event) => { if (event.target.value !== lead.note) save(lead, { note: event.target.value }); }} />
                  </td>
                  <td>{lead.createdAt}</td>
                  <td><button className="btn sm" type="button" disabled={pending} aria-label={`${labels.delete} ${lead.name}`} onClick={() => remove(lead)}><Trash2 size={14} /></button></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </>
  );
}
