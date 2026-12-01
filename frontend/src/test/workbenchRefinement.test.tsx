import { afterEach, describe, expect, it, vi } from 'vitest';
import { act, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { MemoryRouter, Outlet, Route, Routes } from 'react-router-dom';
import { WorkbenchLayout } from '../App';
import { AuthProvider, useAuth } from '../context/AuthContext';
import { DashboardPage } from '../pages/DashboardPage';
import { investigationApi } from '../api/investigationApi';
import { authApi } from '../api/authApi';
import { ApiError, apiClient, getAuthToken } from '../api/client';

function SessionControls() {
  const {login,logout}=useAuth();
  return <><button onClick={()=>void login('ALICE_ADMIN')}>Authenticate test persona</button><button onClick={logout}>End test session</button><Outlet/></>;
}

afterEach(()=>{vi.restoreAllMocks();vi.unstubAllGlobals();sessionStorage.clear();});

describe('Workbench session and navigation',()=>{
  it('reloads the registry on sign-in and removes previous results on sign-out', async()=>{
    const records=vi.spyOn(investigationApi,'getAllInvestigations').mockImplementation(async()=>{
      if (!getAuthToken()) throw new ApiError('Unauthorized',401);
      return [];
    });
    vi.spyOn(investigationApi,'getAllAgentReports').mockResolvedValue([]);
    const claims=btoa(JSON.stringify({sub:'alice',roles:['ADMIN'],exp:Math.floor(Date.now()/1000)+900}));
    vi.spyOn(authApi,'loginWithPersona').mockResolvedValue({
      subject:'alice',roles:['ADMIN'],token:'header.'+claims+'.test',tokenType:'Bearer',issuer:'test',expiresIn:900,
    });
    render(<MemoryRouter initialEntries={['/dashboard']}><AuthProvider><Routes>
      <Route element={<SessionControls/>}><Route element={<WorkbenchLayout/>}><Route path="/dashboard" element={<DashboardPage/>}/></Route></Route>
    </Routes></AuthProvider></MemoryRouter>);
    await screen.findByText('Sign in to view investigations');
    fireEvent.click(screen.getByText('Authenticate test persona'));
    await screen.findByText('No investigations recorded yet');
    fireEvent.click(screen.getByText('End test session'));
    await screen.findByText('Sign in to view investigations');
    expect(screen.queryByText('No investigations recorded yet')).toBeNull();
    expect(records).toHaveBeenCalledTimes(3);
  });

  it('closes the navigation drawer when desktop navigation becomes visible',async()=>{
    const media=Object.assign(new EventTarget(),{matches:false});
    vi.stubGlobal('matchMedia',()=>media);
    render(<MemoryRouter><AuthProvider><WorkbenchLayout/></AuthProvider></MemoryRouter>);
    fireEvent.click(screen.getByLabelText('Open navigation'));
    expect(screen.getByRole('dialog',{name:'Workbench navigation'})).toBeInTheDocument();
    act(()=>{media.matches=true;media.dispatchEvent(new Event('change'));});
    await waitFor(()=>expect(screen.queryByRole('dialog',{name:'Workbench navigation'})).toBeNull());
  });

  it('reports a missing API route when a static frontend serves HTML',async()=>{
    vi.spyOn(globalThis,'fetch').mockResolvedValue(new Response('<html/>',{headers:{'content-type':'text/html'}}));
    await expect(apiClient('/api/investigations')).rejects.toMatchObject({statusCode:503});
  });
});
