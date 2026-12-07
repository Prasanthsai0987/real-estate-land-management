import { useCallback, useEffect, useState } from 'react';
import api, { errMsg } from '../api';
import PlotMap from '../components/PlotMap.jsx';
import Legend from '../components/Legend.jsx';
import Loading from '../components/Loading.jsx';
import { STATUS, money, imageSrc } from '../util';

const TABS = ['Projects', 'Plots', 'Map layout', 'Enquiries', 'History'];

export default function Admin() {
  const [tab, setTab] = useState('Projects');
  const [projects, setProjects] = useState(null);
  const [pid, setPid] = useState(null);
  const [plots, setPlots] = useState([]);
  const [toast, setToast] = useState(null);

  const say = (text, ok = true) => { setToast({ text, ok }); setTimeout(() => setToast(null), 4000); };
  const fail = (e) => say(errMsg(e), false);

  const loadProjects = useCallback(() =>
    api.get('/admin/projects').then((r) => { setProjects(r.data); setPid((cur) => cur ?? r.data[0]?.id ?? null); }).catch(fail), []);
  const loadPlots = useCallback(() => {
    if (!pid) return setPlots([]);
    api.get(`/admin/projects/${pid}/plots`).then((r) => setPlots(r.data)).catch(fail);
  }, [pid]);

  useEffect(() => { loadProjects(); }, [loadProjects]);
  useEffect(() => { loadPlots(); }, [loadPlots]);

  const project = projects?.find((p) => p.id === pid);

  return (
    <div className="space-y-4">
      <div className="rounded-md border border-amber-400 bg-amber-50 p-3 text-sm text-amber-900">
        <b>Prototype warning:</b> this admin page has no login. Anyone who knows this URL can add, edit or delete data. Add authentication before real business use.
      </div>

      <div className="flex flex-wrap items-center gap-3">
        <h1 className="font-display text-2xl font-bold">Admin</h1>
        {projects?.length > 0 && (
          <select className="input !w-auto" value={pid ?? ''} onChange={(e) => setPid(Number(e.target.value))} aria-label="Project">
            {projects.map((p) => <option key={p.id} value={p.id}>{p.name}</option>)}
          </select>
        )}
      </div>

      <div className="flex flex-wrap gap-1 border-b border-line">
        {TABS.map((t) => (
          <button key={t} onClick={() => setTab(t)} className={`-mb-px border-b-2 px-3 py-2 text-sm ${tab === t ? 'border-ink font-semibold' : 'border-transparent text-slate-600'}`}>{t}</button>
        ))}
      </div>

      {toast && <p role="status" className={`rounded-md p-2 text-sm ${toast.ok ? 'bg-green-50 text-green-800' : 'bg-red-50 text-red-700'}`}>{toast.text}</p>}
      {!projects && <Loading />}

      {projects && tab === 'Projects' && <ProjectsTab projects={projects} reload={loadProjects} say={say} fail={fail} onPick={setPid} />}
      {projects && tab === 'Plots' && (project ? <PlotsTab project={project} plots={plots} reload={() => { loadPlots(); loadProjects(); }} say={say} fail={fail} /> : <p>Create a project first.</p>)}
      {projects && tab === 'Map layout' && (project ? <LayoutTab project={project} plots={plots} setPlots={setPlots} reload={loadPlots} say={say} fail={fail} /> : <p>Create a project first.</p>)}
      {projects && tab === 'Enquiries' && <EnquiriesTab projects={projects} fail={fail} />}
      {projects && tab === 'History' && <HistoryTab pid={pid} fail={fail} />}
    </div>
  );
}

/* ---------------- Projects ---------------- */
const blankProject = { name: '', location: '', description: '', latitude: '', longitude: '', layoutImageUrl: '', published: true };

