export default function TopAppBar() {
  return (
    <header className="fixed top-0 left-0 w-full z-50 flex justify-between items-center px-4 h-14 bg-[#f7f7f4] border-b border-[#d9d7cf]">
      <div className="flex items-center gap-3">
        <span className="material-symbols-outlined text-xl">insights</span>
        <h1 className="text-xl font-black tracking-tighter">Highlink</h1>
      </div>
    </header>
  );
}
