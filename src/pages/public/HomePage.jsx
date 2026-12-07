import { useEffect, useState } from 'react';
import slide1 from '../../assets/slide1.jpeg';
import slide2 from '../../assets/slide2.jpeg';
import slide3 from '../../assets/slide3.jpeg';
import { ArrowDown, ArrowRight, CheckCircle2, ChevronLeft, ChevronRight, GraduationCap } from 'lucide-react';
import { Link } from 'react-router-dom';
import { contactInfo } from '../../config/site';

const slides = [
  {
    image: slide1,
    alt: 'Comtellion Services NERD registration portal',
    label: 'Your next chapter starts here',
  },
  {
    image: slide2,
    alt: 'NERD academic credential registration',
    label: 'Made for your academic journey',
  },
  {
    image: slide3,
    alt: 'NERD clearance for NYSC',
    label: 'One step closer to graduation',
  },
];

const documents = [
  'A recent passport photograph',
  'A valid means of identification (NIN)',
  'Project certification page or degree certificate',
  'Complete final-year project in PDF or Word format',
];

const applicationStages = [
  ['Received', 'Your details and documents are ready for review.'],
  ['Under review', 'Your documents are checked for completeness.'],
  ['Submitted to NERD', 'Your application is prepared for processing.'],
  ['Clearance ready', 'Your clearance slip is ready to access.'],
];

const faqs = [
  {
    question: 'Is NERD clearance required for NYSC?',
    answer: 'From 2026 Batch A, NERD clearance is required for graduates completing NYSC. Check the latest NYSC and NERD guidance for your batch.',
  },
  {
    question: 'What happens after I complete the application?',
    answer: 'You can review your application details and follow its status in the portal. The current Comtellion portal is a demo: it does not send applications to NERD or process payments.',
  },
  {
    question: 'How long does clearance take?',
    answer: 'Processing times can depend on your documents and NERD. Contact the Comtellion team for current guidance on expected timelines.',
  },
  {
    question: 'What if a document needs to be corrected?',
    answer: 'Make sure your uploads are clear, complete, and in the requested format. Contact Comtellion if you need help understanding a document requirement.',
  },
  {
    question: 'What should I do if I need help or a refund?',
    answer: 'Contact the Comtellion team directly for support and current payment or refund guidance.',
  },
  {
    question: 'Do I need to visit an office?',
    answer: 'You can complete the application form online. Contact the team if you need in-person assistance.',
  },
];

