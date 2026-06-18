import Image from "next/image";
import Chat from "./components/Chat";
import ThemeToggle from "./components/ThemeToggle";

export default function Home() {
  return (
    <div className="min-h-screen bg-[var(--background)] text-zinc-900 dark:text-zinc-100">
      <main className="mx-auto flex min-h-screen max-w-6xl flex-col gap-6 px-6 py-8 sm:px-10 lg:px-16">
        <ThemeToggle />

        <section className="rounded-3xl border border-zinc-200 bg-[color:var(--surface)]/90 p-6 shadow-xl shadow-zinc-200/50 backdrop-blur dark:border-zinc-800 dark:shadow-black/20">
          <Chat />
        </section>
      </main>
    </div>
  );
}
