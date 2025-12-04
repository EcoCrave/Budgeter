import React, { useState, useContext, useRef } from 'react';
import * as XLSX from 'xlsx';
import { AppContext } from '../../App';
import { Modal } from '../ui/Modal';
import { Button } from '../ui/Button';
import { Spinner } from '../ui/Spinner';
import { Icons } from '../ui/Icons';
import { analyzeExpenseFile, AnalysisResult, ParsedTransaction } from '../../services/geminiService';
import { formatCurrency } from '../../lib/utils';

interface BulkUploadModalProps {
    isOpen: boolean;
    onClose: () => void;
    projectId?: string; // Optional: If provided, restricts import to this project
    companyId?: string; // Optional: Used if projectId is not provided, context for creating new projects
}

const BulkUploadModal: React.FC<BulkUploadModalProps> = ({ isOpen, onClose, projectId, companyId }) => {
    const { appData, activeCompanyId, bulkImport, user } = useContext(AppContext);
    const [file, setFile] = useState<File | null>(null);
    const [isAnalyzing, setIsAnalyzing] = useState(false);
    const [analysisResult, setAnalysisResult] = useState<AnalysisResult | null>(null);
    const [error, setError] = useState('');
    const [step, setStep] = useState<'UPLOAD' | 'REVIEW' | 'SUCCESS'>('UPLOAD');
    const fileInputRef = useRef<HTMLInputElement>(null);

    const targetCompanyId = companyId || activeCompanyId;
    if (!targetCompanyId) return null;

    const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        if (e.target.files && e.target.files.length > 0) {
            setFile(e.target.files[0]);
            setError('');
        }
    };

    const handleAnalyze = async () => {
        if (!file) {
            setError('Please select a file first.');
            return;
        }

        setIsAnalyzing(true);
        setError('');

        try {
            const data = await file.arrayBuffer();
            const workbook = XLSX.read(data);
            
            // Read data from all sheets
            const allSheetsData: any[] = [];
            workbook.SheetNames.forEach(sheetName => {
                const worksheet = workbook.Sheets[sheetName];
                const jsonData = XLSX.utils.sheet_to_json(worksheet);
                if (jsonData.length > 0) {
                     // Tag rows with sheet name for context, if needed by AI
                    const taggedData = jsonData.map((row: any) => ({ ...row, __sheetName: sheetName }));
                    allSheetsData.push(...taggedData);
                }
            });

            if (allSheetsData.length === 0) {
                setError('No data found in the Excel file.');
                setIsAnalyzing(false);
                return;
            }

            // Determine context for AI
            const targetProject = projectId ? appData.projects.find(p => p.id === projectId) : null;
            const projectsContext = targetProject 
                ? [targetProject] 
                : appData.projects.filter(p => p.companyId === targetCompanyId);
            
            const categories = Array.from(new Set(projectsContext.flatMap(p => p.categories.map(c => c.name)))) as string[];

            const result = await analyzeExpenseFile(allSheetsData, projectsContext, categories);
            
            // Post-process: If we are in single-project mode, force the project ID assignment
            if (targetProject && result.transactions) {
                result.transactions.forEach(t => {
                    t.projectId = targetProject.id;
                    t.projectName = targetProject.name;
                    if (t.confidence === 'LOW' && (!t.issue || t.issue.includes('Project'))) {
                        t.confidence = 'HIGH';
                        t.issue = undefined;
                    }
                });
            }

            setAnalysisResult(result);
            setStep('REVIEW');
        } catch (err) {
            console.error(err);
            setError('Failed to process file. Please ensure it is a valid Excel file.');
        } finally {
            setIsAnalyzing(false);
        }
    };

    const handleConfirmUpload = () => {
        if (!analysisResult) return;

        // Filter valid transactions.
        const validTransactions = analysisResult.transactions.filter(t => 
            projectId || t.projectId || (t.projectName && targetCompanyId)
        );
        
        if (validTransactions.length === 0) {
            setError("No valid data to upload. Please ensure projects are identified.");
            return;
        }

        const payload = validTransactions.map(t => {
            return {
                type: t.type,
                projectId: projectId || t.projectId, // Use matched ID or force ID
                projectName: t.projectName, // Pass name for creation fallback
                companyId: targetCompanyId, // Pass company context for creation
                categoryName: t.categoryName,
                description: t.description,
                amount: t.amount,
                date: t.date,
                quantity: t.quantity,
                unitPrice: t.unitPrice
            };
        });

        const result = bulkImport(payload);
        if (result.success) {
            setStep('SUCCESS');
        } else {
            setError(result.message);
        }
    };
    
    const handleReset = () => {
        setFile(null);
        setAnalysisResult(null);
        setStep('UPLOAD');
        setError('');
        if (fileInputRef.current) {
            fileInputRef.current.value = '';
        }
    };

    const renderUploadStep = () => (
        <div className="space-y-6 py-4">
            <div className="border-2 border-dashed border-border rounded-lg p-8 text-center">
                <Icons.Paperclip className="mx-auto h-12 w-12 text-text-secondary mb-4" />
                <label htmlFor="file-upload" className="cursor-pointer">
                    <span className="mt-2 block text-sm font-medium text-text-primary hover:text-primary">
                        Click to select an Excel file
                    </span>
                    <input 
                        id="file-upload" 
                        ref={fileInputRef}
                        name="file-upload" 
                        type="file" 
                        className="sr-only" 
                        onChange={handleFileChange} 
                        accept=".xlsx, .xls, .csv" 
                    />
                </label>
                <p className="mt-1 text-xs text-text-secondary">XLSX, XLS, CSV up to 10MB</p>
                {file && (
                    <div className="mt-4 p-2 bg-surface rounded text-sm font-medium text-primary">
                        Selected: {file.name}
                    </div>
                )}
            </div>
            
            {error && <p className="text-red-500 text-sm text-center">{error}</p>}

            <div className="flex justify-end gap-2">
                <Button variant="secondary" onClick={onClose}>Cancel</Button>
                <Button onClick={handleAnalyze} disabled={!file || isAnalyzing}>
                    {isAnalyzing ? (
                        <>
                            <Spinner className="w-4 h-4 mr-2" /> Analyzing...
                        </>
                    ) : 'Analyze with Gemini'}
                </Button>
            </div>
        </div>
    );

    const renderReviewStep = () => {
        if (!analysisResult) return null;
        
        // Critical issue: No project ID AND no Project Name to create one from.
        const hasCriticalIssues = analysisResult.transactions.some(t => !projectId && !t.projectId && !t.projectName);
        const lowConfidenceCount = analysisResult.transactions.filter(t => t.confidence === 'LOW').length;

        return (
            <div className="space-y-4">
                <div className="bg-blue-500/10 border border-blue-500/30 rounded-md p-4">
                    <h4 className="font-bold text-blue-500 mb-1">AI Analysis Summary</h4>
                    <p className="text-sm text-text-secondary">{analysisResult.summary}</p>
                </div>

                {analysisResult.issues.length > 0 && (
                    <div className="bg-yellow-500/10 border border-yellow-500/30 rounded-md p-4">
                         <h4 className="font-bold text-yellow-500 mb-1">Warnings & Confusion</h4>
                         <ul className="list-disc list-inside text-sm text-text-secondary">
                             {analysisResult.issues.map((issue, idx) => <li key={idx}>{issue}</li>)}
                         </ul>
                    </div>
                )}

                <div className="max-h-60 overflow-y-auto border border-border rounded-md">
                    <table className="w-full text-sm text-left">
                        <thead className="bg-surface sticky top-0">
                            <tr>
                                <th className="p-2">Type</th>
                                <th className="p-2">Date</th>
                                <th className="p-2">Project</th>
                                <th className="p-2">Desc</th>
                                <th className="p-2 text-right">Qty</th>
                                <th className="p-2 text-right">Unit Price</th>
                                <th className="p-2 text-right">Total</th>
                                <th className="p-2">Status</th>
                            </tr>
                        </thead>
                        <tbody>
                            {analysisResult.transactions.map((t, idx) => {
                                const isNewProject = !projectId && !t.projectId && t.projectName;
                                const isRevenue = t.type === 'REVENUE';
                                return (
                                    <tr key={idx} className="border-t border-border hover:bg-surface/50">
                                        <td className="p-2">
                                            <span className={`text-[10px] px-1 rounded font-bold ${isRevenue ? 'bg-green-500 text-white' : 'bg-red-500 text-white'}`}>
                                                {t.type}
                                            </span>
                                        </td>
                                        <td className="p-2 text-text-secondary">{t.date}</td>
                                        <td className="p-2 font-medium">
                                            {isNewProject ? (
                                                <div className="flex items-center gap-1">
                                                     <span>{t.projectName}</span>
                                                     <span className="bg-primary text-white text-[10px] px-1 rounded">NEW</span>
                                                </div>
                                            ) : (projectId || t.projectId) ? (
                                                t.projectName 
                                            ) : (
                                                <span className="text-red-500 font-bold" title="No matching project found">{t.projectName || '???'} (?)</span>
                                            )}
                                        </td>
                                        <td className="p-2 text-text-secondary truncate max-w-[100px]" title={t.description}>{t.description}</td>
                                        <td className="p-2 text-right">{t.quantity || '-'}</td>
                                        <td className="p-2 text-right">{t.unitPrice ? formatCurrency(t.unitPrice) : '-'}</td>
                                        <td className="p-2 text-right font-mono">{formatCurrency(t.amount)}</td>
                                        <td className="p-2">
                                            {t.issue ? (
                                                <Icons.TrendingDown className="h-4 w-4 text-red-500" title={t.issue} />
                                            ) : t.confidence === 'LOW' && !isNewProject ? (
                                                <span className="text-yellow-500 text-xs font-bold" title="Low Confidence">⚠️</span>
                                            ) : (
                                                <span className="text-green-500 text-xs font-bold">OK</span>
                                            )}
                                        </td>
                                    </tr>
                                );
                            })}
                        </tbody>
                    </table>
                </div>

                {error && <p className="text-red-500 text-sm text-center">{error}</p>}

                <div className="flex justify-between items-center pt-2">
                    <span className="text-xs text-text-secondary">
                        Found {analysisResult.transactions.length} items. {lowConfidenceCount > 0 ? `${lowConfidenceCount} items need review.` : ''}
                    </span>
                    <div className="flex gap-2">
                        <Button variant="secondary" onClick={handleReset}>Back</Button>
                        <Button onClick={handleConfirmUpload} disabled={hasCriticalIssues}>
                            {hasCriticalIssues ? 'Fix Issues to Continue' : 'Confirm & Upload'}
                        </Button>
                    </div>
                </div>
            </div>
        );
    };

    const renderSuccessStep = () => (
         <div className="text-center py-8 space-y-4">
            <div className="mx-auto h-16 w-16 bg-green-500/20 rounded-full flex items-center justify-center">
                <Icons.CheckSquare className="h-8 w-8 text-green-500" />
            </div>
            <h3 className="text-xl font-bold text-text-primary">Upload Successful!</h3>
            <p className="text-text-secondary">Your data has been imported successfully.</p>
            <Button onClick={() => { onClose(); handleReset(); }}>Done</Button>
        </div>
    );

    return (
        <Modal isOpen={isOpen} onClose={onClose} title={`Import Data ${projectId ? '(This Project)' : '(Bulk)'}`}>
            {step === 'UPLOAD' && renderUploadStep()}
            {step === 'REVIEW' && renderReviewStep()}
            {step === 'SUCCESS' && renderSuccessStep()}
        </Modal>
    );
};

export default BulkUploadModal;