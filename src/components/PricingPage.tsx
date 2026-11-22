import React, { useState } from 'react';
import { Check, Sparkles, Building2, Phone, Mail, MapPin, Clock, ShieldCheck, HelpCircle, ArrowRight } from 'lucide-react';

interface PricingPageProps {
  onSelectPlanAndStart: (planName: string) => void;
  onNavigate: (route: 'studio' | 'styles' | 'features' | 'pricing') => void;
}

export const PricingPage: React.FC<PricingPageProps> = ({ onSelectPlanAndStart, onNavigate }) => {
  const [billingCycle, setBillingCycle] = useState<'monthly' | 'yearly'>('monthly');

  const plans = [
    {
      name: 'Creator Starter',
      tagline: 'Ideal for independent creators publishing 1–3 short clips a week.',
      price: billingCycle === 'monthly' ? '$0' : '$0',
      period: 'forever free',
      highlight: false,
      features: [
        '100% In-Browser Whisper Neural AI Transcription',
        'Standard 9:16 Vertical, 1:1 Square, & 16:9 Widescreen',
        '10 Core Caption Presets (Hormozi, MrBeast, Minimal)',
        'Full ASS & SRT Subtitle Track Export',
        'Frame-Accurate Video Scrubbing & Canvas Playback',
        'Zero Watermarks Guaranteed'
      ],
      ctaText: 'Use Free Studio'
    },
    {
      name: 'Pro Creator',
      tagline: 'For high-volume creators and editors scaling short-form reach.',
      price: billingCycle === 'monthly' ? '$19' : '$15',
      period: billingCycle === 'monthly' ? 'per month' : 'per month, billed annually',
      highlight: true,
      badge: 'MOST POPULAR',
      features: [
        'Everything in Creator Starter',
        'All 20+ Viral Presets + Custom Font & Styling Builder',
        'Full 11-Skill YouTube Studio Blueprint Engine',
        'Jump-Cut Silence Remover (<0.6s automatic trimming)',
        'Procedural Viral Sound FX Engine (Whoosh, Pop, Thud)',
        '1-Click Multi-Language Translation (ES, FR, DE, HI, JA)',
        'Direct Canvas Caption Drag & Snap Positioning',
        '4K Composite Burned-In MP4 Video Exporter'
      ],
      ctaText: 'Start Pro Creator'
    },
    {
      name: 'Studio & Agency',
      tagline: 'For video production agencies and content teams managing multiple clients.',
      price: billingCycle === 'monthly' ? '$49' : '$39',
      period: billingCycle === 'monthly' ? 'per month' : 'per month, billed annually',
      highlight: false,
      features: [
        'Everything in Pro Creator',
        'Multi-Seat Team Workspace & History State Cloud Sync',
        'Batch Video Processing & Priority Audio Transcribing',
        'Custom Agency Watermark & Branding Ingestion',
        'Custom Webhook Integration for Automated Video Pipelines',
        'Dedicated Creative Technologist Support & 99.9% SLA'
      ],
      ctaText: 'Contact Enterprise Team'
    }
  ];

  const faqs = [
    {
      q: 'Does BrownieAI upload my raw video footage to external cloud servers?',
      a: 'No. BrownieAI Studio executes transcription, audio waveform extraction, and canvas rendering directly in your local browser using WebGPU and client-side WASM. Your confidential footage never leaves your workstation.'
    },
    {
      q: 'Can I export subtitles for Adobe Premiere Pro, DaVinci Resolve, or CapCut?',
      a: 'Yes. You can export industry-standard SRT subtitles as well as Advanced SubStation Alpha (.ass) files, which preserve custom font families, colors, bounce animations, and word-by-word karaoke timing.'
    },
    {
      q: 'Are there any export watermarks on the free tier?',
      a: 'Never. BrownieAI Studio exports clean, high-resolution videos and subtitle files with zero watermarks across all tiers.'
    },
    {
      q: 'What is the 11-Skill YouTube Studio feature?',
      a: 'It is an integrated AI suite based on 11 specialized agent skills (Hook Evaluation, Packaging & Thumbnails, Shorts Cut, Description Chapters, Search SEO, Pacing, Retention Safeguards, Comment Triage, Virality Formulas, Content Calendar, and Pre-Flight Publishing Audit).'
    }
  ];

  return (
    <div className="space-y-12 py-2">
      {/* Page Hero with Single Clear H1 */}
      <div className="text-center max-w-4xl mx-auto space-y-4">
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#F5E500]/15 border border-[#F5E500]/30 text-[#F5E500] text-xs font-bold">
          <Sparkles className="h-3.5 w-3.5" />
          <span>Simple, Transparent Pricing</span>
        </div>
        <h1 className="text-3xl sm:text-4xl md:text-5xl font-black text-[#FFF0D5] tracking-tight leading-tight">
          BrownieAI Studio Pricing &amp; Enterprise Creator Plans
        </h1>
        <p className="text-sm sm:text-base text-[#FFF0D5]/70 max-w-2xl mx-auto leading-relaxed">
          Unleash viral short-form reach with client-side AI. Zero cloud server queues, unlimited frame-accurate edits, and instant exports.
        </p>

        {/* Monthly / Annual Billing Toggle */}
        <div className="flex items-center justify-center gap-3 pt-3">
          <span className={`text-xs font-bold ${billingCycle === 'monthly' ? 'text-[#FFF0D5]' : 'text-[#FFF0D5]/50'}`}>
            Monthly Billing
          </span>
          <button
            onClick={() => setBillingCycle(billingCycle === 'monthly' ? 'yearly' : 'monthly')}
            className="w-12 h-6 bg-[#042845] rounded-full p-1 border border-[#FFF0D5]/20 transition-colors relative"
            aria-label="Toggle annual billing discount"
          >
            <div
              className={`w-4 h-4 rounded-full bg-[#F5E500] transition-transform ${
                billingCycle === 'yearly' ? 'translate-x-6' : 'translate-x-0'
              }`}
            />
          </button>
          <div className="flex items-center gap-1.5">
            <span className={`text-xs font-bold ${billingCycle === 'yearly' ? 'text-[#FFF0D5]' : 'text-[#FFF0D5]/50'}`}>
              Annual Billing
            </span>
            <span className="text-[10px] bg-[#F5E500]/20 text-[#F5E500] px-2 py-0.5 rounded-full font-black border border-[#F5E500]/40">
              Save 20%
            </span>
          </div>
        </div>
      </div>

      {/* Pricing Cards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 max-w-6xl mx-auto">
        {plans.map((p) => (
          <div
            key={p.name}
            className={`relative rounded-2xl p-6 sm:p-8 flex flex-col justify-between transition-all duration-200 ${
              p.highlight
                ? 'bg-[#053A63] border-2 border-[#F5E500] shadow-2xl shadow-[#F5E500]/20 scale-100 md:scale-[1.03]'
                : 'bg-[#053A63]/80 border border-[#FFF0D5]/15 hover:border-[#F5E500]/40'
            }`}
          >
            {p.badge && (
              <div className="absolute -top-3 left-1/2 -translate-x-1/2 px-3 py-1 bg-[#F5E500] text-[#07518A] text-[10px] font-black uppercase rounded-full shadow-md tracking-wider">
                {p.badge}
              </div>
            )}

            <div className="space-y-4">
              <div>
                <h3 className="text-xl font-black text-[#FFF0D5]">{p.name}</h3>
                <p className="text-xs text-[#FFF0D5]/70 mt-1 min-h-[32px]">{p.tagline}</p>
              </div>

              <div className="flex items-baseline gap-1 pt-2 border-t border-[#FFF0D5]/15">
                <span className="text-4xl sm:text-5xl font-black text-[#F5E500]">{p.price}</span>
                <span className="text-xs text-[#FFF0D5]/70 font-medium">/{p.period}</span>
              </div>

              <ul className="space-y-2.5 pt-4 text-xs text-[#FFF0D5]/90">
                {p.features.map((f, i) => (
                  <li key={i} className="flex items-start gap-2">
                    <Check className="h-4 w-4 text-[#F5E500] shrink-0 mt-0.5" />
                    <span>{f}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="pt-6 mt-6 border-t border-[#FFF0D5]/15">
              <button
                onClick={() => onSelectPlanAndStart(p.name)}
                className={`w-full py-2.5 rounded-xl font-black text-xs transition-all ${
                  p.highlight
                    ? 'bg-[#F5E500] hover:bg-[#FFE600] text-[#07518A] shadow-lg shadow-[#F5E500]/30 hover:scale-[1.02]'
                    : 'bg-white/10 hover:bg-white/20 text-[#FFF0D5] border border-[#FFF0D5]/20'
                }`}
              >
                {p.ctaText} →
              </button>
            </div>
          </div>
        ))}
      </div>

      {/* Featured Custom Visual Photo Showcase: Headquarters & Lab */}
      <div className="max-w-5xl mx-auto rounded-2xl overflow-hidden border border-[#FFF0D5]/15 shadow-2xl bg-[#042845] p-2">
        <img
          src="/images/business-hq-photo.png"
          alt="BrownieAI Creative Technologies LLC San Francisco headquarters and video production studio lab"
          className="w-full h-auto rounded-xl object-cover max-h-[380px]"
          loading="eager"
        />
      </div>

      {/* Local Business & Corporate Identity Section */}
      <div className="bg-[#053A63] border border-[#FFF0D5]/15 rounded-2xl p-6 sm:p-8 max-w-5xl mx-auto space-y-6 shadow-xl">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 border-b border-[#FFF0D5]/15 pb-5">
          <div className="flex items-center gap-3">
            <div className="h-10 w-10 rounded-xl bg-[#F5E500]/20 text-[#F5E500] flex items-center justify-center text-xl">
              <Building2 className="h-5 w-5" />
            </div>
            <div>
              <h2 className="text-lg font-black text-[#FFF0D5]">BrownieAI Creative Technologies LLC</h2>
              <p className="text-xs text-[#FFF0D5]/70">Headquarters, Creative Engineering &amp; Client Solutions</p>
            </div>
          </div>
          <span className="text-xs px-3 py-1 rounded-full bg-[#F5E500]/15 text-[#F5E500] border border-[#F5E500]/30 font-bold">
            Registered LLC · San Francisco, CA
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 text-xs text-[#FFF0D5]/80">
          <div className="space-y-3">
            <div className="flex items-start gap-2.5">
              <MapPin className="h-4 w-4 text-[#F5E500] shrink-0 mt-0.5" />
              <div>
                <strong className="text-[#FFF0D5] block font-bold">Corporate Address:</strong>
                <span>548 Market St, Suite 3410, San Francisco, CA 94104, United States</span>
              </div>
            </div>

            <div className="flex items-start gap-2.5">
              <Clock className="h-4 w-4 text-[#F5E500] shrink-0 mt-0.5" />
              <div>
                <strong className="text-white block font-semibold">Operating Hours:</strong>
                <span>Monday – Friday: 9:00 AM – 6:00 PM PST (Support: 24/7 via Discord)</span>
              </div>
            </div>
          </div>

          <div className="space-y-3">
            <div className="flex items-start gap-2.5">
              <Phone className="h-4 w-4 text-amber-400 shrink-0 mt-0.5" />
              <div>
                <strong className="text-white block font-semibold">Telephone Inquiries:</strong>
                <a href="tel:+14158905520" className="text-amber-400 hover:underline">
                  +1 (415) 890-5520
                </a>
              </div>
            </div>

            <div className="flex items-start gap-2.5">
              <Mail className="h-4 w-4 text-amber-400 shrink-0 mt-0.5" />
              <div>
                <strong className="text-white block font-semibold">Official Inquiries:</strong>
                <a href="mailto:contact@brownieai.studio" className="text-amber-400 hover:underline">
                  contact@brownieai.studio
                </a>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* FAQ Section */}
      <div className="max-w-4xl mx-auto space-y-6">
        <div className="text-center space-y-2">
          <h2 className="text-2xl font-bold text-white">Frequently Asked Questions</h2>
          <p className="text-xs text-zinc-400">Everything you need to know about processing, privacy, and exports.</p>
        </div>

        <div className="space-y-3">
          {faqs.map((f, i) => (
            <div key={i} className="bg-[#121419] border border-white/10 rounded-xl p-4 space-y-1.5">
              <h4 className="text-sm font-bold text-white flex items-center gap-2">
                <HelpCircle className="h-4 w-4 text-amber-400 shrink-0" />
                <span>{f.q}</span>
              </h4>
              <p className="text-xs text-zinc-400 leading-relaxed pl-6">{f.a}</p>
            </div>
          ))}
        </div>
      </div>

      {/* Internal Navigation Bar */}
      <div className="text-center pt-4 border-t border-white/10 flex items-center justify-center gap-3">
        <button
          onClick={() => onNavigate('studio')}
          className="px-5 py-2.5 bg-amber-500 hover:bg-amber-400 text-black font-bold text-xs rounded-xl shadow-md transition-all"
        >
          Open Video Studio →
        </button>
        <button
          onClick={() => onNavigate('styles')}
          className="px-5 py-2.5 bg-white/10 hover:bg-white/20 text-white font-semibold text-xs rounded-xl border border-white/10 transition-all"
        >
          Explore Caption Styles →
        </button>
      </div>
    </div>
  );
};
