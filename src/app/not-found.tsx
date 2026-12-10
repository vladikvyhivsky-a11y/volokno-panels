import Link from "next/link";

export default function NotFound() {
  return (
    <div className="container-x py-24 text-center">
      <p className="eyebrow">Помилка 404</p>
      <h1 className="mt-3 text-5xl">Сторінку не знайдено</h1>
      <p className="mt-4 text-soft">Можливо, її перенесли або адресу введено з помилкою.</p>
      <div className="mt-8 flex flex-col justify-center gap-3 sm:flex-row">
        <Link href="/" className="btn btn-primary">На головну</Link>
        <Link href="/kolektsiia" className="btn btn-ghost">До колекції</Link>
      </div>
    </div>
  );
}
