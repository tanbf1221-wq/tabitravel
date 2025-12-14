import React, { useState } from 'react';
import { Layout } from './components/Layout';
import { Schedule } from './pages/Schedule';
import { Bookings } from './pages/Bookings';
import { Expense } from './pages/Expense';
import { Journal } from './pages/Journal';
import { Planning } from './pages/Planning';
import { Members } from './pages/Members';
import { Tab } from './types';

function App() {
  const [activeTab, setActiveTab] = useState<Tab>('schedule');

  const renderContent = () => {
    switch (activeTab) {
      case 'schedule': return <Schedule />;
      case 'bookings': return <Bookings />;
      case 'expense': return <Expense />;
      case 'journal': return <Journal />;
      case 'planning': return <Planning />;
      case 'members': return <Members />;
      default: return <Schedule />;
    }
  };

  return (
    <Layout activeTab={activeTab} onTabChange={setActiveTab}>
      {renderContent()}
    </Layout>
  );
}

export default App;