import React, { useState, useEffect } from 'react';
import { 
  Users, 
  HeartHandshake, 
  CheckCircle2, 
  Award, 
  ShieldCheck, 
  Printer, 
  Share2, 
  GraduationCap,
  HeartPulse,
  HandCoins,
  ShieldAlert,
  Home,
  Droplet,
  Landmark,
  Megaphone,
  Leaf,
  Laptop,
  Globe,
  HandHeart,
  Compass,
  TrendingUp,
  QrCode,
  Maximize2,
  Music,
  Trophy,
  Scale
} from 'lucide-react';
import confetti from 'canvas-confetti';
import { VolunteerRegistration } from '../types';
import { TRUST_NAME, bangladeshDistricts } from '../data/mockData';
import { generateQrDataUrl } from '../utils/qrGenerator';
import { TrustLogo } from './TrustLogo';
import { useContent } from '../context/ContentContext';

interface VolunteerSectionProps {
  onOpenShare: (title: string, text: string) => void;
}

export const VolunteerSection: React.FC<VolunteerSectionProps> = ({ onOpenShare }) => {
  const { addVolunteerRecord, volunteers, getNextVolunteerId } = useContent();
  // 19 Core Areas of Action (Trust Pillars)
  const FOCUS_AREAS = [
    {
      id: 'education-scholarships',
      pillarNo: '01',
      label: 'Education, Research and Scholarships',
      category: 'Education',
      icon: GraduationCap,
      description: 'Stipends, rural digital library kits, scientific research grants, and mentoring for disadvantaged students.'
    },
    {
      id: 'medical-healthcare',
      pillarNo: '02',
      label: 'Medical and Healthcare Assistance',
      category: 'Health',
      icon: HeartPulse,
      description: 'Free clinic outreach, specialist doctor camps, cataract surgery sponsorships, and emergency medicines.'
    },
    {
      id: 'poverty-relief',
      pillarNo: '03',
      label: 'Poverty Relief',
      category: 'Welfare',
      icon: HandCoins,
      description: 'Direct family dry food hampers, seasonal flood response dry packs, and micro-livelihood equipment.'
    },
    {
      id: 'vulnerable-persons',
      pillarNo: '04',
      label: 'Assistance to Vulnerable Persons',
      category: 'Welfare',
      icon: ShieldAlert,
      description: 'Assistive devices, wheelchair distribution, rehabilitation for neglected widows, and river erosion victims.'
    },
    {
      id: 'old-age-orphanage',
      pillarNo: '05',
      label: 'Old Age Home and Orphanage Initiatives',
      category: 'Welfare',
      icon: Home,
      description: 'Loving residential shelter, nutrition, healthcare, and schooling for 80 orphans and 50 destitute widows.'
    },
    {
      id: 'public-utility',
      pillarNo: '06',
      label: 'Charitable and General Public Utility',
      category: 'Welfare',
      icon: Droplet,
      description: 'Arsenic-free deep tube-wells, community water filtration plants, and rural public sanitation blocks.'
    },
    {
      id: 'fundraising-endowments',
      pillarNo: '07',
      label: 'Fundraising, Property and Endowments',
      category: 'Global & Society',
      icon: Landmark,
      description: 'Ethical endowment administration, Waqf stewardship, transparent donor relations, and audited compliance.'
    },
    {
      id: 'citizen-journalism',
      pillarNo: '08',
      label: 'Citizen Journalism',
      category: 'Global & Society',
      icon: Megaphone,
      description: 'Empowering grassroots youth and community voices to report local social challenges and rights violations.'
    },
    {
      id: 'environmental-awareness',
      pillarNo: '09',
      label: 'Environmental Awareness',
      category: 'Welfare',
      icon: Leaf,
      description: 'Coastal mangrove tree planting drives, plastic reduction campaigns, river cleaning, and school eco-clubs.'
    },
    {
      id: 'digital-learning-security',
      pillarNo: '10',
      label: 'Digital Learning and Security',
      category: 'Education',
      icon: Laptop,
      description: 'Solar-powered coding hubs, cybersecurity awareness workshops, freelance skills, and women-in-tech training.'
    },
    {
      id: 'third-gender-initiatives',
      pillarNo: '11',
      label: 'Third gender or Transgender Initiatives',
      category: 'Empowerment',
      icon: Users,
      description: 'Social inclusion circles, dignity stipends, tailoring apprenticeships, and equal healthcare access.'
    },
    {
      id: 'national-international-collab',
      pillarNo: '12',
      label: 'National and International Collaboration',
      category: 'Global & Society',
      icon: Globe,
      description: 'Alliances with Bangladeshi diaspora philanthropists, international NGOs, and domestic medical colleges.'
    },
    {
      id: 'volunteering',
      pillarNo: '13',
      label: 'Volunteering',
      category: 'Empowerment',
      icon: HandHeart,
      description: 'Rapid emergency disaster mobilization, blood donation drives, and grassroots relief coordination brigades.'
    },
    {
      id: 'drug-awareness',
      pillarNo: '14',
      label: 'Advocacy and awareness against drugs',
      category: 'Health',
      icon: ShieldCheck,
      description: 'Anti-substance school seminars, youth sports tournaments, psychological counseling, and rehab support.'
    },
    {
      id: 'beyond-borders',
      pillarNo: '15',
      label: 'Beyond Borders',
      category: 'Global & Society',
      icon: Compass,
      description: 'Cross-border humanitarian emergency solidarity, infant nutrition, and blankets for refugee populations.'
    },
    {
      id: 'social-enterprise',
      pillarNo: '16',
      label: 'Social Enterprise Development',
      category: 'Empowerment',
      icon: TrendingUp,
      description: 'Nakshi kantha embroidery cooperatives, rural organic poultry farms, and women micro-ventures.'
    },
    {
      id: 'cultural-instrumental-training',
      pillarNo: '17',
      label: 'Cultural Activities and Instrumental Training',
      category: 'Empowerment',
      icon: Music,
      description: 'Community academies for folk music, classical instruments, heritage arts, and creative youth theater.'
    },
    {
      id: 'sports-physical-wellness',
      pillarNo: '18',
      label: 'Sports, Physical Health and Wellness',
      category: 'Health',
      icon: Trophy,
      description: 'Grassroots athletics, regional youth leagues, physical fitness education, and preventive wellness camps.'
    },
    {
      id: 'human-rights-legal-aid',
      pillarNo: '19',
      label: 'Human Rights and Legal Aid Framework',
      category: 'Global & Society',
      icon: Scale,
      description: 'Pro-bono legal clinics, widow and inheritance rights protection, mediation, and civic rights literacy.'
    }
  ];

  // Expertise Categories
  const EXPERTISE_OPTIONS = [
    'Physician / Doctor (MBBS / Specialist)',
    'Nurse / Paramedic / Healthcare Worker',
    'School Teacher / College Professor / Educator',
    'Civil / Structural / Water Resource Engineer',
    'Software Engineer / IT & Digital Media Specialist',
    'Lawyer / Legal Researcher / Paralegal',
    'Psychologist / Mental Health Counselor',
    'Disaster & Emergency First Responder',
    'University / College Student',
    'Business / Operations / Logistics Manager',
    'Community Leader / Dedicated Social Worker',
    'Other Specialized Field'
  ];

  // Form State
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [district, setDistrict] = useState('Dhaka');
  const [primaryExpertise, setPrimaryExpertise] = useState(EXPERTISE_OPTIONS[0]);
  const [secondarySkills, setSecondarySkills] = useState('');
  const [selectedFocusAreas, setSelectedFocusAreas] = useState<string[]>([FOCUS_AREAS[0].id, FOCUS_AREAS[1].id]);
  const [pillarFilter, setPillarFilter] = useState<'All' | 'Education' | 'Health' | 'Welfare' | 'Empowerment' | 'Global & Society'>('All');
  const [availability, setAvailability] = useState<'Weekends Only' | 'Emergency / Rapid Deployment' | 'Flexible Weekdays' | 'Remote / Digital Only'>('Weekends Only');
  const [motivationNote, setMotivationNote] = useState('');
  const [agreedToCharter, setAgreedToCharter] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);

  // Issued Pass
  const [issuedVolunteer, setIssuedVolunteer] = useState<VolunteerRegistration | null>(null);
  const [volunteerQrUrl, setVolunteerQrUrl] = useState<string>('');

  // Section Volunteer Signup QR Code
  const [signupQrUrl, setSignupQrUrl] = useState<string>('');
  const [showFlyerModal, setShowFlyerModal] = useState<boolean>(false);

  useEffect(() => {
    let active = true;
    generateQrDataUrl('https://afzalcharitabletrust.org/#volunteer', 280)
      .then((url) => {
        if (active) setSignupQrUrl(url);
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, []);

  // Recent volunteers registered in current session
  const [recentCorps, setRecentCorps] = useState<VolunteerRegistration[]>([]);

  const toggleFocusArea = (id: string) => {
    if (selectedFocusAreas.includes(id)) {
      if (selectedFocusAreas.length > 1) {
        setSelectedFocusAreas(selectedFocusAreas.filter(a => a !== id));
      }
    } else {
      setSelectedFocusAreas([...selectedFocusAreas, id]);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isSubmitting) return;

    const cleanName = fullName.trim();
    const cleanEmail = email.trim();
    const cleanPhone = phone.trim();

    if (cleanName.length < 2) {
      setFormError('Please enter your full name (at least 2 characters).');
      return;
    }
    if (cleanEmail.length < 5 || !cleanEmail.includes('@')) {
      setFormError('Please enter a valid email address.');
      return;
    }
    if (cleanPhone.length < 6) {
      setFormError('Please enter a valid mobile phone number (at least 6 digits).');
      return;
    }
    if (!agreedToCharter || selectedFocusAreas.length === 0) {
      setFormError('Please select at least one focus area and accept the Humanitarian Charter.');
      return;
    }

    setFormError(null);
    setIsSubmitting(true);
    const volId = getNextVolunteerId();
    let qr = '';
    try {
      qr = await generateQrDataUrl(`https://afzalcharitabletrust.org/volunteer/verify/${volId}`, 160);
    } catch {
      qr = '';
    }

    const selectedAreaLabels = selectedFocusAreas.map(id => {
      const found = FOCUS_AREAS.find(f => f.id === id);
      return found ? found.label : id;
    });

    window.setTimeout(() => {
      const newVolunteer: VolunteerRegistration = {
        volunteerId: volId,
        fullName: cleanName,
        email: cleanEmail,
        phone: cleanPhone,
        district,
        primaryExpertise,
        secondarySkills: secondarySkills.trim() || undefined,
        selectedFocusAreas: selectedAreaLabels,
        availability,
        motivationNote: motivationNote.trim() || undefined,
        joinedDate: new Date().toLocaleDateString('en-US', { month: 'long', year: 'numeric' })
      };

      setRecentCorps(prev => [newVolunteer, ...prev]);
      setVolunteerQrUrl(qr);
      setIssuedVolunteer(newVolunteer);
      addVolunteerRecord(newVolunteer).then(async (resolved) => {
        if (resolved.volunteerId !== newVolunteer.volunteerId) {
          setRecentCorps(prev =>
            prev.map(v => v.volunteerId === newVolunteer.volunteerId ? resolved : v)
          );
          setIssuedVolunteer(prev =>
            prev && prev.volunteerId === newVolunteer.volunteerId ? resolved : prev
          );
          try {
            const updatedQr = await generateQrDataUrl(
              `https://afzalcharitabletrust.org/volunteer/verify/${resolved.volunteerId}`,
              160
            );
            setVolunteerQrUrl(updatedQr);
          } catch {
            // keep existing QR fallback
          }
        }
      });
      setIsSubmitting(false);

      try {
        confetti({
          particleCount: 120,
          spread: 90,
          origin: { y: 0.6 }
        });
      } catch {
        // ignore
      }
    }, 1100);
  };

  const handleResetForm = () => {
    setIssuedVolunteer(null);
    setFormError(null);
    setFullName('');
    setEmail('');
    setPhone('');
    setMotivationNote('');
    setSecondarySkills('');
  };

  return (
    <section className="py-16 sm:py-24 bg-white border-b border-stone-200" id="volunteer">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Section Header */}
        <div className="max-w-3xl mx-auto text-center mb-12 sm:mb-16">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-emerald-100 text-emerald-950 border border-emerald-300 text-xs font-bold mb-3 shadow-xs">
            <HeartHandshake className="w-4 h-4 text-emerald-800" />
            <span>Afzal Humanitarian Volunteer Corps</span>
          </div>
          <h2 className="text-3xl sm:text-4xl lg:text-5xl font-serif font-bold text-stone-900 tracking-tight leading-tight">
            Volunteer Signup & Community Mobilization
          </h2>
          <div className="w-20 h-1 bg-amber-600 mx-auto mt-4 mb-4 rounded-full" />
          <p className="text-base sm:text-lg text-stone-700 leading-relaxed font-sans">
            Lend your skills, knowledge, and compassion to uplifting vulnerable families across Bangladesh. 
            Register your interest for our specific focus areas, from emergency disaster response and free clinical camps 
            to orphan tutoring and environmental greening.
          </p>

          {/* Official Security & Free Enrollment Notice */}
          <div className="mt-5 p-3.5 bg-[#FAF9F5] border border-emerald-700/40 rounded-2xl shadow-xs max-w-2xl mx-auto flex items-center justify-center gap-2.5 text-xs text-stone-800 text-left">
            <ShieldCheck className="w-5 h-5 text-emerald-800 shrink-0" />
            <span>
              <strong className="text-emerald-950">Official Direct Enrollment:</strong> Volunteer enrollment is 100% free of charge. Supporters will register and submit their details <strong>through this official website only</strong>. We never charge any administrative or application fees.
            </span>
          </div>
        </div>

        {/* Highlight Stats / Units */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-14 text-center">
          <div className="p-4 rounded-2xl bg-stone-50 border border-stone-200">
            <span className="font-serif text-2xl sm:text-3xl font-bold text-emerald-950 block tabular-nums">
              {volunteers.length.toLocaleString()}
            </span>
            <span className="text-xs text-stone-600 font-medium">Registered Field Volunteers</span>
          </div>
          <div className="p-4 rounded-2xl bg-stone-50 border border-stone-200">
            <span className="font-serif text-2xl sm:text-3xl font-bold text-emerald-950 block">64</span>
            <span className="text-xs text-stone-600 font-medium">Districts Covered in Bangladesh</span>
          </div>
          <div className="p-4 rounded-2xl bg-stone-50 border border-stone-200">
            <span className="font-serif text-2xl sm:text-3xl font-bold text-emerald-950 block tabular-nums">
              {volunteers.filter((v) => {
                const exp = (v.primaryExpertise || '').toLowerCase();
                return exp.includes('doctor') || exp.includes('physician') || exp.includes('medical') || exp.includes('nurse');
              }).length.toLocaleString()}
            </span>
            <span className="text-xs text-stone-600 font-medium">Doctors & Medical Pros Enlisted</span>
          </div>
          <div className="p-4 rounded-2xl bg-stone-50 border border-stone-200">
            <span className="font-serif text-2xl sm:text-3xl font-bold text-emerald-950 block">24/7</span>
            <span className="text-xs text-stone-600 font-medium">Emergency Disaster Readiness</span>
          </div>
        </div>

        {/* Main Content Grid: Form / Issued Pass + Corps Roll */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
          
          {/* Left Column (8 cols): Interactive Registration Form or Issued Volunteer Pass */}
          <div className="lg:col-span-8 bg-[#FAF9F5] p-6 sm:p-10 rounded-3xl border border-stone-300 shadow-md">
            
            {issuedVolunteer ? (
              /* Success / Digital Volunteer Pass */
              <div className="space-y-6 animate-in fade-in duration-300">
                <div className="p-4 bg-emerald-50 border border-emerald-300 rounded-2xl flex items-start gap-3">
                  <CheckCircle2 className="w-5 h-5 text-emerald-700 shrink-0 mt-0.5" />
                  <div className="text-xs text-emerald-950">
                    <strong className="block font-bold text-sm text-emerald-900">
                      Welcome to the Afzal Humanitarian Volunteer Corps!
                    </strong>
                    Your volunteer registration has been recorded in the national trust registry. 
                    A confirmation packet has been dispatched to <strong>{issuedVolunteer.email}</strong>. 
                    Your official Volunteer ID Card is generated below.
                  </div>
                </div>

                {/* Printable Digital Volunteer Card */}
                <div className="certificate-print-area bg-white p-6 sm:p-8 rounded-2xl border-4 border-emerald-900 shadow-xl relative overflow-hidden">
                  <div className="border-2 border-amber-600/70 p-5 sm:p-6 rounded-xl space-y-4">
                    
                    {/* Header */}
                    <div className="flex items-center justify-between pb-3 border-b border-stone-200">
                      <div className="flex items-center gap-3">
                        <TrustLogo size="sm" variant="seal" />
                        <div>
                          <span className="text-[10px] uppercase font-bold tracking-widest text-emerald-900 block">
                            Afzal Charitable Trust · Volunteer Corps
                          </span>
                          <h4 className="font-serif font-bold text-lg text-stone-900">
                            Official Volunteer Credential Pass
                          </h4>
                        </div>
                      </div>
                      <div className="text-right">
                        <span className="text-[10px] font-mono text-stone-500 block uppercase">Volunteer ID</span>
                        <strong className="font-mono text-xs sm:text-sm text-emerald-950 bg-emerald-50 px-2 py-0.5 rounded border border-emerald-200">
                          {issuedVolunteer.volunteerId}
                        </strong>
                      </div>
                    </div>

                    {/* Volunteer Credentials Details */}
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-2">
                      <div className="sm:col-span-2 space-y-3">
                        <div>
                          <span className="text-[10px] uppercase font-bold text-stone-500 tracking-wider block">
                            Volunteer Full Name
                          </span>
                          <h3 className="font-serif font-bold text-xl sm:text-2xl text-stone-900">
                            {issuedVolunteer.fullName}
                          </h3>
                        </div>

                        <div className="grid grid-cols-2 gap-3 text-xs">
                          <div>
                            <span className="text-stone-500 block text-[11px]">Primary Expertise:</span>
                            <strong className="text-stone-800">{issuedVolunteer.primaryExpertise}</strong>
                          </div>
                          <div>
                            <span className="text-stone-500 block text-[11px]">Stationed District:</span>
                            <strong className="text-stone-800">{issuedVolunteer.district}, Bangladesh</strong>
                          </div>
                          <div>
                            <span className="text-stone-500 block text-[11px]">Deployment Availability:</span>
                            <span className="text-emerald-900 font-semibold">{issuedVolunteer.availability}</span>
                          </div>
                          <div>
                            <span className="text-stone-500 block text-[11px]">Enlistment Date:</span>
                            <span className="text-stone-700">{issuedVolunteer.joinedDate}</span>
                          </div>
                        </div>

                        {/* Registered Focus Areas */}
                        <div>
                          <span className="text-[10px] uppercase font-bold text-stone-500 tracking-wider block mb-1">
                            Registered Focus Pillars:
                          </span>
                          <div className="flex flex-wrap gap-1.5">
                            {issuedVolunteer.selectedFocusAreas.map((area, idx) => (
                              <span key={idx} className="px-2 py-0.5 bg-emerald-50 border border-emerald-200 text-emerald-950 rounded-md text-[10px] font-medium">
                                {area}
                              </span>
                            ))}
                          </div>
                        </div>

                      </div>

                      {/* QR & Verification */}
                      <div className="flex flex-col items-center justify-center p-3 bg-stone-50 rounded-xl border border-stone-200 text-center">
                        {volunteerQrUrl && (
                          <img 
                            src={volunteerQrUrl} 
                            alt="Volunteer Credential QR" 
                            className="w-28 h-28 object-contain rounded border border-stone-300 shadow-2xs" 
                          />
                        )}
                        <span className="text-[9px] font-mono text-emerald-900 uppercase font-bold mt-1.5">
                          Field Verification QR
                        </span>
                        <span className="text-[8px] text-stone-500 mt-0.5">
                          Scan to verify authorization
                        </span>
                      </div>
                    </div>

                    {/* Footer / Signoff */}
                    <div className="pt-3 border-t border-stone-200 flex items-center justify-between text-[11px] text-stone-500">
                      <span>Certified under the Humanitarian Charter of Afzal Charitable Trust.</span>
                      <span className="font-serif italic text-emerald-950 font-bold">Board of Trustees</span>
                    </div>

                  </div>
                </div>

                {/* Actions */}
                <div className="flex flex-wrap items-center gap-3">
                  <button
                    onClick={() => window.print()}
                    className="flex-1 py-3 px-5 bg-stone-900 hover:bg-stone-800 text-white rounded-xl text-xs font-bold flex items-center justify-center gap-2 shadow-xs"
                  >
                    <Printer className="w-4 h-4" />
                    <span>Print Volunteer Pass</span>
                  </button>
                  <button
                    onClick={() => onOpenShare(
                      'Afzal Humanitarian Volunteer Corps',
                      `I just enrolled as a certified volunteer with Afzal Charitable Trust! Volunteer ID: ${issuedVolunteer.volunteerId}. Join the humanitarian movement across Bangladesh.`
                    )}
                    className="px-5 py-3 bg-stone-200 hover:bg-stone-300 text-stone-900 rounded-xl text-xs font-semibold flex items-center gap-1.5"
                  >
                    <Share2 className="w-4 h-4" />
                    <span>Share Enlistment</span>
                  </button>
                  <button
                    onClick={handleResetForm}
                    className="px-4 py-3 text-xs text-emerald-800 hover:text-emerald-950 font-semibold"
                  >
                    Register Another Volunteer
                  </button>
                </div>

              </div>
            ) : (
              /* The Comprehensive Registration Form */
              <form onSubmit={handleSubmit} className="space-y-6">
                
                <div className="border-b border-stone-200 pb-3">
                  <h3 className="font-serif font-bold text-xl sm:text-2xl text-stone-900">
                    Volunteer Enlistment Dossier
                  </h3>
                  <p className="text-xs text-stone-600 mt-0.5">
                    Please provide your authentic contact details, professional background, and selected focus areas.
                  </p>
                </div>

                {/* 1. Contact Details */}
                <div className="space-y-4">
                  <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-emerald-900">
                    <span className="w-5 h-5 rounded-full bg-emerald-800 text-white text-[11px] flex items-center justify-center">1</span>
                    <span>Contact Information & Location</span>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-bold text-stone-700 uppercase tracking-wider mb-1">
                        Full Name *
                      </label>
                      <input
                        type="text"
                        required
                        placeholder="e.g. Dr. Sabrina Yasmin / Engr. Tanvir Ahmed"
                        value={fullName}
                        onChange={(e) => setFullName(e.target.value)}
                        className="w-full px-3.5 py-2.5 bg-white border border-stone-300 rounded-xl text-xs sm:text-sm text-stone-900 focus:outline-none focus:ring-2 focus:ring-emerald-700/20 focus:border-emerald-700"
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-bold text-stone-700 uppercase tracking-wider mb-1">
                        Email Address *
                      </label>
                      <input
                        type="email"
                        required
                        placeholder="e.g. volunteer@domain.com"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        className="w-full px-3.5 py-2.5 bg-white border border-stone-300 rounded-xl text-xs sm:text-sm text-stone-900 focus:outline-none focus:ring-2 focus:ring-emerald-700/20 focus:border-emerald-700"
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-bold text-stone-700 uppercase tracking-wider mb-1">
                        Mobile Phone / WhatsApp (BD) *
                      </label>
                      <input
                        type="tel"
                        required
                        placeholder="e.g. 01712 345678"
                        value={phone}
                        onChange={(e) => setPhone(e.target.value)}
                        className="w-full px-3.5 py-2.5 bg-white border border-stone-300 rounded-xl text-xs sm:text-sm text-stone-900 focus:outline-none focus:ring-2 focus:ring-emerald-700/20 focus:border-emerald-700"
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-bold text-stone-700 uppercase tracking-wider mb-1">
                        Home District (Bangladesh) *
                      </label>
                      <select
                        value={district}
                        onChange={(e) => setDistrict(e.target.value)}
                        className="w-full px-3.5 py-2.5 bg-white border border-stone-300 rounded-xl text-xs sm:text-sm text-stone-900 focus:outline-none focus:border-emerald-700"
                      >
                        {bangladeshDistricts.map(d => (
                          <option key={d} value={d}>{d}</option>
                        ))}
                      </select>
                    </div>
                  </div>
                </div>

                {/* 2. Area of Expertise & Skills */}
                <div className="space-y-4 pt-2 border-t border-stone-200">
                  <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-emerald-900">
                    <span className="w-5 h-5 rounded-full bg-emerald-800 text-white text-[11px] flex items-center justify-center">2</span>
                    <span>Professional Background & Area of Expertise</span>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-bold text-stone-700 uppercase tracking-wider mb-1">
                        Primary Area of Expertise *
                      </label>
                      <select
                        value={primaryExpertise}
                        onChange={(e) => setPrimaryExpertise(e.target.value)}
                        className="w-full px-3.5 py-2.5 bg-white border border-stone-300 rounded-xl text-xs sm:text-sm text-stone-900 focus:outline-none focus:border-emerald-700"
                      >
                        {EXPERTISE_OPTIONS.map(opt => (
                          <option key={opt} value={opt}>{opt}</option>
                        ))}
                      </select>
                    </div>

                    <div>
                      <label className="block text-xs font-bold text-stone-700 uppercase tracking-wider mb-1">
                        Secondary Skills / Certifications (Optional)
                      </label>
                      <input
                        type="text"
                        placeholder="e.g. CPR certified, Drone operator, English/Bengali translator"
                        value={secondarySkills}
                        onChange={(e) => setSecondarySkills(e.target.value)}
                        className="w-full px-3.5 py-2.5 bg-white border border-stone-300 rounded-xl text-xs sm:text-sm text-stone-900 focus:outline-none focus:border-emerald-700"
                      />
                    </div>
                  </div>
                </div>

                {/* 3. 19 Core Areas of Action in Volunteer Enlistment Dossier */}
                <div className="space-y-4 pt-2 border-t border-stone-200">
                  <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
                    <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-emerald-900">
                      <span className="w-5 h-5 rounded-full bg-emerald-800 text-white text-[11px] flex items-center justify-center font-mono">3</span>
                      <span>{FOCUS_AREAS.length} Core Areas of Action (Trust Pillars) *</span>
                    </div>
                    
                    <div className="flex items-center gap-2 text-xs">
                      <span className="bg-emerald-100 text-emerald-950 font-bold px-2 py-0.5 rounded-full text-[11px]">
                        {selectedFocusAreas.length} of {FOCUS_AREAS.length} Selected
                      </span>
                      <button
                        type="button"
                        onClick={() => setSelectedFocusAreas(FOCUS_AREAS.map(a => a.id))}
                        className="text-[11px] font-semibold text-emerald-800 hover:text-emerald-950 underline"
                      >
                        Select All {FOCUS_AREAS.length}
                      </button>
                      <span className="text-stone-300">·</span>
                      <button
                        type="button"
                        onClick={() => setSelectedFocusAreas([FOCUS_AREAS[0].id])}
                        className="text-[11px] font-semibold text-stone-500 hover:text-stone-700"
                      >
                        Reset
                      </button>
                    </div>
                  </div>

                  <p className="text-xs text-stone-600">
                    Select the specific humanitarian action pillars where you wish to deploy your skills, professional background, or volunteer hours.
                  </p>

                  {/* Category Filter Pills */}
                  <div className="flex flex-wrap items-center gap-1.5 pb-1">
                    {(['All', 'Education', 'Health', 'Welfare', 'Empowerment', 'Global & Society'] as const).map(cat => {
                      const count = cat === 'All' ? FOCUS_AREAS.length : FOCUS_AREAS.filter(a => a.category === cat).length;
                      return (
                        <button
                          type="button"
                          key={cat}
                          onClick={() => setPillarFilter(cat)}
                          className={`px-2.5 py-1 rounded-lg text-[11px] font-semibold transition-all flex items-center gap-1 ${
                            pillarFilter === cat
                              ? 'bg-emerald-800 text-white shadow-2xs'
                              : 'bg-stone-100 text-stone-600 hover:bg-stone-200'
                          }`}
                        >
                          <span>{cat}</span>
                          <span className={`text-[9px] px-1 rounded-full ${pillarFilter === cat ? 'bg-emerald-950 text-amber-300' : 'bg-stone-200 text-stone-700'}`}>
                            {count}
                          </span>
                        </button>
                      );
                    })}
                  </div>

                  {/* 19 Core Pillars Grid */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 max-h-[480px] overflow-y-auto pr-1">
                    {FOCUS_AREAS
                      .filter(area => pillarFilter === 'All' || area.category === pillarFilter)
                      .map(area => {
                        const Icon = area.icon;
                        const isSelected = selectedFocusAreas.includes(area.id);
                        return (
                          <div
                            key={area.id}
                            onClick={() => toggleFocusArea(area.id)}
                            className={`p-3.5 rounded-2xl border-2 cursor-pointer transition-all flex items-start gap-3 select-none ${
                              isSelected 
                                ? 'border-emerald-800 bg-white shadow-xs ring-1 ring-emerald-800/20' 
                                : 'border-stone-200 bg-stone-50/70 hover:bg-white text-stone-700'
                            }`}
                          >
                            <div className={`w-8 h-8 rounded-xl flex items-center justify-center shrink-0 ${
                              isSelected ? 'bg-emerald-800 text-amber-300' : 'bg-stone-200 text-stone-600'
                            }`}>
                              <Icon className="w-4 h-4" />
                            </div>

                            <div className="flex-1 min-w-0">
                              <div className="flex items-center justify-between gap-1">
                                <div className="flex items-center gap-1.5 flex-wrap">
                                  <span className="text-[10px] font-mono font-bold px-1.5 py-0.5 rounded bg-amber-100 text-amber-950 border border-amber-200">
                                    Pillar {area.pillarNo}
                                  </span>
                                  <span className="text-[9px] font-sans font-medium text-stone-500 uppercase tracking-wide">
                                    {area.category}
                                  </span>
                                </div>
                                <input
                                  type="checkbox"
                                  checked={isSelected}
                                  onChange={() => {}}
                                  className="rounded text-emerald-800 focus:ring-emerald-700 w-4 h-4 shrink-0 pointer-events-none"
                                />
                              </div>

                              <h5 className="font-bold text-xs text-stone-900 leading-snug mt-1">
                                {area.label}
                              </h5>
                              <p className="text-[11px] text-stone-500 mt-0.5 leading-snug line-clamp-2">
                                {area.description}
                              </p>
                            </div>
                          </div>
                        );
                      })}
                  </div>
                </div>

                {/* 4. Availability & Motivation */}
                <div className="space-y-4 pt-2 border-t border-stone-200">
                  <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-emerald-900">
                    <span className="w-5 h-5 rounded-full bg-emerald-800 text-white text-[11px] flex items-center justify-center">4</span>
                    <span>Deployment Availability & Motivation</span>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-bold text-stone-700 uppercase tracking-wider mb-1">
                        When are you available for deployment? *
                      </label>
                      <select
                        value={availability}
                        onChange={(e) => setAvailability(e.target.value as VolunteerRegistration['availability'])}
                        className="w-full px-3.5 py-2.5 bg-white border border-stone-300 rounded-xl text-xs sm:text-sm text-stone-900 focus:outline-none focus:border-emerald-700"
                      >
                        <option value="Weekends Only">Weekends Only (Sat - Sun)</option>
                        <option value="Emergency / Rapid Deployment">Emergency / Rapid Deployment (Flood, Cyclone, Disaster)</option>
                        <option value="Flexible Weekdays">Flexible Weekdays (On coordination)</option>
                        <option value="Remote / Digital Only">Remote / Digital Only (Design, Content, Coordination)</option>
                      </select>
                    </div>

                    <div>
                      <label className="block text-xs font-bold text-stone-700 uppercase tracking-wider mb-1">
                        Personal Statement / Motivation (Optional)
                      </label>
                      <textarea
                        rows={2}
                        placeholder="Why do you wish to volunteer with Afzal Charitable Trust? Any past community service..."
                        value={motivationNote}
                        onChange={(e) => setMotivationNote(e.target.value)}
                        className="w-full px-3.5 py-2 bg-white border border-stone-300 rounded-xl text-xs text-stone-900 focus:outline-none focus:border-emerald-700"
                      />
                    </div>
                  </div>
                </div>

                {/* Charter Acceptance Checkbox */}
                <div className="p-3.5 bg-white rounded-2xl border border-stone-200 flex items-start gap-2.5">
                  <input
                    type="checkbox"
                    id="vol-charter"
                    required
                    checked={agreedToCharter}
                    onChange={(e) => setAgreedToCharter(e.target.checked)}
                    className="rounded text-emerald-800 focus:ring-emerald-700 w-4 h-4 mt-0.5 cursor-pointer"
                  />
                  <label htmlFor="vol-charter" className="text-xs text-stone-700 cursor-pointer leading-relaxed">
                    I pledge to uphold the humanitarian principles, non-discrimination charter, and ethical standards of 
                    <strong> Afzal Charitable Trust</strong>. I understand that volunteering is an honorary service dedicated to the welfare of Bangladesh.
                  </label>
                </div>

                {/* Direct Website-Only Advisory Banner */}
                <div className="p-3 bg-amber-50 rounded-xl border border-amber-200 text-xs text-amber-950 flex items-center gap-2">
                  <ShieldCheck className="w-4 h-4 text-emerald-800 shrink-0" />
                  <span>
                    <strong>Official Direct Portal:</strong> Supporters will submit their volunteer registration through this website only. No third-party agencies are authorized.
                  </span>
                </div>

                {formError && (
                  <div className="p-3 bg-rose-50 border border-rose-300 rounded-xl text-xs text-rose-800 flex items-center gap-2">
                    <ShieldAlert className="w-4 h-4 text-rose-600 shrink-0" />
                    <span>{formError}</span>
                  </div>
                )}

                {/* Submit Button */}
                <button
                  type="submit"
                  disabled={isSubmitting || !agreedToCharter}
                  className="w-full py-3.5 px-6 rounded-2xl bg-emerald-800 hover:bg-emerald-900 text-white font-bold text-sm shadow-md transition-all flex items-center justify-center gap-2 hover:scale-[1.01] active:scale-[0.98] disabled:opacity-60"
                >
                  {isSubmitting ? (
                    <span>Registering Volunteer & Generating Field Pass...</span>
                  ) : (
                    <>
                      <HeartHandshake className="w-4 h-4 text-amber-300" />
                      <span>Submit Volunteer Registration & Generate Official Pass</span>
                    </>
                  )}
                </button>

              </form>
            )}

          </div>

          {/* Right Column (4 cols): QR Code, What Volunteers Receive, Live Roll */}
          <div className="lg:col-span-4 space-y-6">
            
            {/* Dedicated Volunteer Signup QR Code Card */}
            <div className="p-6 bg-gradient-to-br from-emerald-950 via-emerald-900 to-stone-900 text-white rounded-3xl border-2 border-amber-400 shadow-lg space-y-4">
              <div className="flex items-center justify-between pb-3 border-b border-emerald-800/80">
                <div className="flex items-center gap-2">
                  <div className="p-1.5 rounded-lg bg-amber-400 text-stone-950">
                    <QrCode className="w-4 h-4" />
                  </div>
                  <div>
                    <span className="text-[10px] uppercase font-bold tracking-widest text-amber-300 block">
                      Mobile & Field Enlistment
                    </span>
                    <h4 className="font-serif font-bold text-base text-white">
                      Volunteer Signup QR Code
                    </h4>
                  </div>
                </div>
                <TrustLogo size="xs" />
              </div>

              {/* QR Image Box */}
              <div className="bg-white p-4 rounded-2xl flex flex-col items-center justify-center text-center shadow-inner relative group">
                {signupQrUrl ? (
                  <img 
                    src={signupQrUrl} 
                    alt="Scan to sign up as Afzal Charitable Trust Volunteer" 
                    className="w-44 h-44 object-contain rounded-lg border border-stone-200"
                  />
                ) : (
                  <div className="w-44 h-44 bg-stone-100 animate-pulse rounded-lg flex items-center justify-center">
                    <QrCode className="w-8 h-8 text-stone-400" />
                  </div>
                )}

                <div className="mt-2 text-stone-800 text-[11px] font-sans">
                  <strong className="block font-bold text-emerald-950">
                    Instant Smartphone Access
                  </strong>
                  Scan to load this volunteer form directly on mobile
                </div>
              </div>

              {/* QR Flyer Button */}
              <button
                type="button"
                onClick={() => setShowFlyerModal(true)}
                className="w-full py-2.5 px-4 bg-amber-400 hover:bg-amber-300 text-stone-950 rounded-xl text-xs font-bold transition-all shadow-xs flex items-center justify-center gap-1.5"
              >
                <Maximize2 className="w-3.5 h-3.5" />
                <span>View & Print Recruitment Flyer</span>
              </button>
            </div>

            {/* What Volunteers Receive Card */}
            <div className="p-6 bg-white rounded-3xl border border-stone-200 shadow-sm space-y-4">
              <h4 className="font-serif font-bold text-lg text-stone-900 flex items-center gap-2">
                <Award className="w-5 h-5 text-amber-600" />
                <span>What Volunteers Receive</span>
              </h4>

              <ul className="space-y-3 text-xs text-stone-700">
                <li className="flex items-start gap-2">
                  <CheckCircle2 className="w-4 h-4 text-emerald-700 shrink-0 mt-0.5" />
                  <span><strong>Official Digital ID Pass & QR Code:</strong> Verified accreditation for field deployment and event security.</span>
                </li>
                <li className="flex items-start gap-2">
                  <CheckCircle2 className="w-4 h-4 text-emerald-700 shrink-0 mt-0.5" />
                  <span><strong>Humanitarian Service Certificate:</strong> Issued upon completion of field campaigns, recognized for career portfolios.</span>
                </li>
                <li className="flex items-start gap-2">
                  <CheckCircle2 className="w-4 h-4 text-emerald-700 shrink-0 mt-0.5" />
                  <span><strong>First-Aid & Disaster Training:</strong> Free workshops conducted by veteran emergency responders and doctors.</span>
                </li>
                <li className="flex items-start gap-2">
                  <CheckCircle2 className="w-4 h-4 text-emerald-700 shrink-0 mt-0.5" />
                  <span><strong>District Volunteer Network:</strong> Active WhatsApp channels with local coordinators across all 64 districts.</span>
                </li>
              </ul>
            </div>

            {/* Live Volunteer Corps Roll */}
            <div className="p-6 bg-white rounded-3xl border border-stone-200 shadow-sm space-y-4">
              <div className="flex items-center justify-between pb-3 border-b border-stone-100">
                <div className="flex items-center gap-2">
                  <Users className="w-4 h-4 text-emerald-800" />
                  <h4 className="font-serif font-bold text-base text-stone-900">
                    Recent Enlistment Roll
                  </h4>
                </div>
                <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
              </div>

              {(() => {
                const combined = [...recentCorps];
                const seen = new Set(combined.map((v) => v.volunteerId));
                for (const v of volunteers) {
                  if (!seen.has(v.volunteerId)) {
                    seen.add(v.volunteerId);
                    combined.push(v);
                  }
                }
                const items = combined.slice(0, 4);
                if (items.length === 0) {
                  return (
                    <div className="p-4 bg-stone-50 rounded-xl border border-dashed border-stone-200 text-center text-xs text-stone-500">
                      No volunteer registrations yet. Submit the form to be the first enlisted volunteer.
                    </div>
                  );
                }
                return (
                  <div className="space-y-3">
                    {items.map((vol) => (
                      <div key={vol.volunteerId} className="p-3 bg-stone-50 rounded-xl border border-stone-100 space-y-1">
                        <div className="flex items-center justify-between text-[11px]">
                          <strong className="text-stone-900 font-sans">{vol.fullName}</strong>
                          <span className="font-mono text-emerald-900 text-[10px] bg-emerald-50 px-1.5 py-0.5 rounded border border-emerald-100">
                            {vol.district}
                          </span>
                        </div>
                        <div className="text-[11px] text-stone-600 truncate">
                          {vol.primaryExpertise}
                        </div>
                        <div className="flex flex-wrap gap-1 pt-1">
                          {vol.selectedFocusAreas.slice(0, 2).map((a, i) => (
                            <span key={i} className="text-[9px] bg-white border border-stone-200 px-1.5 py-0.5 rounded text-stone-600">
                              {a}
                            </span>
                          ))}
                        </div>
                      </div>
                    ))}
                  </div>
                );
              })()}

              <div className="pt-2 text-center">
                <span className="text-[11px] text-stone-500 italic">
                  {volunteers.length === 0
                    ? '0 registered volunteers — be the first to enlist.'
                    : `${volunteers.length.toLocaleString()} registered volunteers serving Bangladesh.`}
                </span>
              </div>
            </div>

          </div>

        </div>

      </div>

      {/* Volunteer Recruitment QR Flyer Modal */}
      {showFlyerModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm animate-in fade-in duration-200">
          <div 
            className="bg-white rounded-3xl max-w-xl w-full shadow-2xl border border-stone-200 overflow-hidden flex flex-col max-h-[92vh]"
            role="dialog"
            aria-modal="true"
          >
            {/* Modal Bar */}
            <div className="p-4 bg-emerald-900 text-white flex items-center justify-between">
              <div className="flex items-center gap-2">
                <TrustLogo size="xs" variant="seal" />
                <span className="font-serif font-bold text-sm text-white">
                  Official Volunteer Recruitment Poster & QR
                </span>
              </div>
              <button
                onClick={() => setShowFlyerModal(false)}
                className="text-white/80 hover:text-white text-xl p-1"
                aria-label="Close"
              >
                ✕
              </button>
            </div>

            {/* Flyer Content */}
            <div className="p-6 sm:p-8 overflow-y-auto space-y-6">
              
              <div className="certificate-print-area bg-[#FAF9F5] p-6 sm:p-8 rounded-2xl border-4 border-emerald-900 text-center space-y-4 shadow-sm">
                <div className="flex justify-center mb-1">
                  <TrustLogo size="md" variant="seal" />
                </div>

                <div>
                  <span className="text-[10px] uppercase font-bold tracking-widest text-emerald-950 block">
                    People’s Humanitarian Movement of Bangladesh
                  </span>
                  <h3 className="text-xl sm:text-2xl font-serif font-bold text-stone-900 mt-0.5">
                    {TRUST_NAME}
                  </h3>
                  <p className="text-xs font-serif italic text-stone-600 mt-1">
                    "Compassion · Empowerment · Human Dignity"
                  </p>
                </div>

                <div className="w-16 h-0.5 bg-amber-500 mx-auto" />

                <div className="py-2">
                  <h4 className="font-serif font-bold text-lg text-emerald-950">
                    Join the Humanitarian Volunteer Corps
                  </h4>
                  <p className="text-xs text-stone-600 max-w-md mx-auto mt-1">
                    Mobilizing doctors, teachers, engineers, students, and citizens across 64 districts 
                    for disaster relief, free healthcare, and orphan welfare.
                  </p>
                </div>

                {/* Big QR In Flyer */}
                <div className="inline-block p-4 bg-white rounded-2xl border-2 border-stone-300 shadow-md">
                  {signupQrUrl && (
                    <img 
                      src={signupQrUrl} 
                      alt="Volunteer Signup QR Code" 
                      className="w-48 h-48 object-contain"
                    />
                  )}
                  <span className="text-[10px] font-mono text-emerald-950 block font-bold mt-2 uppercase">
                    Scan With Smartphone Camera
                  </span>
                  <span className="text-[9px] text-stone-500">
                    afzalcharitabletrust.org/#volunteer
                  </span>
                </div>

                <div className="pt-2 text-[11px] text-stone-500">
                  <span>Free Enrollment · Authorized Non-Profit Trust · Verified Credential ID Issued</span>
                </div>
              </div>

              {/* Actions */}
              <div className="flex items-center gap-3">
                <button
                  onClick={() => window.print()}
                  className="flex-1 py-3 bg-emerald-800 hover:bg-emerald-900 text-white rounded-xl text-xs font-bold flex items-center justify-center gap-2 shadow-xs"
                >
                  <Printer className="w-4 h-4" />
                  <span>Print Recruitment Flyer (A4)</span>
                </button>
                <button
                  onClick={() => onOpenShare(
                    'Afzal Volunteer Recruitment QR Code',
                    'Join the nationwide volunteer movement with Afzal Charitable Trust! Scan the QR code or sign up at afzalcharitabletrust.org/#volunteer'
                  )}
                  className="px-5 py-3 bg-stone-100 hover:bg-stone-200 text-stone-800 rounded-xl text-xs font-semibold flex items-center gap-1.5"
                >
                  <Share2 className="w-4 h-4" />
                  <span>Share Flyer Link</span>
                </button>
              </div>

            </div>

          </div>
        </div>
      )}

    </section>
  );
};
