/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState } from 'react';
import { AuthView } from './components/AuthView';
import { DashboardView } from './components/DashboardView';
import { getCurrentSessionUser, signOutUser } from './storage';
import { UserAccount } from './types';

export default function App() {
  const [user, setUser] = useState<UserAccount | null>(() => getCurrentSessionUser());

  const handleSignOut = () => {
    signOutUser();
    setUser(null);
    document.title = 'GNS P2P — Sign in';
  };

  if (!user) {
    return <AuthView onAuthenticated={setUser} />;
  }

  return <DashboardView user={user} onSignOut={handleSignOut} />;
}
