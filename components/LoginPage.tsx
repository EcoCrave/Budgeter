import React, { useState, useContext } from 'react';
import { AppContext } from '../App';
import { Button } from './ui/Button';
import { Icons } from './ui/Icons';

const LoginPage: React.FC = () => {
  const [email, setEmail] = useState('');
  const [error, setError] = useState('');
  const { login, appData } = useContext(AppContext);

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    const result = login(email);
    if (!result.success) {
      setError(result.message);
    } else {
        setError('');
    }
  };
  
  const noUsersExist = appData.users.length === 0;

  return (
    <div className="min-h-screen flex items-center justify-center p-4 relative overflow-hidden bg-background transition-colors duration-500">
      {/* Abstract Background Shapes */}
      <div className="absolute top-0 left-0 w-96 h-96 bg-primary/20 rounded-full blur-3xl -translate-x-1/2 -translate-y-1/2 pointer-events-none"></div>
      <div className="absolute bottom-0 right-0 w-[500px] h-[500px] bg-purple-600/10 rounded-full blur-3xl translate-x-1/3 translate-y-1/3 pointer-events-none"></div>

      <div className="w-full max-w-md p-8 space-y-8 bg-surface backdrop-blur-xl border border-border rounded-2xl shadow-2xl relative z-10">
        <div className="text-center">
          <div className="mx-auto h-16 w-16 bg-primary-gradient rounded-2xl shadow-glow flex items-center justify-center mb-6 transform rotate-3">
             <Icons.Logo className="h-10 w-10 text-white" />
          </div>
          <h2 className="text-3xl font-extrabold text-text-primary tracking-tight">
            Welcome Back
          </h2>
          <p className="mt-3 text-sm text-text-secondary">
            Sign in to access your project dashboard
          </p>
        </div>
        
        <form className="mt-8 space-y-6" onSubmit={handleLogin}>
          <div className="rounded-md shadow-sm">
            <div>
              <label htmlFor="email-address" className="sr-only">
                Email address
              </label>
              <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                    <Icons.Users className="h-5 w-5 text-text-secondary" />
                  </div>
                  <input
                    id="email-address"
                    name="email"
                    type="email"
                    autoComplete="email"
                    required
                    className="appearance-none rounded-xl relative block w-full pl-10 px-4 py-3 border border-border placeholder-text-secondary text-text-primary bg-background/50 focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent sm:text-sm transition-all duration-200"
                    placeholder="Enter your email address"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                  />
              </div>
            </div>
          </div>

          {error && (
             <div className="flex items-center gap-2 text-red-400 text-sm bg-red-500/10 p-3 rounded-lg border border-red-500/20">
                <Icons.Close className="h-4 w-4"/>
                <span>{error}</span>
             </div>
          )}

          <div>
            <Button type="submit" className="w-full py-3 text-base shadow-lg shadow-primary/25">
              Sign in
            </Button>
          </div>
        </form>
         {noUsersExist && (
            <div className="text-xs text-text-secondary text-center mt-6 p-4 bg-background/50 rounded-xl border border-border">
                <p className="font-bold text-text-primary mb-1">First Time Setup</p>
                <p>No users found. Login with the initial admin email to get started.</p>
            </div>
         )}
      </div>
    </div>
  );
};

export default LoginPage;