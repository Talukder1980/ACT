/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState, useEffect } from 'react';
import { ContentProvider } from './context/ContentContext';
import { Navbar } from './components/Navbar';
import { Hero } from './components/Hero';
import { AboutUsSection } from './components/AboutUsSection';
import { MissionVision } from './components/MissionVision';
import { PillarsGrid } from './components/PillarsGrid';
import { OrphanageWidowsBuildingSection } from './components/OrphanageWidowsBuildingSection';
import { MembershipSection } from './components/MembershipSection';
import { NoticeBoard } from './components/NoticeBoard';
import { DonationTracker } from './components/DonationTracker';
import { TaxBenefitsSection } from './components/TaxBenefitsSection';
import { PhotoGallery } from './components/PhotoGallery';
import { GiftCardsSection } from './components/GiftCardsSection';
import { VolunteerSection } from './components/VolunteerSection';
import { NewsletterSubscription } from './components/NewsletterSubscription';
import { Footer } from './components/Footer';
import { QRCodeModal } from './components/QRCodeModal';
import { SocialShareModal } from './components/SocialShareModal';
import { AccessibilityToolbar } from './components/AccessibilityToolbar';
import { LiveChatWidget } from './components/LiveChatWidget';
import { AdminModal } from './components/AdminModal';
import { AdminLoginModal } from './components/AdminLoginModal';
import { AdminFloatingToolbar } from './components/AdminFloatingToolbar';
import { WelcomeNoticeModal } from './components/WelcomeNoticeModal';
import { FirestoreErrorBoundary } from './components/FirestoreErrorBoundary';