function ProjectsTab({ projects, reload, say, fail, onPick }) {
  const [f, setF] = useState(blankProject);
  const [editId, setEditId] = useState(null);
  const set = (k) => (e) => setF({ ...f, [k]: e.target.value });

  const save = async (e) => {
    e.preventDefault();
    const body = { ...f, latitude: f.latitude === '' ? null : Number(f.latitude), longitude: f.longitude === '' ? null : Number(f.longitude) };
    try {
      const r = editId ? await api.put(`/projects/${editId}`, body) : await api.post('/projects', body);
      say(editId ? 'Project updated' : 'Project added');
      setF(blankProject); setEditId(null); await reload(); onPick(r.data.id);
    } catch (er) { fail(er); }
  };
  const edit = (p) => { setEditId(p.id); setF({ ...blankProject, ...p, latitude: p.latitude ?? '', longitude: p.longitude ?? '', layoutImageUrl: p.layoutImageUrl ?? '', location: p.location ?? '', description: p.description ?? '' }); window.scrollTo(0, 0); };

  return (
    <div className="grid gap-6 lg:grid-cols-2">
      <form onSubmit={save} className="panel grid gap-3 sm:grid-cols-2">
        <h2 className="font-display text-lg font-bold sm:col-span-2">{editId ? 'Edit project' : 'Add project'}</h2>
        <div className="sm:col-span-2"><label className="label">Name</label><input className="input" required value={f.name} onChange={set('name')} /></div>
        <div className="sm:col-span-2"><label className="label">Location</label><input className="input" value={f.location} onChange={set('location')} /></div>
        <div><label className="label">Latitude</label><input className="input" type="number" step="any" value={f.latitude} onChange={set('latitude')} /></div>
        <div><label className="label">Longitude</label><input className="input" type="number" step="any" value={f.longitude} onChange={set('longitude')} /></div>
        <div className="sm:col-span-2"><label className="label">Layout image URL (blank = Soma Sai Gardens plan)</label><input className="input" value={f.layoutImageUrl} onChange={set('layoutImageUrl')} placeholder="/layouts/my-plan.png or https://..." /></div>
        <div className="sm:col-span-2"><label className="label">Description</label><textarea className="input" rows={3} value={f.description} onChange={set('description')} /></div>
        <label className="flex items-center gap-2 text-sm sm:col-span-2"><input type="checkbox" checked={f.published} onChange={(e) => setF({ ...f, published: e.target.checked })} /> Published (visible to visitors)</label>
        <div className="flex gap-2 sm:col-span-2">
          <button className="btn">{editId ? 'Save changes' : 'Add project'}</button>
          {editId && <button type="button" className="btn-light" onClick={() => { setEditId(null); setF(blankProject); }}>Cancel</button>}
        </div>
      </form>
      <div className="space-y-2">
        {projects.map((p) => (
          <div key={p.id} className="panel flex items-center justify-between gap-2">
            <div>
              <p className="font-semibold">{p.name} {!p.published && <span className="ml-1 rounded bg-slate-200 px-1.5 text-xs">Draft</span>}</p>
              <p className="text-sm text-slate-600">{p.availablePlots}/{p.totalPlots} plots available</p>
            </div>
            <button className="btn-light" onClick={() => edit(p)}>Edit</button>
          </div>
        ))}
      </div>
    </div>
  );
}

/* ---------------- Plots ---------------- */
const blankPlot = { plotNumber: '', width: '', length: '', price: '', status: 'AVAILABLE' };

