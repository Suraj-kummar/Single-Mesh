import { useState } from 'react';
import { DashboardLayout } from '@/components/layout/DashboardLayout';
import { MarketObservatory } from '@/components/dashboard/MarketObservatory';
import { CoordinationMap } from '@/components/dashboard/CoordinationMap';
import { SignalTimeline } from '@/components/dashboard/SignalTimeline';
import { RiskDossier } from '@/components/dashboard/RiskDossier';
import { IncidentArchive } from '@/components/dashboard/IncidentArchive';

const Index = () => {
  const [activeSection, setActiveSection] = useState('observatory');

  const renderSection = () => {
    switch (activeSection) {
      case 'observatory':
        return <MarketObservatory />;
      case 'coordination':
        return <CoordinationMap />;
      case 'timeline':
        return <SignalTimeline />;
      case 'dossier':
        return <RiskDossier />;
      case 'archive':
        return <IncidentArchive />;
      default:
        return <MarketObservatory />;
    }
  };

  return (
    <DashboardLayout 
      activeSection={activeSection} 
      onSectionChange={setActiveSection}
    >
      {renderSection()}
    </DashboardLayout>
  );
};

export default Index;
