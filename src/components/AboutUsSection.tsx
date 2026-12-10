import React from 'react';
import { ArrowLeft, ArrowRight, BookOpen, Building2, Heart, HeartHandshake, Award, MapPin } from 'lucide-react';
import { useContent } from '../context/ContentContext';
import { TrustLogo } from './TrustLogo';
import { IMAGES, applyImageFallback } from '../assets/images';

interface AboutUsSectionProps {
  mode?: 'section' | 'page';
  onOpenAboutPage?: () => void;
  onBackHome?: (targetSectionId?: string) => void;
  onOpenDonate?: () => void;
  onOpenMembership?: () => void;
}

const SCOPE_AREAS = [
  {
    number: '01',
    title: 'Homes for Orphans & Widows',
    detail: 'Dedicated residential sanctuaries of care, shelter, nutrition, and dignified upbringing.',
    targetId: 'orphanage-widows-building',
  },
  {
    number: '02',
    title: 'Education',
    detail: 'Scholarships, stipends, digital learning hubs, and school supplies for underprivileged youth.',
    targetId: 'pillars',
  },
  {
    number: '03',
    title: 'Healthcare',
    detail: 'Mobile medical camps, free primary treatment, maternal support, and surgical grants.',
    targetId: 'pillars',
  },
  {
    number: '04',
    title: 'Blood Donation',
    detail: 'Voluntary blood donor mobilization and emergency hospital response networks across districts.',
    targetId: 'volunteer',
  },
  {
    number: '05',
    title: 'Poverty Relief',
    detail: 'Monthly food rations, winter warmth drives, and sustainable self-reliance assistance.',
    targetId: 'donations',
  },
  {
    number: '06',
    title: 'Human Rights & More',
    detail: 'Standing beside the vulnerable with compassion, legal advocacy, dignity, and respect for all.',
    targetId: 'pillars',
  },
];

