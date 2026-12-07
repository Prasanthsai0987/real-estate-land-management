import { STATUS } from '../util';

export default function Legend() {
  return (
    <div className="flex flex-wrap gap-4 text-sm">
      {Object.entries(STATUS).map(([k, s]) => (
        <span key={k} className="flex items-center gap-2">
          <span className={`inline-block h-4 w-4 rounded-sm border ${s.box}`} /> {s.label}
        </span>
      ))}
    </div>
  );
}
