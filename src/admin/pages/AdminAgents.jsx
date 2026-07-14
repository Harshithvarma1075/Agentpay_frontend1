import { useEffect, useMemo, useState } from 'react'
import {
  Download,
  Plus,
  RefreshCw,
  ToggleLeft,
  ToggleRight,
  Trash2,
  Upload,
} from 'lucide-react'
import AdminLayout from '../layouts/AdminLayout'
import adminAxios from '../api/adminAxios'
import toast from 'react-hot-toast'

const emptyForm = {
  id: '',
  name: '',
  description: '',
  cost: '',
  icon: 'Bot',
  handler_id: 'text-summarizer',
}

export default function AdminAgents() {
  const [agents, setAgents] = useState([])
  const [templates, setTemplates] = useState([])
  const [showCreate, setShowCreate] = useState(false)
  const [showImport, setShowImport] = useState(false)
  const [form, setForm] = useState(emptyForm)
  const [importUrl, setImportUrl] = useState('')
  const [importJson, setImportJson] = useState('')
  const [loading, setLoading] = useState(true)

  const activeCount = useMemo(() => agents.filter(a => a.is_active).length, [agents])

  const load = async () => {
    setLoading(true)
    try {
      const [agentsRes, templatesRes] = await Promise.all([
        adminAxios.get('/api/admin/agents'),
        adminAxios.get('/api/admin/agents/templates'),
      ])
      setAgents(agentsRes.data.data)
      setTemplates(templatesRes.data.data)
    } catch (e) {
      toast.error(e.response?.data?.error || 'Could not load agents')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => { load() }, [])

  const applyTemplate = (handlerId) => {
    const template = templates.find(t => t.handler_id === handlerId)
    setForm(p => ({
      ...p,
      handler_id: handlerId,
      name: p.name || template?.name || '',
      description: p.description || template?.description || '',
      cost: p.cost || String(template?.cost ?? ''),
      icon: template?.icon || p.icon,
    }))
  }

  const toggle = async (agentId, current) => {
    try {
      await adminAxios.patch(`/api/admin/agents/${agentId}/toggle`, { is_active: !current })
      toast.success(!current ? 'Agent enabled' : 'Agent disabled')
      load()
    } catch (e) {
      toast.error(e.response?.data?.error || 'Failed to update agent')
    }
  }

  const remove = async (agentId) => {
    if (!window.confirm('Delete this agent? Agents with job history will be disabled instead.')) return
    try {
      const { data } = await adminAxios.delete(`/api/admin/agents/${agentId}`)
      toast.success(data.data.deleted ? 'Agent deleted' : 'Agent has history, so it was disabled')
      load()
    } catch (e) {
      toast.error(e.response?.data?.error || 'Failed to delete agent')
    }
  }

  const create = async () => {
    try {
      await adminAxios.post('/api/admin/agents', { ...form, cost: parseFloat(form.cost) })
      toast.success('Agent created')
      setShowCreate(false)
      setForm(emptyForm)
      load()
    } catch (e) {
      toast.error(e.response?.data?.error || 'Failed to create agent')
    }
  }

  const importAgents = async () => {
    try {
      let payload = {}
      if (importUrl.trim()) {
        payload.source_url = importUrl.trim()
      } else {
        payload.agents = JSON.parse(importJson)
      }
      const { data } = await adminAxios.post('/api/admin/agents/import', payload)
      toast.success(`Imported ${data.data.imported.length} agent(s)`)
      if (data.data.errors.length) toast.error(`${data.data.errors.length} import item(s) failed`)
      setShowImport(false)
      setImportUrl('')
      setImportJson('')
      load()
    } catch (e) {
      toast.error(e.response?.data?.error || e.message || 'Import failed')
    }
  }

  const inputCls = 'w-full bg-surface border border-surface-border rounded-xl px-4 py-2.5 text-sm text-text-primary placeholder:text-text-muted focus:border-brand/40 outline-none'

  return (
    <AdminLayout>
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
        <div>
          <h1 className="font-syne text-2xl font-bold text-text-primary">Agents</h1>
          <p className="text-text-muted text-sm mt-1">
            {activeCount} active of {agents.length} registered agents
          </p>
        </div>
        <div className="flex gap-2">
          <button onClick={load}
            className="flex items-center gap-2 border border-surface-border text-text-secondary hover:bg-surface-hover text-sm font-medium px-3 py-2.5 rounded-xl transition">
            <RefreshCw size={15} /> Refresh
          </button>
          <button onClick={() => setShowImport(true)}
            className="flex items-center gap-2 border border-surface-border text-text-secondary hover:bg-surface-hover text-sm font-medium px-3 py-2.5 rounded-xl transition">
            <Upload size={15} /> Import
          </button>
          <button onClick={() => setShowCreate(true)}
            className="flex items-center gap-2 bg-brand hover:bg-brand-dark text-white text-sm font-medium px-4 py-2.5 rounded-xl transition-all">
            <Plus size={15} /> New Agent
          </button>
        </div>
      </div>

      <div className="space-y-3">
        {loading
          ? Array(4).fill(0).map((_, i) => <div key={i} className="glass-card p-5"><div className="animate-shimmer h-16 rounded-xl" /></div>)
          : agents.map(a => (
            <div key={a.id} className="glass-card p-4 flex flex-col sm:flex-row sm:items-start justify-between gap-4 animate-fade-up">
              <div className="flex-1 min-w-0">
                <div className="flex flex-wrap items-center gap-2 mb-1">
                  <p className="font-medium text-text-primary text-sm">{a.name}</p>
                  <span className="font-mono text-xs text-text-muted bg-white/5 px-2 py-0.5 rounded-md">{a.id}</span>
                  <span className="text-xs bg-brand/10 text-brand-light px-2 py-0.5 rounded-full">{a.handler_id}</span>
                  {a.source_type === 'imported' && <span className="text-xs bg-cyan-500/10 text-cyan-300 px-2 py-0.5 rounded-full">Imported</span>}
                  {!a.is_active && <span className="text-xs bg-red-500/10 text-red-400 px-2 py-0.5 rounded-full">Disabled</span>}
                </div>
                <p className="text-text-muted text-xs leading-relaxed max-w-2xl">{a.description}</p>
              </div>
              <div className="flex items-center gap-3 flex-shrink-0">
                <span className="text-brand-light text-sm font-semibold">₹{Number(a.cost).toFixed(2)}</span>
                <button onClick={() => toggle(a.id, a.is_active)} title={a.is_active ? 'Disable' : 'Enable'}
                  className={`transition-colors ${a.is_active ? 'text-green-400 hover:text-red-400' : 'text-text-muted hover:text-green-400'}`}>
                  {a.is_active ? <ToggleRight size={22} /> : <ToggleLeft size={22} />}
                </button>
                <button onClick={() => remove(a.id)} title="Delete"
                  className="text-text-muted hover:text-red-400 transition-colors">
                  <Trash2 size={18} />
                </button>
              </div>
            </div>
          ))
        }
      </div>

      {showCreate && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50 px-4">
          <div className="bg-surface-card border border-surface-border rounded-2xl p-6 w-full max-w-lg">
            <h3 className="font-syne font-semibold text-text-primary mb-1">Create Agent</h3>
            <p className="text-text-muted text-xs mb-4">Choose a supported runtime handler, then customize the catalog entry.</p>
            <div className="space-y-3">
              <select value={form.handler_id} onChange={e => applyTemplate(e.target.value)} className={inputCls}>
                {templates.map(t => <option key={t.handler_id} value={t.handler_id}>{t.name}</option>)}
              </select>
              <input value={form.id} onChange={e => setForm(p => ({ ...p, id: e.target.value }))}
                placeholder="agent-id, e.g. sales-email-drafter" className={inputCls} />
              <input value={form.name} onChange={e => setForm(p => ({ ...p, name: e.target.value }))}
                placeholder="Display name" className={inputCls} />
              <textarea value={form.description} onChange={e => setForm(p => ({ ...p, description: e.target.value }))}
                placeholder="Description" rows={3} className={`${inputCls} resize-none`} />
              <div className="grid grid-cols-2 gap-3">
                <input value={form.icon} onChange={e => setForm(p => ({ ...p, icon: e.target.value }))}
                  placeholder="Lucide icon" className={inputCls} />
                <input type="number" step="0.01" min="0" value={form.cost}
                  onChange={e => setForm(p => ({ ...p, cost: e.target.value }))}
                  placeholder="Cost per run" className={inputCls} />
              </div>
            </div>
            <div className="flex gap-2 mt-4">
              <button onClick={() => setShowCreate(false)}
                className="flex-1 border border-surface-border text-text-secondary rounded-xl py-2.5 text-sm hover:bg-surface-hover transition">Cancel</button>
              <button onClick={create} disabled={!form.id || !form.name || !form.description || !form.cost}
                className="flex-1 bg-brand text-white rounded-xl py-2.5 text-sm hover:bg-brand-dark disabled:opacity-50 transition">Create</button>
            </div>
          </div>
        </div>
      )}

      {showImport && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50 px-4">
          <div className="bg-surface-card border border-surface-border rounded-2xl p-6 w-full max-w-lg">
            <h3 className="font-syne font-semibold text-text-primary mb-1">Import Agents</h3>
            <p className="text-text-muted text-xs mb-4">Import metadata from a JSON URL or paste JSON. Each item must use a supported handler_id.</p>
            <div className="space-y-3">
              <input value={importUrl} onChange={e => setImportUrl(e.target.value)}
                placeholder="https://example.com/agents.json" className={inputCls} />
              <textarea value={importJson} onChange={e => setImportJson(e.target.value)}
                disabled={Boolean(importUrl.trim())}
                placeholder='[{"id":"resume-coach","name":"Resume Coach","description":"Reviews resumes","cost":1.5,"handler_id":"file-analyzer"}]'
                rows={6} className={`${inputCls} resize-none disabled:opacity-50`} />
            </div>
            <div className="flex gap-2 mt-4">
              <button onClick={() => setShowImport(false)}
                className="flex-1 border border-surface-border text-text-secondary rounded-xl py-2.5 text-sm hover:bg-surface-hover transition">Cancel</button>
              <button onClick={importAgents} disabled={!importUrl.trim() && !importJson.trim()}
                className="flex-1 bg-brand text-white rounded-xl py-2.5 text-sm hover:bg-brand-dark disabled:opacity-50 transition">
                <Download size={15} className="inline mr-1" /> Import
              </button>
            </div>
          </div>
        </div>
      )}
    </AdminLayout>
  )
}
