

import React, { useContext } from 'react';
import { AppContext } from '../../../App';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '../../ui/Card';
import CreateCompanyForm from './forms/CreateCompanyForm';

export const OnboardingPage: React.FC = () => {
    const { user, addCompany } = useContext(AppContext);

    if (!user) return null;

    const handleCreateCompany = (name: string, budget: number, info?: string) => {
        addCompany(name, budget, info);
    }

    return (
        <div className="min-h-screen flex items-center justify-center bg-background">
            <div className="w-full max-w-2xl p-4">
                <Card className="shadow-2xl">
                    <CardHeader className="text-center">
                        <CardTitle className="text-3xl font-extrabold">Welcome, {user.name}!</CardTitle>
                        <CardDescription className="text-lg mt-2">
                            Let's get started by creating your first company.
                        </CardDescription>
                    </CardHeader>
                    <CardContent>
                        <CreateCompanyForm 
                            onSave={handleCreateCompany} 
                            onCancel={() => {}} // No cancel option on onboarding
                            isOnboarding={true}
                        />
                    </CardContent>
                </Card>
            </div>
        </div>
    );
};