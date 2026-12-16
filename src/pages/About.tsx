import { useState } from 'react';
import { Compass, Eye, Scale, Send } from 'lucide-react';
import Photo from '../components/Photo';
import { PageHero } from '../components/Section';
import { DESTINATIONS } from '../data/destinations';
import { useI18n } from '../lib/i18n';
import { useApp } from '../lib/app';
import { readStore, writeStore } from '../lib/storage';

export default function About() {
  const { lang, t, tr } = useI18n();
  const { notify } = useApp();
  const [form, setForm] = useState({ name: '', email: '', topic: 'trip', dest: '', msg: '' });
  const [sent, setSent] = useState(false);

  const values = [
    { I: Eye, h: lang === 'ar' ? 'صور حقيقية بس' : 'Only real photos', p: lang === 'ar' ? 'كل صورة متطابقة مع مكانها ومصدرها مذكور. لو مفيش صورة مؤكدة، بنحط خانة محايدة بدل ما نكدب.' : 'Every photo is matched to its place and credited. If we cannot verify one, we show a neutral placeholder instead of guessing.' },
    { I: Scale, h: lang === 'ar' ? 'أسعار صريحة' : 'Honest prices', p: lang === 'ar' ? 'نطاقات استرشادية بالجنيه مع تاريخ آخر مراجعة — مش عروض وهمية ولا "آخر غرفة متاحة".' : 'Indicative EGP ranges with a review date — never fake deals or "last room left" pressure.' },
    { I: Compass, h: lang === 'ar' ? 'مصر كلها' : 'All of Egypt', p: lang === 'ar' ? 'مش بس البحر: واحات وصحاري ومعابد ومدن، لأن مصر أكبر من مصيف.' : 'Not just beaches: oases, deserts, temples and cities — Egypt is bigger than a summer break.' },
  ];

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.name.trim() || !/^\S+@\S+\.\S+$/.test(form.email) || form.msg.trim().length < 5) {
      notify(lang === 'ar' ? 'من فضلك كمّل الاسم والإيميل والرسالة.' : 'Please complete name, email and message.', 'warn');
      return;
    }
    const inbox = readStore<unknown[]>('inquiries', []);
    writeStore('inquiries', [{ ...form, at: new Date().toISOString() }, ...inbox].slice(0, 20));
    setSent(true);
    notify(lang === 'ar' ? 'الاستفسار اتحفظ (تجريبي).' : 'Inquiry saved (demo).');
  };

  return (
    <>
      <PageHero kicker={t('navAbout')} title={lang === 'ar' ? 'لففني شكراً... بنقربلك مصر، مكان بمكان.' : 'Bringing Egypt closer, one place at a time.'} />
      <section className="wrap grid gap-12 py-16 md:grid-cols-12">
        <div className="md:col-span-7">
          <p className="text-[clamp(1.25rem,2vw,1.6rem)] leading-[1.7] text-sea">
            {lang === 'ar'
              ? 'الاسم جاي من الجملة اللي كلنا قلناها لصحابنا: "لففني شكراً" — يعني خدني معاك وفرّجني. بدأنا لأننا زهقنا من صور مش للمكان الحقيقي، وأسعار بتتغير أول ما توصل، ومواقع بتتكلم عن مصر كأنها شاطئ واحد.'
              : 'The name comes from something every Egyptian has said to a friend: "laffefni shokran" — take me around, show me. We started because we were tired of photos that weren\'t of the real place, prices that changed on arrival, and sites that talk about Egypt as if it were one beach.'}
          </p>
          <p className="mt-6 text-[17px] leading-relaxed text-ink-600">
            {lang === 'ar'
              ? `النهارده عندنا ${DESTINATIONS.length} وجهة بصفحات كاملة، ومخطط ميزانية، ومجلة سفر. إحنا منصة اكتشاف وتخطيط — مش وكالة حجز — فمش هتلاقي هنا حجز حقيقي أو دفع.`
              : `Today we cover ${DESTINATIONS.length} destinations in depth, with a budget planner and a travel journal. We are a discovery and planning platform — not a booking agency — so you won't find real bookings or payments here.`}
          </p>
        </div>
        <Photo id="nile-felucca" className="aspect-[4/5] rounded-[26px] md:col-span-5" sizes="(min-width:768px) 40vw, 90vw" credit="corner" />
      </section>
      <section className="bg-sand-300 py-16">
        <div className="wrap grid gap-8 md:grid-cols-3">
          {values.map(({ I, h, p }) => (
            <div key={h}>
              <I size={28} className="text-sunset-600" />
              <h2 className="mt-4 text-2xl">{h}</h2>
              <p className="mt-2 text-ink-600">{p}</p>
            </div>
          ))}
        </div>
      </section>
      <section id="contact" className="wrap grid scroll-mt-28 gap-12 py-16 md:grid-cols-12">
        <div className="md:col-span-5">
          <p className="kicker mb-3">{t('contact')}</p>
          <h2 className="h-section">{lang === 'ar' ? 'محتاج مساعدة في رحلة؟' : 'Need help with a trip?'}</h2>
          <p className="mt-4 text-ink-600">{lang === 'ar' ? 'الفورم ده تجريبي: الرسالة بتتحفظ على جهازك بس ومش بتتبعت لأي حد.' : 'This form is a demo: your message is stored on this device only and is not sent anywhere.'}</p>
          <dl className="mt-8 space-y-3 text-[15px]">
            <div><dt className="text-ink-400">{lang === 'ar' ? 'الإيميل (عرض توضيحي)' : 'Email (demo)'}</dt><dd className="font-en font-semibold text-sea" dir="ltr">hello@laffefni.example</dd></div>
            <div><dt className="text-ink-400">{lang === 'ar' ? 'ساعات الرد' : 'Reply hours'}</dt><dd className="font-semibold text-sea">{lang === 'ar' ? 'الأحد – الخميس، ١٠ص – ٦م' : 'Sun – Thu, 10am – 6pm'}</dd></div>
          </dl>
        </div>
        <div className="md:col-span-7">
          {sent ? (
            <div className="rounded-[24px] bg-white p-10 text-center">
              <h3 className="text-2xl">{lang === 'ar' ? 'استفسارك اتحفظ' : 'Your inquiry is saved'}</h3>
              <p className="mt-2 text-ink-600">{lang === 'ar' ? 'ده عرض توضيحي — مفيش رد حقيقي هيوصلك. تقدر تستخدم مخطط الرحلات لحساب الميزانية.' : 'This is a demo — no real reply will arrive. Try the planner to estimate your budget.'}</p>
              <button type="button" className="btn-ghost mt-6" onClick={() => { setSent(false); setForm({ name: '', email: '', topic: 'trip', dest: '', msg: '' }); }}>{lang === 'ar' ? 'رسالة جديدة' : 'New message'}</button>
            </div>
          ) : (
            <form onSubmit={submit} className="grid gap-4 rounded-[24px] bg-white p-6 md:grid-cols-2 md:p-8" noValidate>
              <div>
                <label className="label" htmlFor="c-name">{lang === 'ar' ? 'الاسم' : 'Name'}</label>
                <input id="c-name" className="field" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} autoComplete="name" />
              </div>
              <div>
                <label className="label" htmlFor="c-email">{lang === 'ar' ? 'الإيميل' : 'Email'}</label>
                <input id="c-email" type="email" dir="ltr" className="field" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} autoComplete="email" />
              </div>
              <div>
                <label className="label" htmlFor="c-topic">{lang === 'ar' ? 'الموضوع' : 'Topic'}</label>
                <select id="c-topic" className="field" value={form.topic} onChange={(e) => setForm({ ...form, topic: e.target.value })}>
                  <option value="trip">{lang === 'ar' ? 'استفسار عن رحلة (تجريبي)' : 'Trip inquiry (demo)'}</option>
                  <option value="price">{lang === 'ar' ? 'تصحيح سعر' : 'Price correction'}</option>
                  <option value="photo">{lang === 'ar' ? 'صورة أو معلومة' : 'Photo or info'}</option>
                  <option value="other">{lang === 'ar' ? 'حاجة تانية' : 'Something else'}</option>
                </select>
              </div>
              <div>
                <label className="label" htmlFor="c-dest">{lang === 'ar' ? 'الوجهة (اختياري)' : 'Destination (optional)'}</label>
                <select id="c-dest" className="field" value={form.dest} onChange={(e) => setForm({ ...form, dest: e.target.value })}>
                  <option value="">—</option>
                  {DESTINATIONS.map((d) => <option key={d.slug} value={d.slug}>{tr(d.name)}</option>)}
                </select>
              </div>
              <div className="md:col-span-2">
                <label className="label" htmlFor="c-msg">{lang === 'ar' ? 'رسالتك' : 'Message'}</label>
                <textarea id="c-msg" rows={5} className="field resize-y" value={form.msg} onChange={(e) => setForm({ ...form, msg: e.target.value })} />
              </div>
              <div className="flex flex-wrap items-center justify-between gap-3 md:col-span-2">
                <span className="rounded-full bg-sunset-100 px-3 py-1 text-[12px] font-semibold text-sunset-600">{t('demo')}</span>
                <button className="btn-primary"><Send size={16} />{lang === 'ar' ? 'ابعت الاستفسار' : 'Send inquiry'}</button>
              </div>
            </form>
          )}
        </div>
      </section>
    </>
  );
}