export default function HomePage() {
  const [activeSlide, setActiveSlide] = useState(0);

  useEffect(() => {
    const timer = window.setInterval(() => {
      setActiveSlide((current) => (current + 1) % slides.length);
    }, 5500);

    return () => window.clearInterval(timer);
  }, []);

  const showSlide = (direction) => {
    setActiveSlide((current) => (current + direction + slides.length) % slides.length);
  };

  return (
    <>
      <section className="overflow-hidden bg-[#faf9f5]">
        <div className="mx-auto grid max-w-7xl items-center gap-12 px-4 py-12 sm:px-6 sm:py-16 lg:grid-cols-[0.9fr_1.1fr] lg:px-8 lg:py-20">
          <div className="max-w-xl">
            <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-[#d8e6e3] bg-white px-4 py-2 text-sm font-semibold text-[#176d68]">
              <GraduationCap className="h-4 w-4" />
              Online NERD Clearance.
            </div>
            <h1 className="text-4xl font-extrabold leading-[1.12] tracking-tight text-[#18354b] sm:text-5xl lg:text-[3.55rem]">
              NO NERD, NO NYSC
            </h1>
            <p className="mt-6 max-w-lg text-lg leading-8 text-slate-600">
             From 2026 Batch A, NYSC turns away anyone without a NERD clearance slip. Prepare your application online and follow the steps toward your slip.
            </p>
            <p className="mt-4 text-sm font-semibold text-[#18354b]">
              ₦15,000 for Nigerian institutions <span className="mx-1 text-slate-400">·</span> ₦30,000 for institutions abroad
            </p>
            <div className="mt-8 flex flex-col gap-3 sm:flex-row">
              <Link to="/register" className="inline-flex items-center justify-center gap-2 rounded-lg bg-[#176d68] px-6 py-3.5 text-sm font-bold text-white shadow-sm transition hover:bg-[#125b57]">
                Start your registration
                <ArrowRight className="h-4 w-4" />
              </Link>
              <Link to="/track" className="inline-flex items-center justify-center rounded-lg border border-slate-300 bg-white px-6 py-3.5 text-sm font-bold text-[#18354b] transition hover:border-[#176d68]">
                Track an application
              </Link>
            </div>
            <a href="#process" className="mt-8 inline-flex items-center gap-2 text-sm font-semibold text-slate-500 hover:text-[#176d68]">
              See how it works <ArrowDown className="h-4 w-4" />
            </a>
          </div>

          <div className="relative min-w-0">
            <div className={`relative overflow-hidden rounded-2xl shadow-xl ${activeSlide === 2 ? 'aspect-[16/9] bg-[#f3f6f3] sm:aspect-auto sm:h-[440px]' : 'h-[360px] bg-[#18354b] sm:h-[440px]'}`}>
              {slides.map((slide, index) => (
                <img
                  key={slide.image}
                  src={slide.image}
                  alt={slide.alt}
                  className={`absolute inset-0 h-full w-full transition-opacity duration-700 ${index === 2 ? 'bg-[#f3f6f3] object-contain' : 'object-cover'} ${activeSlide === index ? 'opacity-100' : 'opacity-0'}`}
                  fetchPriority={index === 0 ? 'high' : 'auto'}
                />
              ))}
              {activeSlide !== 2 && (
                <>
                  <div className="absolute inset-0 bg-gradient-to-t from-[#102b3b]/80 via-[#102b3b]/10 to-transparent" />
                  <div className="absolute inset-x-0 bottom-0 flex items-end justify-between gap-4 p-6 text-white sm:p-8">
                    <div>
                      <p className="text-xs font-bold uppercase tracking-[0.18em] text-[#f2d89a]">For NYSC Registration</p>
                      <p className="mt-2 text-xl font-bold sm:text-2xl">{slides[activeSlide].label}</p>
                    </div>
                    <div className="flex shrink-0 gap-2">
                      <button type="button" onClick={() => showSlide(-1)} aria-label="Previous image" className="rounded-full border border-white/50 bg-black/20 p-2.5 transition hover:bg-white/20">
                        <ChevronLeft className="h-5 w-5" />
                      </button>
                      <button type="button" onClick={() => showSlide(1)} aria-label="Next image" className="rounded-full border border-white/50 bg-black/20 p-2.5 transition hover:bg-white/20">
                        <ChevronRight className="h-5 w-5" />
                      </button>
                    </div>
                  </div>
                </>
              )}
              {activeSlide === 2 && (
                <div className="absolute right-4 top-4 flex gap-2 text-white">
                  <button type="button" onClick={() => showSlide(-1)} aria-label="Previous image" className="rounded-full border border-white/50 bg-black/20 p-2.5 transition hover:bg-white/20">
                    <ChevronLeft className="h-5 w-5" />
                  </button>
                  <button type="button" onClick={() => showSlide(1)} aria-label="Next image" className="rounded-full border border-white/50 bg-black/20 p-2.5 transition hover:bg-white/20">
                    <ChevronRight className="h-5 w-5" />
                  </button>
                </div>
              )}
              <div className={`absolute flex gap-1.5 ${activeSlide === 2 ? 'right-28 top-6' : 'right-6 top-6'}`} aria-label={`Image ${activeSlide + 1} of ${slides.length}`}>
                {slides.map((slide, index) => (
                  <button
                    key={slide.image}
                    type="button"
                    onClick={() => setActiveSlide(index)}
                    aria-label={`Show image ${index + 1}`}
                    aria-current={activeSlide === index}
                    className={`h-2 rounded-full transition-all ${activeSlide === index ? 'w-7 bg-white' : 'w-2 bg-white/60 hover:bg-white'}`}
                  />
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      <section aria-label="Application progress" className="bg-white py-10 sm:py-12">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="rounded-2xl border border-slate-200 bg-[#fbfcfa] p-6 shadow-sm sm:p-8">
            <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
              <div>
                <p className="text-sm font-bold uppercase tracking-[0.16em] text-[#176d68]">Your NERD application</p>
                <h2 className="mt-2 text-2xl font-bold tracking-tight text-[#18354b]">Follow every step to your clearance</h2>
              </div>
              <span className="inline-flex w-fit items-center gap-2 rounded-full bg-[#e8f2ef] px-3 py-1.5 text-sm font-semibold text-[#176d68]">
                <span className="h-2 w-2 rounded-full bg-[#176d68]" />
                Progress stages
              </span>
            </div>
            <ol className="mt-7 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {applicationStages.map(([title, description], index) => (
                <li key={title} className="flex gap-3">
                  <span className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-sm font-bold ${index === 0 ? 'bg-[#176d68] text-white' : 'bg-[#e8f2ef] text-[#176d68]'}`}>
                    {index + 1}
                  </span>
                  <div>
                    <h3 className="font-bold text-[#18354b]">{title}</h3>
                    <p className="mt-1 text-sm leading-6 text-slate-600">{description}</p>
                  </div>
                </li>
              ))}
            </ol>
          </div>
        </div>
      </section>

      <section id="process" className="bg-white py-16 sm:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="max-w-2xl">
            <p className="text-sm font-bold uppercase tracking-[0.16em] text-[#176d68]">A straightforward process</p>
            <h2 className="mt-3 text-3xl font-bold tracking-tight text-[#18354b] sm:text-4xl">In Only Three steps.</h2>
            <p className="mt-4 leading-7 text-slate-600">No long queues, no confusing forms, no back and forth.</p>
          </div>
          <div className="mt-10 grid gap-5 md:grid-cols-3">
            {[
              ['01', 'Fill in your details', 'Your personal and academic details, and upload your documents.               Takes about 10 minutes.'],
              ['02', 'Make Payment', '₦15,000 if you studied in Nigeria, ₦30,000 if you studied abroad. No hidden charges.'],
              ['03', 'Track it to your slip', 'We check everything, submit it to NERD for you, and you follow every stage in the app until your slip is ready.'],
            ].map(([number, title, description]) => (
              <article key={number} className="rounded-xl border border-slate-200 bg-[#fbfcfa] p-6">
                <span className="text-sm font-extrabold tracking-widest text-[#c29137]">{number}</span>
                <h3 className="mt-4 text-lg font-bold text-[#18354b]">{title}</h3>
                <p className="mt-2 leading-6 text-slate-600">{description}</p>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="bg-[#f3f6f3] py-16 sm:py-20">
        <div className="mx-auto grid max-w-7xl gap-10 px-4 sm:px-6 md:grid-cols-[0.8fr_1.2fr] lg:px-8">
          <div>
            <p className="text-sm font-bold uppercase tracking-[0.16em] text-[#176d68]">Before you begin</p>
            <h2 className="mt-3 text-3xl font-bold tracking-tight text-[#18354b]">A few things to have ready</h2>
            <p className="mt-4 leading-7 text-slate-600">Gather these documents to make your registration smoother. If you have a question about a requirement, we’re happy to help.</p>
          </div>
          <ul className="grid gap-3 sm:grid-cols-2">
            {documents.map((document) => (
              <li key={document} className="flex items-start gap-3 rounded-lg border border-slate-200/80 bg-white p-4 text-sm font-medium leading-6 text-slate-700">
                <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-[#176d68]" />
                {document}
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section className="bg-white py-16 sm:py-20">
        <div className="mx-auto grid max-w-7xl gap-10 px-4 sm:px-6 lg:grid-cols-[0.9fr_1.1fr] lg:px-8">
          <div>
            <p className="text-sm font-bold uppercase tracking-[0.16em] text-[#176d68]">Pricing</p>
            <h2 className="mt-3 text-3xl font-bold tracking-tight text-[#18354b] sm:text-4xl">Clear pricing. No surprises.</h2>
            <p className="mt-4 leading-7 text-slate-600">The service fee depends on where you studied. Contact our team if you have questions before you begin.</p>
            <div className="mt-7 rounded-2xl border border-slate-200 bg-[#fbfcfa] p-6">
              <p className="text-sm font-semibold text-slate-600">Nigerian institution</p>
              <p className="mt-1 text-4xl font-extrabold tracking-tight text-[#18354b]">₦15,000</p>
              <p className="mt-4 text-xs leading-5 text-slate-500">One payment, for graduates of Nigerian institutions</p>
              <p className="mt-5 border-t border-slate-200 pt-4 text-sm text-slate-600">Studied abroad? The listed service fee is ₦30,000.</p>
              <p className="mt-4 text-xs leading-5 text-slate-500">Start with a ₦5,000 deposit to hold your place.</p>
              <Link to="/register" className="mt-6 inline-flex w-full items-center justify-center gap-2 rounded-lg bg-[#176d68] px-5 py-3 text-sm font-bold text-white transition hover:bg-[#125b57]">
                Start your registration <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
          </div>
          <div className="rounded-2xl bg-[#f3f6f3] p-6 sm:p-8">
            <h3 className="text-lg font-bold text-[#18354b]">What the service is designed to help with</h3>
            <ul className="mt-5 space-y-4">
              {[
                'Preparing your application details and documents',
                'Checking that your uploads are complete and readable',
                'Following application progress',
                'Getting support with questions about the process',
              ].map((item) => (
                <li key={item} className="flex items-start gap-3 text-sm leading-6 text-slate-700">
                  <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-[#176d68]" />
                  {item}
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      <section className="bg-[#f3f6f3] py-16 sm:py-20">
        <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8">
          <div className="text-center">
            <p className="text-sm font-bold uppercase tracking-[0.16em] text-[#176d68]">Questions</p>
            <h2 className="mt-3 text-3xl font-bold tracking-tight text-[#18354b] sm:text-4xl">Questions? We thought so.</h2>
            <p className="mt-4 leading-7 text-slate-600">Answers to common questions about NERD clearance and the application process.</p>
          </div>
          <div className="mt-8 divide-y divide-slate-200 rounded-2xl border border-slate-200 bg-white px-5 sm:px-7">
            {faqs.map(({ question, answer }) => (
              <details key={question} className="group py-5">
                <summary className="flex cursor-pointer list-none items-center justify-between gap-4 font-semibold text-[#18354b] marker:hidden">
                  {question}
                  <span aria-hidden="true" className="text-xl text-[#176d68] transition-transform group-open:rotate-45">+</span>
                </summary>
                <p className="mt-3 max-w-3xl text-sm leading-7 text-slate-600">{answer}</p>
              </details>
            ))}
          </div>
        </div>
      </section>

      <section className="bg-[#18354b] py-12 text-white sm:py-14">
        <div className="mx-auto flex max-w-7xl flex-col gap-6 px-4 sm:px-6 md:flex-row md:items-center md:justify-between lg:px-8">
          <div>
            <p className="text-sm font-semibold text-[#f2d89a]">Comtellion Services</p>
            <h2 className="mt-2 text-2xl font-bold">No NERD, no NYSC. Is your clearance ready?</h2>
            <p className="mt-2 text-sm text-slate-200">Start your application preview or speak with our team for guidance.</p>
          </div>
          <div className="flex flex-col gap-3 sm:flex-row">
            <Link to="/register" className="inline-flex items-center justify-center rounded-lg border border-white/30 px-5 py-3 text-sm font-bold text-white transition hover:bg-white/10">
              Start registration <ArrowRight className="h-4 w-4" />
            </Link>
            <a href={`https://wa.me/${contactInfo.whatsapp.replace(/\D/g, '')}`} className="inline-flex items-center justify-center rounded-lg border border-white/30 px-5 py-3 text-sm font-bold text-white transition hover:bg-white/10">
              Chat on WhatsApp
            </a>
          </div>
        </div>
      </section>
    </>
  );
}
