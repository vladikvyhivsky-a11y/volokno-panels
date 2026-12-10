import { Breadcrumbs } from "@/components/ui";
import { site } from "@/config/site";
import { pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata({
  title: "Політика конфіденційності",
  description: `Як ${site.name} обробляє персональні дані, які ви залишаєте в заявках на сайті.`,
  path: "/polityka-konfidentsiinosti",
});

/* ШАБЛОН: перед запуском перевірте текст з юристом і заповніть реквізити в src/config/site.ts */
export default function PrivacyPage() {
  return (
    <div className="container-x max-w-3xl pt-6">
      <Breadcrumbs items={[{ href: "/", label: "Головна" }, { label: "Політика конфіденційності" }]} />
      <h1 className="mt-4 text-5xl">Політика конфіденційності</h1>
      <div className="prose-wood mt-8 space-y-4 text-soft [&_h2]:mt-8 [&_h2]:text-3xl [&_h2]:text-ink">
        <p>Власник сайту та розпорядник персональних даних: {site.legalOwner}.</p>
        <h2>Які дані ми збираємо</h2>
        <p>
          Ім&apos;я, номер телефону, email (за бажанням), зручний спосіб зв&apos;язку та текст, який ви вводите у формі заявки.
          Разом із заявкою зберігаються технічні дані: сторінка, з якої її надіслано, UTM-мітки та джерело переходу на сайт.
        </p>
        <h2>Навіщо</h2>
        <p>Щоб зв&apos;язатися з вами щодо заявки, підтвердити вартість і можливість виготовлення, а також оцінювати ефективність реклами.</p>
        <h2>Де зберігаються дані</h2>
        <p>Заявки передаються у сервіси, якими ми користуємося для їх обробки (наприклад, Telegram і Google Таблиці).</p>
        <h2>Аналітика</h2>
        <p>Сайт може використовувати Google Analytics, Google Tag Manager, Google Ads і Meta Pixel, які застосовують файли cookie.</p>
        <h2>Ваші права</h2>
        <p>Ви можете попросити надати, виправити або видалити ваші дані, зв&apos;язавшись із нами.</p>
      </div>
    </div>
  );
}
