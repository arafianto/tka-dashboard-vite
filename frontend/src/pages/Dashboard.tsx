import React, { useEffect, useState } from "react";
import { dashboardAPI } from "@/lib/api";
import type { DashboardStats, Document } from "@/types";
import {
    Card,
    CardContent,
    CardDescription,
    CardHeader,
    CardTitle,
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { formatDate, getDaysUntilExpiry } from "@/lib/utils";

const Dashboard: React.FC = () => {
    const [stats, setStats] = useState<DashboardStats | null>(null);
    const [expiringDocs, setExpiringDocs] = useState<Document[]>([]);
    const [isLoading, setIsLoading] = useState(true);

    useEffect(() => {
        const fetchDashboardData = async () => {
            try {
                const [statsData, docsData] = await Promise.all([
                    dashboardAPI.getStats(),
                    dashboardAPI.getExpiringDocuments(30),
                ]);
                setStats(statsData);
                setExpiringDocs(docsData);
            } catch (error) {
                console.error("Error fetching dashboard data:", error);
            } finally {
                setIsLoading(false);
            }
        };

        fetchDashboardData();
    }, []);

    const getExpiryBadgeVariant = (days: number) => {
        if (days < 0) return "destructive";
        if (days <= 7) return "destructive";
        if (days <= 30) return "warning";
        return "success";
    };

    if (isLoading) {
        return (
            <div className="flex items-center justify-center h-screen">
                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
            </div>
        );
    }

    return (
        <div className="p-6 space-y-6">
            <div>
                <h1 className="text-3xl font-bold text-gray-900">Dashboard</h1>
                <p className="text-gray-500 mt-1">
                    Overview of foreign worker management
                </p>
            </div>

            {/* Statistics Cards */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                <Card>
                    <CardHeader className="pb-2">
                        <CardDescription>Total TKA</CardDescription>
                        <CardTitle className="text-3xl">
                            {stats?.total_workers || 0}
                        </CardTitle>
                    </CardHeader>
                    <CardContent>
                        <p className="text-xs text-muted-foreground">
                            {stats?.active_workers || 0} active,{" "}
                            {stats?.inactive_workers || 0} inactive
                        </p>
                    </CardContent>
                </Card>

                <Card>
                    <CardHeader className="pb-2">
                        <CardDescription>Total Dokumen</CardDescription>
                        <CardTitle className="text-3xl">
                            {stats?.total_documents || 0}
                        </CardTitle>
                    </CardHeader>
                    <CardContent>
                        <p className="text-xs text-destructive">
                            {stats?.expired_documents || 0} expired
                        </p>
                    </CardContent>
                </Card>

                <Card>
                    <CardHeader className="pb-2">
                        <CardDescription>Proses Berjalan</CardDescription>
                        <CardTitle className="text-3xl">
                            {stats?.active_extension_processes || 0}
                        </CardTitle>
                    </CardHeader>
                    <CardContent>
                        <p className="text-xs text-muted-foreground">
                            {stats?.pending_extension_processes || 0} pending
                            review
                        </p>
                    </CardContent>
                </Card>
            </div>

            {/* Expiration Summary */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <Card className="border-yellow-200 bg-yellow-50">
                    <CardHeader>
                        <CardTitle className="text-lg">
                            Expired dalam 30 Hari
                        </CardTitle>
                    </CardHeader>
                    <CardContent>
                        <div className="text-4xl font-bold text-yellow-600">
                            {stats?.expiring_in_30_days || 0}
                        </div>
                        <p className="text-sm text-muted-foreground mt-2">
                            Documents require attention
                        </p>
                    </CardContent>
                </Card>

                <Card className="border-orange-200 bg-orange-50">
                    <CardHeader>
                        <CardTitle className="text-lg">
                            Expired dalam 60 Hari
                        </CardTitle>
                    </CardHeader>
                    <CardContent>
                        <div className="text-4xl font-bold text-orange-600">
                            {stats?.expiring_in_60_days || 0}
                        </div>
                        <p className="text-sm text-muted-foreground mt-2">
                            Plan renewal process
                        </p>
                    </CardContent>
                </Card>

                <Card className="border-blue-200 bg-blue-50">
                    <CardHeader>
                        <CardTitle className="text-lg">
                            Expired dalam 90 Hari
                        </CardTitle>
                    </CardHeader>
                    <CardContent>
                        <div className="text-4xl font-bold text-blue-600">
                            {stats?.expiring_in_90_days || 0}
                        </div>
                        <p className="text-sm text-muted-foreground mt-2">
                            Monitor and prepare
                        </p>
                    </CardContent>
                </Card>
            </div>

            {/* Documents Expiring Soon */}
            <Card>
                <CardHeader>
                    <CardTitle>Dokumen Akan Expired Dalam 30 Hari</CardTitle>
                    <CardDescription>
                        Review and initiate renewal processes
                    </CardDescription>
                </CardHeader>
                <CardContent>
                    {expiringDocs.length === 0 ? (
                        <div className="text-center py-8 text-muted-foreground">
                            <p>No documents expiring in the next 30 days</p>
                            <p className="text-sm mt-2">
                                All documents are up to date! 🎉
                            </p>
                        </div>
                    ) : (
                        <div className="space-y-3">
                            {expiringDocs.slice(0, 10).map((doc) => {
                                const daysRemaining = getDaysUntilExpiry(
                                    doc.expiry_date,
                                );
                                return (
                                    <div
                                        key={doc.id}
                                        className="flex items-center justify-between p-3 border rounded-lg hover:bg-gray-50 transition-colors"
                                    >
                                        <div className="flex-1">
                                            <div className="flex items-center gap-2">
                                                <Badge variant="outline">
                                                    {doc.type_display}
                                                </Badge>
                                                <span className="font-medium">
                                                    {doc.worker_name}
                                                </span>
                                            </div>
                                            <p className="text-sm text-muted-foreground mt-1">
                                                {doc.company_name} •{" "}
                                                {doc.number}
                                            </p>
                                        </div>
                                        <div className="text-right">
                                            <Badge
                                                variant={getExpiryBadgeVariant(
                                                    daysRemaining,
                                                )}
                                            >
                                                {daysRemaining < 0
                                                    ? `Expired ${Math.abs(daysRemaining)} days ago`
                                                    : `${daysRemaining} days left`}
                                            </Badge>
                                            <p className="text-xs text-muted-foreground mt-1">
                                                Expires:{" "}
                                                {formatDate(doc.expiry_date)}
                                            </p>
                                        </div>
                                    </div>
                                );
                            })}
                            {expiringDocs.length > 10 && (
                                <p className="text-sm text-center text-muted-foreground pt-2">
                                    And {expiringDocs.length - 10} more
                                    documents...
                                </p>
                            )}
                        </div>
                    )}
                </CardContent>
            </Card>
        </div>
    );
};

export default Dashboard;
