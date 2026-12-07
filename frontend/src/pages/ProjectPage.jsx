
import { useEffect, useRef, useState } from 'react';
import { useParams } from 'react-router-dom';
import api, { errMsg } from '../api';
import PlotMap from '../components/PlotMap.jsx';
import Legend from '../components/Legend.jsx';
import Loading from '../components/Loading.jsx';
import { STATUS, money, imageSrc, mapsEmbed, mapsLink } from '../util';

export default function ProjectPage() {
  const { id } = useParams();

  const [project, setProject] = useState(null);
  const [plots, setPlots] = useState([]);
  const [sel, setSel] = useState(null);
  const [filter, setFilter] = useState('ALL');
  const [err, setErr] = useState('');

  // Reference to the enquiry section
  const enquiryRef = useRef(null);

  useEffect(() => {
    Promise.all([
      api.get(`/projects/${id}`),
      api.get(`/projects/${id}/plots`)
    ])
      .then(([a, b]) => {
        setProject(a.data);
        setPlots(b.data);
      })
      .catch((e) => setErr(errMsg(e)));
  }, [id]);

  // Select plot and automatically scroll to enquiry form
  const handlePlotSelect = (plot) => {
    setSel(plot);

    setTimeout(() => {
      enquiryRef.current?.scrollIntoView({
        behavior: 'smooth',
        block: 'start'
      });
    }, 100);
  };

  if (err) {
    return (
      <p className="rounded-md bg-red-50 p-3 text-red-700">
        {err}
      </p>
    );
  }

  if (!project) return <Loading />;

  const shown = filter === 'ALL'
    ? plots
    : plots.filter((p) => p.status === filter);

  return (
    <div className="space-y-6">

      {/* Project information */}
      <div>
        <h1 className="font-display text-3xl font-bold">
          {project.name}
        </h1>

        <p className="text-slate-600">
          {project.location}
        </p>

        {project.description && (
          <p className="mt-2 max-w-2xl">
            {project.description}
          </p>
        )}
      </div>

      {/* Plot layout */}
      <section className="space-y-3">
        <Legend />

        <PlotMap
          imageUrl={imageSrc(project.layoutImageUrl)}
          plots={plots}
          selectedId={sel?.id}
          onSelect={handlePlotSelect}
        />

        <p className="text-xs text-slate-500">
          Click any plot on the layout to view its details
          and go directly to the enquiry form.
          Only plots placed on the plan appear on it.
        </p>
      </section>

      {/* Single enquiry form directly below layout */}
      <section
        ref={enquiryRef}
        className="panel scroll-mt-6"
        id="project-enquiry"
      >
        <h2 className="mb-2 font-display text-xl font-bold">
          Ask about this project
        </h2>

        {sel ? (
          <div className="mb-4 rounded-md bg-mist p-3">
            <p className="text-sm text-slate-600">
              You selected
            </p>

            <p className="font-semibold text-lg">
              Plot {sel.plotNumber}
            </p>

            <p className="text-sm text-slate-600">
              {sel.width} × {sel.length} ft
              ({sel.areaSqYd} sq yd)
            </p>

            <p className="text-sm font-semibold">
              {money(sel.price)}
            </p>

            <button
              type="button"
              className="mt-2 text-sm underline"
              onClick={() => setSel(null)}
            >
              Remove selected plot
            </button>
          </div>
        ) : (
          <p className="mb-4 text-sm text-slate-600">
            Select a plot from the layout or table,
            or send a general project enquiry.
          </p>
        )}

        <EnquiryForm
          project={project}
          plot={sel}
        />
      </section>

      {/* Selected plot details */}
      {sel && (
        <PlotDetail
          plot={sel}
          onClose={() => setSel(null)}
        />
      )}

      {/* All plots table */}
      <section>
        <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
          <h2 className="font-display text-xl font-bold">
            All plots
          </h2>

          <select
            className="input !w-auto"
            value={filter}
            onChange={(e) => setFilter(e.target.value)}
            aria-label="Filter by status"
          >
            <option value="ALL">All statuses</option>

            {Object.entries(STATUS).map(([k, s]) => (
              <option key={k} value={k}>
                {s.label}
              </option>
            ))}
          </select>
        </div>

        <div className="overflow-x-auto rounded-lg border border-line bg-white">
          <table className="w-full text-left text-sm">
            <thead className="bg-mist text-xs text-slate-600">
              <tr>
                <th className="p-2">Plot</th>
                <th className="p-2">Size (ft)</th>
                <th className="p-2">Area (sq yd)</th>
                <th className="p-2">Price</th>
                <th className="p-2">Status</th>
              </tr>
            </thead>

            <tbody>
              {shown.map((p) => (
                <tr
                  key={p.id}
                  onClick={() => handlePlotSelect(p)}
                  className={`cursor-pointer border-t border-line hover:bg-mist ${
                    sel?.id === p.id ? 'bg-mist' : ''
                  }`}
                >
                  <td className="p-2 font-medium">
                    {p.plotNumber}
                  </td>

                  <td className="p-2">
                    {p.width} × {p.length}
                  </td>

                  <td className="p-2">
                    {p.areaSqYd}
                  </td>

                  <td className="p-2">
                    {money(p.price)}
                  </td>

                  <td className="p-2">
                    <span
                      className={`rounded-full px-2 py-0.5 text-xs font-medium ${STATUS[p.status].chip}`}
                    >
                      {STATUS[p.status].label}
                    </span>
                  </td>
                </tr>
              ))}

              {shown.length === 0 && (
                <tr>
                  <td
                    className="p-4 text-slate-500"
                    colSpan={5}
                  >
                    No plots to show.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </section>

      {/* Project location */}
      {project.latitude != null && (
        <section>
          <h2 className="mb-2 font-display text-xl font-bold">
            Location
          </h2>

          <iframe
            title="Project location"
            className="h-72 w-full rounded-lg border border-line"
            loading="lazy"
            src={mapsEmbed(
              project.latitude,
              project.longitude
            )}
          />

          <a
            className="mt-1 inline-block text-sm underline"
            href={mapsLink(
              project.latitude,
              project.longitude
            )}
            target="_blank"
            rel="noreferrer"
          >
            Open in Google Maps (
            {project.latitude}, {project.longitude})
          </a>
        </section>
      )}

    </div>
  );
}


// Selected plot details (without a separate enquiry form)
function PlotDetail({ plot, onClose }) {
  return (
    <div className="panel">
      <div className="flex items-start justify-between">
        <div>
          <h3 className="font-display text-xl font-bold">
            Plot {plot.plotNumber}
          </h3>

          <p className="text-sm">
            {plot.width} × {plot.length} ft
            ({plot.areaSqYd} sq yd)
          </p>

          <p className="text-lg font-semibold">
            {money(plot.price)}
          </p>

          <span
            className={`rounded-full px-2 py-0.5 text-xs font-medium ${STATUS[plot.status].chip}`}
          >
            {STATUS[plot.status].label}
          </span>
        </div>

        <button
          type="button"
          className="btn-light"
          onClick={onClose}
        >
          Close
        </button>
      </div>
    </div>
  );
}


// Enquiry form
function EnquiryForm({ project, plot }) {
  const empty = {
    name: '',
    phone: '',
    email: '',
    message: ''
  };

  const [f, setF] = useState(empty);
  const [msg, setMsg] = useState(null);
  const [busy, setBusy] = useState(false);

  const set = (k) => (e) => {
    setF((old) => ({
      ...old,
      [k]: e.target.value
    }));
  };

  const submit = async (e) => {
    e.preventDefault();

    setBusy(true);
    setMsg(null);

    try {
      await api.post('/enquiries', {
        ...f,
        email: f.email || null,
        projectId: project.id,
        plotId: plot?.id ?? null
      });

      setF(empty);

      setMsg({
        ok: true,
        text: 'Thank you. We will call you soon.'
      });

    } catch (er) {
      setMsg({
        ok: false,
        text: errMsg(er)
      });

    } finally {
      setBusy(false);
    }
  };

  return (
    <form
      onSubmit={submit}
      className="grid gap-3 sm:grid-cols-2"
    >

      {/* Name */}
      <div>
        <label
          className="label"
          htmlFor="en-name"
        >
          Your name
        </label>

        <input
          id="en-name"
          className="input"
          required
          value={f.name}
          onChange={set('name')}
          placeholder="Enter your name"
        />
      </div>

      {/* Phone */}
      <div>
        <label
          className="label"
          htmlFor="en-phone"
        >
          Phone
        </label>

        <input
          id="en-phone"
          type="tel"
          className="input"
          required
          value={f.phone}
          onChange={set('phone')}
          placeholder="Enter your phone number"
        />
      </div>

      {/* Email */}
      <div className="sm:col-span-2">
        <label
          className="label"
          htmlFor="en-email"
        >
          Email (optional)
        </label>

        <input
          id="en-email"
          type="email"
          className="input"
          value={f.email}
          onChange={set('email')}
          placeholder="Enter your email"
        />
      </div>

      {/* Message */}
      <div className="sm:col-span-2">
        <label
          className="label"
          htmlFor="en-msg"
        >
          Message
        </label>

        <textarea
          id="en-msg"
          rows={3}
          className="input"
          value={f.message}
          onChange={set('message')}
          placeholder={
            plot
              ? `I am interested in plot ${plot.plotNumber}. Please contact me with more details.`
              : 'I would like to know more about this project.'
          }
        />
      </div>

      {/* Submit */}
      <div className="sm:col-span-2 flex flex-wrap items-center gap-3">
        <button
          type="submit"
          className="btn"
          disabled={busy}
        >
          {busy ? 'Sending...' : 'Send enquiry'}
        </button>

        {msg && (
          <span
            className={
              msg.ok
                ? 'text-green-700'
                : 'text-red-700'
            }
          >
            {msg.text}
          </span>
        )}
      </div>

    </form>
  );
}