function PlotsTab({ project, plots, reload, say, fail }) {
  const [f, setF] = useState(blankPlot);
  const [editing, setEditing] = useState(null);
  const set = (k) => (e) => setF({ ...f, [k]: e.target.value });

  const save = async (e) => {
    e.preventDefault();
    const body = { ...(editing || {}), ...f, projectId: project.id, width: Number(f.width), length: Number(f.length), price: Number(f.price) };
    try {
      if (editing) await api.put(`/plots/${editing.id}`, body); else await api.post('/plots', body);
      say(editing ? 'Plot updated' : 'Plot added');
      setF(blankPlot); setEditing(null); reload();
    } catch (er) { fail(er); }
  };
  const edit = (p) => { setEditing(p); setF({ plotNumber: p.plotNumber, width: p.width, length: p.length, price: p.price, status: p.status }); window.scrollTo(0, 0); };
  const changeStatus = async (p, status) => {
    const buyerName = status === 'SOLD' ? window.prompt('Buyer name (optional)') || null : null;
    try { await api.patch(`/plots/${p.id}/status`, { status, buyerName }); say(`Plot ${p.plotNumber} is now ${STATUS[status].label}`); reload(); } catch (er) { fail(er); }
  };
  const changePrice = async (p, value) => {
    if (value === '' || Number(value) === Number(p.price)) return;
    try { await api.patch(`/plots/${p.id}/price`, { price: Number(value) }); say(`Plot ${p.plotNumber} price saved`); reload(); } catch (er) { fail(er); }
  };
  const remove = async (p) => {
    if (!window.confirm(`Delete plot ${p.plotNumber}? This cannot be undone.`)) return;
    try { await api.delete(`/plots/${p.id}`); say(`Plot ${p.plotNumber} deleted`); reload(); } catch (er) { fail(er); }
  };

  return (
    <div className="space-y-4">
      <form onSubmit={save} className="panel grid gap-3 sm:grid-cols-5">
        <h2 className="font-display text-lg font-bold sm:col-span-5">{editing ? `Edit plot ${editing.plotNumber}` : `Add plot to ${project.name}`}</h2>
        <div><label className="label">Plot number</label><input className="input" required value={f.plotNumber} onChange={set('plotNumber')} /></div>
        <div><label className="label">Width (ft)</label><input className="input" type="number" step="any" min="1" required value={f.width} onChange={set('width')} /></div>
        <div><label className="label">Length (ft)</label><input className="input" type="number" step="any" min="1" required value={f.length} onChange={set('length')} /></div>
        <div><label className="label">Price (₹)</label><input className="input" type="number" min="0" required value={f.price} onChange={set('price')} /></div>
        <div><label className="label">Status</label>
          <select className="input" value={f.status} onChange={set('status')}>{Object.entries(STATUS).map(([k, s]) => <option key={k} value={k}>{s.label}</option>)}</select>
        </div>
        <div className="flex gap-2 sm:col-span-5">
          <button className="btn">{editing ? 'Save plot' : 'Add plot'}</button>
          {editing && <button type="button" className="btn-light" onClick={() => { setEditing(null); setF(blankPlot); }}>Cancel</button>}
        </div>
      </form>

      <div className="overflow-x-auto rounded-lg border border-line bg-white">
        <table className="w-full text-left text-sm">
          <thead className="bg-mist text-xs text-slate-600"><tr><th className="p-2">Plot</th><th className="p-2">Size (ft)</th><th className="p-2">Sq yd</th><th className="p-2">Price (₹)</th><th className="p-2">Status</th><th className="p-2">On map</th><th className="p-2" /></tr></thead>
          <tbody>
            {[...plots].sort((a, b) =>
                Number(a.plotNumber) - Number(b.plotNumber)
              ).map((p) => (
              <tr key={p.id} className="border-t border-line">
                <td className="p-2 font-medium">{p.plotNumber}</td>
                <td className="p-2">{p.width} × {p.length}</td>
                <td className="p-2">{p.areaSqYd}</td>
                <td className="p-2"><input key={p.price} type="number" defaultValue={p.price} onBlur={(e) => changePrice(p, e.target.value)} className="input !w-32 !py-1" aria-label={`Price of plot ${p.plotNumber}`} /></td>
                <td className="p-2">
                  <select value={p.status} onChange={(e) => changeStatus(p, e.target.value)} className={`rounded-md px-2 py-1 text-xs font-medium ${STATUS[p.status].chip}`} aria-label={`Status of plot ${p.plotNumber}`}>
                    {Object.entries(STATUS).map(([k, s]) => <option key={k} value={k}>{s.label}</option>)}
                  </select>
                </td>
                <td className="p-2">{p.posX != null ? 'Yes' : 'No'}</td>
                <td className="flex gap-1 p-2"><button className="btn-light" onClick={() => edit(p)}>Edit</button><button className="btn-danger" onClick={() => remove(p)}>Delete</button></td>
              </tr>
            ))}
            {plots.length === 0 && <tr><td colSpan={7} className="p-4 text-slate-500">No plots yet. Add the first one above.</td></tr>}
          </tbody>
        </table>
      </div>
    </div>
  );
}

/* ---------------- Map layout ---------------- */

