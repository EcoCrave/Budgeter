
import React, { useContext, useMemo, useState } from 'react';
import { AppContext } from '../../../App';
import { FundRequest, Role } from '../../../types';
import { Button } from '../../ui/Button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../../ui/Card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '../../ui/Table';
import { formatCurrency } from '../../../lib/utils';

const statusColors: { [key in FundRequest['status']]: string } = {
    PENDING: 'bg-yellow-500/20 text-yellow-400 border-yellow-500/30',
    APPROVED: 'bg-green-500/20 text-green-400 border-green-500/30',
    DENIED: 'bg-red-500/20 text-red-400 border-red-500/30',
};

const ApprovalsPage: React.FC = () => {
    const { user, appData, activeCompanyId, updateFundRequestStatus } = useContext(AppContext);
    const [statusFilter, setStatusFilter] = useState<FundRequest['status'] | 'ALL'>('PENDING');

    if (!user || user.role !== Role.ADMIN || !activeCompanyId) {
        return null;
    }

    const allRequests = useMemo(() => {
        return appData.projects
            .filter(p => p.companyId === activeCompanyId)
            .flatMap(p => p.fundRequests.map(fr => ({
                ...fr,
                projectName: p.name,
                userName: appData.users.find(u => u.id === fr.userId)?.name || 'Unknown User'
            })))
            .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
    }, [appData, activeCompanyId]);

    const filteredRequests = useMemo(() => {
        if (statusFilter === 'ALL') return allRequests;
        return allRequests.filter(req => req.status === statusFilter);
    }, [allRequests, statusFilter]);

    const handleUpdate = (request: FundRequest, status: 'APPROVED' | 'DENIED') => {
        const result = updateFundRequestStatus(request.id, request.projectId, status);
        if (!result.success) {
            alert(result.message);
        }
    };

    return (
        <div className="space-y-6">
            <h1 className="text-3xl font-bold">Approvals</h1>
            <Card>
                <CardHeader>
                    <div className="flex justify-between items-center">
                        <div>
                            <CardTitle>Fund Requests</CardTitle>
                            <CardDescription>Review and manage all fund requests for your company.</CardDescription>
                        </div>
                        <div className="flex gap-2">
                            <select value={statusFilter} onChange={e => setStatusFilter(e.target.value as any)} className="bg-surface border border-border rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-primary focus:border-primary sm:text-sm">
                                <option value="PENDING">Pending</option>
                                <option value="APPROVED">Approved</option>
                                <option value="DENIED">Denied</option>
                                <option value="ALL">All</option>
                            </select>
                        </div>
                    </div>
                </CardHeader>
                <CardContent>
                    <Table>
                        <TableHeader>
                            <TableRow>
                                <TableHead>Employee</TableHead>
                                <TableHead>Project</TableHead>
                                <TableHead>Amount</TableHead>
                                <TableHead>Reason</TableHead>
                                <TableHead>Status</TableHead>
                                <TableHead className="text-right">Actions</TableHead>
                            </TableRow>
                        </TableHeader>
                        <TableBody>
                            {filteredRequests.length > 0 ? filteredRequests.map(req => (
                                <TableRow key={req.id}>
                                    <TableCell className="font-medium">{req.userName}</TableCell>
                                    <TableCell className="text-text-secondary">{req.projectName}</TableCell>
                                    <TableCell>{formatCurrency(req.amount)}</TableCell>
                                    <TableCell className="max-w-xs truncate" title={req.reason}>{req.reason}</TableCell>
                                    <TableCell>
                                        <span className={`px-2 py-1 text-xs font-semibold rounded-full border ${statusColors[req.status]}`}>
                                            {req.status}
                                        </span>
                                    </TableCell>
                                    <TableCell className="text-right">
                                        {req.status === 'PENDING' && (
                                            <div className="flex gap-2 justify-end">
                                                <Button size="sm" className="bg-green-600 hover:bg-green-700 focus:ring-green-500" onClick={() => handleUpdate(req, 'APPROVED')}>Approve</Button>
                                                <Button size="sm" className="bg-red-600 hover:bg-red-700 focus:ring-red-500" onClick={() => handleUpdate(req, 'DENIED')}>Deny</Button>
                                            </div>
                                        )}
                                    </TableCell>
                                </TableRow>
                            )) : (
                                <TableRow>
                                    <TableCell colSpan={6} className="text-center h-24 text-text-secondary">
                                        No requests match the current filter.
                                    </TableCell>
                                </TableRow>
                            )}
                        </TableBody>
                    </Table>
                </CardContent>
            </Card>
        </div>
    );
};

export default ApprovalsPage;
