'use client'
import { useState } from 'react'
import { Plus, Trash2, Users, TrendingUp } from 'lucide-react'
import { useAppStore } from '@/store/useAppStore'
import { Card, CardHeader, CardTitle } from '@/components/ui/Card'
import { Button } from '@/components/ui/Button'
import { Modal } from '@/components/ui/Modal'
import { uid, formatCurrency, formatDate } from '@/lib/utils'
import type { LeadStatus, ProjectStatus } from '@/types'

const STATUS_COLORS: Record<ProjectStatus, string> = { active: '#10B981', completed: '#3B82F6', paused: '#F59E0B' }
const LEAD_COLORS: Record<LeadStatus, string> = { cold: '#374151', warm: '#F59E0B', hot: '#EF4444', closed: '#10B981' }

export default function ClientsPage() {
  const { clients, leads, addClient, updateClient, deleteClient, addLead, updateLead, deleteLead } = useAppStore()
  const [tab, setTab] = useState<'clients' | 'leads'>('clients')
  const [clientModal, setClientModal] = useState(false)
  const [leadModal, setLeadModal] = useState(false)
  const [clientForm, setClientForm] = useState({ name: '', email: '', phone: '', business: '', revenue: '', projectStatus: 'active' as ProjectStatus })
  const [leadForm, setLeadForm] = useState({ name: '', contact: '', service: '', status: 'warm' as LeadStatus, notes: '' })

  const totalRevenue = clients.reduce((s, c) => s + c.revenue, 0)
  const activeClients = clients.filter(c => c.projectStatus === 'active').length
  const hotLeads = leads.filter(l => l.status === 'hot').length

  function submitClient() {
    if (!clientForm.name.trim()) return
    addClient({ id: uid(), ...clientForm, revenue: parseFloat(clientForm.revenue) || 0, createdAt: new Date().toISOString() })
    setClientForm({ name: '', email: '', phone: '', business: '', revenue: '', projectStatus: 'active' })
    setClientModal(false)
  }

  function submitLead() {
    if (!leadForm.name.trim()) return
    addLead({ id: uid(), ...leadForm, createdAt: new Date().toISOString() })
    setLeadForm({ name: '', contact: '', service: '', status: 'warm', notes: '' })
    setLeadModal(false)
  }

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-white">Clients & Leads</h1>
          <p className="text-white/40 text-sm mt-1">Royal Graphix business pipeline</p>
        </div>
        <Button onClick={() => tab === 'clients' ? setClientModal(true) : setLeadModal(true)}>
          <Plus size={16} />{tab === 'clients' ? 'New Client' : 'New Lead'}
        </Button>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-3 gap-4">
        {[
          { label: 'Total Revenue', value: formatCurrency(totalRevenue), color: '#D4AF37', emoji: '💰' },
          { label: 'Active Clients', value: `${activeClients}`, color: '#10B981', emoji: '🤝' },
          { label: 'Hot Leads', value: `${hotLeads}`, color: '#EF4444', emoji: '🔥' },
        ].map(s => (
          <Card key={s.label}>
            <div className="text-2xl mb-2">{s.emoji}</div>
            <div className="text-xl font-bold" style={{ color: s.color }}>{s.value}</div>
            <div className="text-xs text-white/40 mt-0.5">{s.label}</div>
          </Card>
        ))}
      </div>

      {/* Tabs */}
      <div className="flex gap-1 p-1 bg-dark-card border border-dark-border rounded-xl w-fit">
        {(['clients', 'leads'] as const).map(t => (
          <button key={t} onClick={() => setTab(t)}
            className={`px-5 py-2 rounded-lg text-sm font-medium transition-all capitalize ${tab === t ? 'bg-gold text-black' : 'text-white/40 hover:text-white'}`}>
            {t} ({t === 'clients' ? clients.length : leads.length})
          </button>
        ))}
      </div>

      {/* Clients list */}
      {tab === 'clients' && (
        <div className="space-y-3">
          {clients.length === 0 ? (
            <Card><div className="text-white/20 text-sm text-center py-8">No clients yet. Add your first one.</div></Card>
          ) : clients.map(client => (
            <Card key={client.id} className="group">
              <div className="flex items-start justify-between gap-4">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-full bg-gold/20 flex items-center justify-center text-gold font-bold">
                    {client.name[0].toUpperCase()}
                  </div>
                  <div>
                    <div className="font-semibold text-white text-sm">{client.name}</div>
                    {client.business && <div className="text-xs text-white/40">{client.business}</div>}
                    <div className="flex items-center gap-2 mt-1">
                      <span className="text-[10px] px-2 py-0.5 rounded-full border font-medium"
                        style={{ color: STATUS_COLORS[client.projectStatus], borderColor: `${STATUS_COLORS[client.projectStatus]}40`, background: `${STATUS_COLORS[client.projectStatus]}10` }}>
                        {client.projectStatus}
                      </span>
                      {client.phone && <span className="text-[10px] text-white/30">{client.phone}</span>}
                    </div>
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <div className="text-right">
                    <div className="text-sm font-bold text-gold">{formatCurrency(client.revenue)}</div>
                    <div className="text-[10px] text-white/25">{formatDate(client.createdAt)}</div>
                  </div>
                  <div className="flex gap-1">
                    {(['active', 'paused', 'completed'] as ProjectStatus[]).map(s => (
                      <button key={s} onClick={() => updateClient(client.id, { projectStatus: s })}
                        className={`text-[10px] px-2 py-1 rounded-lg transition-all ${client.projectStatus === s ? 'text-white' : 'text-white/20 hover:text-white/40'}`}
                        style={{ background: client.projectStatus === s ? `${STATUS_COLORS[s]}20` : 'transparent' }}>
                        {s}
                      </button>
                    ))}
                    <button onClick={() => deleteClient(client.id)} className="opacity-0 group-hover:opacity-100 text-red-400/60 hover:text-red-400 transition-all ml-1">
                      <Trash2 size={13} />
                    </button>
                  </div>
                </div>
              </div>
            </Card>
          ))}
        </div>
      )}

      {/* Leads list */}
      {tab === 'leads' && (
        <div className="space-y-3">
          {leads.length === 0 ? (
            <Card><div className="text-white/20 text-sm text-center py-8">No leads yet. Start tracking your pipeline.</div></Card>
          ) : leads.map(lead => (
            <Card key={lead.id} className="group">
              <div className="flex items-start justify-between gap-4">
                <div>
                  <div className="font-semibold text-white text-sm">{lead.name}</div>
                  {lead.service && <div className="text-xs text-white/40 mt-0.5">Service: {lead.service}</div>}
                  {lead.notes && <div className="text-xs text-white/30 mt-1">{lead.notes}</div>}
                  {lead.contact && <div className="text-[10px] text-white/25 mt-1">{lead.contact}</div>}
                </div>
                <div className="flex items-center gap-2">
                  <div className="flex gap-1">
                    {(['cold', 'warm', 'hot', 'closed'] as LeadStatus[]).map(s => (
                      <button key={s} onClick={() => updateLead(lead.id, { status: s })}
                        className={`text-[10px] px-2 py-1 rounded-lg transition-all capitalize ${lead.status === s ? 'text-white font-medium' : 'text-white/20 hover:text-white/40'}`}
                        style={{ background: lead.status === s ? `${LEAD_COLORS[s]}25` : 'transparent', color: lead.status === s ? LEAD_COLORS[s] : undefined }}>
                        {s}
                      </button>
                    ))}
                  </div>
                  <button onClick={() => deleteLead(lead.id)} className="opacity-0 group-hover:opacity-100 text-red-400/60 hover:text-red-400 transition-all">
                    <Trash2 size={13} />
                  </button>
                </div>
              </div>
            </Card>
          ))}
        </div>
      )}

      {/* Client Modal */}
      <Modal open={clientModal} onClose={() => setClientModal(false)} title="Add Client">
        <div className="space-y-4">
          {[
            { label: 'Client Name *', key: 'name', placeholder: 'e.g. FGCK Christ Centre' },
            { label: 'Business / Organisation', key: 'business', placeholder: 'e.g. Church Ministry' },
            { label: 'Phone', key: 'phone', placeholder: '+254 7XX XXX XXX' },
            { label: 'Email', key: 'email', placeholder: 'client@email.com' },
            { label: 'Revenue (KES)', key: 'revenue', placeholder: '0', type: 'number' },
          ].map(f => (
            <div key={f.key}>
              <label className="text-xs text-white/40 mb-1.5 block">{f.label}</label>
              <input type={f.type || 'text'} value={(clientForm as Record<string, string>)[f.key]}
                onChange={e => setClientForm(prev => ({ ...prev, [f.key]: e.target.value }))}
                className="w-full bg-dark-muted border border-dark-border rounded-xl px-4 py-2.5 text-sm text-white outline-none focus:border-gold/40"
                placeholder={f.placeholder} />
            </div>
          ))}
          <div>
            <label className="text-xs text-white/40 mb-1.5 block">Project Status</label>
            <select value={clientForm.projectStatus} onChange={e => setClientForm(f => ({ ...f, projectStatus: e.target.value as ProjectStatus }))}
              className="w-full bg-dark-muted border border-dark-border rounded-xl px-4 py-2.5 text-sm text-white outline-none focus:border-gold/40">
              <option value="active">Active</option>
              <option value="paused">Paused</option>
              <option value="completed">Completed</option>
            </select>
          </div>
          <Button className="w-full" onClick={submitClient}>Save Client</Button>
        </div>
      </Modal>

      {/* Lead Modal */}
      <Modal open={leadModal} onClose={() => setLeadModal(false)} title="Add Lead">
        <div className="space-y-4">
          {[
            { label: 'Name / Company *', key: 'name', placeholder: 'Lead name' },
            { label: 'Contact', key: 'contact', placeholder: 'Phone or email' },
            { label: 'Service Interested In', key: 'service', placeholder: 'e.g. Web Design' },
          ].map(f => (
            <div key={f.key}>
              <label className="text-xs text-white/40 mb-1.5 block">{f.label}</label>
              <input value={(leadForm as Record<string, string>)[f.key]}
                onChange={e => setLeadForm(prev => ({ ...prev, [f.key]: e.target.value }))}
                className="w-full bg-dark-muted border border-dark-border rounded-xl px-4 py-2.5 text-sm text-white outline-none focus:border-gold/40"
                placeholder={f.placeholder} />
            </div>
          ))}
          <div>
            <label className="text-xs text-white/40 mb-2 block">Lead Temperature</label>
            <div className="flex gap-2">
              {(['cold', 'warm', 'hot'] as LeadStatus[]).map(s => (
                <button key={s} onClick={() => setLeadForm(f => ({ ...f, status: s }))}
                  className={`flex-1 py-2 rounded-xl text-xs font-semibold border transition-all capitalize ${leadForm.status === s ? 'text-white border-transparent' : 'text-white/30 border-dark-border'}`}
                  style={{ background: leadForm.status === s ? `${LEAD_COLORS[s]}30` : 'transparent', color: leadForm.status === s ? LEAD_COLORS[s] : undefined, borderColor: leadForm.status === s ? `${LEAD_COLORS[s]}40` : undefined }}>
                  {s === 'cold' ? '🧊' : s === 'warm' ? '🌤️' : '🔥'} {s}
                </button>
              ))}
            </div>
          </div>
          <div>
            <label className="text-xs text-white/40 mb-1.5 block">Notes</label>
            <textarea value={leadForm.notes} onChange={e => setLeadForm(f => ({ ...f, notes: e.target.value }))}
              className="w-full bg-dark-muted border border-dark-border rounded-xl px-4 py-2.5 text-sm text-white outline-none focus:border-gold/40 resize-none"
              rows={2} placeholder="Any context about this lead..." />
          </div>
          <Button className="w-full" onClick={submitLead}>Save Lead</Button>
        </div>
      </Modal>
    </div>
  )
}