function LayoutTab({
  project,
  plots,
  setPlots,
  reload,
  say,
  fail
}) {
  const [selId, setSelId] = useState(null);
  const [placingId, setPlacingId] = useState(null);

  const sel = plots.find((p) => p.id === selId);

  const unplaced = plots.filter(
    (p) =>
      p.posX == null ||
      p.posY == null ||
      p.posW == null ||
      p.posH == null
  );

  const patchLocal = (id, pos) => {
    setPlots((list) =>
      list.map((p) =>
        p.id === id ? { ...p, ...pos } : p
      )
    );
  };

  const commit = async (id, pos) => {
    try {
      await api.patch(`/plots/${id}/position`, {
        posX: pos.posX,
        posY: pos.posY,
        posW: pos.posW,
        posH: pos.posH
      });

      const p = plots.find((x) => x.id === id);

      say(`Plot ${p?.plotNumber ?? ''} position saved`);
    } catch (er) {
      fail(er);
      reload();
    }
  };

  // Called when the admin clicks a location on the layout.
  const placeAt = async (plot, pos) => {
    patchLocal(plot.id, pos);
    setSelId(plot.id);
    setPlacingId(null);

    await commit(plot.id, pos);
  };

  const num = (key) => (e) => {
    if (!sel) return;

    patchLocal(sel.id, {
      [key]: Number(e.target.value)
    });
  };

  const savePosition = () => {
    if (!sel) return;

    commit(sel.id, {
      posX: sel.posX,
      posY: sel.posY,
      posW: sel.posW,
      posH: sel.posH
    });
  };

  return (
    <div className="grid gap-4 lg:grid-cols-[1fr_280px]">

      {/* Layout image */}
      <div className="space-y-2">
        <Legend />

        {placingId && (
          <div className="rounded-md border border-blue-300 bg-blue-50 p-3 text-sm text-blue-900">
            Click the actual location of Plot{' '}
            <b>
              {plots.find((p) => p.id === placingId)?.plotNumber}
            </b>{' '}
            on the layout image.
            <button
              className="ml-2 font-semibold underline"
              onClick={() => setPlacingId(null)}
            >
              Cancel
            </button>
          </div>
        )}

        <PlotMap
          imageUrl={imageSrc(project.layoutImageUrl)}
          plots={plots}
          selectedId={selId}
          editable
          placingPlot={plots.find((p) => p.id === placingId)}
          onPlaceAt={placeAt}
          onSelect={(p) => {
            setSelId(p.id);
            setPlacingId(null);
          }}
          onChange={patchLocal}
          onCommit={commit}
        />

        <p className="text-xs text-slate-500">
          Select a plot from the unplaced list, then click its
          actual location on the map. Drag placed plots to adjust
          their positions.
        </p>
      </div>

      {/* Right panel */}
      <div className="space-y-3">

        {/* Selected plot editor */}
        {sel && sel.posX != null && (
          <div className="panel space-y-2">
            <h3 className="font-semibold">
              Plot {sel.plotNumber} position (%)
            </h3>

            <div className="grid grid-cols-2 gap-2">
              {[
                ['posX', 'Left'],
                ['posY', 'Top'],
                ['posW', 'Width'],
                ['posH', 'Height']
              ].map(([key, label]) => (
                <div key={key}>
                  <label className="label">{label}</label>

                  <input
                    type="number"
                    step="0.1"
                    min="0"
                    max="100"
                    className="input"
                    value={sel[key] ?? ''}
                    onChange={num(key)}
                  />
                </div>
              ))}
            </div>

            <button
              className="btn w-full"
              onClick={savePosition}
            >
              Save position
            </button>

            <button
              className="btn-light w-full"
              onClick={async () => {
                const reset = {
                  posX: null,
                  posY: null,
                  posW: null,
                  posH: null
                };

                patchLocal(sel.id, reset);

                try {
                  await api.patch(
                    `/plots/${sel.id}/position`,
                    reset
                  );

                  setSelId(null);
                  say(`Plot ${sel.plotNumber} removed from map`);
                  reload();
                } catch (er) {
                  fail(er);
                  reload();
                }
              }}
            >
              Remove from map
            </button>
          </div>
        )}

        {/* Unplaced plots */}
        <div className="panel">
          <h3 className="mb-2 font-semibold">
            Plots not on the map ({unplaced.length})
          </h3>

          <div className="flex max-h-72 flex-wrap gap-1 overflow-auto">
            {unplaced.map((p) => (
              <button
                key={p.id}
                className={
                  placingId === p.id
                    ? 'btn'
                    : 'btn-light'
                }
                onClick={() => {
                  setPlacingId(p.id);
                  setSelId(p.id);
                }}
              >
                {p.plotNumber}
              </button>
            ))}

            {unplaced.length === 0 && (
              <p className="text-sm text-green-700">
                Every plot has been placed.
              </p>
            )}
          </div>
        </div>

        {/* Placed plots */}
        <div className="panel">
          <h3 className="mb-2 font-semibold">
            Placed plots ({plots.length - unplaced.length})
          </h3>

          <div className="flex max-h-48 flex-wrap gap-1 overflow-auto">
            {plots
              .filter((p) => !unplaced.includes(p))
              .map((p) => (
                <button
                  key={p.id}
                  className={
                    selId === p.id
                      ? 'btn'
                      : 'btn-light'
                  }
                  onClick={() => {
                    setSelId(p.id);
                    setPlacingId(null);
                  }}
                >
                  {p.plotNumber}
                </button>
              ))}
          </div>
        </div>

      </div>
    </div>
  );
}