export const AboutUsSection: React.FC<AboutUsSectionProps> = ({
  mode = 'section',
  onOpenAboutPage,
  onBackHome,
  onOpenDonate,
  onOpenMembership,
}) => {
  const { content } = useContent();
  const isStandalonePage = mode === 'page';

  const handleNavigateSection = (targetId: string) => {
    if (isStandalonePage && onBackHome) {
      onBackHome(targetId);
      return;
    }
    const el = document.getElementById(targetId);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth' });
    }
  };

  return (
    <section
      id="about-us"
      className={`bg-[#FBF9F5] border-b border-stone-200 ${
        isStandalonePage ? 'py-10 sm:py-16 min-h-[75vh]' : 'py-16 sm:py-24'
      }`}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Top Breadcrumb Bar for Standalone Page Mode */}
        {isStandalonePage && onBackHome && (
          <div className="mb-8 pb-4 border-b border-stone-200 flex flex-wrap items-center justify-between gap-4">
            <button
              type="button"
              onClick={() => onBackHome()}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-white hover:bg-stone-100 text-stone-800 border border-stone-300 text-xs sm:text-sm font-semibold transition-colors whitespace-nowrap shrink-0"
            >
              <ArrowLeft className="w-4 h-4 text-emerald-800" />
              <span>Back to Home</span>
            </button>

            <div className="flex items-center gap-2 text-xs text-stone-500 font-sans">
              <button
                type="button"
                onClick={() => onBackHome()}
                className="hover:text-emerald-900 underline-offset-4 hover:underline"
              >
                Home
              </button>
              <span aria-hidden="true">/</span>
              <span className="font-semibold text-stone-800">About Us</span>
            </div>
          </div>
        )}

        {/* Editorial Masthead Header */}
        <div className="max-w-4xl mb-10 sm:mb-14">
          <div className="flex flex-wrap items-center gap-2 text-xs text-stone-500 font-sans tracking-wide mb-3">
            <span className="font-semibold text-emerald-900">Institutional Heritage</span>
            <span aria-hidden="true">·</span>
            <span>Founded {content.general.establishedYear || '2026'}</span>
            <span aria-hidden="true">·</span>
            <span className="font-mono tabular-nums text-stone-700">
              Reg. No. {content.general.regNumber || content.general.trustDeedReg || 'ACT-08'}
            </span>
            <span aria-hidden="true">·</span>
            <span>Chalkshutrapur, Bogura</span>
          </div>

          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-6 border-b border-stone-300/80">
            <div>
              <h1
                className={`font-serif font-bold text-stone-900 tracking-tight text-balance ${
                  isStandalonePage ? 'text-3xl sm:text-4xl lg:text-5xl' : 'text-2xl sm:text-3xl lg:text-4xl'
                }`}
              >
                About Us
              </h1>
              <p className="mt-2 text-sm sm:text-base text-stone-600 font-sans max-w-2xl">
                The founding story, guiding philosophy, and humanitarian pledge of {content.general.trustName}.
              </p>
            </div>

            {!isStandalonePage && onOpenAboutPage && (
              <button
                type="button"
                onClick={onOpenAboutPage}
                className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-white hover:bg-emerald-50 text-emerald-900 border border-stone-300 hover:border-emerald-700/50 text-xs sm:text-sm font-semibold transition-colors whitespace-nowrap shrink-0 self-start sm:self-end"
              >
                <BookOpen className="w-4 h-4 text-emerald-800" />
                <span>Open About Us Page</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            )}
          </div>
        </div>

        {/* Asymmetric Editorial Composition: 7-col Narrative / 5-col Institutional Dossier */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-start">
          {/* Left 7 Columns: Founding Narrative */}
          <div className="lg:col-span-7 space-y-6">
            <article className="bg-white rounded-2xl p-6 sm:p-8 lg:p-10 border border-stone-200 space-y-6 max-w-prose lg:max-w-none">
              <p className="text-base sm:text-lg text-stone-800 leading-relaxed font-sans first-letter:text-5xl first-letter:font-serif first-letter:font-bold first-letter:text-emerald-900 first-letter:float-left first-letter:mr-3 first-letter:mt-1 first-letter:leading-none">
                Afzal Charitable Trust (Reg. No. ACT-08) was founded in 2026 by{' '}
                <strong className="font-semibold text-stone-900">Sultana Begum</strong>, wife of the late{' '}
                <strong className="font-semibold text-stone-900">Afzal Hossain Talukder</strong>. He was a freedom
                fighter and a helping hand to his community. Though she was a housewife, she was inspired by her
                husband&apos;s example to stand beside the poor and needy.
              </p>

              <p className="text-base sm:text-lg text-stone-700 leading-relaxed font-sans">
                She believes that not everyone on this earth is complete, and there are many we cannot reach. This
                Trust is a small step toward them, to share love, compassion, dignity and respect with all. She also
                holds that knowing ourselves helps us understand others.
              </p>

              <p className="text-base sm:text-lg text-stone-700 leading-relaxed font-sans">
                Based in <strong className="font-semibold text-stone-900">Chalkshutrapur, Bogura</strong>, we are
                working toward homes for orphans and widows. Alhamdulillah, we are moving steadily toward our vision.
                Our work also covers education, healthcare, blood donation, poverty relief, human rights and more.
              </p>

              {/* Pull Quote with Top/Bottom Hairline Dividers */}
              <blockquote className="my-8 py-6 border-y border-stone-200 text-center px-2 sm:px-6">
                <p className="font-serif italic text-xl sm:text-2xl text-emerald-950 leading-snug text-balance">
                  &ldquo;Know yourself and learn from others. It will help us to share our love and care.&rdquo;
                </p>
                <footer className="mt-3 text-xs text-stone-500 font-sans tracking-wide">
                  Founding Ethos · Sultana Begum · {content.general.trustName}
                </footer>
              </blockquote>

              {/* Practical Action Links */}
              <div className="pt-2 flex flex-wrap items-center gap-3">
                <button
                  type="button"
                  onClick={() => handleNavigateSection('orphanage-widows-building')}
                  className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-emerald-800 hover:bg-emerald-900 text-white text-xs sm:text-sm font-semibold transition-colors whitespace-nowrap shrink-0"
                >
                  <Building2 className="w-4 h-4 text-amber-300" />
                  <span>Orphans &amp; Widows Home</span>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    if (isStandalonePage && onBackHome) {
                      onBackHome('donations');
                    } else if (onOpenDonate) {
                      onOpenDonate();
                    } else {
                      handleNavigateSection('donations');
                    }
                  }}
                  className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-white hover:bg-stone-50 text-stone-800 border border-stone-300 text-xs sm:text-sm font-semibold transition-colors whitespace-nowrap shrink-0"
                >
                  <Heart className="w-4 h-4 text-rose-600" />
                  <span>Support Our Work</span>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    if (isStandalonePage && onBackHome) {
                      onBackHome('membership');
                    } else if (onOpenMembership) {
                      onOpenMembership();
                    } else {
                      handleNavigateSection('membership');
                    }
                  }}
                  className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-amber-300 hover:bg-amber-400 text-stone-950 border border-amber-400 text-xs sm:text-sm font-semibold transition-colors whitespace-nowrap shrink-0"
                >
                  <Award className="w-4 h-4 text-emerald-950" />
                  <span>Membership (৳250)</span>
                </button>
              </div>
            </article>
          </div>

          {/* Right 5 Columns: Archival Image + Institutional Record Definition List */}
          <aside className="lg:col-span-5 space-y-6">
            {/* Editorial Visual Frame */}
            <figure className="bg-white rounded-2xl overflow-hidden border border-stone-200">
              <div className="relative aspect-4/3 bg-stone-100 overflow-hidden">
                <img
                  src={IMAGES.orphanageWidowsBuilding}
                  alt="Afzal Charitable Trust vision for safe sanctuary homes for orphans and widows"
                  referrerPolicy="no-referrer"
                  onError={(e) => applyImageFallback(e.currentTarget, IMAGES.heroHumanitarianBangladesh)}
                  className="w-full h-full object-cover object-center"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/25 to-transparent pointer-events-none" />
                <div className="absolute bottom-0 left-0 right-0 p-4 text-white">
                  <div className="text-xs font-sans text-amber-300 font-semibold">
                    In Memory of Freedom Fighter Afzal Hossain Talukder
                  </div>
                  <div className="text-xs text-stone-100 mt-0.5">
                    Working toward permanent homes for orphans and widows from Chalkshutrapur, Bogura
                  </div>
                </div>
              </div>
              <figcaption className="px-4 py-3 text-xs font-serif italic text-stone-500 border-t border-stone-200">
                Fig. 1 — Sanctuary vision for orphaned children and widowed mothers across Bangladesh.
              </figcaption>
            </figure>

            {/* Institutional Dossier Definition List */}
            <div className="bg-white rounded-2xl p-6 border border-stone-200">
              <div className="flex items-center justify-between pb-4 mb-4 border-b border-stone-200">
                <div>
                  <div className="text-xs text-stone-500 font-sans">Trust Record</div>
                  <h2 className="font-serif font-bold text-lg text-stone-900">
                    Founding Charter Summary
                  </h2>
                </div>
                <TrustLogo size="sm" variant="seal" />
              </div>

              <dl className="divide-y divide-stone-100 text-xs sm:text-sm">
                <div className="py-3 flex flex-col sm:flex-row sm:justify-between gap-1">
                  <dt className="text-stone-500 font-medium">Trust Name</dt>
                  <dd className="font-semibold text-stone-900 sm:text-right">{content.general.trustName}</dd>
                </div>
                <div className="py-3 flex flex-col sm:flex-row sm:justify-between gap-1">
                  <dt className="text-stone-500 font-medium">Registration No.</dt>
                  <dd className="font-mono font-bold text-emerald-900 tabular-nums sm:text-right">
                    {content.general.regNumber || content.general.trustDeedReg || 'ACT-08'}
                  </dd>
                </div>
                <div className="py-3 flex flex-col sm:flex-row sm:justify-between gap-1">
                  <dt className="text-stone-500 font-medium">Founded</dt>
                  <dd className="font-semibold text-stone-900 tabular-nums sm:text-right">
                    {content.general.establishedYear || '2026'}
                  </dd>
                </div>
                <div className="py-3 flex flex-col sm:flex-row sm:justify-between gap-1">
                  <dt className="text-stone-500 font-medium">Founder</dt>
                  <dd className="font-semibold text-stone-900 sm:text-right">Sultana Begum</dd>
                </div>
                <div className="py-3 flex flex-col sm:flex-row sm:justify-between gap-1">
                  <dt className="text-stone-500 font-medium">Dedicated In Honor Of</dt>
                  <dd className="font-semibold text-stone-900 sm:text-right">
                    Late Afzal Hossain Talukder (Freedom Fighter)
                  </dd>
                </div>
                <div className="py-3 flex flex-col sm:flex-row sm:justify-between gap-1">
                  <dt className="text-stone-500 font-medium">Base Location</dt>
                  <dd className="font-semibold text-stone-900 sm:text-right flex items-center sm:justify-end gap-1">
                    <MapPin className="w-3.5 h-3.5 text-emerald-800 shrink-0" />
                    <span>Chalkshutrapur, Bogura</span>
                  </dd>
                </div>
              </dl>
            </div>
          </aside>
        </div>

        {/* Fields of Service Grid */}
        <div className="mt-12 sm:mt-16 pt-10 border-t border-stone-200">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
            <div>
              <span className="text-xs font-semibold text-emerald-900 tracking-wide block mb-1">
                Fields of Compassion
              </span>
              <h2 className="font-serif font-bold text-xl sm:text-2xl text-stone-900">
                Our Core Areas of Humanitarian Work
              </h2>
            </div>

            <button
              type="button"
              onClick={() => handleNavigateSection('volunteer')}
              className="inline-flex items-center gap-1.5 text-xs sm:text-sm font-semibold text-emerald-900 hover:text-emerald-950 hover:underline underline-offset-4 whitespace-nowrap shrink-0 self-start sm:self-end"
            >
              <HeartHandshake className="w-4 h-4" />
              <span>Join Our Volunteer Corps</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {SCOPE_AREAS.map((area) => (
              <button
                key={area.number}
                type="button"
                onClick={() => handleNavigateSection(area.targetId)}
                className="text-left bg-white hover:bg-stone-50/80 rounded-2xl p-5 border border-stone-200 hover:border-emerald-700/50 transition-colors flex flex-col justify-between group"
              >
                <div>
                  <div className="flex items-center justify-between mb-2 text-xs text-stone-500 font-mono tabular-nums">
                    <span>{area.number}</span>
                    <ArrowRight className="w-3.5 h-3.5 text-stone-400 group-hover:text-emerald-800 group-hover:translate-x-0.5 transition-transform" />
                  </div>
                  <h3 className="font-serif font-bold text-base sm:text-lg text-stone-900 group-hover:text-emerald-950 mb-1.5">
                    {area.title}
                  </h3>
                  <p className="text-xs sm:text-sm text-stone-600 leading-relaxed font-sans">
                    {area.detail}
                  </p>
                </div>
              </button>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
};
