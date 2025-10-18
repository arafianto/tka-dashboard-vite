import React, { useEffect, useState } from "react";
import { documentsAPI, workersAPI } from "@/lib/api";
import type { Document, Worker } from "@/types";
import {
    Card,
    CardContent,
    CardDescription,
    CardHeader,
    CardTitle,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { formatDate, getDaysUntilExpiry } from "@/lib/utils";
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuSeparator,
    DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

const Documents: React.FC = () => {
    const [documents, setDocuments] = useState<Document[]>([]);
    const [workers, setWorkers] = useState<Worker[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [showModal, setShowModal] = useState(false);
    const [editingDocument, setEditingDocument] = useState<Document | null>(
        null,
    );
    const [searchTerm, setSearchTerm] = useState("");
    const [filterType, setFilterType] = useState("");
    const [filterStatus, setFilterStatus] = useState("");

    const [formData, setFormData] = useState({
        type: "RPTKA",
        number: "",
        issue_date: "",
        expiry_date: "",
        status: "active",
        worker: "",
        issuing_authority: "",
        notes: "",
    });

    const documentTypes = [
        { value: "RPTKA", label: "RPTKA" },
        { value: "IMTA", label: "IMTA" },
        { value: "NOTIFIKASI", label: "Notifikasi" },
        { value: "VISA", label: "Visa" },
        { value: "KITAS", label: "KITAS" },
        { value: "SKTT", label: "SKTT" },
        { value: "PASSPORT", label: "Passport" },
    ];

    const statusOptions = [
        { value: "active", label: "Active" },
        { value: "expired", label: "Expired" },
        { value: "pending", label: "Pending" },
        { value: "processing", label: "Processing" },
    ];

    useEffect(() => {
        fetchDocuments();
        fetchWorkers();
    }, []);

    const fetchDocuments = async () => {
        try {
            const data = await documentsAPI.getAll();
            setDocuments(data.results || data);
        } catch (error) {
            console.error("Error fetching documents:", error);
        } finally {
            setIsLoading(false);
        }
    };

    const fetchWorkers = async () => {
        try {
            const data = await workersAPI.getAll();
            setWorkers(data.results || data);
        } catch (error) {
            console.error("Error fetching workers:", error);
        }
    };

    const handleAdd = () => {
        setEditingDocument(null);
        setFormData({
            type: "RPTKA",
            number: "",
            issue_date: "",
            expiry_date: "",
            status: "active",
            worker: "",
            issuing_authority: "",
            notes: "",
        });
        setShowModal(true);
    };

    const handleEdit = (document: Document) => {
        setEditingDocument(document);
        setFormData({
            type: document.type,
            number: document.number,
            issue_date: document.issue_date,
            expiry_date: document.expiry_date,
            status: document.status,
            worker: document.worker.toString(),
            issuing_authority: document.issuing_authority || "",
            notes: document.notes || "",
        });
        setShowModal(true);
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        try {
            const submitData = {
                ...formData,
                worker: parseInt(formData.worker),
            };

            if (editingDocument) {
                await documentsAPI.update(editingDocument.id, submitData);
            } else {
                await documentsAPI.create(submitData);
            }
            setShowModal(false);
            fetchDocuments();
        } catch (error) {
            console.error("Error saving document:", error);
            alert("Error saving document. Please check all fields.");
        }
    };

    const handleDelete = async (id: number) => {
        if (window.confirm("Are you sure you want to delete this document?")) {
            try {
                await documentsAPI.delete(id);
                fetchDocuments();
            } catch (error) {
                console.error("Error deleting document:", error);
            }
        }
    };

    const handleExportCSV = async () => {
        try {
            const blob = await documentsAPI.exportCSV();
            const url = window.URL.createObjectURL(blob);
            const a = document.createElement("a");
            a.href = url;
            a.download = `documents_${new Date().toISOString().split("T")[0]}.csv`;
            document.body.appendChild(a);
            a.click();
            a.remove();
        } catch (error) {
            console.error("Error exporting CSV:", error);
        }
    };

    const handleExportExcel = async () => {
        try {
            const blob = await documentsAPI.exportExcel();
            const url = window.URL.createObjectURL(blob);
            const a = document.createElement("a");
            a.href = url;
            a.download = `documents_${new Date().toISOString().split("T")[0]}.xlsx`;
            document.body.appendChild(a);
            a.click();
            a.remove();
        } catch (error) {
            console.error("Error exporting Excel:", error);
        }
    };

    const getStatusBadge = (document: Document) => {
        if (document.is_expired) {
            return <Badge variant="destructive">Expired</Badge>;
        }
        if (document.is_expiring_soon) {
            return <Badge variant="warning">Expiring Soon</Badge>;
        }
        return <Badge variant="success">Active</Badge>;
    };

    const filteredDocuments = documents.filter((document) => {
        const matchesSearch =
            document.number.toLowerCase().includes(searchTerm.toLowerCase()) ||
            document.worker_name
                .toLowerCase()
                .includes(searchTerm.toLowerCase());
        const matchesType = filterType ? document.type === filterType : true;
        const matchesStatus = filterStatus
            ? document.status === filterStatus
            : true;
        return matchesSearch && matchesType && matchesStatus;
    });

    if (isLoading) {
        return (
            <div className="flex items-center justify-center h-screen">
                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
            </div>
        );
    }

    return (
        <div className="p-6 space-y-6">
            {/* Header */}
            <div className="flex justify-between items-center">
                <div>
                    <h1 className="text-3xl font-bold text-gray-900">
                        Documents
                    </h1>
                    <p className="text-gray-500 mt-1">
                        Track worker documents and expiration dates
                    </p>
                </div>
                <div className="flex gap-2">
                    <Button onClick={handleExportExcel} variant="outline">
                        <svg
                            className="w-4 h-4 mr-2"
                            fill="none"
                            stroke="currentColor"
                            viewBox="0 0 24 24"
                        >
                            <path
                                strokeLinecap="round"
                                strokeLinejoin="round"
                                strokeWidth={2}
                                d="M12 10v6m0 0l-3-3m3 3l3-3m2 8H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"
                            />
                        </svg>
                        Export Excel
                    </Button>
                    <Button onClick={handleExportCSV} variant="outline">
                        <svg
                            className="w-4 h-4 mr-2"
                            fill="none"
                            stroke="currentColor"
                            viewBox="0 0 24 24"
                        >
                            <path
                                strokeLinecap="round"
                                strokeLinejoin="round"
                                strokeWidth={2}
                                d="M12 10v6m0 0l-3-3m3 3l3-3m2 8H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"
                            />
                        </svg>
                        Export CSV
                    </Button>
                    <Button onClick={handleAdd}>
                        <svg
                            className="w-4 h-4 mr-2"
                            fill="none"
                            stroke="currentColor"
                            viewBox="0 0 24 24"
                        >
                            <path
                                strokeLinecap="round"
                                strokeLinejoin="round"
                                strokeWidth={2}
                                d="M12 4v16m8-8H4"
                            />
                        </svg>
                        Add Document
                    </Button>
                </div>
            </div>

            {/* Statistics */}
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                <Card>
                    <CardHeader className="pb-2">
                        <CardDescription>Total Documents</CardDescription>
                        <CardTitle className="text-2xl">
                            {documents.length}
                        </CardTitle>
                    </CardHeader>
                </Card>
                <Card className="border-red-200 bg-red-50">
                    <CardHeader className="pb-2">
                        <CardDescription>Expired</CardDescription>
                        <CardTitle className="text-2xl text-red-600">
                            {documents.filter((d) => d.is_expired).length}
                        </CardTitle>
                    </CardHeader>
                </Card>
                <Card className="border-yellow-200 bg-yellow-50">
                    <CardHeader className="pb-2">
                        <CardDescription>Expiring Soon</CardDescription>
                        <CardTitle className="text-2xl text-yellow-600">
                            {documents.filter((d) => d.is_expiring_soon).length}
                        </CardTitle>
                    </CardHeader>
                </Card>
                <Card className="border-green-200 bg-green-50">
                    <CardHeader className="pb-2">
                        <CardDescription>Active</CardDescription>
                        <CardTitle className="text-2xl text-green-600">
                            {
                                documents.filter(
                                    (d) => !d.is_expired && !d.is_expiring_soon,
                                ).length
                            }
                        </CardTitle>
                    </CardHeader>
                </Card>
            </div>

            {/* Filters */}
            <Card>
                <CardHeader>
                    <CardTitle>Filters</CardTitle>
                </CardHeader>
                <CardContent>
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                        <div>
                            <label className="block text-sm font-medium mb-2">
                                Search
                            </label>
                            <input
                                type="text"
                                placeholder="Document number or worker..."
                                value={searchTerm}
                                onChange={(e) => setSearchTerm(e.target.value)}
                                className="w-full px-3 py-2 border rounded-md"
                            />
                        </div>
                        <div>
                            <label className="block text-sm font-medium mb-2">
                                Document Type
                            </label>
                            <select
                                value={filterType}
                                onChange={(e) => setFilterType(e.target.value)}
                                className="w-full px-3 py-2 border rounded-md"
                            >
                                <option value="">All Types</option>
                                {documentTypes.map((type) => (
                                    <option key={type.value} value={type.value}>
                                        {type.label}
                                    </option>
                                ))}
                            </select>
                        </div>
                        <div>
                            <label className="block text-sm font-medium mb-2">
                                Status
                            </label>
                            <select
                                value={filterStatus}
                                onChange={(e) =>
                                    setFilterStatus(e.target.value)
                                }
                                className="w-full px-3 py-2 border rounded-md"
                            >
                                <option value="">All Status</option>
                                {statusOptions.map((status) => (
                                    <option
                                        key={status.value}
                                        value={status.value}
                                    >
                                        {status.label}
                                    </option>
                                ))}
                            </select>
                        </div>
                    </div>
                </CardContent>
            </Card>

            {/* Documents Table */}
            <Card>
                <CardHeader>
                    <CardTitle>
                        Documents List ({filteredDocuments.length})
                    </CardTitle>
                    <CardDescription>
                        Track all worker documents and expiration dates
                    </CardDescription>
                </CardHeader>
                <CardContent>
                    <div className="overflow-x-auto">
                        <table className="w-full">
                            <thead className="bg-gray-50">
                                <tr>
                                    <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                                        Type
                                    </th>
                                    <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                                        Number
                                    </th>
                                    <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                                        Worker
                                    </th>
                                    <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                                        Company
                                    </th>
                                    <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                                        Issue Date
                                    </th>
                                    <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                                        Expiry Date
                                    </th>
                                    <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                                        Status
                                    </th>
                                    <th className="px-4 py-3 text-center text-xs font-medium text-gray-500 uppercase w-16">
                                        Actions
                                    </th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-gray-200">
                                {filteredDocuments.length === 0 ? (
                                    <tr>
                                        <td
                                            colSpan={8}
                                            className="px-4 py-8 text-center text-gray-500"
                                        >
                                            No documents found
                                        </td>
                                    </tr>
                                ) : (
                                    filteredDocuments.map((document) => {
                                        const daysUntil = getDaysUntilExpiry(
                                            document.expiry_date,
                                        );
                                        return (
                                            <tr
                                                key={document.id}
                                                className="hover:bg-gray-50"
                                            >
                                                <td className="px-4 py-3">
                                                    <Badge variant="outline">
                                                        {document.type_display}
                                                    </Badge>
                                                </td>
                                                <td className="px-4 py-3 text-sm font-mono">
                                                    {document.number}
                                                </td>
                                                <td className="px-4 py-3 text-sm">
                                                    <div className="font-medium">
                                                        {document.worker_name}
                                                    </div>
                                                    <div className="text-gray-500 text-xs">
                                                        {
                                                            document.worker_passport
                                                        }
                                                    </div>
                                                </td>
                                                <td className="px-4 py-3 text-sm">
                                                    {document.company_name}
                                                </td>
                                                <td className="px-4 py-3 text-sm">
                                                    {formatDate(
                                                        document.issue_date,
                                                    )}
                                                </td>
                                                <td className="px-4 py-3 text-sm">
                                                    <div>
                                                        {formatDate(
                                                            document.expiry_date,
                                                        )}
                                                    </div>
                                                    <div
                                                        className={`text-xs ${
                                                            daysUntil < 0
                                                                ? "text-red-600"
                                                                : daysUntil <=
                                                                    30
                                                                  ? "text-yellow-600"
                                                                  : "text-green-600"
                                                        }`}
                                                    >
                                                        {daysUntil < 0
                                                            ? `${Math.abs(daysUntil)} days ago`
                                                            : `${daysUntil} days left`}
                                                    </div>
                                                </td>
                                                <td className="px-4 py-3">
                                                    {getStatusBadge(document)}
                                                </td>
                                                <td className="px-4 py-3 text-center">
                                                    <DropdownMenu>
                                                        <DropdownMenuTrigger
                                                            asChild
                                                        >
                                                            <button className="p-2 hover:bg-gray-100 rounded-full transition-colors">
                                                                <svg
                                                                    className="w-5 h-5 text-gray-600"
                                                                    fill="currentColor"
                                                                    viewBox="0 0 24 24"
                                                                >
                                                                    <circle
                                                                        cx="12"
                                                                        cy="5"
                                                                        r="2"
                                                                    />
                                                                    <circle
                                                                        cx="12"
                                                                        cy="12"
                                                                        r="2"
                                                                    />
                                                                    <circle
                                                                        cx="12"
                                                                        cy="19"
                                                                        r="2"
                                                                    />
                                                                </svg>
                                                            </button>
                                                        </DropdownMenuTrigger>
                                                        <DropdownMenuContent align="end">
                                                            <DropdownMenuItem
                                                                onClick={() =>
                                                                    handleEdit(
                                                                        document,
                                                                    )
                                                                }
                                                                className="cursor-pointer"
                                                            >
                                                                <svg
                                                                    className="w-4 h-4 mr-2"
                                                                    fill="none"
                                                                    stroke="currentColor"
                                                                    viewBox="0 0 24 24"
                                                                >
                                                                    <path
                                                                        strokeLinecap="round"
                                                                        strokeLinejoin="round"
                                                                        strokeWidth={
                                                                            2
                                                                        }
                                                                        d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z"
                                                                    />
                                                                </svg>
                                                                Edit Document
                                                            </DropdownMenuItem>
                                                            <DropdownMenuSeparator />
                                                            <DropdownMenuItem
                                                                onClick={() =>
                                                                    handleDelete(
                                                                        document.id,
                                                                    )
                                                                }
                                                                className="cursor-pointer text-red-600 focus:text-red-600"
                                                            >
                                                                <svg
                                                                    className="w-4 h-4 mr-2"
                                                                    fill="none"
                                                                    stroke="currentColor"
                                                                    viewBox="0 0 24 24"
                                                                >
                                                                    <path
                                                                        strokeLinecap="round"
                                                                        strokeLinejoin="round"
                                                                        strokeWidth={
                                                                            2
                                                                        }
                                                                        d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"
                                                                    />
                                                                </svg>
                                                                Delete Document
                                                            </DropdownMenuItem>
                                                        </DropdownMenuContent>
                                                    </DropdownMenu>
                                                </td>
                                            </tr>
                                        );
                                    })
                                )}
                            </tbody>
                        </table>
                    </div>
                </CardContent>
            </Card>

            {/* Add/Edit Modal */}
            {showModal && (
                <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
                    <div className="bg-white rounded-lg max-w-2xl w-full max-h-[90vh] overflow-y-auto">
                        <div className="p-6">
                            <h2 className="text-2xl font-bold mb-4">
                                {editingDocument
                                    ? "Edit Document"
                                    : "Add Document"}
                            </h2>
                            <form onSubmit={handleSubmit} className="space-y-4">
                                <div className="grid grid-cols-2 gap-4">
                                    <div>
                                        <label className="block text-sm font-medium mb-1">
                                            Document Type *
                                        </label>
                                        <select
                                            value={formData.type}
                                            onChange={(e) =>
                                                setFormData({
                                                    ...formData,
                                                    type: e.target.value,
                                                })
                                            }
                                            className="w-full px-3 py-2 border rounded-md"
                                        >
                                            {documentTypes.map((type) => (
                                                <option
                                                    key={type.value}
                                                    value={type.value}
                                                >
                                                    {type.label}
                                                </option>
                                            ))}
                                        </select>
                                    </div>
                                    <div>
                                        <label className="block text-sm font-medium mb-1">
                                            Document Number *
                                        </label>
                                        <input
                                            type="text"
                                            required
                                            value={formData.number}
                                            onChange={(e) =>
                                                setFormData({
                                                    ...formData,
                                                    number: e.target.value,
                                                })
                                            }
                                            className="w-full px-3 py-2 border rounded-md"
                                            placeholder="e.g., RPTKA-2024-001"
                                        />
                                    </div>
                                    <div>
                                        <label className="block text-sm font-medium mb-1">
                                            Worker *
                                        </label>
                                        <select
                                            required
                                            value={formData.worker}
                                            onChange={(e) =>
                                                setFormData({
                                                    ...formData,
                                                    worker: e.target.value,
                                                })
                                            }
                                            className="w-full px-3 py-2 border rounded-md"
                                        >
                                            <option value="">
                                                Select Worker
                                            </option>
                                            {workers.map((worker) => (
                                                <option
                                                    key={worker.id}
                                                    value={worker.id}
                                                >
                                                    {worker.name} (
                                                    {worker.passport_number})
                                                </option>
                                            ))}
                                        </select>
                                    </div>
                                    <div>
                                        <label className="block text-sm font-medium mb-1">
                                            Status *
                                        </label>
                                        <select
                                            value={formData.status}
                                            onChange={(e) =>
                                                setFormData({
                                                    ...formData,
                                                    status: e.target.value,
                                                })
                                            }
                                            className="w-full px-3 py-2 border rounded-md"
                                        >
                                            {statusOptions.map((status) => (
                                                <option
                                                    key={status.value}
                                                    value={status.value}
                                                >
                                                    {status.label}
                                                </option>
                                            ))}
                                        </select>
                                    </div>
                                    <div>
                                        <label className="block text-sm font-medium mb-1">
                                            Issue Date *
                                        </label>
                                        <input
                                            type="date"
                                            required
                                            value={formData.issue_date}
                                            onChange={(e) =>
                                                setFormData({
                                                    ...formData,
                                                    issue_date: e.target.value,
                                                })
                                            }
                                            className="w-full px-3 py-2 border rounded-md"
                                        />
                                    </div>
                                    <div>
                                        <label className="block text-sm font-medium mb-1">
                                            Expiry Date *
                                        </label>
                                        <input
                                            type="date"
                                            required
                                            value={formData.expiry_date}
                                            onChange={(e) =>
                                                setFormData({
                                                    ...formData,
                                                    expiry_date: e.target.value,
                                                })
                                            }
                                            className="w-full px-3 py-2 border rounded-md"
                                        />
                                    </div>
                                </div>
                                <div>
                                    <label className="block text-sm font-medium mb-1">
                                        Issuing Authority
                                    </label>
                                    <input
                                        type="text"
                                        value={formData.issuing_authority}
                                        onChange={(e) =>
                                            setFormData({
                                                ...formData,
                                                issuing_authority:
                                                    e.target.value,
                                            })
                                        }
                                        className="w-full px-3 py-2 border rounded-md"
                                        placeholder="e.g., Ministry of Manpower"
                                    />
                                </div>
                                <div>
                                    <label className="block text-sm font-medium mb-1">
                                        Notes
                                    </label>
                                    <textarea
                                        value={formData.notes}
                                        onChange={(e) =>
                                            setFormData({
                                                ...formData,
                                                notes: e.target.value,
                                            })
                                        }
                                        className="w-full px-3 py-2 border rounded-md"
                                        rows={3}
                                        placeholder="Additional notes..."
                                    />
                                </div>
                                <div className="flex gap-2 justify-end pt-4">
                                    <Button
                                        type="button"
                                        variant="outline"
                                        onClick={() => setShowModal(false)}
                                    >
                                        Cancel
                                    </Button>
                                    <Button type="submit">
                                        {editingDocument ? "Update" : "Create"}
                                    </Button>
                                </div>
                            </form>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default Documents;
