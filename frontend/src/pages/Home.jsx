import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api, { errMsg } from '../api';
import Loading from '../components/Loading.jsx';
import { imageSrc } from '../util';

export default function Home() {
  const [projects, setProjects] = useState(null);
  const [err, setErr] = useState('');
  useEffect(() => {
    api.get('/projects').then((r) => setProjects(r.data)).catch((e) => setErr(errMsg(e)));
  }, []);

  return (
    <>
      <h1 className="font-display text-3xl font-bold sm:text-4xl">Plots on the Podalakur to Nellore road</h1>
      <p className="mt-2 max-w-xl text-slate-600">Open a project to see every plot on the layout plan, with size, price and whether it is still available.</p>
      {err && <p className="mt-6 rounded-md bg-red-50 p-3 text-red-700">{err}</p>}
      {!projects && !err && <Loading />}
      {projects?.length === 0 && <p className="mt-6">No projects are published yet.</p>}
      <div className="mt-6 grid gap-5 sm:grid-cols-2">
        {projects?.map((p) => (
          <Link key={p.id} to={`/projects/${p.id}`} className="overflow-hidden rounded-lg border border-line bg-white hover:border-ink">
            <img src={imageSrc(p.layoutImageUrl)} alt="" className="h-48 w-full object-cover object-top" />
            <div className="p-4">
              <h2 className="font-display text-xl font-bold">{p.name}</h2>
              <p className="text-sm text-slate-600">{p.location}</p>
              <p className="mt-2 text-sm font-medium">{p.availablePlots} of {p.totalPlots} plots available</p>
            </div>
          </Link>
        ))}
      </div>
    </>
  );
}
