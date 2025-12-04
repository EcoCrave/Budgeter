
import React, { useContext, useState } from 'react';
import { AppContext } from '../../../App';
import { Role } from '../../../types';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../../ui/Card';
import { Button } from '../../ui/Button';
import { Icons } from '../../ui/Icons';

const SettingsPage: React.FC = () => {
    const { user, appData, updateCompany, resetAllData } = useContext(AppContext);
    const [logoFile, setLogoFile] = useState<File | null>(null);
    const [selectedCompanyId, setSelectedCompanyId] = useState<string>('');

    if (!user) return null;

    const isAdmin = user.role === Role.ADMIN;
    const adminCompanies = appData.companies.filter(c => user.companyIds.includes(c.id));

    const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        if (e.target.files && e.target.files.length > 0) {
            setLogoFile(e.target.files[0]);
        }
    };

    const handleLogoUpload = async () => {
        if (!logoFile || !selectedCompanyId) return;

        const reader = new FileReader();
        reader.readAsDataURL(logoFile);
        reader.onload = () => {
            const base64 = reader.result as string;
            const company = appData.companies.find(c => c.id === selectedCompanyId);
            if (company) {
                updateCompany({ ...company, logo: base64 });
                setLogoFile(null);
                alert('Company logo updated successfully!');
            }
        };
    };

    const handleReset = () => {
        if (confirm("DANGER: Are you sure you want to delete ALL application data? This action cannot be undone.")) {
            resetAllData();
        }
    }

    return (
        <div className="space-y-8 max-w-4xl mx-auto">
             <div>
                <h1 className="text-3xl font-bold">Settings</h1>
                <p className="text-text-secondary">Manage application and company settings.</p>
            </div>

            {isAdmin && (
                <>
                    <Card>
                        <CardHeader>
                            <CardTitle>Company Appearance</CardTitle>
                            <CardDescription>Upload logos for your companies.</CardDescription>
                        </CardHeader>
                        <CardContent className="space-y-4">
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                <div>
                                    <label className="block text-sm font-medium text-text-secondary mb-1">Select Company</label>
                                    <select 
                                        className="w-full bg-surface border border-border rounded-md px-3 py-2 text-text-primary"
                                        value={selectedCompanyId}
                                        onChange={(e) => setSelectedCompanyId(e.target.value)}
                                    >
                                        <option value="">-- Select Company --</option>
                                        {adminCompanies.map(c => (
                                            <option key={c.id} value={c.id}>{c.name}</option>
                                        ))}
                                    </select>
                                </div>
                                
                                <div>
                                    <label className="block text-sm font-medium text-text-secondary mb-1">Upload Logo</label>
                                    <div className="flex gap-2">
                                        <input 
                                            type="file" 
                                            accept="image/*"
                                            onChange={handleFileChange}
                                            className="text-sm text-text-secondary file:mr-4 file:py-2 file:px-4 file:rounded-md file:border-0 file:text-sm file:font-semibold file:bg-primary file:text-white hover:file:bg-primary-hover"
                                        />
                                    </div>
                                </div>
                            </div>
                            
                            <div className="flex justify-end">
                                <Button onClick={handleLogoUpload} disabled={!logoFile || !selectedCompanyId}>
                                    <Icons.RefreshCcw className="h-4 w-4 mr-2" />
                                    Update Logo
                                </Button>
                            </div>

                            {selectedCompanyId && (
                                <div className="mt-4 p-4 border border-border rounded-md bg-surface/30 flex items-center gap-4">
                                    <div className="text-sm text-text-secondary">Current Logo:</div>
                                    {appData.companies.find(c => c.id === selectedCompanyId)?.logo ? (
                                        <img 
                                            src={appData.companies.find(c => c.id === selectedCompanyId)?.logo} 
                                            alt="Company Logo" 
                                            className="h-12 w-auto object-contain"
                                        />
                                    ) : (
                                        <span className="text-sm italic text-text-secondary">None set</span>
                                    )}
                                </div>
                            )}
                        </CardContent>
                    </Card>

                    <Card className="border-red-500/30">
                        <CardHeader>
                            <CardTitle className="text-red-500">Danger Zone</CardTitle>
                            <CardDescription>Irreversible actions.</CardDescription>
                        </CardHeader>
                        <CardContent>
                            <div className="flex items-center justify-between p-4 bg-red-500/10 border border-red-500/20 rounded-lg">
                                <div>
                                    <h4 className="font-bold text-text-primary">Reset Application Data</h4>
                                    <p className="text-sm text-text-secondary">This will delete all companies, users, projects, and expenses. You will be logged out.</p>
                                </div>
                                <Button variant="danger" onClick={handleReset}>
                                    <Icons.Trash className="h-4 w-4 mr-2" />
                                    Reset All Data
                                </Button>
                            </div>
                        </CardContent>
                    </Card>
                </>
            )}
        </div>
    );
};

export default SettingsPage;
