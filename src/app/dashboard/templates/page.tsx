export default function TemplatesPage() {
  return (
    <div className="p-6">
      <h1 className="text-xl font-semibold">Templates</h1>

      <input placeholder="Search templates..." className="input mt-4" />

      <ul className="mt-6 space-y-3">
        <li className="flex justify-between border p-4 rounded">
          <span>Bank of America</span>
          <button>⭐</button>
        </li>
      </ul>
    </div>
  );
}
