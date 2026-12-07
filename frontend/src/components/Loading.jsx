export default function Loading({ text = 'Loading...' }) {
  return (
    <p className="py-10 text-center text-slate-600">
      {text}
      <span className="mt-1 block text-xs">The free server sleeps when idle, so the first load can take up to a minute.</span>
    </p>
  );
}