export default function App() {
  const [activePage, setActivePage] = useState<'home' | 'about'>(() =>
    typeof window !== 'undefined' && window.location.hash === '#about-us' ? 'about' : 'home'
  );
  const [isQrModalOpen, setIsQrModalOpen] = useState(false);
  const [shareModalData, setShareModalData] = useState<{
    isOpen: boolean;
    title: string;
    text: string;
    url: string;
  }>({
    isOpen: false,
    title: '',
    text: '',
    url: ''
  });
  const [donationPreset, setDonationPreset] = useState<{
    cause?: string;
    amountBDT?: number;
    triggerKey: number;
  } | undefined>(undefined);

  // Accessibility state for older mobile devices & low-contrast screens
  const [highContrast, setHighContrast] = useState(false);
  const [fontSizeLevel, setFontSizeLevel] = useState<number>(0);

  useEffect(() => {
    const syncLocation = () => {
      if (window.location.hash === '#about-us') {
        setActivePage('about');
        window.scrollTo({ top: 0, behavior: 'smooth' });
      } else {
        setActivePage('home');
        const targetId = window.location.hash.replace(/^#/, '');
        if (targetId) {
          window.setTimeout(() => {
            document.getElementById(targetId)?.scrollIntoView({ behavior: 'smooth' });
          }, 60);
        }
      }
    };
    window.addEventListener('hashchange', syncLocation);
    window.addEventListener('popstate', syncLocation);
    return () => {
      window.removeEventListener('hashchange', syncLocation);
      window.removeEventListener('popstate', syncLocation);
    };
  }, []);

  const handleOpenQr = () => {
    setIsQrModalOpen(true);
  };

  const handleOpenShare = (title: string, text: string, url = 'https://afzalcharitabletrust.org') => {
    setShareModalData({
      isOpen: true,
      title,
      text,
      url
    });
  };

  const handleOpenAboutPage = () => {
    setActivePage('about');
    if (window.location.hash !== '#about-us') {
      window.history.pushState(null, '', '#about-us');
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleScrollTo = (id: string) => {
    if (id === 'about-us') {
      handleOpenAboutPage();
      return;
    }
    if (activePage !== 'home') {
      setActivePage('home');
      if (window.location.hash !== `#${id}`) {
        window.history.pushState(null, '', `#${id}`);
      }
      window.setTimeout(() => {
        const el = document.getElementById(id);
        if (el) {
          el.scrollIntoView({ behavior: 'smooth' });
        }
      }, 60);
      return;
    }
    const el = document.getElementById(id);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth' });
    }
  };

  const handleBackHome = (targetSectionId?: string) => {
    setActivePage('home');
    if (targetSectionId) {
      if (window.location.hash !== `#${targetSectionId}`) {
        window.history.pushState(null, '', `#${targetSectionId}`);
      }
      window.setTimeout(() => {
        const el = document.getElementById(targetSectionId);
        if (el) {
          el.scrollIntoView({ behavior: 'smooth' });
        }
      }, 60);
    } else {
      if (window.location.hash) {
        window.history.pushState(null, '', window.location.pathname + window.location.search);
      }
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  const fontSizeClass = 
    fontSizeLevel === 1 ? 'text-[105%]' : 
    fontSizeLevel === 2 ? 'text-[115%]' : '';

  const contrastClass = highContrast ? 'contrast-125 saturate-125' : '';

  return (
    <FirestoreErrorBoundary>
      <ContentProvider>
      <div className={`min-h-screen flex flex-col bg-[#FAFAF8] text-[#1C1917] ${fontSizeClass} ${contrastClass}`}>
        {/* Skip to Content for Screen Readers & Keyboard navigation */}
        <a 
          href="#main-content" 
          className="sr-only focus:not-sr-only focus:absolute focus:top-2 focus:left-2 focus:z-50 focus:p-3 focus:bg-emerald-900 focus:text-white rounded-lg font-bold"
        >
          Skip to main content
        </a>

        {/* Top Bar Navigation */}
        <Navbar
          activePage={activePage}
          onGoHome={() => handleBackHome()}
          onOpenAbout={handleOpenAboutPage}
          onOpenQr={handleOpenQr}
          onOpenMembership={() => handleScrollTo('membership')}
          onOpenDonate={() => handleScrollTo('donations')}
          onNavigateSection={handleScrollTo}
        />

        <main id="main-content" className="flex-1">
          {activePage === 'about' ? (
            <AboutUsSection
              mode="page"
              onBackHome={handleBackHome}
              onOpenDonate={() => handleBackHome('donations')}
              onOpenMembership={() => handleBackHome('membership')}
            />
          ) : (
            <>
              {/* 1. Hero Section */}
              <Hero
                onOpenMembership={() => handleScrollTo('membership')}
                onOpenDonate={() => handleScrollTo('donations')}
                onOpenQr={handleOpenQr}
              />

              {/* 2. About Us & Founding Heritage */}
              <AboutUsSection
                mode="section"
                onOpenAboutPage={handleOpenAboutPage}
                onOpenDonate={() => handleScrollTo('donations')}
                onOpenMembership={() => handleScrollTo('membership')}
              />

              {/* 3. Official Mission & Vision Statements */}
              <MissionVision />

              {/* 4. Core Pillars of Action */}
              <PillarsGrid
                onOpenDonate={(cause) => {
                  setDonationPreset({ cause, triggerKey: Date.now() });
                  handleScrollTo('donations');
                }}
                onOpenShare={handleOpenShare}
              />

              {/* 5. Special Gift for Orphanage & Widows Home Building (with dedicated Gift Tracker) */}
              <OrphanageWidowsBuildingSection
                onOpenShare={handleOpenShare}
              />

              {/* 6. Membership Subscription (৳250) & Verified Certificate */}
              <MembershipSection
                onOpenShare={handleOpenShare}
                onOpenQr={handleOpenQr}
              />

              {/* 7. Trust Notice Board */}
              <NoticeBoard
                onOpenShare={handleOpenShare}
              />

              {/* 8. Donation Progress Tracker & Live Drives */}
              <DonationTracker
                onOpenShare={handleOpenShare}
                onOpenQr={handleOpenQr}
                donationPreset={donationPreset}
              />

              {/* 9. Tax Benefits for Donors (NBR Bangladesh Statutory Rebate & Calculator) */}
              <TaxBenefitsSection
                onOpenDonate={(amt) => {
                  setDonationPreset({ amountBDT: amt, triggerKey: Date.now() });
                  handleScrollTo('donations');
                }}
                onOpenShare={handleOpenShare}
              />

              {/* 10. Documentary Photo Gallery */}
              <PhotoGallery
                onOpenShare={handleOpenShare}
              />

              {/* 11. Dedicated Gift Cards Pavilion ($5 - $100 in 6 Colors & Clear Fonts) */}
              <GiftCardsSection
                onOpenShare={handleOpenShare}
              />

              {/* 12. Volunteer Signup & Community Mobilization */}
              <VolunteerSection
                onOpenShare={handleOpenShare}
              />

              {/* 13. Monthly Email Newsletter Subscription Form */}
              <NewsletterSubscription />
            </>
          )}
        </main>

        {/* 14. Institutional Footer */}
        <Footer
          onOpenAbout={handleOpenAboutPage}
          onNavigateSection={handleScrollTo}
          onOpenQr={handleOpenQr}
          onOpenMembership={() => handleScrollTo('membership')}
          onOpenDonate={() => handleScrollTo('donations')}
          onOpenShare={handleOpenShare}
        />

        {/* Accessible Floating Toolbar for Older Mobile Devices */}
        <AccessibilityToolbar
          highContrast={highContrast}
          setHighContrast={setHighContrast}
          fontSizeLevel={fontSizeLevel}
          setFontSizeLevel={setFontSizeLevel}
        />

        {/* QR Code Modal for Event Scanning & Printed Materials */}
        <QRCodeModal
          isOpen={isQrModalOpen}
          onClose={() => setIsQrModalOpen(false)}
        />

        {/* Social Media Quick Share Modal */}
        <SocialShareModal
          isOpen={shareModalData.isOpen}
          onClose={() => setShareModalData(prev => ({ ...prev, isOpen: false }))}
          title={shareModalData.title}
          text={shareModalData.text}
          url={shareModalData.url}
        />

        {/* Floating Messenger & WhatsApp Live Chat Widget */}
        <LiveChatWidget />

        {/* Admin Floating Quick Access Badge */}
        <AdminFloatingToolbar />

        {/* Admin Authentication Modal */}
        <AdminLoginModal />

        {/* Dedicated Full CMS Admin Panel */}
        <AdminModal />

        {/* Welcome & Nationwide Support Eligibility Popup */}
        <WelcomeNoticeModal />
      </div>
    </ContentProvider>
    </FirestoreErrorBoundary>
  );
}