/* ---------------- Enquiries ---------------- */
function EnquiriesTab({ projects, fail }) {
  const [rows, setRows] = useState(null);
  useEffect(() => { api.get('/enquiries').then((r) => setRows(r.data)).catch(fail); }, []);
  if (!rows) return <Loading />;
  const name = (id) => projects.find((p) => p.id === id)?.name ?? '-';
  return (
    <div className="overflow-x-auto rounded-lg border border-line bg-white">
      <table className="w-full text-left text-sm">
        <thead className="bg-mist text-xs text-slate-600"><tr><th className="p-2">Date</th><th className="p-2">Name</th><th className="p-2">Phone</th><th className="p-2">Email</th><th className="p-2">Project / plot</th><th className="p-2">Message</th></tr></thead>
        <tbody>
          {rows.map((e) => (
            <tr key={e.id} className="border-t border-line align-top">
              <td className="p-2 whitespace-nowrap">{new Date(e.createdAt).toLocaleString('en-IN')}</td>
              <td className="p-2">{e.name}</td>
              <td className="p-2"><a className="underline" href={`tel:${e.phone}`}>{e.phone}</a></td>
              <td className="p-2">{e.email || '-'}</td>
              <td className="p-2">{name(e.projectId)}{e.plotNumber ? ` / plot ${e.plotNumber}` : ''}</td>
              <td className="p-2">{e.message}</td>
            </tr>
          ))}
          {rows.length === 0 && <tr><td colSpan={6} className="p-4 text-slate-500">No enquiries yet.</td></tr>}
        </tbody>
      </table>
    </div>
  );
}

/* ---------------- Sales / change history ---------------- */
function HistoryTab({ pid, fail }) {
  const [rows, setRows] = useState(null);
  useEffect(() => { api.get('/sales', { params: pid ? { projectId: pid } : {} }).then((r) => setRows(r.data)).catch(fail); }, [pid]);
  if (!rows) return <Loading />;
  return (
    <div className="overflow-x-auto rounded-lg border border-line bg-white">
      <table className="w-full text-left text-sm">
        <thead className="bg-mist text-xs text-slate-600"><tr><th className="p-2">When</th><th className="p-2">Plot</th><th className="p-2">Change</th><th className="p-2">From</th><th className="p-2">To</th><th className="p-2">Buyer</th></tr></thead>
        <tbody>
          {rows.map((h) => (
            <tr key={h.id} className="border-t border-line">
              <td className="p-2 whitespace-nowrap">{new Date(h.changedAt).toLocaleString('en-IN')}</td>
              <td className="p-2">{h.plotNumber}</td>
              <td className="p-2">{h.event === 'PRICE' ? 'Price' : 'Status'}</td>
              <td className="p-2">{h.event === 'PRICE' && h.oldValue !== '-' ? money(h.oldValue) : h.oldValue}</td>
              <td className="p-2">{h.event === 'PRICE' ? money(h.newValue) : h.newValue}</td>
              <td className="p-2">{h.buyerName || '-'}</td>
            </tr>
          ))}
          {rows.length === 0 && <tr><td colSpan={6} className="p-4 text-slate-500">No changes recorded yet.</td></tr>}
        </tbody>
      </table>
    </div>
  );
}
